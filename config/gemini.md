<!-- fullstack-agent-skills:start -->

# 全栈开发工作流路由（由 fullstack-agent-skills 安装器写入）

本文件内容与仓库内 `config/agents-rules.md` 相同（适配 Gemini CLI，为裁剪版——主路由完整版见 agents-rules.md）。核心规则：addosmani 六阶段主路由、BuildRail `/br-*` 显式命令、ux-ui 设计层按需加载。

**注意：Gemini CLI 的 `/plan` 是内置命令，存在名称冲突。使用 BuildRail 计划命令时请用 `/br-plan`（BuildRail 官方约定），不要用 `/plan`。**

技能内相对路径失效时按以下映射回退：

| 技能内引用 | 实际位置 |
|---|---|
| `references/*.md`（addyosmani 7 清单 + 吸收自 Hallmark/Impeccable 的 `anti-slop-checklist.md`、`macrostructures.md`；另含本包自研 `review-convergence.md`、`traceability.md`） | `~/.gemini/references/`（安装器已复制） |
| ux-ui 的 `tokens/`、`CLAUDE.md`、`scripts/` 等 | `~/.gemini/vendor/ux-ui-agent-skills/` |
| BuildRail 的 `shared/` | 不包含，按契约内联执行 |
| superpowers 方法论 | `~/.gemini/vendor/superpowers/skills/`（已被吸收进 `subagent-delegation` 技能，仅深度参考） |
| ponytail 规则集 | `~/.gemini/vendor/ponytail/`（已被吸收进 `yagni-decision-ladder` 技能，仅深度参考） |

主路由映射：DEFINE→`spec-driven-development`（改前端/UI 且需求含糊先 `frontend-requirement-interview` 现状盘点+十维澄清，明确后再进入）；PLAN→`planning-and-task-breakdown`；BUILD→`incremental-implementation`+`test-driven-development`+`subagent-delegation`（计划执行时模型自主决定是否派发子代理）+`yagni-decision-ladder`（写代码前过最小化决策阶梯）；VERIFY→`debugging-and-error-recovery`；REVIEW→`code-review-and-quality`（多轮复检，无上限，零问题才 pass，收敛判据见 `references/review-convergence.md`，审查 UI/设计产物时用 `design-review` 含 `references/anti-slop-checklist.md` 反 AI 味清单）；SHIP→`shipping-and-launch`。

唯一自动路由为 addyosmani 六阶段；BuildRail `/br-*` 仅显式命令，勿自动触发。

**轻量常驻：写代码前先过最小化决策阶梯**（YAGNI→复用代码库已有→标准库→原生平台→已装依赖→一行→最小可工作），永不因懒惰砍掉输入校验/防数据丢失/安全/无障碍/明确要求的功能；只约束代码实现，不影响需求/计划/文档产出。

**轻量常驻：改前端/UI 前先做十维澄清**——改前端/UI 且需求含糊（说不出改什么/怎么改）时，必须澄清后动手（`/br-*` 显式命令除外：读代码确认现状→按范围/布局/组件/风格/色彩/排版/密度/状态/响应式/无障碍+数据/交互/文案澄清→产出需求清单逐项确认），明确后按状态进入下游：风格已定→apply-aesthetic/redesign；目标不清→spec-driven-development；范围已明→frontend-ui-engineering。技能：`frontend-requirement-interview`。

**轻量常驻：方案/计划产出后、动手实现前先过冲突审查**——方案文档/执行计划产出后、开始实现前，审查方案/计划与现有项目的冲突与合理性（架构冲突/现有功能破坏/命名/契约/依赖/重复造轮子 + 包级 config/测试/文档同步），多轮多角色多角度（无上限），Critical/High 修复后再动手，收敛（HIGH=0 且 MEDIUM=0 且 LOW=0 且 NIT=0）才通过，未决冲突升级用户或显式豁免。**小改动豁免**：单文件精确改动、已过 `/br-iterate` 范围门控、`/br-bugfix`、spec 已含明确任务时跳过。BuildRail 流用 `br-scope-check`（有子代理能力时派独立子代理）；自动路由流用 `planning-and-task-breakdown` 内置冲突自检（降级形态：同主体自审，复杂改动应升级为子代理审查或 `br-scope-check` 方法论）。

**轻量常驻：设计/UI 产物交稿或验收前先过反 AI 味清单**——用 `design-review` 加载 `references/anti-slop-checklist.md`（诚实文案禁编造指标/证言/logo、伪 chrome 禁手画浏览器/手机/IDE 框、token 纪律禁内联色值/字体、结构轮换见 `references/macrostructures.md`、响应式翻车项），Critical/HIGH 修复后再交。借鉴风格（用户贴截图/URL 想模仿某站）→ `image-to-code` DNA 诊断先行，拒绝模板市场。可选用 `npx impeccable detect <path>` 机器核对。

**轻量常驻：文档留痕与溯源登记**——写/改任何需求、计划、审查报告、验证证据、调试记录后，按 `references/traceability.md` **P7** 登记到 `.buildrail/index.md`（文档路由表 / 运行历史 / 决策记录）。

<!-- fullstack-agent-skills:end -->
