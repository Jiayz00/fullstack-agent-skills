<!-- fullstack-agent-skills:start -->

# 全栈开发工作流路由（由 fullstack-agent-skills 安装器写入）

本部分定义技能包的路由规则（三包共存，与本地既有技能互补不冲突）。技能文件位于本机对应的技能目录，由本工具原生的 skill 加载机制按需加载。

## 核心原则

1. **一个主路由**：主流程方法论是 addyosmani/agent-skills（六阶段全生命周期），唯一的自动路由。禁止同时把两套完整方法论作为活跃路由。
2. **先查技能再动手**：任何任务开始前，先判断是否有匹配技能；有则必须调用，严格遵循其工作流，不得跳过 spec/plan/test 等必需步骤。
3. **共存互补**：技能名必须全局唯一（各工具均要求）。三包按职责分工路由（见下）。

## 技能来源与职责

| 来源 | 技能前缀/类别 | 职责 |
|---|---|---|
| **addosmani/agent-skills** | 六阶段全流程（无前缀） | 主路由，自动触发 |
| **BuildRail** | `br-*`、`idea` | 中文显式命令（`/br-full-dev` 等） |
| **ux-ui-agent-skills** | `design-*`、`a11y-*`、`apply-*`、`migrate-*`、`prototype`、`redesign`、`brandkit`、`image-to-code`、`token-build`、`ux-writing`、`governance`、`figma-integration` | UI 风格/设计系统/无障碍 |

BuildRail 命令定义在本机命令目录（`br-full-dev.md`、`br-bugfix.md`、`br-iterate.md`、`run.md`、`idea.md` 等）。用户显式输入这些命令时走 BuildRail 工作流。

## 主路由：addosmani 生命周期映射

当任务未显式指定命令时，按以下映射自动选择技能：

- DEFINE（需求/技术栈/风格确认）→ `spec-driven-development`（PRD 含 Tech Stack / Code Style 段）；需求含糊时先 `interview-me` 或 `idea-refine`；**改前端/UI 且需求含糊（说不出改什么/怎么改）时先 `frontend-requirement-interview`**（现状盘点+十维澄清，明确后再进入下游）。**二选一不并行**：全栈/新项目含糊 → interview-me / idea-refine；改前端/UI 含糊 → frontend-requirement-interview
- PLAN（任务拆分）→ `planning-and-task-breakdown`
- BUILD（实现）→ `incremental-implementation` + `test-driven-development`；设计 UI 时用 `frontend-ui-engineering`；设计 API/边界用 `api-and-interface-design`；框架决策用 `source-driven-development`；执行已拆计划且存在可独立子任务时用 `subagent-delegation`（模型按规则自主决定是否派发子代理；先按 `subagent-delegation` 决策，不派发时回退 `incremental-implementation` 逐块执行）；写代码前用 `yagni-decision-ladder` 过最小化决策阶梯（轻量常驻见下）
- VERIFY（验证）→ `browser-testing-with-devtools`、`debugging-and-error-recovery`
- REVIEW（审查）→ `code-review-and-quality`、`security-and-hardening`、`performance-optimization`（多轮复检，无上限，零问题才 pass，收敛判据见 `references/review-convergence.md`）；审查 UI/设计产物时用 `design-review`（含 `references/anti-slop-checklist.md` 反 AI 味清单：诚实文案/伪 chrome/token 纪律/结构轮换）
- SHIP（交付）→ `shipping-and-launch`、`ci-cd-and-automation`、`observability-and-instrumentation`、`documentation-and-adrs`

## 轻量常驻：最小化决策阶梯

**写代码前先过最小化决策阶梯**：不需要则不写（YAGNI）→ 复用代码库已有 → 标准库 → 原生平台 → 已装依赖 → 一行 → 最小可工作。永不因懒惰砍掉：输入校验、防数据丢失、安全、无障碍、明确要求的功能。**本规则只约束代码实现，不影响需求/计划/文档产出。** 深度方法论见 `yagni-decision-ladder` 技能（含安全护栏、`debt:` 记账、one-check 底线）。

**改前端/UI 前先做十维澄清**：改前端/UI 且需求含糊（说不出改什么/怎么改）时，必须先澄清后动手，不得跳过（`/br-*` 显式命令除外）：①读现有代码确认现状；②按十维（范围/布局/组件/风格/色彩/排版/密度/状态/响应式/无障碍）+数据/交互/文案澄清；③产出需求清单逐项确认；④明确后按状态进入下游：**风格/目标已定但范围含糊 → 澄清后进 apply-aesthetic / redesign；连目标都说不清 → 进 spec-driven-development；范围已明直接改 → frontend-ui-engineering**。技能：`frontend-requirement-interview`。**全栈/新项目含糊需求先走 interview-me，其中前端部分再走本技能，不重复触发。**

**方案/计划产出后、动手实现前先过冲突审查**：方案文档/执行计划产出后、开始实现前，审查方案/计划与现有项目的冲突与合理性（架构冲突/现有功能破坏/命名/契约/依赖/重复造轮子 + 包级 config/测试/文档同步），多轮多角色多角度（无上限），Critical/High 修复后再动手，收敛（HIGH=0 且 MEDIUM=0 且 LOW=0 且 NIT=0）才通过，未决冲突升级用户或显式豁免（不再自动记 tradeoff）。**小改动豁免**：单文件精确改动、已过 `/br-iterate` 范围门控、`/br-bugfix`、spec 已含明确任务时跳过。BuildRail 流用 `br-scope-check`（有子代理能力时派独立子代理）；自动路由流用 `planning-and-task-breakdown` 内置冲突自检（**降级形态**：同主体自审，复杂改动应升级为子代理审查或 `br-scope-check` 方法论）。

**设计/UI 产物交稿或验收前先过反 AI 味清单**：生成的页面/组件交稿前、或审查他人 UI 时，用 `design-review` 加载 `references/anti-slop-checklist.md`（吸收 Hallmark/Impeccable 方法论）：诚实文案（禁编造指标/证言/logo）→ 伪 chrome（禁手画浏览器/手机/IDE 框）→ token 纪律（禁内联色值/字体）→ 结构轮换（连续输出不同宏结构，见 `references/macrostructures.md`）→ 响应式翻车项。Critical/HIGH 修复后再交。借鉴风格：用户贴截图/URL 想模仿某站 → `image-to-code`（DNA 诊断先行，拒绝模板市场）。可选用 `npx impeccable detect <path>` 做机器确定性核对。

**轻量常驻：文档留痕与溯源登记**——写/改任何需求、计划、审查报告、验证证据、调试记录后，按 `references/traceability.md` **P7** 登记到 `.buildrail/index.md`（文档路由表 / 运行历史 / 决策记录）。

## 分层路由决策

1. **用户显式输入 `/br-*` 命令**（`/br-full-dev`、`/br-bugfix`、`/br-iterate`、`/br-plan`、`/run`、`/br-review`、`/br-ship`、`/br-status`）→ 读本机命令目录 `<name>.md`，执行 BuildRail 工作流（产物写入当前项目根 `.buildrail/`）。不叠加 addyosmani 流程。
2. **改前端/UI 且需求含糊**（说不出改什么/怎么改）→ 先 `frontend-requirement-interview` 澄清（现状盘点+十维+数据/交互/文案），明确后按分工进入下游；与 interview-me（全栈/新项目含糊）、redesign（系统性改造）、apply-aesthetic（风格已定）按下表分工，勿混淆：
3. **UI / 风格 / 无障碍任务** → 加载 ux-ui 设计层（`design-*`、`a11y-audit`、`apply-aesthetic` 等）。

   | 场景 | 路由 |
   |---|---|
   | 改前端/UI 且需求含糊 | `frontend-requirement-interview`（先澄清） |
   | 全栈/新项目需求含糊 | interview-me → spec-driven-development（其中前端部分再走本技能） |
   | 修改已明确具体 | frontend-ui-engineering 直接实现 |
   | 系统性升级现有 UI | redesign |
   | 明确风格诉求（像 stripe） | apply-aesthetic |
   | 通用（非前端）需求含糊 | interview-me |
   | 显式 `/br-*` 命令 | BuildRail |

4. **其余全栈任务** → addyosmani 六阶段自动路由（主流程）。
5. **子代理委派** → 执行已拆计划时由模型按 `subagent-delegation` 技能规则**自主决定**是否派发子代理（该技能已吸收 superpowers 方法论，自包含内联）；vendor 中 superpowers 仅作深度参考（worktree/ledger/修复循环细节），不作为独立活跃技能。

## 技能内相对路径失效时的映射（全局适配）

技能是 Markdown，随其原始仓库设计时按仓库内相对路径引用文件。全局安装后这些相对路径相对的是**当前工作目录**，必须按以下映射回退：

| 技能内引用 | 实际位置 |
|---|---|
| `references/*.md`（addyosmani 7 清单 + 吸收自 Hallmark/Impeccable 的 `anti-slop-checklist.md`、`macrostructures.md`；另含本包自研 `review-convergence.md`、`traceability.md`） | 本机配置目录下的 `references/`（安装器已复制） |
| ux-ui 的 `tokens/`、`CLAUDE.md`、`scripts/`、`components/`、`design-systems/`、`taste/` 等 | 本机配置目录下的 `vendor/ux-ui-agent-skills/`（安装时从 GitHub 拉取） |
| BuildRail 的 `shared/file-ops.md`、`shared/state-schema.md`、`shared/two-paths.md` | 安装**不包含** `shared/` 目录，按其契约描述内联解释执行，不要去找文件 |
| superpowers 的方法论 skill | 本机配置目录下的 `vendor/superpowers/skills/`（已被吸收进 `subagent-delegation` 技能，仅深度参考，不作为独立活跃技能） |
| ponytail 的规则集与技能 | 本机配置目录下的 `vendor/ponytail/`（已被吸收进 `yagni-decision-ladder` 技能，仅深度参考，不作为独立活跃技能） |

## 执行模型

对每个请求：

1. 判断是否有技能匹配（哪怕 1% 可能性）
2. 用原生 skill 机制加载对应技能
3. 严格按技能工作流执行
4. 仅在 spec/plan 等必需步骤完成后才进入实现
5. 完成前必须执行技能的 Verification 检查（测试通过、构建输出、运行时证据），"看起来正确"不算数

## 禁止的借口（Anti-Rationalization）

- "这个改动太小，不需要技能"
- "我可以直接快速实现"
- "我先收集一下上下文再说"

正确做法：先查技能、先加载技能、再行动。

## opencode todo 工具映射（opencode 专用，务必执行）

**opencode 侧边栏的 todo 列表由原生 `todowrite` 工具驱动。** 技能工作流中的 todo 抽象指令（"create a todo"、"mark complete in todo list"、"为清单每项建 todo"、"任务状态更新"等）**必须实时映射到 `todowrite` 调用**，否则侧边栏不会更新：

- **创建**：技能要求建立任务清单（如 spec 的 Success Criteria、planning 的任务拆分、br-* 的任务列表）→ 立即调用 `todowrite` 创建全部任务（状态 `pending`）
- **更新**：每完成一个任务/检查项，或状态变化（`in_progress` / `completed` / `cancelled`）→ **立即**调用 `todowrite` 同步，不拖延、不攒批
- **标记完成**：任务验收通过后 → 调用 `todowrite` 标记 `completed`；无法完成的任务标记 `cancelled` 并记录原因
- **规则**：有任务在进行中时，保持恰好一个 `in_progress`；任务推进即更新，禁止"最后统一补"；新任务产生随时追加

**注意**：执行 `todowrite` 是更新侧边栏的唯一途径；技能里出现 todo 相关措辞时，判断为"创建 todo 的意图"并调用工具，而不是只在对话里列出清单。

**todo-first 硬门禁（违反 = 流程违规）**：任何多步骤工作中，每完成一个**可独立验证的单元**（每个文件改动、每个计划任务、每个检查项、每个审查轮次）后、**开始下一个之前**，**必须先调用 `todowrite` 更新侧边栏**（把刚完成的单元置 `completed`/`cancelled`，并先把下一个要做的单元置 `in_progress`）。**未更新侧边栏，不得开始下一步。** 把 `todowrite` 攒到结尾一次性更新 = 违规，必须每个单元结束即调用。

**执行类流程必须逐任务实时同步**：`/run` 任务循环、`br-review` 复检轮等——每个任务状态变化（开始→`in_progress`、完成→`completed`、跳过→`cancelled`、需修复→保持 `in_progress`+标注）**立即调用 `todowrite`**，禁止攒批到结尾。

**压缩恢复（防上下文丢失）**：会话压缩后先读 `.buildrail/state.json` 的 `tasks[].status`（或计划文件），用 `todowrite` **重建侧边栏 todo 列表**（done→completed、skipped→cancelled、in_progress→in_progress、其余→pending）再继续执行——**不靠记忆**，压缩后记忆不可靠。

<!-- fullstack-agent-skills:end -->
