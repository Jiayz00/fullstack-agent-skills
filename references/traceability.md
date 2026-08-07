# 溯源路由与文档留痕（Traceability & Document Routing）

本包文档留痕契约（单一事实源，自包含，不引用外部 shared/ 文件）。
核心：**每次更改/计划/验证/审查都要落盘留痕，并有一个路由文档 `.buildrail/index.md` 记录所有子文档**。

## 一、路由文档 `.buildrail/index.md`（自动维护，勿手改）

四节结构，由各 writer skill 按 **P7 登记** 维护：

```markdown
# .buildrail 文档路由索引

## 1. 文档路由表
| type | file | date | status | up(上游) | down(下游) |
|------|------|------|--------|----------|------------|
| idea | .buildrail/idea/2026-08-03-ponytail-yagni-requirement.md | 2026-08-03 | approved | — | plan:ponytail-yagni |
| plan | .buildrail/plans/2026-08-03-ponytail-yagni-plan.md | 2026-08-03 | executing | idea:ponytail-yagni | review:(pending) |
| plan | tasks/plan.md | 2026-08-05 | approved | spec:SPEC.md | — |

## 2. 运行历史（run log，追加式）
| run.id | command | phase | started | ended | result | 关联文档 |
|--------|---------|-------|---------|-------|--------|----------|

## 3. 决策记录（auto_decisions / tradeoff / 审查豁免）
| date | decision | source | rationale / exemption |
|------|----------|--------|------------------------|

## 4. 当前状态（state.json 摘要）
- run: <id> <command> <status>
- artifacts: idea/plan/review/...
```

- **type 受控词表**：`spec / idea / plan / tasklist / review / verify / debug / ship / release / ledger / decision`
- **生命周期状态**：`draft → approved → executing → completed → released | superseded | blocked`

## 二、P7 全量登记契约

> **P7 命名**：本契约的 P7 是"登记步骤号"，与 BuildRail `shared/file-ops.md` 的 P1-P9 步骤号体系**不同**；技能内引用一律写成 `references/traceability.md` 的 P7 以区分，勿与 file-ops 步骤号混淆。

写/改以下**任何**文档后，同步登记 `.buildrail/index.md` 对应行：

| 文档 | writer | 登记动作 |
|---|---|---|
| 需求/设计 `-design.md` / `-requirement.md` | br-office-hours / br-brainstorming | 路由表 idea 行 + 状态 |
| 执行计划 `-plan.md` / `tasks/plan.md` | br-task-breakdown / planning-and-task-breakdown | 路由表 plan 行 |
| spec `SPEC.md` / `spec/*` | spec-driven-development | 路由表 spec 行 |
| 任务清单 `tasks/todo.md` | planning-and-task-breakdown | 路由表 tasklist 行 |
| 审查报告（含每轮问题表） | br-review | 路由表 review 行 + 决策记录 |
| 验证证据 | br-verify | 路由表 verify 行 |
| 调试记录 | br-debug | 路由表 debug 行 |
| SDD 进度账本 `progress.md` | subagent-delegation | 路由表 ledger 行 |
| 发布/版本 | br-ship | 路由表 ship/release 行 + CHANGELOG 快照 |
| 运行历史 | run / br-full-dev / br-bugfix / br-iterate | 运行历史 append 一行 |

**登记规则**：
- 新建文档 → 路由表**加一行**；更新文档 → 更新对应行（type/file/date/status/上下游）。
- 每次 run 完成 → 运行历史 append 一行（含关联文档）。
- auto_decisions / 审查豁免 / 未决 tradeoff（历史遗留）→ 决策记录 append 一行。
- 写 `.buildrail/index.md` 若不存在，先创建其目录与文件（`.buildrail/` 通常已由 state.json 初始化存在）。

## 三、`state.json` 扩展（可选机器镜像）

- `artifacts` 可增加 `review` / `verify` / `log` 指针（指向本轮审查报告、验证证据、运行日志）。
- 新增 `documents[]`：**可选**镜像 index.md 路由表（机器可读，供 `/br-status` 渲染）。
- **单一权威 = `.buildrail/index.md`**（所有 writer skill 的 P7 登记都写它，与真实写入方向一致）；`state.json documents[]` 是可选镜像，不承诺回填——两者不一致时以 index.md 为准（下次登记时按 index.md 覆盖镜像）。`/br-status` 溯源视图以 index.md 为主。

## 四、发布快照（CHANGELOG）

- 用户在仓库启用本溯源契约时，`br-ship` 在发布时把本次**文档链路 + 决策摘要**快照进 CHANGELOG 对应条目（Keep a Changelog 格式）：
  - 只写 `[Unreleased]` 或新版本条目，**不改历史**；
  - 快照内容：关联 idea/plan/review 文档路径、verdict、豁免/决策摘要。
- 未启用溯源契约的项目：br-ship 保持"只管 commit + push"，不碰 CHANGELOG。

## 五、与 AGENTS.md 常驻规则的衔接

AGENTS.md 轻量常驻增加一行：**"写文档/计划/报告后按 `references/traceability.md` P7 登记到 `.buildrail/index.md`。"**
所有 writer skill 在执行写入步骤后引用本契约的 P7，细节只在本文件维护。

## 六、与既有机制的衔接

- `auto_decisions[]` / 审查豁免 `waived[]` / 历史 tradeoff → 决策记录节。
- SDD 账本 `progress.md` → 路由表 ledger 行（type=ledger）。
- `.buildrail/` 为 gitignored 运行时产物；跨机器/长期溯源的持久层 = CHANGELOG 发布快照 + git 历史（每次 run 不提交 `.buildrail/`）。
