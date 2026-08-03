<!-- fullstack-agent-skills:start -->

# 全栈开发工作流路由（由 fullstack-agent-skills 安装器写入）

本文件内容与仓库内 `config/agents-rules.md` 相同（适配 Gemini CLI）。核心规则：addosmani 六阶段主路由、BuildRail `/br-*` 显式命令、ux-ui 设计层按需加载。

**注意：Gemini CLI 的 `/plan` 是内置命令，存在名称冲突。使用 BuildRail 计划命令时请用 `/br-plan`（BuildRail 官方约定），不要用 `/plan`。**

技能内相对路径失效时按以下映射回退：

| 技能内引用 | 实际位置 |
|---|---|
| addosmani 的 `references/*.md` | `~/.gemini/references/`（安装器已复制） |
| ux-ui 的 `tokens/`、`CLAUDE.md`、`scripts/` 等 | `~/.gemini/vendor/ux-ui-agent-skills/` |
| BuildRail 的 `shared/` | 不包含，按契约内联执行 |
| superpowers 方法论 | `~/.gemini/vendor/superpowers/skills/`（仅参考） |

主路由映射：DEFINE→`spec-driven-development`；PLAN→`planning-and-task-breakdown`；BUILD→`incremental-implementation`+`test-driven-development`；VERIFY→`debugging-and-error-recovery`；REVIEW→`code-review-and-quality`；SHIP→`shipping-and-launch`。

<!-- fullstack-agent-skills:end -->
