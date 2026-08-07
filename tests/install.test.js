'use strict';
/**
 * install.js 单元测试（node:test，零依赖）
 * 运行: node --test tests/
 */

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PKG_ROOT = path.resolve(__dirname, '..');
const inst = require(path.join(PKG_ROOT, 'cli', 'install.js'));

// 技能总数 = 上游快照 50 + 包自有 3（subagent-delegation / yagni-decision-ladder / frontend-requirement-interview）
const EXPECTED_SKILL_COUNT = 53;

let tmpRoot;
let tmpProj;

before(() => {
  tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fsk-test-'));
  tmpProj = fs.mkdtempSync(path.join(os.tmpdir(), 'fsk-proj-'));
});

after(() => {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
  fs.rmSync(tmpProj, { recursive: true, force: true });
});

function mkAgents() {
  return inst.loadAgents();
}

// ---------------------------------------------------------------- 标记块幂等

test('appendMarkedBlock: 首次追加写入标记块', () => {
  const f = path.join(tmpRoot, 'AGENTS.md');
  fs.writeFileSync(f, '# 项目规则\n');
  inst.appendMarkedBlock(f, '<!-- fullstack-agent-skills:start -->\nX\n<!-- fullstack-agent-skills:end -->\n', inst.MARK_START, inst.MARK_END);
  const content = fs.readFileSync(f, 'utf8');
  assert.ok(content.includes(inst.MARK_START));
  assert.ok(content.includes('# 项目规则'));
});

test('appendMarkedBlock: 二次追加不重复（幂等）', () => {
  const f = path.join(tmpRoot, 'AGENTS2.md');
  fs.writeFileSync(f, '');
  const block = '<!-- fullstack-agent-skills:start -->\nX\n<!-- fullstack-agent-skills:end -->\n';
  inst.appendMarkedBlock(f, block, inst.MARK_START, inst.MARK_END);
  inst.appendMarkedBlock(f, block, inst.MARK_START, inst.MARK_END);
  const count = (fs.readFileSync(f, 'utf8').match(/fullstack-agent-skills:start/g) || []).length;
  assert.strictEqual(count, 1);
});

// ---------------------------------------------------------------- JSONC 解析

test('parseJsonc: 解析带注释的配置并保留既有键', () => {
  const raw = '{// provider 注释\n"provider": {"demo": {"npm": "@ai-sdk/x"}},\n"instructions": ["existing.md"]}';
  const obj = inst.parseJsonc(raw);
  assert.strictEqual(obj.provider.demo.npm, '@ai-sdk/x');
  assert.deepStrictEqual(obj.instructions, ['existing.md']);
});

test('parseJsonc: 不误伤 URL 中的 //', () => {
  const raw = '{"url": "https://example.com/x"}';
  const obj = inst.parseJsonc(raw);
  assert.strictEqual(obj.url, 'https://example.com/x');
});

// ---------------------------------------------------------------- 全局安装（opencode）

test('global 安装: opencode 技能/命令/引用/规则/配置齐全', () => {
  const agents = mkAgents();
  const opts = { dryRun: false, scope: 'global', prefix: tmpRoot, noVendor: true };
  inst.installForAgent('opencode', opts);

  const skills = path.join(tmpRoot, '.config/opencode/skills');
  const commands = path.join(tmpRoot, '.config/opencode/commands');
  const refs = path.join(tmpRoot, 'references');
  const agentsMd = path.join(tmpRoot, '.config/opencode/AGENTS.md');
  const config = path.join(tmpRoot, '.config/opencode/opencode.json');

  assert.strictEqual(fs.readdirSync(skills).length, EXPECTED_SKILL_COUNT, `${EXPECTED_SKILL_COUNT} skills`);
  assert.strictEqual(fs.readdirSync(commands).filter(f => f.endsWith('.md')).length, 13, '13 commands');
  assert.strictEqual(fs.readdirSync(refs).length, 11, '11 references');
  assert.ok(fs.readFileSync(agentsMd, 'utf8').includes(inst.MARK_START), '规则已写入');
  const cfg = JSON.parse(fs.readFileSync(config, 'utf8'));
  assert.ok(cfg.permission.external_directory['~/.config/opencode/**'] === 'allow', 'permission 已合并');
});

test('global 安装: opencode personas 复制并注入 subagent+read-only frontmatter', () => {
  const agents = mkAgents();
  const opts = { dryRun: false, scope: 'global', prefix: tmpRoot, noVendor: true };
  inst.installForAgent('opencode', opts);

  const agentsDir = path.join(tmpRoot, '.config/opencode/agents');
  const files = fs.readdirSync(agentsDir).filter(f => f.endsWith('.md'));
  assert.strictEqual(files.length, 4, '4 个 persona');
  for (const f of files) {
    const content = fs.readFileSync(path.join(agentsDir, f), 'utf8');
    assert.ok(content.includes('mode: subagent'), `${f} 应注入 mode: subagent`);
    assert.ok(content.includes('permission:'), `${f} 应注入 permission（read-only）`);
    assert.ok(!/^name:\s*\S+/m.test(content), `${f} opencode 应剥离 name 键（用文件名作 agent 名）`);
    assert.ok(content.includes('edit: deny') && content.includes('bash: deny'), `${f} 应注入 read-only 值`);
  }
});

test('global 安装: claude personas 原样复制（不注入 opencode frontmatter）', () => {
  const agents = mkAgents();
  const opts = { dryRun: false, scope: 'global', prefix: tmpRoot, noVendor: true };
  inst.installForAgent('claude-code', opts);

  const agentsDir = path.join(tmpRoot, '.claude/agents');
  const files = fs.readdirSync(agentsDir).filter(f => f.endsWith('.md'));
  assert.strictEqual(files.length, 4, '4 个 persona');
  const sample = fs.readFileSync(path.join(agentsDir, 'code-reviewer.md'), 'utf8');
  assert.ok(!sample.includes('mode: subagent'), 'claude persona 不应注入 opencode frontmatter');
  assert.ok(sample.includes('name: code-reviewer'), '应保留原 frontmatter');
});

test('global 安装: dry-run 不写 personas', () => {
  const agents = mkAgents();
  const prefix = path.join(tmpRoot, 'dryrun');
  const opts = { dryRun: true, scope: 'global', prefix, noVendor: true };
  inst.installForAgent('opencode', opts);
  assert.ok(!fs.existsSync(path.join(prefix, '.config/opencode/agents')), 'dry-run 不应创建 agents 目录');
});

test('global 重装: 幂等（不重复追加规则、覆盖技能）', () => {
  const agents = mkAgents();
  const opts = { dryRun: false, scope: 'global', prefix: tmpRoot, noVendor: true };
  inst.installForAgent('opencode', opts);
  inst.installForAgent('opencode', opts);

  const agentsMd = path.join(tmpRoot, '.config/opencode/AGENTS.md');
  const count = (fs.readFileSync(agentsMd, 'utf8').match(/fullstack-agent-skills:start/g) || []).length;
  assert.strictEqual(count, 1, '标记块仅 1 个');
  assert.strictEqual(fs.readdirSync(path.join(tmpRoot, '.config/opencode/skills')).length, EXPECTED_SKILL_COUNT);
});

// ---------------------------------------------------------------- 项目级安装

test('project 安装: 规则写入项目根 AGENTS.md（修复回归）', () => {
  const agents = mkAgents();
  const cwd = process.cwd();
  process.chdir(tmpProj);
  try {
    const opts = { dryRun: false, scope: 'project', prefix: null, noVendor: true };
    inst.installForAgent('opencode', opts);

    assert.ok(fs.existsSync(path.join(tmpProj, '.opencode/skills')), '项目 skills');
    assert.ok(fs.existsSync(path.join(tmpProj, '.opencode/commands')), '项目 commands');
    const agentsMd = path.join(tmpProj, 'AGENTS.md');
    assert.ok(fs.existsSync(agentsMd), '项目 AGENTS.md 已创建');
    assert.ok(fs.readFileSync(agentsMd, 'utf8').includes(inst.MARK_START), '规则已写入项目 AGENTS.md');
  } finally {
    process.chdir(cwd);
  }
});

// ---------------------------------------------------------------- dry-run

test('dry-run: 不写任何文件', () => {
  const agents = mkAgents();
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'fsk-dry-'));
  try {
    const opts = { dryRun: true, scope: 'global', prefix: empty, noVendor: true };
    inst.installForAgent('opencode', opts);
    const entries = fs.readdirSync(empty);
    assert.strictEqual(entries.length, 0, 'dry-run 后目录应为空');
  } finally {
    fs.rmSync(empty, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------- 冲突检测（经由全局安装逻辑）

test('六工具映射表完整', () => {
  const agents = mkAgents();
  const keys = Object.keys(agents.agents);
  assert.deepStrictEqual(keys.sort(), ['claude-code', 'codex', 'cursor', 'gemini', 'opencode', 'windsurf']);
  for (const k of keys) {
    assert.ok(agents.agents[k].label, k + ' 有 label');
    assert.ok(agents.agents[k].skillsDir, k + ' 有 skillsDir');
  }
  assert.strictEqual(agents.vendors.length, 3, '3 个 vendor（ux-ui / superpowers / ponytail）');
});
