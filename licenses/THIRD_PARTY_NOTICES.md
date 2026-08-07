# THIRD PARTY NOTICES

本包（fullstack-agent-skills）整合了以下开源项目的技能与内容。所有上游内容均保留其原始作者版权与许可证要求。

本包由维护者**单独维护**：在保留上游署名（MIT/Apache 2.0）的前提下，基于上游内容直接增强与整合（可能改动/扩展上游技能正文），可能与上游版本不同步，请以本仓库为准。

---

## 1. addyosmani/agent-skills

- **来源**: https://github.com/addyosmani/agent-skills
- **作者**: Addy Osmani, Federico Bartoli, Joan León
- **许可证**: MIT
- **收录内容**: 六阶段全流程 skills（`skills/` 中无前缀 24 个）、references 检查清单（`references/`）、4 个专项审查 personas（`agents/`，原样）、24 个评价用例（`evals/cases/`，原样）、4 份文档（`docs/agents.md`、`docs/adoption-guide.md`、`docs/skill-anatomy.md`、`docs/comparison.md`，均加本地化说明）
- **版权**: Copyright (c) 2025 Addy Osmani
- **备注**: `scripts/validate-skills.js`、`scripts/run-evals.js`、`references/review-convergence.md`、`references/traceability.md` 为本包自研文件（不属上游，MIT 归本包）；`docs/UPSTREAM-SNAPSHOT.md` 为本包维护的上游快照记录。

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
- **收录内容**: `design-*`、`a11y-*`、`apply-*` 等 16 个 skills（`skills/`）；完整 kit（tokens / components / design-systems / accessibility / taste / frameworks / scripts 等）在安装时由安装器从上游拉取至 `vendor/ux-ui-agent-skills/`，不在本仓库内重复存储。

## 4. obra/superpowers

- **来源**: https://github.com/obra/superpowers
- **作者**: Jesse Vincent (obra) / Prime Radiant
- **许可证**: MIT
- **收录内容**: 方法论被吸收进本包自有技能 `subagent-delegation`（自包含内联，见 `skills/subagent-delegation/SKILL.md`，含来源署名）；完整技能仍在安装时由安装器拉取至 `vendor/superpowers/`，仅作深度参考（worktree/ledger/修复循环细节），不作为独立活跃技能、不进入自动路由。
- **版权**: Copyright (c) 2025 Jesse Vincent

## 5. DietrichGebert/ponytail

- **来源**: https://github.com/DietrichGebert/ponytail
- **作者**: DietrichGebert
- **许可证**: MIT
- **收录内容**: YAGNI 决策阶梯方法论被吸收进本包自有技能 `yagni-decision-ladder`（重写裁剪，见 `skills/yagni-decision-ladder/SKILL.md`，含来源署名）；完整规则集仍在安装时由安装器拉取至 `vendor/ponytail/`，仅作深度参考，不作为独立活跃技能、不进入自动路由。
- **版权**: Copyright (c) DietrichGebert

## 6. Nutlope/hallmark

- **来源**: https://github.com/Nutlope/hallmark
- **作者**: Hassan El Mghari（Nutlope），由 Together AI 支持
- **许可证**: MIT
- **收录内容**: 反 AI 味 slop-test 门禁与宏结构多样性方法论被吸收进 `references/anti-slop-checklist.md`（合并去重，主体为 kit 未覆盖门禁，个别 `extends kit` 标注）与 `references/macrostructures.md`（21 种宏结构 + 轮换规则）；`study` 工作流（URL/截图双模式 DNA 提取、诊断先行、design.md 导出、拒绝层）被吸收进 `skills/image-to-code/SKILL.md`；宏结构轮换/结构指纹替换吸收进 `skills/redesign/SKILL.md`、`skills/design-review/SKILL.md` 等。保留上游署名。
- **版权**: Copyright (c) Hassan El Mghari

## 7. pbakaus/impeccable

- **来源**: https://github.com/pbakaus/impeccable
- **作者**: Paul Bakaus
- **许可证**: **Apache License 2.0**（注意：非 MIT。见下方许可证全文区说明）
- **收录内容**: 59 条确定性 detector 规则中的反 AI 味门禁被吸收进 `references/anti-slop-checklist.md`（合并去重，含 advisory 分级、豁免逃生阀、`npx impeccable detect` 外部工具对接说明）；四 register（Persuade/Operate/Read/Experience）吸收进 `skills/frontend-requirement-interview/SKILL.md`；craft-floor verify/refuse 双清单、pre-emit 6 轴自审、有界验证吸收进 `skills/design-review/SKILL.md`；DESIGN.md 便携设计契约（YAML 色板/字号阶梯/圆角/组件）吸收进 `skills/design-tokens/SKILL.md`；UI 动画性能与设计系统 runtime 成本增量吸收进 `skills/performance-optimization/SKILL.md`（`performance` 技能废弃合并）。保留上游署名。
- **版权**: Copyright 2025 Paul Bakaus
- **备注**: 本包仅吸收其方法论/规则文本（重写裁剪），未分发其 CLI/hook/扩展代码。引用其 Apache 2.0 时保留 NOTICE 署名要求。

---

## 许可证全文

各上游项目的许可证全文请见其仓库内 LICENSE 文件：

- https://github.com/addyosmani/agent-skills/blob/main/LICENSE
- https://github.com/iZiTTMarvin/BuildRail/blob/main/LICENSE
- https://github.com/plugin87/ux-ui-agent-skills (package.json 声明)
- https://github.com/obra/superpowers/blob/main/LICENSE
- https://github.com/DietrichGebert/ponytail/blob/main/LICENSE
- https://github.com/Nutlope/hallmark/blob/main/LICENSE（MIT）
- https://github.com/pbakaus/impeccable/blob/main/LICENSE（**Apache License 2.0**，含 NOTICE.md）

> **注意**：本包自身为 MIT；上游来源中仅 Impeccable 为 Apache 2.0。本包对其采用"方法论吸收重写"（规则清单、工作流、契约格式），未分发其代码/CLI/hook/扩展二进制；吸收文本按 Apache 2.0 保留署名与出处声明。
