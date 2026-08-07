#!/usr/bin/env node
/**
 * fullstack-agent-skills 安装器
 * 零依赖 Node.js (>=16.7)，跨平台（win32 / darwin / linux）
 *
 * 用法:
 *   node cli/install.js [--agent auto|opencode|claude-code|cursor|gemini|codex|windsurf]
 *                       [--scope global|project]
 *                       [--prefix <目录>]   # 自定义安装根（测试/临时用）
 *                       [--dry-run]          # 只预览不写入
 *                       [--no-vendor]        # 跳过 vendor git 拉取
 *                       [--help]
 *
 * 场景感知（--agent auto）:
 *   1) 环境变量检测（OPENCODE_CONFIG / CLAUDE_PROJECT_DIR / GEMINI_CONFIG / CODEX_HOME / ...）
 *   2) 进程名检测（opencode / claude / codex / gemini / cursor / windsurf）
 *   3) 当前目录特征检测（.opencode/ .claude/ .cursor/ 等）
 *   4) 兜底：交互式选择
 */

'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');

const PKG_ROOT = path.resolve(__dirname, '..');
const AGENTS_FILE = path.join(__dirname, 'agents.json');
const MARK_START = '<!-- fullstack-agent-skills:start -->';
const MARK_END = '<!-- fullstack-agent-skills:end -->';

// ---------------------------------------------------------------- utils

function log(msg) { console.log(msg); }
function warn(msg) { console.log('\x1b[33m[警告] ' + msg + '\x1b[0m'); }
function ok(msg) { console.log('\x1b[32m[ok] ' + msg + '\x1b[0m'); }
function info(msg) { console.log('\x1b[36m[信息] ' + msg + '\x1b[0m'); }

function loadAgents() {
  return JSON.parse(fs.readFileSync(AGENTS_FILE, 'utf8'));
}

function ensureDir(d) {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
}

function copyDir(src, dst) {
  fs.cpSync(src, dst, { recursive: true, force: true });
}

function readText(p) {
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
}

function writeText(p, content) {
  ensureDir(path.dirname(p));
  fs.writeFileSync(p, content, 'utf8');
}

/** 从已有内容中剥离某段标记块，返回剩余内容 */
function stripMarkedBlock(content, startMark, endMark) {
  if (!content) return content;
  const i = content.indexOf(startMark);
  if (i === -1) return content;
  const j = content.indexOf(endMark);
  if (j === -1) return content;
  return content.slice(0, i) + content.slice(j + endMark.length);
}

/** 幂等追加标记块：先删旧块再追加，保证重装不重复 */
function appendMarkedBlock(filePath, block, startMark, endMark) {
  let content = readText(filePath) || '';
  content = stripMarkedBlock(content, startMark, endMark);
  content = content.trimEnd() + (content.trim() ? '\n\n' : '') + block + '\n';
  writeText(filePath, content);
}

/** JSONC 兼容解析：剥离行注释与块注释（不处理字符串内的极端情况，够用） */
function parseJsonc(text) {
  try { return JSON.parse(text); } catch (e) { /* fallthrough */ }
  const stripped = text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1');
  return JSON.parse(stripped);
}

function listSkillDirs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isDirectory() && fs.existsSync(path.join(dir, e.name, 'SKILL.md')))
    .map(e => e.name);
}

/** 冲突检查：目标目录已存在的技能名与源技能集重复（且非本包前次安装）则中止 */
function checkConflict(destSkillsDir, sourceSkills) {
  if (!fs.existsSync(destSkillsDir)) return [];
  const existing = listSkillDirs(destSkillsDir);
  const clashes = existing.filter(n => sourceSkills.includes(n));
  return clashes;
}

/** opencode 专用：给 persona 文件注入 subagent + read-only frontmatter（tools 已弃用，只读用 permission） */
function injectPersonaFrontmatter(content, mode) {
  if (mode !== 'opencode') return content;
  const clean = content.replace(/^\uFEFF/, '');
  const m = clean.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  let inner = m ? m[1] : '';
  inner = inner
    .replace(/^name:.*$/gm, '')                               // opencode 用文件名作 agent 名，name 键是多余 model option
    .replace(/^mode:.*$/gm, '')                               // 防重复键
    .replace(/^permission:(\r?\n(?:[ \t]+.*\r?\n?)*)?/gm, '') // 防重复键（含缩进子项）
    .replace(/\n{2,}/g, '\n')
    .trim();
  const injection = 'mode: subagent\npermission:\n  edit: deny\n  bash: deny';
  const body = m ? clean.slice(m[0].length) : clean;
  return '---\n' + (inner ? inner + '\n' : '') + injection + '\n---\n' + body;
}

/** 复制 agents/ 下 persona 到有原生 subagent 机制的工具（opencode 注入 frontmatter，claude 原样） */
function installPersonas(agentKey, cfg, dirs, dryRun) {
  if (!dirs.agentsDir) return;
  const srcDir = path.join(PKG_ROOT, 'agents');
  if (!fs.existsSync(srcDir)) return;
  const personaFiles = fs.readdirSync(srcDir).filter(f => f.endsWith('.md'));
  if (!personaFiles.length) return;
  if (dryRun) {
    info('dry-run: 将复制 ' + personaFiles.length + ' 个 persona -> ' + dirs.agentsDir);
    return;
  }
  ensureDir(dirs.agentsDir);
  for (const f of personaFiles) {
    const dest = path.join(dirs.agentsDir, f);
    if (fs.existsSync(dest)) {
      warn('目标已存在同名 persona: ' + dest + '（将被本包覆盖；如非本包前次安装请留意）');
    }
    let content = fs.readFileSync(path.join(srcDir, f), 'utf8');
    if (cfg.personaFrontmatter) content = injectPersonaFrontmatter(content, cfg.personaFrontmatter);
    fs.writeFileSync(dest, content, 'utf8');
  }
  ok('personas 已复制: ' + dirs.agentsDir + ' (' + personaFiles.length + ')');
}

// ---------------------------------------------------------------- vendor

function pullVendor(configRoot, agents, dryRun) {
  const vendorDir = path.join(configRoot, 'vendor');
  if (dryRun) {
    info('dry-run: 将拉取 vendor -> ' + vendorDir);
    return;
  }
  ensureDir(vendorDir);
  for (const v of agents.vendors) {
    const dest = path.join(vendorDir, v.name);
    try {
      if (fs.existsSync(path.join(dest, '.git'))) {
        execSync('git pull --ff-only', { cwd: dest, stdio: 'pipe' });
        ok('vendor 已更新: ' + v.name);
      } else {
        execSync(`git clone --depth 1 ${v.url} "${dest}"`, { stdio: 'pipe' });
        ok('vendor 已拉取: ' + v.name);
      }
    } catch (e) {
      warn(`vendor 拉取失败(${v.name})，跳过。可稍后手动: git clone --depth 1 ${v.url} "${dest}"`);
    }
  }
}

// ---------------------------------------------------------------- config merge

function mergeJsonConfig(destConfigPath, fragmentPath, dryRun) {
  const fragment = JSON.parse(fs.readFileSync(fragmentPath, 'utf8'));
  if (dryRun) {
    info('dry-run: 合并配置 -> ' + destConfigPath + ' (保留既有键)');
    return;
  }
  let target = {};
  if (fs.existsSync(destConfigPath)) {
    const raw = fs.readFileSync(destConfigPath, 'utf8');
    target = parseJsonc(raw);
  }
  // 深合并：只补充 fragment 的键，不覆盖目标既有键
  for (const key of Object.keys(fragment)) {
    if (target[key] === undefined) {
      target[key] = fragment[key];
    }
  }
  // 保留目标原有格式：若原是 JSONC 则写回 JSON 也可被解析；统一写紧凑 JSON + 尾部换行
  writeText(destConfigPath, JSON.stringify(target, null, 2) + '\n');
  ok('配置已合并: ' + destConfigPath);
}

// ---------------------------------------------------------------- per-agent install

function agentHomeRoot(agentKey, agents, scope, prefix) {
  const cfg = agents.agents[agentKey];
  const home = os.homedir();
  const base = prefix || home;
  if (scope === 'project') {
    const cwd = process.cwd();
    let instructionsFile = path.join(cwd, 'AGENTS.md');
    // Cursor/Windsurf 项目级规则写入各自目录（AGENTS.md 对它们无效）
    if (cfg.instructionsFile && cfg.instructionsFile.includes('.cursor/rules/')) {
      instructionsFile = path.join(cwd, '.cursor/rules');
    } else if (cfg.instructionsFile && cfg.instructionsFile.includes('.windsurfrules')) {
      instructionsFile = path.join(cwd, '.codeium/windsurf/rules/.windsurfrules');
    }
    return {
      skillsDir: path.join(cwd, cfg.projectSkillsDir || '.opencode/skills'),
      commandsDir: cfg.projectCommandsDir ? path.join(cwd, cfg.projectCommandsDir) : null,
      agentsDir: cfg.projectAgentsDir ? path.join(cwd, cfg.projectAgentsDir) : null,
      instructionsFile: instructionsFile,
      configFile: null,
      root: cwd,
    };
  }
  return {
    skillsDir: path.join(base, cfg.skillsDir),
    commandsDir: cfg.commandsDir ? path.join(base, cfg.commandsDir) : null,
    agentsDir: cfg.agentsDir ? path.join(base, cfg.agentsDir) : null,
    instructionsFile: cfg.instructionsFile ? path.join(base, cfg.instructionsFile) : null,
    configFile: cfg.configFile ? path.join(base, cfg.configFile) : null,
    root: base,
  };
}

function installForAgent(agentKey, opts) {
  const agents = loadAgents();
  const cfg = agents.agents[agentKey];
  const { dryRun, scope, prefix, noVendor } = opts;

  log(`\n→ 安装到 ${cfg.label} (scope=${scope})`);

  // Codex: plugin 模式提示，不实际复制（官方机制更优）
  if (cfg.pluginMode) {
    info('Codex 使用官方 plugin 机制，本包仓库即为插件源。');
    log('  安装命令: ' + cfg.installHint.replace('<repo-url>', 'https://github.com/<owner>/fullstack-agent-skills.git'));
    log('  或在仓库克隆后执行: codex plugin marketplace add <本地仓库路径>');
    log('  使用: 在 Codex 会话中用 @skill-name 调用，如 @spec-driven-development');
    return;
  }

  const dirs = agentHomeRoot(agentKey, agents, scope, prefix);
  const sourceSkills = listSkillDirs(path.join(PKG_ROOT, 'skills'));

  if (!cfg.hasNativeSkills) {
    // Windsurf：无原生 skills 发现，把 skill 目录复制为 rules 子目录作为参考
    const clashes = checkConflict(dirs.skillsDir, sourceSkills);
    if (clashes.length) {
      warn(`目标 ${dirs.skillsDir} 已存在同名内容: ${clashes.join(', ')} (跳过复制，避免覆盖)`);
    } else if (!dryRun) {
      ensureDir(dirs.skillsDir);
      for (const n of sourceSkills) {
        copyDir(path.join(PKG_ROOT, 'skills', n), path.join(dirs.skillsDir, n));
      }
      ok('skills 参考目录已复制: ' + dirs.skillsDir + ' (' + sourceSkills.length + ')');
    }
  } else {
    // 冲突检查：仅当存在同名且非本包来源时才警告
    const clashes = checkConflict(dirs.skillsDir, sourceSkills);
    if (clashes.length) {
      warn(`目标 ${dirs.skillsDir} 已存在同名技能: ${clashes.join(', ')}。如非本包前次安装，存在冲突风险，建议先清理。`);
      log('  继续安装（同名将被本包覆盖）。如需中止请按 Ctrl+C。');
    }
    if (!dryRun) {
      ensureDir(dirs.skillsDir);
      for (const n of sourceSkills) {
        copyDir(path.join(PKG_ROOT, 'skills', n), path.join(dirs.skillsDir, n));
      }
      ok('skills 已复制: ' + dirs.skillsDir + ' (' + sourceSkills.length + ')');
    } else {
      info('dry-run: 将复制 ' + sourceSkills.length + ' 个技能 -> ' + dirs.skillsDir);
    }
  }

  // commands
  if (cfg.hasNativeCommands && cfg.commandsDir) {
    if (cfg.commandsDir.includes('workflows')) {
      // Windsurf workflows 目录
      if (!dryRun) {
        ensureDir(dirs.commandsDir);
        copyDir(path.join(PKG_ROOT, 'commands'), dirs.commandsDir);
        ok('workflows 已复制: ' + dirs.commandsDir);
      } else {
        info('dry-run: 将复制 commands -> ' + dirs.commandsDir);
      }
    } else if (!dryRun) {
      ensureDir(dirs.commandsDir);
      copyDir(path.join(PKG_ROOT, 'commands'), dirs.commandsDir);
      ok('commands 已复制: ' + dirs.commandsDir);
    } else {
      info('dry-run: 将复制 commands -> ' + dirs.commandsDir);
    }
  }

  // references（全部工具都要）
  const refsDir = path.join(dirs.root, 'references');
  if (!dryRun) {
    if (fs.existsSync(path.join(PKG_ROOT, 'references'))) {
      ensureDir(refsDir);
      copyDir(path.join(PKG_ROOT, 'references'), refsDir);
      ok('references 已复制: ' + refsDir);
    }
  } else {
    info('dry-run: 将复制 references -> ' + refsDir);
  }

  // personas（有原生 subagent 机制的工具：opencode / claude-code）
  installPersonas(agentKey, cfg, dirs, dryRun);

  // 指令片段（幂等追加）
  if (cfg.rulesFragment) {
    const fragPath = path.join(PKG_ROOT, cfg.rulesFragment);
    if (cfg.instructionsFile) {
      if (cfg.instructionsFile.includes('.cursor/rules/')) {
        // Cursor: 生成 rules 文件
        const ruleFile = path.join(dirs.instructionsFile, 'fullstack-agent-skills.mdc');
        if (!dryRun) {
          appendMarkedBlock(ruleFile, readText(fragPath), MARK_START, MARK_END);
          ok('Cursor 规则已写入: ' + ruleFile);
        } else {
          info('dry-run: 将写入 Cursor 规则: ' + ruleFile);
        }
      } else if (cfg.instructionsFile.includes('.windsurfrules')) {
        const ruleFile = dirs.instructionsFile;
        if (!dryRun) {
          appendMarkedBlock(ruleFile, readText(fragPath), MARK_START, MARK_END);
          ok('Windsurf 规则已写入: ' + ruleFile);
        } else {
          info('dry-run: 将写入 Windsurf 规则: ' + ruleFile);
        }
      } else if (!dryRun) {
        appendMarkedBlock(dirs.instructionsFile, readText(fragPath), MARK_START, MARK_END);
        ok('路由规则已追加: ' + dirs.instructionsFile);
      } else {
        info('dry-run: 将追加路由规则 -> ' + dirs.instructionsFile);
      }
    }
  }

  // opencode.json 配置合并
  if (cfg.configFile && cfg.configFragment) {
    const dest = path.join(dirs.root, cfg.configFile);
    const frag = path.join(PKG_ROOT, cfg.configFragment);
    mergeJsonConfig(dest, frag, dryRun);
  }

  // vendor（全局 scope 才拉；project scope 提示）
  if (scope === 'global' && !noVendor) {
    pullVendor(dirs.root, agents, dryRun);
  } else if (scope === 'project') {
    info('项目级安装跳过 vendor 拉取（global 安装才拉取）。');
  }

  log('完成: ' + cfg.label);
}

// ---------------------------------------------------------------- agent auto-detect

function detectAgent(agents) {
  const env = process.env;
  const cwd = process.cwd();
  const procs = (process.env._ || process.argv[1] || '').toLowerCase();
  const order = ['opencode', 'claude-code', 'codex', 'gemini', 'cursor', 'windsurf'];

  for (const key of order) {
    const cfg = agents.agents[key];
    // 1) 环境变量
    for (const v of cfg.detect.env || []) {
      if (env[v]) return key;
    }
    // 2) 进程名/argv
    if (procs.includes(key.replace('-', '')) || procs.includes(key)) return key;
    // 3) 当前目录特征
    for (const d of cfg.detect.dir || []) {
      if (fs.existsSync(path.join(cwd, d))) return key;
    }
  }
  return null;
}

function interactivePick(agents) {
  const keys = Object.keys(agents.agents);
  log('\n未检测到环境，请选择目标工具:');
  keys.forEach((k, i) => log(`  ${i + 1}) ${agents.agents[k].label} (${k})`));
  const rl = require('readline').createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => {
    rl.question('输入序号 [1]: ', ans => {
      rl.close();
      const idx = parseInt(ans || '1', 10) - 1;
      if (isNaN(idx) || idx < 0 || idx >= keys.length) { log('无效选择，默认 opencode'); resolve('opencode'); }
      else resolve(keys[idx]);
    });
  });
}

// ---------------------------------------------------------------- main

function printHelp() {
  log(`
fullstack-agent-skills 安装器 v${require(path.join(PKG_ROOT, 'package.json')).version || '1.0.0'}

用法:
  node cli/install.js [选项]

选项:
  --agent <名>      auto(默认) | opencode | claude-code | cursor | gemini | codex | windsurf
  --scope <范围>    global(默认) | project
  --prefix <目录>   自定义安装根目录（测试/临时用，global 时生效）
  --dry-run         只预览，不写入任何文件
  --no-vendor       跳过 vendor git 拉取
  --help            显示本帮助

示例:
  node cli/install.js                       # 自动检测环境并全局安装
  node cli/install.js --agent opencode      # 指定 opencode
  node cli/install.js --scope project       # 装到当前项目
  node cli/install.js --dry-run             # 预览
`);
}

async function main() {
  const argv = process.argv.slice(2);
  const opts = {
    agent: 'auto', scope: 'global', prefix: null, dryRun: false, noVendor: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--agent') opts.agent = argv[++i];
    else if (a === '--scope') opts.scope = argv[++i];
    else if (a === '--prefix') opts.prefix = argv[++i];
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--no-vendor') opts.noVendor = true;
    else if (a === '--help' || a === '-h') { printHelp(); return; }
    else { warn('未知参数: ' + a); printHelp(); return; }
  }

  if (opts.scope !== 'global' && opts.scope !== 'project') {
    warn('--scope 仅支持 global|project'); return;
  }
  if (!['auto', 'opencode', 'claude-code', 'cursor', 'gemini', 'codex', 'windsurf'].includes(opts.agent)) {
    warn('--agent 仅支持: auto|opencode|claude-code|cursor|gemini|codex|windsurf'); return;
  }

  const agents = loadAgents();

  let agentKey = opts.agent;
  if (agentKey === 'auto') {
    const detected = detectAgent(agents);
    if (detected) {
      info('场景感知: 检测到 ' + agents.agents[detected].label);
      agentKey = detected;
    } else {
      agentKey = await interactivePick(agents);
    }
  }

  if (opts.dryRun) {
    info('======== dry-run 模式：仅预览，不写入 ========');
  }

  installForAgent(agentKey, opts);

  if (opts.dryRun) {
    info('======== dry-run 结束 ========');
  } else {
    log('\n安装完成。重启你的 AI 工具即可生效。');
    log('卸载方法: 删除对应配置目录下 skills/commands/vendor/references 中本包内容，并删除带标记块的指令片段。');
  }
}

// 导出核心函数供测试（tests/install.test.js）与上层脚本复用
module.exports = {
  loadAgents,
  installForAgent,
  detectAgent,
  installPersonas,
  injectPersonaFrontmatter,
  stripMarkedBlock,
  appendMarkedBlock,
  parseJsonc,
  MARK_START,
  MARK_END,
};

if (require.main === module) {
  main().catch(e => { console.error('\x1b[31m[错误] ' + e.message + '\x1b[0m'); process.exit(1); });
}
