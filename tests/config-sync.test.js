'use strict';
/**
 * config-sync.test.js — 技能包配置一致性测试（node:test，零依赖）
 * 运行: node --test tests/
 *
 * 校验：
 *   1. 本包自有技能（subagent-delegation / yagni-decision-ladder / frontend-requirement-interview）存在且 frontmatter 合法
 *   2. 技能目录扫描（镜像 install.js listSkillDirs 逻辑）可发现自有技能且无重名
 *   3. 5 个含路由的 config 变体均含各自有技能引用 + 轻量常驻标记 + 前端澄清常驻行 + 冲突审查常驻行 + ponytail 回退行（opencode.json 无路由内容）
 *   4. opencode.json 保持不动（不含任何自有技能名 / 前端澄清标记）
 *   5. cli/install.js 未被本次改动修改（不改安装器约束）
 */

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PKG_ROOT = path.resolve(__dirname, '..');

// 本包自有技能（由本包维护，非上游快照）。
// 契约：包自有技能 frontmatter 必须含 name==目录名（上游快照如 br-ship 无此约束）。
// 新增包自有技能时必须：①加入本数组 ②同步 5 个 config 路由变体 ③更新 install.test.js 技能数。
const PACKAGE_OWNED_SKILLS = ['subagent-delegation', 'yagni-decision-ladder', 'frontend-requirement-interview'];

// 上游快照技能基线（24 addyosmani + 10 BuildRail + 16 ux-ui），用于总数反向往校验
// 注：ux-ui 原 17，已废弃 performance（其 UI 增量并入 performance-optimization）→ 16
const UPSTREAM_SNAPSHOT_COUNT = 50;

// 轻量常驻规则在 config 变体中的稳定标记
const ALWAYS_ON_MARKER = '最小化决策阶梯';

// 前端需求澄清常驻行在 config 变体中的稳定标记（选词唯一，防与既有文本碰撞）
const FRONTEND_CLARIFY_MARKER = '改前端/UI 且需求含糊';

// 冲突审查常驻行在 config 变体中的稳定标记（选词唯一，防与既有文本碰撞）
const CONFLICT_REVIEW_MARKER = '动手实现前先过冲突审查';

// 反 AI 味清单常驻行在 config 变体中的稳定标记（选词唯一）
const ANTISLOP_MARKER = '反 AI 味清单';

// REVIEW 阶段多轮复检在 config 变体中的稳定标记（选词唯一）
const REVIEW_MULTIROUND_MARKER = '多轮复检';

// 代码审查多轮契约字段（br-review 契约源含全部；四端均引用 review 契约防掉链）
const REVIEW_CONTRACT_FIELDS = ['review.rounds', 'aggregated_issues', 'unresolved'];
const REVIEW_CONTRACT_SOURCE = 'skills/br-review/SKILL.md';
const REVIEW_CONTRACT_FILES = [
  'commands/run.md',
  'skills/br-review/SKILL.md',
  'commands/br-status.md',
  'skills/br-ship/SKILL.md',
];

// 5 个含路由的 config 变体（opencode.json 无路由内容，保持不动）
const ROUTING_VARIANTS = [
  'config/agents-rules.md',
  'config/claude.md',
  'config/gemini.md',
  'config/windsurf-rules.md',
  'config/cursor-rule.mdc',
];
const OPENCODE_JSON = 'config/opencode.json';

/** 目录扫描（镜像 install.js 的 listSkillDirs：目录内含 SKILL.md 视为技能） */
function scanSkillDirs(skillsRoot) {
  if (!fs.existsSync(skillsRoot)) return [];
  return fs.readdirSync(skillsRoot, { withFileTypes: true })
    .filter(e => e.isDirectory() && fs.existsSync(path.join(skillsRoot, e.name, 'SKILL.md')))
    .map(e => e.name);
}

/** 读取 frontmatter（首对 --- 之间的文本；剥离 BOM 防误解析） */
function readFrontmatter(file) {
  let content = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? m[1] : '';
}

function isGitRepo() {
  try {
    execSync('git rev-parse --is-inside-work-tree', { cwd: PKG_ROOT, stdio: 'ignore' });
    return true;
  } catch (e) {
    return false;
  }
}

/** git 仓库是否有首个提交（空仓库 HEAD 不存在时，git diff HEAD 会失败） */
function hasHeadCommit() {
  try {
    execSync('git rev-parse --verify --quiet HEAD', { cwd: PKG_ROOT, stdio: 'ignore' });
    return true;
  } catch (e) {
    return false;
  }
}

/** 返回 true 表示 install.js 被改动、未被 git 跟踪或 git 不可用 */
function installJsHasUncommittedChanges() {
  try {
    execSync('git ls-files --error-unmatch cli/install.js', { cwd: PKG_ROOT, stdio: 'ignore' });
    execSync('git diff --quiet HEAD -- cli/install.js', { cwd: PKG_ROOT, stdio: 'ignore' });
    return false;
  } catch (e) {
    return true;
  }
}

for (const skill of PACKAGE_OWNED_SKILLS) {
  const skillFile = path.join(PKG_ROOT, 'skills', skill, 'SKILL.md');

  test(`config-sync: 自有技能 ${skill} 的 SKILL.md 存在且 frontmatter 合法`, () => {
    assert.ok(fs.existsSync(skillFile), `缺少 ${skillFile}`);
    const fm = readFrontmatter(skillFile);
    assert.match(fm, new RegExp(`^name:\\s*${skill}\\s*$`, 'm'), 'name 必须为全小写连字符且与目录一致');
    assert.match(fm, /^description:\s*\S+/m, 'description 必须存在且非空');
  });

  test(`config-sync: 技能目录扫描发现 ${skill} 且无重名`, () => {
    const skills = scanSkillDirs(path.join(PKG_ROOT, 'skills'));
    assert.ok(skills.includes(skill), `目录扫描应发现 ${skill}`);
    const dup = skills.filter(n => n === skill);
    assert.strictEqual(dup.length, 1, '技能名不应重复');
  });

  test(`config-sync: 5 个路由 config 变体均含 ${skill} 引用`, () => {
    for (const rel of ROUTING_VARIANTS) {
      const file = path.join(PKG_ROOT, rel);
      assert.ok(fs.existsSync(file), `缺少 ${rel}`);
      const content = fs.readFileSync(file, 'utf8');
      assert.ok(content.includes(skill), `${rel} 应含 ${skill} 引用`);
    }
  });
}

test('config-sync: 轻量常驻标记存在于 5 个路由 config 变体', () => {
  for (const rel of ROUTING_VARIANTS) {
    const file = path.join(PKG_ROOT, rel);
    assert.ok(fs.existsSync(file), `缺少 ${rel}`);
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(content.includes(ALWAYS_ON_MARKER), `${rel} 应含轻量常驻标记「${ALWAYS_ON_MARKER}」`);
  }
});

test('config-sync: 前端澄清常驻行存在于 5 个路由 config 变体且 opencode.json 不含', () => {
  for (const rel of ROUTING_VARIANTS) {
    const file = path.join(PKG_ROOT, rel);
    assert.ok(fs.existsSync(file), `缺少 ${rel}`);
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(content.includes(FRONTEND_CLARIFY_MARKER), `${rel} 应含前端澄清常驻行「${FRONTEND_CLARIFY_MARKER}」`);
  }
  const oc = fs.readFileSync(path.join(PKG_ROOT, OPENCODE_JSON), 'utf8');
  assert.ok(!oc.includes(FRONTEND_CLARIFY_MARKER), `opencode.json 不应含前端澄清常驻行（无路由内容）`);
});

test('config-sync: 冲突审查常驻行存在于 5 个路由 config 变体且 opencode.json 不含', () => {
  for (const rel of ROUTING_VARIANTS) {
    const file = path.join(PKG_ROOT, rel);
    assert.ok(fs.existsSync(file), `缺少 ${rel}`);
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(content.includes(CONFLICT_REVIEW_MARKER), `${rel} 应含冲突审查常驻行「${CONFLICT_REVIEW_MARKER}」`);
  }
  const oc = fs.readFileSync(path.join(PKG_ROOT, OPENCODE_JSON), 'utf8');
  assert.ok(!oc.includes(CONFLICT_REVIEW_MARKER), `opencode.json 不应含冲突审查常驻行（无路由内容）`);
});

test('config-sync: 反 AI 味清单常驻行存在于 5 个路由 config 变体且 opencode.json 不含', () => {
  for (const rel of ROUTING_VARIANTS) {
    const file = path.join(PKG_ROOT, rel);
    assert.ok(fs.existsSync(file), `缺少 ${rel}`);
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(content.includes(ANTISLOP_MARKER), `${rel} 应含反 AI 味清单常驻行「${ANTISLOP_MARKER}」`);
    assert.ok(content.includes('anti-slop-checklist.md'), `${rel} 应引用 anti-slop-checklist.md`);
  }
  const oc = fs.readFileSync(path.join(PKG_ROOT, OPENCODE_JSON), 'utf8');
  assert.ok(!oc.includes(ANTISLOP_MARKER), `opencode.json 不应含反 AI 味清单常驻行（无路由内容）`);
});

test('config-sync: 反 AI 味清单参考文件存在', () => {
  const file = path.join(PKG_ROOT, 'references', 'anti-slop-checklist.md');
  assert.ok(fs.existsSync(file), `缺少 ${file}`);
  const content = fs.readFileSync(file, 'utf8');
  for (const rule of ['反 AI 味', '诚实', '伪 chrome', 'token', '宏结构']) {
    assert.ok(content.includes(rule), `${file} 应含「${rule}」`);
  }
});

test('config-sync: REVIEW 多轮复检标记存在于 5 个路由 config 变体且 opencode.json 不含', () => {
  for (const rel of ROUTING_VARIANTS) {
    const file = path.join(PKG_ROOT, rel);
    assert.ok(fs.existsSync(file), `缺少 ${rel}`);
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(content.includes(REVIEW_MULTIROUND_MARKER), `${rel} 应含多轮复检标记「${REVIEW_MULTIROUND_MARKER}」`);
  }
  const oc = fs.readFileSync(path.join(PKG_ROOT, OPENCODE_JSON), 'utf8');
  assert.ok(!oc.includes(REVIEW_MULTIROUND_MARKER), `opencode.json 不应含多轮复检标记（无路由内容）`);
});

test('config-sync: br-review 契约源含全部多轮字段', () => {
  const file = path.join(PKG_ROOT, REVIEW_CONTRACT_SOURCE);
  assert.ok(fs.existsSync(file), `缺少 ${REVIEW_CONTRACT_SOURCE}`);
  const content = fs.readFileSync(file, 'utf8');
  for (const field of REVIEW_CONTRACT_FIELDS) {
    assert.ok(content.includes(field), `${REVIEW_CONTRACT_SOURCE} 应含契约字段 ${field}`);
  }
});

test('config-sync: 代码审查契约四端均引用 review（防消费端掉链）', () => {
  for (const rel of REVIEW_CONTRACT_FILES) {
    const file = path.join(PKG_ROOT, rel);
    assert.ok(fs.existsSync(file), `缺少 ${rel}`);
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(content.includes('review'), `${rel} 应引用 review 契约`);
  }
});

test('config-sync: 5 个路由 config 变体均含 ponytail vendor 回退行', () => {
  for (const rel of ROUTING_VARIANTS) {
    const file = path.join(PKG_ROOT, rel);
    assert.ok(fs.existsSync(file), `缺少 ${rel}`);
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(content.includes('ponytail'), `${rel} 应含 ponytail 回退行`);
  }
});

test('config-sync: opencode.json 无路由内容保持不动（不含任何自有技能名）', () => {
  const file = path.join(PKG_ROOT, OPENCODE_JSON);
  assert.ok(fs.existsSync(file), `缺少 ${OPENCODE_JSON}`);
  const content = fs.readFileSync(file, 'utf8');
  for (const skill of PACKAGE_OWNED_SKILLS) {
    assert.ok(!content.includes(skill), `opencode.json 不应含 ${skill}（无路由内容）`);
  }
});

test('config-sync: 技能总数 = 上游快照 50 + 包自有技能数（防漏注册反向往校验）', () => {
  const skills = scanSkillDirs(path.join(PKG_ROOT, 'skills'));
  const expected = UPSTREAM_SNAPSHOT_COUNT + PACKAGE_OWNED_SKILLS.length;
  assert.strictEqual(
    skills.length,
    expected,
    `技能总数应为 ${expected}（上游 ${UPSTREAM_SNAPSHOT_COUNT} + 包自有 ${PACKAGE_OWNED_SKILLS.length}）；` +
      '新增包自有技能必须加入 PACKAGE_OWNED_SKILLS 并同步 config，否则此处失败'
  );
  for (const skill of PACKAGE_OWNED_SKILLS) {
    assert.ok(skills.includes(skill), `包自有技能 ${skill} 应存在于技能目录`);
  }
});

test('config-sync: cli/install.js 未被改动（不改安装器约束）', { skip: !isGitRepo() || !hasHeadCommit() }, () => {
  assert.strictEqual(installJsHasUncommittedChanges(), false, '本需求不应改动 cli/install.js');
});
