---
description: 按计划执行任务。逐个实现与验收，失败自动调试重试（不提交，提交交给 /br-ship）。
argument-hint: [可选：指定从哪个任务开始，如 "从 task-003 开始"]
---

# /run — 按计划执行

从实现计划中逐个执行任务，每个任务走"实现→验收"循环。**注意：/run 只负责把代码写出来并通过验收，不提交（commit）。** 提交是对外、需审查后才该做的动作，交给后续 `/br-review`（审查）和 `/br-ship`（提交+推送）。把 commit 嵌在执行循环里会让审查沦为事后擦屁股——审查的意义是"提交前的门禁"，代码都进 git 历史了才审查就晚了。

**用户需求：** $ARGUMENTS

---

## 执行循环

```
读取计划 → 记录 BASE(HEAD)
    │
    ├─ 无 APPROVED（已确认）计划 → 提示先跑 /br-plan
    │
    └─ 找到 → 逐个执行任务
        │
        ┌───────────────────────────────────────────────┐
        │                                               │
        │  实现 ──→ 验收(≤3次) ──→ 任务级 review ──→ done│
        │    │         │            │                    │
        │    │         │            ├─ C/H 当场修→重验→复检(≤2轮) │
        │    │         │            └─ M/L 记账(review.issues[]) │
        │    │         └─ 失败 → /br-debug(≤3次)         │
        │    │                     └─ 3次失败→跳过        │
        │    └──────────────────────────────────┘        │
        │            下一个任务 ◄───────────────────────────┘
        └───────────────────────────────────────────────┘
                    │
                    └─ 全部完成 → 总结
```

---

## 第一步：读取计划

按 **shared/file-ops.md 的 P1** 在 `.buildrail/plans/` 下找最新的 `-plan.md`（读全文，不要用 `ls -lt`）。

**判断**：

| 情况 | 处理 |
|------|------|
| 找到 APPROVED（已确认）计划 | 读取，继续 |
| 找到 DRAFT（草稿）计划 | 提示用户："计划还是 DRAFT 状态，建议先确认（说'确认'）或直接继续（说'继续'）。"（路径 B 默认停下；若由 br-full-dev 级联调用，则视为已采纳，直接继续，见 `shared/two-paths.md`） |
| 无计划 | 提示："没有找到实现计划。请先运行 `/br-plan` 生成计划。" |

读取计划内容，解析任务列表。提取每个任务的：
- 编号（task-001 等）
- 描述
- 验收标准
- 涉及文件
- 依赖关系
- 预估大小

**如果用户指定了起始任务**（如"从 task-003 开始"），跳到该任务。

**初始化运行状态**：按 `shared/state-schema.md` 覆盖式写入 `.buildrail/state.json`：
- `run`：{id: 当前时间 YYYY-MM-DD-HHMM, command: "run", path: "full-auto" 或 "step"（见下方判定）, started_at, status: "running"}
- `path` 判定：由 br-full-dev 级联调用 → `"full-auto"`；被用户直接 `/run` → `"step"`（见 `shared/two-paths.md`）
- `phase`：{current: "execute", label: "执行与验证循环"}
- `artifacts.plan`：刚找到的计划路径
- `base`：`git rev-parse HEAD`（**审查 diff 边界**——大审查只审 BASE 之后的改动）
- `review`：{issues: []}（**问题账本单一权威**，任务级 review 发现并入；已有则合并，不覆盖）
- `tasks`：从计划解析的所有任务，全 `pending`
- `stats`：{total: 任务数, done:0, skipped:0, failed:0, needs_fix:0}
- 若用户指定了起始任务，把它之前的任务标 `done`（已在之前运行完成）

**任务快照机制（任务级 diff 边界与回滚的基线）**：每个任务开始（3.2）前，对该任务涉及文件保存快照——非 git 仓库用文件拷贝到 `.buildrail/snapshots/<task>/`；git 仓库用 `git diff > .buildrail/snapshots/<task>-start.patch`（记录任务开始时该文件相对 HEAD 的差异）。任务级 review 的 diff、豁免门控的 numstat、3.4 回滚都以**该任务开始前快照**为基线（非 HEAD），避免混入前序任务/用户预存改动。

> 用户随时可运行 `/br-status` 查看实时进度。提示一句："📋 进度已记录，随时输入 `/br-status` 查看。"

**opencode 侧边栏同步与压缩恢复（务必执行）**：
- 本流程**每个任务状态变化**（开始 `in_progress` / 完成 `completed` / 跳过 `cancelled` / 需修复保持 `in_progress`+标注）都必须**实时调用 `todowrite`**，侧边栏只由 `todowrite` 驱动，不调用就不更新。
- **会话压缩后**：先读 `.buildrail/state.json` 的 `tasks[].status`，用 `todowrite` **重建侧边栏 todo 列表**（已 done→completed、skipped→cancelled、in_progress→in_progress、其余 pending），再继续执行——**不要靠记忆**，压缩后记忆不可靠。

---

## 第二步：检测项目环境

按 **shared/file-ops.md 的 P3** 从 `package.json` / `pyproject.toml` / `Makefile` 中提取 test/lint/build 命令清单（读全文后结构化解析，不要用 `grep -E`）。

记录：
- 测试命令（`npm test` / `pytest` / `make test` 等）
- 构建命令（`npm run build` / `python -m build` 等）
- Lint 命令（如果有）

---

## 第三步：逐个执行任务

对每个任务，按以下流程执行：

### 3.1 检查依赖

如果任务有依赖，确认依赖任务已完成（在任务列表中标记为 ✅）。
如果依赖未完成 → 跳过此任务，先执行依赖任务。
如果依赖任务已被 skipped/failed → **写入 state**：本任务 `status: skipped`、`failure: {reason: "dependency_missing", summary: "依赖 task-NNN 未完成"}`，继续下一个。

### 3.2 实现

**写入 state**：本任务 `status: in_progress`、`started_at: 当前时间`。

**同步侧边栏（opencode 务必执行）**：调用 `todowrite` 把该任务置为 `in_progress`——侧边栏只由 `todowrite` 驱动，不调用就不更新。这是本流程的硬性步骤，非可选。

按任务描述编写代码。

**实现原则**（来自 agent-skills incremental-implementation）：

1. **简单优先**：写代码前问"最简单能用的方案是什么？"
2. **范围纪律**：只改任务要求的文件，不要"顺便"改其他东西
3. **一次一件事**：不要在一个任务里混多个不相关的改动
4. **保持可编译**：每一步改完，项目必须能构建

**进度通知**：
> 🟡 开始执行 task-001: {任务描述}

### 3.3 验收

调用 `br-verify` skill 验证验收标准。

**写入 state**：本任务 `verify: {pass: N, fail: M, evidence: ...}`（来自 br-verify 的返回）。

**验收结果处理**：

| 结果 | 处理 |
|------|------|
| 全部 PASS | 进入任务级 review（3.3.5） |
| 有 FAIL | 进入调试重试（3.4） |

### 3.3.5 任务级 review（验收通过后执行）

验收通过后，对该任务做**代码质量 review**（与验收区分：验收=对照验收标准打勾；review=代码质量，可能发现验收标准外的正确性/可读性/架构/安全问题）。

**执行方式（子代理优先）**：
- 有子代理能力（opencode / Claude Code / Gemini CLI / Codex）→ 派 **read-only reviewer 子代理**（标准模型档），输入=任务 brief + 该任务 diff + 验收标准 + 项目约定；**不传主代理结论或推测**。无 → **降级自查**，输出标注"自查审查（无独立视角）"。
- **降级自查发现的 Critical**：一律**不自标 fixed**——路径 B（用户直接 /run）→ 修复后**升级用户确认**；路径 A（br-full-dev 全自动）→ 当场修但记 `fix_pending` 交大审查复检，由大审查 verdict 出口裁决（与 br-review 降级复检的 Critical 升级确认口径一致）。

**豁免门控（实现完成后按实际 diff 再判，非估算）**：按**任务开始前的文件快照为基线**（非仓库 HEAD，多任务同文件时基线正确），`git diff --numstat` 求和 **<100 行且 ≤1 文件且非核心业务且非配置改动** → 跳过任务级 review（推迟到大审查，不是无审查）；纯配置改动不豁免（跑配置相关校验 + 单轮聚焦配置的复检）。**核心业务判定**：涉及鉴权/密钥/交易/数据写入的改动一律不豁免。

**问题分级处理**：
- **Critical / High → 当场修**：修复 → 重新验收 → **重派 reviewer 复检该 issue 的 diff**。**同一任务 review 返工最多 2 轮**（复检仍报 C/H 计 review 轮次），不计入 3.4 的 br-debug attempts（两者独立计数）。**重验失败归 debug 事件计 attempts**：**attempts 累计 3 次且发生在 C/H 修复期** → 记 `review.issues[]`（unresolved）+ 标任务 `needs_fix`（**不回滚**，保留已修代码交大审查），不再继续 review 轮；**发生在验收期**（3.4）→ 按 3.4 skipped + 回滚处理。2 轮 review 返工后仍有 C/H → 记 unresolved + `needs_fix`，升级用户（路径 B）/ 移交大审查（路径 A）。
- **Medium / Low / Nit → 记入 `review.issues[]`**（不修，大审查统一处理）。

**同步侧边栏（opencode）**：任务进入 `needs_fix` 时，`todowrite` 保持该任务 `in_progress`（并在描述附"待修复"）；当场修好并复检通过后按 3.5 标 `completed`。

**写入 state**：本任务 `review_rounds: N`；发现的问题写入 `review.issues[]`（**与 br-review 契约同一 schema**，每条含 `id`（稳定唯一）、`source: "task"`、`severity`（**小写枚举** critical/high/medium/low/nit）、`file`、`line`（仅展示）、`summary`、`root_cause`（受控词表：正确性/可读性/架构/安全/性能/外部依赖/规范设计）、`status`（open|fix_pending|fixed|parked|deferred|unresolved，**任务级仅产出 open/fix_pending/fixed/unresolved**，parked/deferred 由大审查裁决时写入）、`fix_evidence`（status=fixed 时必填：重验命令+输出）、`found_round`（任务级记为 0，并入大审查后沿用））。**当场修好并复检通过的问题写 `status: fixed` + `fix_evidence`**；修复后待复检窗口写 `fix_pending`，复检通过后翻 `fixed`。

**任务级 review 的 diff 边界**：= 以**任务开始前的文件快照**为基线（非仓库 HEAD，避免混入前序任务改动）做对比（按任务涉及文件过滤）；多任务改同一文件无法区分 hunk 时，降级为整文件审查并标注。`base`（HEAD）仅用于大审查的整体 diff 边界。

### 3.4 调试重试（验收失败时）

**第 1 次失败**：
> 🟡 task-001 验收失败（1/3 未通过），正在调试...

调用 `br-debug` skill 进行系统化调试：
1. 复现失败
2. 定位根因
3. 修复代码
4. 重新验收

**写入 state**：本任务 `attempts: 1`。

**第 2 次失败**：
> 🟡 task-001 验收再次失败（2/3 未通过），再试一次...

换方向修复（不在同一个方向继续细调）。

**写入 state**：本任务 `attempts: 2`。

**第 3 次失败**：
> ❌ task-001 连续 3 次验收失败。已跳过。

**写入 state**（关键诊断，`/br-status` 会渲染它）：
```jsonc
{
  "status": "skipped",
  "attempts": 3,
  "finished_at": "当前时间",
  "failure": {
    "reason": "verify_failed_3x",
    "summary": "一句话概括失败现象",
    "evidence": "验收失败的具体输出（测试名/错误信息）",
    "root_cause_guess": "根因猜测",
    "tried": ["第1次方向及结果", "第2次方向及结果", "第3次方向及结果"],
    "next_steps": ["建议的下一步1", "建议的下一步2"]
  }
}
```
更新 `stats.skipped += 1`。**回滚残留（防半成品入库，以任务快照为基线）**：仅当该文件在**任务开始时无前序任务/用户预存改动**（任务快照相对 HEAD 无差异）时，才回滚该任务涉及文件（`git checkout -- <task files>` 或恢复快照）；若任务开始前文件已有他人改动，**禁止整体 checkout**（改用 git 反向应用任务快照差异，或不做回滚）。非 git 仓库跳过回滚。回滚后写入 `task.failure.residue`（残留文件清单，供 `/br-review` 第 1 轮从 diff 排除）。**同步侧边栏（opencode）**：调用 `todowrite` 把该任务标 `cancelled` 并附一句跳过原因（如"3 次验收失败"）。继续下一个任务。

> 这些诊断信息是 br-debug 返回契约（br-debug.md 的 yaml）的转写——把 `status: unresolved` + `failure_evidence` + `root_cause_guess` + `next_steps` 落到 state.json，让 `/br-status` 能完整渲染。

### 3.5 标记完成（不提交）

任务级 review 通过后，**只更新 state，不执行 git commit。** 代码改动保留在工作区，等所有任务完成、通过后续 `/br-review` 审查后，再由 `/br-ship` 统一提交。

**写入 state（按状态分支）**：
- 任务级 review 通过（无 unresolved）→ `status: done`、`finished_at`、`attempts` 保留实际重试次数，`stats.done += 1`。
- 任务有 unresolved/`needs_fix` → `status: needs_fix`（**不写 done，`stats.done` 不加**），遗留问题已在 `review.issues[]`；`stats.needs_fix += 1`。

**同步侧边栏（opencode 务必执行）**：`done` 任务 → `todowrite` 标 `completed`；`needs_fix` 任务 → **保持 `in_progress`** 并附"待修复"（不标 completed）。**有任务在进行中时，保持恰好一个 `in_progress`；状态一变立即调用 `todowrite`，禁止攒批到结尾。**

**进度通知**：
> ✅ task-001 完成。进度: {stats.done}/{stats.total}

### 3.6 下一个任务

回到 3.1，执行下一个任务。

---

## 第四步：全量验证

所有任务执行完后，运行全量验证。**使用第二步检测到的命令**（不要靠 `|| echo` 猜测），逐条执行并记录结果：

- 运行测试命令（若检测到 `npm test` / `pytest` / `make test`；若未检测到则跳过并记录"无测试命令"）
- 运行构建命令（若检测到；否则跳过）
- 运行 lint 命令（若检测到；否则跳过）

**写入 state**：`global_check: {test:{status,evidence}, build:{...}, lint:{...}}`，每项跑完即时写入。

**结果处理**：

| 结果 | 处理 |
|------|------|
| 全部通过 | ✅ 进入总结 |
| 测试失败 | 🟡 尝试修复回归问题 |
| 构建失败 | 🟡 检查类型错误或编译问题 |
| 修复后仍失败 | 记录问题，不阻塞总结 |

---

## 第五步：输出总结

**写入 state（最终态）**：`run.status: completed`、`run.updated_at`、`stats` 最终值。并按 `references/traceability.md` **P7** 在 `.buildrail/index.md` 运行历史 append 一行（关联 idea/plan/review 文档）。

> 提示用户："📋 完整进度与跳过原因已记录在 `/br-status`，随时可查。"

```markdown
## 执行总结

**计划文件：** {计划文件路径}
**执行时间：** {开始时间} - {结束时间}

### 任务完成情况

| 任务 | 状态 | 说明 |
|------|------|------|
| task-001: {描述} | ✅ DONE（完成） | |
| task-002: {描述} | ✅ DONE（完成） | |
| task-003: {描述} | ⏭️ SKIPPED（跳过） | 3 次验收失败：{原因} |
| task-004: {描述} | ✅ DONE（完成） | |

**统计：** X 完成 / Y 跳过 / Z 总计

### 全量验证
- 测试：✅ 通过 / ❌ 失败
- 构建：✅ 通过 / ❌ 失败
- Lint：✅ 通过 / ❌ 失败

### 任务级 review 遗留问题
{若 review.issues[] 有 open/unresolved 问题，列出条数 + 摘要，提示交 /br-review 大审查统一处理}

### 遗留问题
{如果有跳过的任务或验证失败，列出}
```

**按调用方式收尾**（见 `shared/two-paths.md`）：

- **级联调用**（路径 A，被 br-full-dev 调用）：输出总结后，**直接将控制权交还给父工作流**，继续执行后续审查与发布阶段。**改动全部保留在工作区，未提交**——提交动作交给阶段 5 的 `/br-ship`，且需用户确认。
- **独立调用**（路径 B，用户直接 `/run`）：总结末尾追加提示：
  > "**下一步**：可运行 `/br-review` 做代码审查；确认无误后 `/br-ship` 发布。跳过的任务可用 `/br-debug <task-id>` 深度排查后 `/run 从 task-NNN 开始` 补做。"

---

## 异常处理

| 场景 | 处理方式 |
|------|----------|
| 用户中途说"停止" | **写入 state**：`run.status: aborted`、当前 task 标记 `status: pending`，保存进度，输出已完成任务的总结 |
| 用户说"跳过当前任务" | **写入 state**：本任务 `status: skipped`、`failure.reason: "user_aborted"`、`failure.summary: "用户手动跳过"`，继续下一个 |
| 实现过程中发现设计有问题 | 记录问题，建议用户回到 `/br-scope-check` 或 `/br-office-hours` |
| 工作区改动冲突 | 按任务依赖顺序执行，必要时提示用户介入 |
| 任务之间有文件冲突 | 按依赖顺序执行，不做并行 |
| 所有任务都跳过了 | 输出失败报告，建议用户检查计划质量 |

## 语气风格

- 进度通知用 🟡/✅/❌，简洁一句
- 不要解释内部流程（用户不需要知道 br-debug 跑了几步）
- 用中文，用开发者熟悉的语言
- 不要用"您"，用"你"
