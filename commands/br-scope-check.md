---
description: 范围挑战与冲突审查。审查方案文档和执行计划的 18 维检查（复用/最小变更集/复杂度/技术选型/完整性/Not Doing + 架构冲突/现有功能破坏/命名/契约/依赖/重复造轮子 + 包级 config/测试/文档同步 + 合理性），多轮多角色多角度（无轮数上限，收敛才 APPROVED）。可选步骤。
argument-hint: [可选：补充说明]
---

# /br-scope-check — 范围挑战与冲突审查（分步路径 B 的可选步骤）

在方案文档 APPROVED（已确认）之后、生成实现计划之前，对**方案文档和执行计划**做 18 维多轮多角色冲突审查。帮你在写代码前发现问题——比写完再发现便宜 100 倍。

**用户补充说明：** $ARGUMENTS

---

## 什么时候用这个命令

- 你已经有一份 APPROVED（已确认）的设计/需求文档（`/idea` 或 `/br-office-hours` / `/br-brainstorming` 的产物），和/或一份执行计划
- 你想在拆任务/动手前挑战方案的范围、复杂度、可行性，以及它与现有项目的冲突
- 这是**可选步骤**——`/br-plan` 内部也会调用它（审方案 + 审计划两次），如果你打算直接 `/br-plan` 可以跳过本命令

---

## 执行

读取 `skills/br-scope-check/SKILL.md`，按其流程执行。

**关键：本命令是分步路径 B（用户直接调用）**，所以 skill 内部走"逐条询问"策略——每个 HIGH 问题让你单独拍板，不批量处理。这与被 `/br-full-dev` 级联调用时的"自动批量处理"不同（见 `shared/two-paths.md`）。

执行要点：
- 先按 `shared/file-ops.md` 的 **P1** 找到最新的 APPROVED（已确认）设计/需求文档，以及 `.buildrail/plans/` 下最新的执行计划（若存在）
- 按 18 维检查逐项执行（基础质量 6 + 代码级冲突 6 + 包级一致性 4 + 合理性 2）
- **多轮多角色多角度审查，无轮数上限**（本技能=**视角轮**，计划冲突审查，HIGH=0 且 MEDIUM=0 且 LOW=0 且 NIT=0 才 APPROVED，未决冲突不再自动记为 tradeoff；区别于 br-review 的**复检轮**=代码审查、subagent-delegation 的**修复轮**=子代理单任务修复。三处均为无上限+收敛才放行，见 `references/review-convergence.md`）：每轮换角色视角（工程实现→架构→设计系统→包维护者→对抗审查），有子代理能力时派发独立子代理（read-only，不传主代理结论）
- 对每个 HIGH 问题，单独询问用户决策
- 每个决策写入 `.buildrail/state.json`（`auto_decisions` 数组，`auto: false`，因为是你选的）

---

## 初始化运行状态

按 `shared/state-schema.md` 覆盖式写入 `.buildrail/state.json`：
- `run`：{id: 当前时间 YYYY-MM-DD-HHMM, command: "br-scope-check", path: "step", started_at, status: "running"}
- `phase`：{current: "scope-check", label: "范围挑战"}
- `artifacts.idea`：找到的设计/需求文档路径
- `artifacts.plan`：找到的执行计划路径（若存在）
- `auto_decisions`：[]（逐条追加）

---

## 收尾

输出（见 skill 第五步）：
> "✅ 范围挑战完成（Scope Check 完成）。共 N 轮。HIGH: X, MEDIUM: Y, LOW: Z。
> 方案文档/执行计划已更新（检查结果已追加到末尾）。
> 审的是方案文档 → 可运行 `/br-plan` 生成实现计划；审的是执行计划且通过 → 可进入执行。"

---

## 异常处理

| 场景 | 处理 |
|------|------|
| 没有 APPROVED（已确认）方案文档 | 提示"没有找到已确认的设计/需求文档。请先运行 `/idea`。"；若有执行计划可继续只审计划 |
| 方案文档是 DRAFT（草稿）状态 | 提示先确认文档："这份方案文档还是 DRAFT 状态。请先确认（说'确认'或'同意'）。" |
| 只有执行计划、无方案文档 | 正常继续，只审执行计划（标注缺方案上下文）；提示可先补方案再复检 |
| 方案文档内容太少（<5 行实质内容） | 标记为 HIGH："方案文档内容不足以生成计划。建议补充：问题陈述、方案、约束条件。" |

## 语气风格

- 像一个工程经理在计划评审会上提问——直接、具体、不废话
- 用中文，用"你"不用"您"
- 不确定的地方直接说"我不确定，你觉得呢？"
