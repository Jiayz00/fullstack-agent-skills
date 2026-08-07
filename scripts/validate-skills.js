#!/usr/bin/env node
/**
 * validate-skills.js — 轻量结构校验（仅 24 个 addyosmani 技能）
 * 校验技能集 = evals/cases/*.json 的 skill_name（上游引入的主干技能，非全 53 技能）。
 * 检查项：SKILL.md 存在、frontmatter 含 name==目录名、description 非空。
 * 零依赖，Node >=16.7。退出码非 0 表示失败（供 CI 门禁）。
 *
 * 用法: node scripts/validate-skills.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const PKG_ROOT = path.resolve(__dirname, '..');
const CASES_DIR = path.join(PKG_ROOT, 'evals', 'cases');
const SKILLS_DIR = path.join(PKG_ROOT, 'skills');

/** 从 evals/cases 推导受校验技能集（单一来源，与 run-evals 语料一致） */
function listTargetSkills() {
  if (!fs.existsSync(CASES_DIR)) return [];
  return fs.readdirSync(CASES_DIR)
    .filter(f => f.endsWith('.json'))
    .map(f => {
      try { return JSON.parse(fs.readFileSync(path.join(CASES_DIR, f), 'utf8')).skill_name; }
      catch (e) { return null; }
    })
    .filter(Boolean);
}

/** 读取 frontmatter 描述（剥离 BOM 防误解析） */
function readFrontmatter(file) {
  const content = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? m[1] : '';
}

function main() {
  const skills = listTargetSkills();
  if (!skills.length) {
    console.error('[validate-skills] 未找到 evals/cases/*.json，跳过。');
    process.exit(1);
  }

  const errors = [];
  const seen = new Set();
  for (const name of skills) {
    if (seen.has(name)) { errors.push(`重复技能名: ${name}（case 文件重复）`); continue; }
    seen.add(name);

    const skillFile = path.join(SKILLS_DIR, name, 'SKILL.md');
    if (!fs.existsSync(skillFile)) {
      errors.push(`缺少技能文件: skills/${name}/SKILL.md`);
      continue;
    }
    const fm = readFrontmatter(skillFile);
    if (!new RegExp(`^name:\\s*${name}\\s*$`, 'm').test(fm)) {
      errors.push(`frontmatter name 与目录不一致: ${name}`);
    }
    if (!/^description:\s*\S+/m.test(fm)) {
      errors.push(`frontmatter description 缺失或为空: ${name}`);
    }
  }

  const allSkills = fs.existsSync(SKILLS_DIR)
    ? fs.readdirSync(SKILLS_DIR, { withFileTypes: true })
        .filter(e => e.isDirectory() && fs.existsSync(path.join(SKILLS_DIR, e.name, 'SKILL.md')))
        .map(e => e.name)
    : [];
  const unvalidated = allSkills.filter(n => !seen.has(n));
  console.log(`[validate-skills] 校验 ${skills.length} 个 addyosmani 技能（共 ${allSkills.length} 个技能，其余 ${unvalidated.length} 个为 BuildRail/ux-ui/包自有，不在此白名单内）`);

  if (errors.length) {
    for (const e of errors) console.error('  ✗ ' + e);
    console.error(`[validate-skills] FAIL: ${errors.length} 个错误`);
    process.exit(1);
  }
  console.log('[validate-skills] PASS');
}

if (require.main === module) main();
