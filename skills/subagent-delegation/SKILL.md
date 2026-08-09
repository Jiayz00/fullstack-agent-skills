---
name: subagent-delegation
description: |
  子代理自主委派。当已有按 planning-and-task-breakdown 拆好的实现计划、且任务存在可独立拆分的子任务时，
  主代理按决策条件自主决定是否派发子代理执行，并完成验收、修复循环与结果整合。
  适用于：执行计划时任务独立/S-M 大小/上下文压力大/可并行调查。
  不要用于：单文件小改（XS）、强耦合共享状态、需要全局判断的任务；本技能不拥有 DEFINE/PLAN/REVIEW/SHIP 阶段。
  不派发时回退 incremental-implementation 逐块执行。
---

# Subagent Delegation — 子代理自主委派

你是计划执行阶段的编排者（orchestrator）。**本技能教你"什么时候该把任务派给子代理、怎么派、派完怎么验收整合"**。子代理的派发由你在工作过程中按下面的规则**自主决定**——不需要用户显式命令。

## 硬边界声明

本技能**只是执行引擎**，不拥有完整生命周期：

- 只消费 `planning-and-task-breakdown` 产出的计划（addosmani 六阶段路径）；BuildRail 的 br-* 计划由 `/run` 命令按 br-* 工作流执行，不走本技能
- **BuildRail 流的子代理审查豁免**：`/run` 的任务级 review 与 `br-review` 的大审查复检轮会自行派发 read-only 子代理（参照 `br-scope-check` 先例），**自包含定义、不继承本技能的生命周期/账本/修复循环**；两套子代理用法互不干扰
- **不做**需求确认（`spec-driven-development`）、**不做**任务拆分（`planning-and-task-breakdown`）、**不做**终审（`code-review-and-quality`）、**不做**交付（`shipping-and-launch`）
- 终审与收尾**委托**给上述既有技能，本技能不重复实现收尾方法论
- 本技能方法论改编自 [obra/superpowers](https://github.com/obra/superpowers) 的 `subagent-driven-development` 与 `dispatching-parallel-agents`（MIT），**自包含内联**，不依赖其仓库脚本

## 为什么用子代理

子代理的核心价值是**隔离上下文**：主代理当"导演"，子代理当"演员"。把噪声大、独立性强的工作丢给子代理，它们各自在独立上下文里完成并返回**压缩后的结果**，主代理的上下文保持干净，专注协调。这不只是省 token——它让主代理能同时推进多个不相关方向。

**代价**：子代理有 token 成本和协调开销。轻活用子代理 = 纯亏。所以下面的决策条件很关键。

## 一、决策条件（规则驱动自主）

**你按以下条件自主判断**，每执行一个计划任务前过一遍。不要人为问用户"要不要派子代理"——这是你的工作方式，不是用户的操作。

### 派发条件

**主路径**：(计划已拆好 ∧ 任务大小 S/M ∧ 任务独立) ∨ 上下文压力。**另**：read-only 探索/验证/资料收集类调查可并行派发（不占用实现类条件）。下表为子条件参考：

| 条件 | 判定 | 举例 |
|------|------|------|
| 计划已拆好 | 有 `planning-and-task-breakdown` 产出的计划，任务带验收标准与涉及文件 | 计划文件已存在 |
| 任务大小 S/M | 引用 Task Sizing：S=1-2 文件，M=3-5 文件；**恰 5 文件按 L 处理**（先拆小） | "新增 API 端点"（S）|
| 任务独立 | 不共享文件 ∧ 无依赖 ∧ 接口契约已定（先定契约再并行） | 两个不同模块的独立功能 |
| 上下文压力 | 会话接近压缩阈值，或单任务跨多模块关联、读多文件会污染主上下文 | 大型调研、多文件调查 |
| 可并行调查 | read-only 探索/验证/资料收集可并行 | 并行审查多个子系统 |

### 不派发条件（命中任一条就不派）

- **XS 单文件**且边界清晰（自己直接做，派发是纯开销）
- **强耦合/共享状态**：多个子代理改同一文件或依赖同一全局状态 → 冲突风险
- **需要全局判断**：任务依赖整个代码库的全貌，子代理看不到
- **嵌套子代理**：**禁止子代理再派发子代理**（递归）。派发权只在主代理手里
- 用户明确说过不要用子代理

### 任务过大（L/XL）

L 级任务（5+ 文件）先**自己拆小**（编排器轻量切块，非 `planning-and-task-breakdown` 的正式拆分）再决定是否派发；XL 级（8+ 文件）是拆分错误，退回 `planning-and-task-breakdown` 重新拆。

## 二、派发前准备

1. **读计划**：通读计划一次，记下上下文与全局约束。
2. **隔离工作区**：优先用 git worktree 建隔离分支；**工具或环境不支持 worktree 时，降级为同分支顺序执行，禁止并发写**。
3. **建进度账本（ledger）**：在 `.buildrail/sdd/<plan-name>/progress.md` 建账，首行写 `# SDD ledger — plan: <计划路径>`。**账本是上下文压缩后的恢复地图**——压缩后你的记忆不可靠，信任账本和 `git log`。没有账本的主代理在压缩后重派过整个已完成任务序列（最贵的事故）。建账后按 `references/traceability.md` **P7** 登记 `.buildrail/index.md`（type=ledger）。
4. **建 todo**：每个任务一条 todo（opencode 用 `todowrite` 同步侧边栏；其他工具用其原生待办）。状态：pending。
5. **冲突预扫描**：派发第一个任务前，扫一遍计划内任务间的矛盾（任务互斥、计划要求与验收规则冲突）。有则**一次性**批量抛给用户裁决，不要边执行边打断。

## 三、派发指令五要素

**派发时子代理是全新的、空上下文**——它不继承你的会话历史。你构造它需要的一切。一切从文件交接，**不要把长文本贴进派发 prompt**（那会驻留在你的上下文里）。

每条派发指令必须包含：

1. **位置一句**：这个任务在项目里处于什么位置
2. **要求来源 = brief 文件路径**：把任务的完整文本写进 `<workspace>/task-N-brief.md`，告诉子代理"**先读这个文件，它是你的需求，里面的精确值（数字/接口签名/测试用例）必须逐字使用**"
3. **接口与前置决策**：前序任务定下的接口/约定，brief 里没有的
4. **你对歧义的裁决**：你注意到 brief 的含糊点，以及你的决定
5. **报告文件路径 + 报告契约**：子代理把完整报告写进 `<workspace>/task-N-report.md`，**返回时只回**：状态、提交、一行测试摘要、顾虑

**永远不要**：让子代理读整个计划文件；把之前任务的历史摘要粘进派发 prompt；在同一派发里塞多个任务。

## 四、单任务循环

每个任务：**派发 → 处理报告 → 验收 → 修复循环 → 记账 → 标完成**。

**opencode 侧边栏实时同步（todo-first 硬门禁）**：每完成一个可独立验证的阶段（每轮修复、每次验收、任务标完成）后、进入下一阶段前，**必须先调用 `todowrite` 更新侧边栏**（对应任务推进/标 completed），禁止攒批到任务序列末尾；压缩后先读 ledger 重建 todo 列表再继续。

### 4.1 派发 implementer

派发前记下 `BASE = git rev-parse HEAD`（验收要对比 diff）。用各工具的内置通用子代理当 implementer（见第七节）。**同一时间只派一个 implementer**——并行 implementer 改同一仓库会互相覆盖。

**派发前先过 `yagni-decision-ladder` 最小化决策阶梯**：确认该任务的最小可工作方案再派发，并在派发指令里带上"只写任务需要的最小实现"约束，让被派发的 implementer（全新上下文）也继承 YAGNI 行为。

### 4.2 处理报告（4 态）

| 状态 | 处理 |
|------|------|
| DONE | 生成 review 包（diff + stat），进入验收 |
| DONE_WITH_CONCERNS | 先读顾虑。正确性/范围问题→先解决再验收；观察类→记下直接验收 |
| NEEDS_CONTEXT | 补上下文，重新派发（同模型） |
| BLOCKED | 判定：缺上下文→补上下文重派；需更多推理→换更强模型重派；任务太大→拆小；计划错了→升级给用户。**绝不无视升级，绝不原样重试** |

### 4.3 验收（review）

- 把 diff 交给 reviewer（read-only 子代理），reviewer 输入：brief 文件、报告文件、review 包（diff 文件路径）、全局约束
- 验收两票都要：**spec 合规（需求全覆盖）** + **质量（无 Critical/HIGH 未决项；"HIGH" 对应 `code-review-and-quality` 的统一 5 级严重度的 HIGH 及以上）**
- 不给 reviewer 开放式指令（"检查所有使用处"）；不预判结论（"不要标记 X"是违规预判）；不要求重跑 implementer 已跑过的测试
- **验收标准即计划里该任务的验收标准**，逐条核对
- Minor/Nit 问题记账本为 deferred-minor，不进入修复循环

### 4.4 修复循环（无轮数上限，收敛才停）

> **术语对照**：本技能=**修复轮**（子代理单任务修复，问题清零才收敛）；`br-review`=**复检轮**（代码审查，零问题才 pass）；`br-scope-check`=**视角轮**（计划冲突审查，HIGH=0 才 APPROVED）。三处均为**无轮数上限 + 收敛才放行**，收敛与失效自适应契约见 `references/review-convergence.md`。

触发：spec ❌、Critical/HIGH 问题、确认的缺口。**每个修复轮 = 1 次修复派发 + 1 次范围化复查**。

- **前几轮**：resume 原 implementer，把 open findings 逐字给它（它的上下文还在）
- **持续不收敛**：换一个**更强的模型**的全新 implementer，带 brief/report/findings，说明"前一个 implementer 试了 N 次，现在归你"
- 每轮修复必须附：覆盖测试、运行的命令、输出
- **收敛 = 某轮问题清零**（无未决 Critical/HIGH/确认缺口）→ 标完成
- **方向失效（连续 2 轮问题未下降 / 修复引入回归 / 同问题 reopen ≥2）** → 触发方向诊断 + 自动策略调整：换 implementer 角色/模型、拆小任务、补 spec（契约见 `references/review-convergence.md`）；方向调整后仍失效 → 停止派发，你自己裁决每个 open finding：
  - reviewer 错了/可争议 → 记账 parked + 理由
  - 真实但不阻塞下游 → 记账 parked（deferred，**须用户显式豁免（记 `waived_by` 证据）或移交大审查复检轮裁决**；不能仅"知悉"就放行）
  - **真实且承重**（下游依赖它/暴露计划缺陷）→ **STOP，报告 BLOCKED 给用户**
- 每轮记账：`Task <N>: fix round <R> (<X> addressed, <Y> open ...)`

### 4.5 完成

验收干净（或所有 open finding 已 parked **且已用户豁免或已移交大审查裁决**）→ 记账 `Task <N>: complete (commits <base>..<head>, review clean)`，标 todo 完成，继续下一个。

**主代理自己不要动手修**：协调者改代码既污染上下文又跳过 review。

## 五、并行与安全规则

- **多 implementer 永不并行**（同仓库并发写 = 互相覆盖）
- **并行仅限**：read-only explore/scout 类调查、独立验证、资料收集
- 并行 = **在同一个响应里多次派发**；一次响应一次派发 = 顺序执行
- 需要协调的任务：先定义共享契约/接口，再并行实现
- 无 worktree 隔离 → 全部顺序执行，禁止并发写
- 禁止子代理嵌套派发子代理

## 六、模型分级

用能完成任务的**最便宜**模型，成本与速度兼得：

| 任务类型 | 模型档位 |
|----------|----------|
| 机械实现（1-2 文件、spec 完整、纯转录+测试） | 便宜档 |
| 集成/判断（多文件协调、调试） | 标准档 |
| 架构设计、终审移交前的整分支复查 | 最强档 |
| 修复轮持续不收敛升级 | 至少比原 implementer 高一档 |

> 注：终审本身由 `code-review-and-quality` 执行（本技能不拥有 REVIEW 阶段）；"整分支复查"仅指移交前的自查，不属于终审。

**派发时显式指定 model**。不指定 = 继承会话模型（通常最强最贵），静默击穿本节约。

**转折数 > 单价**：便宜模型在多步工作上常多花 2-3 倍轮数，总成本更高。纯转录类才用最便宜档。

## 七、工具启动方式

| 工具 | 派发机制 | implementer | reviewer/explorer | 限制 |
|------|----------|-------------|-------------------|------|
| **opencode** | `task` 工具（`subagent_type` 参数） | `general` | `general`（review，只读约束）/ `explore`（只读调查）/ `scout`（外部依赖调研） | `subagent_type` 可经 task 工具调用内置子代理；本包自定义子代理（personas，已装到 `~/.config/opencode/agents/`）同样可用 `task` 工具以 `subagent_type` 调用，可调范围以**官方文档**与 `permission.task` 为准 |
| **Claude Code** | `Task` 工具（`subagent_type` 参数） | `general-purpose` | `explore` / `plan`（只读） | 内置 6 种 subagent_type；**子代理天然不能再派子代理**（防递归，与本技能一致） |
| **Gemini CLI** | 子代理注册为主代理的 tools，主代理自动判断委派，或 `@agent` 显式调用 | 自定义或内置子代理 | 只读子代理 | 子代理能力随版本变化大（Gemini CLI 正被 Antigravity 接管），**以官方文档为准** |
| **Codex** | 在项目指令中配置使用子代理，或会话内直接请求子代理 | 配置的子代理 | 配置的子代理 | 能力细节以官方文档为准（实现时二次核实） |
| cursor / windsurf | 无原生子代理 | — | — | **降级为顺序执行**：按依赖顺序由主代理自己完成任务，不并发 |

## 八、上下文压缩恢复

会话压缩后，按以下恢复，**不要靠记忆**：

1. 读 `.buildrail/sdd/<plan-name>/progress.md` 账本——有 `Task <N>: complete` 的任务不要重派，从第一个没有完成行的任务继续
2. 用 `git log` 核对账本里记录的 commit 确实存在
3. 每任务一条 todo 重建侧边栏进度
4. 恢复后继续走第四节的单任务循环

## 完成与交棒

所有任务执行完：

- 把 deferred-minor / parked 列表交给 `code-review-and-quality` 做终审，由其裁决哪些必须修；**deferred 是否放行由 code-review-and-quality 依其规则最终裁决，本技能不预判**
- 由 `shipping-and-launch` 处理收尾与交付
- **本技能不提交代码**；提交与推送在审查通过后由发布流程处理

## 常见误区

| 误区 | 现实 |
|------|------|
| "计划拆好了直接自己写最快" | 计划是给派发准备的，每任务一个全新 implementer 才能隔离上下文、可控验收 |
| "我顺手把发现的问题修了" | 主代理修 = 跳过 review + 污染上下文。resume implementer 或走修复循环 |
| "多派几个并行更快" | 同仓库并行 implementer = 互相覆盖。并行只用于只读调查 |
| "派发 prompt 里把历史都带上，子代理才不会迷路" | 子代理只要任务、接口、全局约束。贴历史是 42k 字符级灾难 |
| "验收没问题就标完成" | 验收两票缺一不可：spec 合规 + 质量。只审一边 = 放行一半风险 |

## 来源

方法论改编自 obra/superpowers（`subagent-driven-development` / `dispatching-parallel-agents`，MIT，Copyright (c) 2025 Jesse Vincent），并吸收 Anthropic 多智能体研究系统（orchestrator-worker）的实践，自包含内联。
