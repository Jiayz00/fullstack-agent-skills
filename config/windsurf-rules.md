<!-- fullstack-agent-skills:start -->

# 全栈开发工作流路由（由 fullstack-agent-skills 安装器写入）

Windsurf 无原生 skills 发现机制，本包将核心路由规则作为全局 rules 提供。技能内容存于 `<config-dir>/rules/` 下的 skill 目录（作为参考），关键路径映射：

| 技能内引用 | 实际位置 |
|---|---|
| addosmani 的 `references/*.md` | `<config-dir>/references/` |
| ux-ui 的 `tokens/`、`CLAUDE.md`、`scripts/` 等 | `<config-dir>/vendor/ux-ui-agent-skills/` |
| BuildRail 的 `shared/` | 不包含，按契约内联执行 |

主路由映射：DEFINE→`spec-driven-development`；PLAN→`planning-and-task-breakdown`；BUILD→`incremental-implementation`+`test-driven-development`；VERIFY→`debugging-and-error-recovery`；REVIEW→`code-review-and-quality`；SHIP→`shipping-and-launch`。

<!-- fullstack-agent-skills:end -->
