<!-- fullstack-agent-skills:start -->

# 全栈开发工作流路由（由 fullstack-agent-skills 安装器写入）

Windsurf 无原生 skills 发现机制，本包将核心路由规则作为全局 rules 提供。技能内容存于 `<config-dir>/rules/` 下的 skill 目录（作为参考），关键路径映射：

| 技能内引用 | 实际位置 |
|---|---|
| addosmani 的 `references/*.md` | `<config-dir>/references/` |
| ux-ui 的 `tokens/`、`CLAUDE.md`、`scripts/` 等 | `<config-dir>/vendor/ux-ui-agent-skills/` |
| BuildRail 的 `shared/` | 不包含，按契约内联执行 |
| superpowers 方法论 | `<config-dir>/vendor/superpowers/skills/`（已被吸收进 `subagent-delegation` 技能，仅深度参考） |
| ponytail 规则集 | `<config-dir>/vendor/ponytail/`（已被吸收进 `yagni-decision-ladder` 技能，仅深度参考） |

主路由映射：DEFINE→`spec-driven-development`（改前端/UI 且需求含糊先 `frontend-requirement-interview` 现状盘点+十维澄清，明确后再进入）；PLAN→`planning-and-task-breakdown`；BUILD→`incremental-implementation`+`test-driven-development`+`subagent-delegation`（计划执行时模型自主决定是否派发子代理，Windsurf 无原生子代理则降级为顺序执行）+`yagni-decision-ladder`（写代码前过最小化决策阶梯）；VERIFY→`debugging-and-error-recovery`；REVIEW→`code-review-and-quality`；SHIP→`shipping-and-launch`。

唯一自动路由为 addyosmani 六阶段；BuildRail `/br-*` 仅显式命令，勿自动触发。

**轻量常驻：写代码前先过最小化决策阶梯**（YAGNI→复用代码库已有→标准库→原生平台→已装依赖→一行→最小可工作），永不因懒惰砍掉输入校验/防数据丢失/安全/无障碍/明确要求的功能；只约束代码实现，不影响需求/计划/文档产出。

**轻量常驻：改前端/UI 前先做十维澄清**——改前端/UI 且需求含糊（说不出改什么/怎么改）时，必须澄清后动手（读代码确认现状→按范围/布局/组件/风格/色彩/排版/密度/状态/响应式/无障碍+数据/交互/文案澄清→产出需求清单逐项确认），明确后进入 spec-driven-development 或 frontend-ui-engineering。技能：`frontend-requirement-interview`。

<!-- fullstack-agent-skills:end -->
