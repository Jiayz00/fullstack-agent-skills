# UPSTREAM-SNAPSHOT — addyosmani/agent-skills 上游快照记录

> 本文档记录从上游 addyosmani/agent-skills 引入内容时的来源 commit 与文件清单，供将来同步时做 diff 依据。
> 引入原则：**上游文件只读不改**（本地差异只发生在安装器复制时与路由文档）；本地增强的文件在下方"本地增强"标记。

## 来源

- 仓库：`https://github.com/addyosmani/agent-skills`
- 快照 commit：`d2478bf0c73a6357df39a3ed6aff16acaa218843`（Merge #458: clean up throwaway eval workspaces）
- 引入日期：2026-08-07

## 文件清单与本地状态

| 路径（本仓库） | 来源（上游） | 本地增强 |
|---|---|---|
| `agents/code-reviewer.md` | `agents/code-reviewer.md` | 否（原样） |
| `agents/security-auditor.md` | `agents/security-auditor.md` | 否（原样） |
| `agents/test-engineer.md` | `agents/test-engineer.md` | 否（原样） |
| `agents/web-performance-auditor.md` | `agents/web-performance-auditor.md` | 否（原样） |
| `evals/cases/*.json`（24 个） | `evals/cases/*.json`（24 个） | 否（原样） |
| `docs/adoption-guide.md` | `docs/adoption-guide.md` | **是**（文首加本地化说明） |
| `docs/skill-anatomy.md` | `docs/skill-anatomy.md` | **是**（文首加本地化说明） |
| `docs/comparison.md` | `docs/comparison.md` | **是**（文首加本地化说明） |
| `docs/agents.md` | `docs/agents.md` | **是**（调用入口本地化为 /br-review 复检轮等，见下方说明） |

## 本地增强说明

- `docs/agents.md`：上游以 `/review`/`/ship`/`/webperf` 等命令作为 persona 调用入口；本包没有这些命令（BuildRail 为主命令体系），故本地化为：persona 作为 `/br-review` 多轮复检的复检子代理、`/br-ship` 发布前门禁、以及用户经 `task`/Agent 工具直接调用。persona↔根因映射见 `docs/agents.md`。
- `docs/adoption-guide.md` / `docs/skill-anatomy.md` / `docs/comparison.md`：文首加一行本地化说明（指向本包 `config/agents-rules.md`、`docs/USAGE.md`、`docs/UPSTREAM-SNAPSHOT.md`），正文未改。
- `skills/` 下 addyosmani 技能均为本包自维护内容（自引入即按仓库政策增强），**不在本快照的"只读"范围内**；改动保留上游署名。

## 上游脚本（有意不引入）

`scripts/validate-skills.js` / `validate-commands.js` / `run-evals.js` / `validate-artifact-paths.js` / `validate-versions.js` 及其测试**不移植**——它们按上游 24 技能结构设计，本仓库为 53 技能三包整合，直接移植会引入 24/53 白名单脆弱适配。评价能力由自研 `scripts/run-evals.js`（轻量 TF-IDF 触发路由）承担。

## 同步指引

同步时：对照上表，对"本地增强=否"的文件直接覆盖；对"本地增强=是"的 `docs/agents.md` 做增量合并（保留本地化调用入口）；`skills/` 下内容按仓库自维护政策选择性参考对比，不强制同步。
