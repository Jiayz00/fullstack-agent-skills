'use strict';
/**
 * 回归测试：opencode todo 适配
 * Bug：技能使用 "create a todo" 等抽象指令，opencode 侧边栏不更新。
 * 根因：config/agents-rules.md 未声明 "todo 抽象指令 → todowrite 工具" 映射。
 * 复现：安装后生成的 AGENTS.md 片段必须包含该映射，否则 agent 不会调用 todowrite。
 */

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const PKG_ROOT = path.resolve(__dirname, '..');
const RULES = path.join(PKG_ROOT, 'config', 'agents-rules.md');

test('agents-rules.md 必须声明 opencode todo → todowrite 工具映射', () => {
  const content = fs.readFileSync(RULES, 'utf8');
  assert.ok(
    content.includes('todowrite'),
    '必须包含 todowrite 工具名（opencode 原生 todo 侧边栏工具）'
  );
  assert.ok(
    content.includes('todo'),
    '必须提及技能中的 todo 抽象指令'
  );
});

test('映射规则必须说明"实时更新"语义（完成/状态变化即同步）', () => {
  const content = fs.readFileSync(RULES, 'utf8');
  assert.ok(
    /(实时|立即|每.*(完成|更新)|状态.*(更新|同步)|同步)/.test(content),
    '必须包含实时更新/同步语义，否则 agent 不会在任务推进中更新侧边栏'
  );
});

test('映射规则应覆盖"创建/更新/标记完成"三类操作', () => {
  const content = fs.readFileSync(RULES, 'utf8');
  assert.ok(/创建/.test(content) && /完成/.test(content),
    '必须覆盖创建与标记完成语义');
});

test('映射规则应包含压缩恢复语义（防上下文丢失后侧边栏失联）', () => {
  const content = fs.readFileSync(RULES, 'utf8');
  assert.ok(/压缩/.test(content) && /重建/.test(content),
    '必须包含压缩后重建 todo 列表的语义');
});

test('映射规则应包含 todo-first 硬门禁语义（每可独立验证单元结束即更新，禁止攒批）', () => {
  const content = fs.readFileSync(RULES, 'utf8');
  assert.ok(/todo-first/.test(content) && /未更新侧边栏，不得开始下一步/.test(content),
    '必须包含 todo-first 硬门禁与禁止攒批语义');
});
