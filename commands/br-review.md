---
description: 代码审查。合并前对本次所有 Diff 做五轴审查（正确性、可读性、架构、安全、性能）。
argument-hint: [可选：指定要审查的文件或 commit 范围]
---

# /br-review — 代码审查（分步路径 B 的第四步）

对本次所有变更做五轴代码审查。像一个高级工程师在做代码评审（Code Review）——直接说问题，不客套。

**用户补充说明：** $ARGUMENTS

---

## 什么时候用这个命令

- 你已经用 `/run` 实现完任务，想在发布前审查代码
- 这是分步路径 B 的第四步（`/idea` → `/br-plan` → `/run` → **`/br-review`** → `/br-ship`）
- 也可以单独用——任何想对当前 Diff 做审查的场景

---

## 执行

读取 `skills/br-review/SKILL.md`，按其五轴审查 + 多轮复检流程执行：
1. 理解上下文（这个变更要做什么）
2. 先看测试
3. 带着五个轴逐文件走一遍（正确性、可读性、架构、安全、性能）
4. 分类发现（标 5 级严重度：Critical/HIGH/MEDIUM/LOW/NIT）
5. 验证"验证"（测试、构建、手动验证是否充分）
6. 死代码卫生检查
7. **多轮复检循环**（无上限，收敛才放行，见 skill「多轮大审查循环」与 `references/review-convergence.md`）：第 1 轮五轴 + 合并任务级 `review.issues[]` → 汇总表 + 根因分析 → 修复 → fresh-context 复检；后续轮复检（上轮问题 + 修复 diff 独立五轴 + 调用方回归 + 全量测试重跑，不传 CLAIM）；连续两轮全量审查零问题（所有严重度）才 pass
8. 终止 → `verdict` 二态（pass / block）：连续两轮零问题才 pass；未决问题升级用户或用户显式豁免（`waived` 证据链）

**安全/性能维度**按需展开对应参考文件：
- 安全：`references/security-checklist.md`
- 性能：`references/performance-checklist.md`

---

## 初始化运行状态

按 `shared/state-schema.md` 写入 `.buildrail/state.json`：
- **被 `/br-full-dev` 级联（`run.path === "full-auto"`）或承接 `/run` 执行态** → 不覆盖 run，只写 `review` 字段
- **独立入口** → 覆盖式写入：`run`：{command: "br-review", path: "step", ...}、`phase`：{current: "review", label: "代码审查"}，并确保 `base = git rev-parse HEAD` 已记录（独立审查用）

---

## 返回结构化结果

审查完成后，按 skill 末尾的 `review_result` 返回契约输出结构化结果，并写入 state.json 的 `review` 字段（见 `shared/state-schema.md`）。这让 `/br-status` 能渲染审查结论，也让 `/br-ship` 能据此判断是否放行。

---

## 收尾

**本命令是分步路径 B（用户直接调用）**，审查报告末尾追加提示：
> "✅ 代码审查完成。
> 审查通过可运行 `/br-ship` 发布；发现问题用 `/run` 修复后重跑，或手动改后用 `/br-verify` 验收。"

更新 state.json：`run.status: completed`、`run.updated_at`、`review` 字段（含 `verdict`/`rounds`/`direction_adjustments`/`aggregated_issues`/`unresolved`/`waived`）。

---

## 异常处理

| 场景 | 处理 |
|------|------|
| 没有任何 Diff（工作区干净） | 提示"没有可审查的变更。请先运行 `/run` 实现任务。" |
| Diff 太大（>1000 行） | 建议拆分变更后再审查 |
| 测试未通过就请求审查 | 标记为 Critical："测试未通过，审查无意义。请先让测试通过。" |
| 成功任务 diff 为空（全任务跳过） | 短路跳过审查，把 skipped 任务升级给用户 |
| `verdict=block` | 输出未决 Critical/High 列表，升级用户决定（不进入发布） |

## 语气风格

- 别走过场——没看代码就 LGTM（直接放行）是在害人
- 有问题直接说，给替代方案
- 用中文，用"你"不用"您"