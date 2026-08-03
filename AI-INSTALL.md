# AI 场景感知安装指引

本文件供 AI 代理（或人类用户）在收到"安装 fullstack-agent-skills 到当前环境"指令时使用。**AI 先读本文件，自检自己运行在哪个工具中，再执行对应安装命令。**

## 第一步：AI 自检所在工具

| 检测信号 | 判定工具 |
|---|---|
| 环境变量 `OPENCODE_CONFIG` / `OPENCODE_API_KEY` 存在 | opencode |
| 环境变量 `CLAUDE_PROJECT_DIR` / `CLAUDE_CODE_ENTRYPOINT` 存在 | Claude Code |
| 环境变量 `CODEX_HOME` / `CODEX_API_KEY` 存在 | Codex CLI |
| 环境变量 `GEMINI_CONFIG` 存在 | Gemini CLI |
| 环境变量 `WINDSURF_AGENT_ID` 存在 | Windsurf |
| 进程名 / argv 含 opencode / claude / codex / gemini / cursor / windsurf | 对应工具 |
| 当前目录存在 `.opencode/`、`.claude/`、`.cursor/`、`.gemini/`、`.codex/`、`.codeium/` | 对应工具 |
| 以上均无 | 询问用户，或执行 `node cli/install.js` 走交互选择 |

> 更简单：直接运行 `node cli/install.js`，`--agent auto` 会自动完成上述检测。

## 第二步：执行安装

```bash
# 通用（自动检测场景）
node cli/install.js

# 指定工具 + 全局安装（默认）
node cli/install.js --agent opencode
node cli/install.js --agent claude-code
node cli/install.js --agent cursor
node cli/install.js --agent gemini
node cli/install.js --agent windsurf

# Codex 特殊：官方 plugin 机制（安装器不复制文件，仅提示命令）
#   仓库发布后: codex plugin marketplace add https://github.com/<owner>/fullstack-agent-skills.git
#   本地仓库:   codex plugin marketplace add <本仓库路径>

# 项目级安装（只对当前项目生效）
node cli/install.js --scope project

# 先预览再执行
node cli/install.js --dry-run
```

## 第三步：安装后建议

1. **重启 AI 工具**（skills 与命令在启动时加载）。
2. 验证技能已发现：向 AI 提问"列出你可用 skills 中 spec-driven-development 的用途"或直接触发一次全流程任务。
3. 若本机此前已装过本包，重跑安装即幂等更新（标记块不会重复追加）。

## AI 代理执行注意

- 若安装器输出警告（如 vendor 拉取失败、技能重名冲突），**不要静默忽略**：向用户汇报并给出建议。
- 安装是**写操作**，执行前建议先 `--dry-run` 向用户展示将写哪些路径，获得确认后再正式执行。
- 卸载：删除配置目录下本包内容（skills/commands/vendor/references 中本包部分），并删除带 `<!-- fullstack-agent-skills:start/end -->` 标记的指令片段。
