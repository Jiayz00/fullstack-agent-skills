# THIRD PARTY NOTICES

本包（fullstack-agent-skills）整合了以下开源项目的技能与内容。所有上游内容均保留其原始作者版权与许可证要求。

本包内容可能**落后于上游版本**，请以各上游仓库为准。

---

## 1. addyosmani/agent-skills

- **来源**: https://github.com/addyosmani/agent-skills
- **作者**: Addy Osmani, Federico Bartoli, Joan León
- **许可证**: MIT
- **收录内容**: 六阶段全流程 skills（`skills/` 中无前缀 24 个）、references 检查清单（`references/`）
- **版权**: Copyright (c) 2025 Addy Osmani

## 2. iZiTTMarvin/BuildRail

- **来源**: https://github.com/iZiTTMarvin/BuildRail
- **作者**: BuildRail Contributors
- **许可证**: MIT
- **收录内容**: `br-*` 系列 skills 与 commands（`skills/`、`commands/`）
- **版权**: Copyright (c) BuildRail Contributors
- **备注**: 本包引用了其安装器模式（`cli/buildrail.js` 的纯 fs 复制方案），并在 README 中致意。

## 3. plugin87/ux-ui-agent-skills

- **来源**: https://github.com/plugin87/ux-ui-agent-skills
- **作者**: plugin87
- **许可证**: MIT（**注意：上游仓库根目录无 LICENSE 正文文件，仅在 package.json 中声明 `"license": "MIT"`。本包按其声明记录为 MIT。**）
- **收录内容**: `design-*`、`a11y-*`、`apply-*` 等 17 个 skills（`skills/`）；完整 kit（tokens / components / design-systems / accessibility / taste / frameworks / scripts 等）在安装时由安装器从上游拉取至 `vendor/ux-ui-agent-skills/`，不在本仓库内重复存储。

## 4. obra/superpowers

- **来源**: https://github.com/obra/superpowers
- **作者**: Jesse Vincent (obra) / Prime Radiant
- **许可证**: MIT
- **收录内容**: 仅作为方法论参考（git worktree 隔离、subagent 驱动开发等），安装时由安装器拉取至 `vendor/superpowers/`，**不注册为活跃技能、不进入自动路由**。
- **版权**: Copyright (c) 2025 Jesse Vincent

---

## 许可证全文

各上游项目的 MIT 许可证全文请见其仓库内 LICENSE 文件：

- https://github.com/addyosmani/agent-skills/blob/main/LICENSE
- https://github.com/iZiTTMarvin/BuildRail/blob/main/LICENSE
- https://github.com/plugin87/ux-ui-agent-skills (package.json 声明)
- https://github.com/obra/superpowers/blob/main/LICENSE
