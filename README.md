# fullstack-agent-skills

全栈开发工作流技能包：从需求确认、技术栈确定、风格设计到实现、测试、审查、交付的完整流程，适配 6 种主流 AI 编码工具，支持 AI 场景感知一键安装。

## 文档导航

| 文档 | 内容 |
|---|---|
| **[docs/USAGE.md](docs/USAGE.md)** | **详细使用文档**：包结构、安装、路由机制、日常场景、各工具适配、更新/卸载、故障排查、开发维护、常见问题 |
| **[docs/agents.md](docs/agents.md)** | 专项审查 Personas（4 个）与 persona↔复检轮映射 |
| **[docs/adoption-guide.md](docs/adoption-guide.md)** | 落地指南：绿地全生命周期 / 存量验证优先两条路径 |
| **[docs/skill-anatomy.md](docs/skill-anatomy.md)** | 技能编写规范（SKILL.md 结构要求） |
| **[docs/comparison.md](docs/comparison.md)** | 与 Superpowers / Matt Pocock skills 的对比 |
| **[docs/UPSTREAM-SNAPSHOT.md](docs/UPSTREAM-SNAPSHOT.md)** | addyosmani 上游快照记录（来源 commit + 文件清单 + 本地增强标记） |
| **[AI-INSTALL.md](AI-INSTALL.md)** | AI 场景感知自动安装指引 |
| **[CHANGELOG.md](CHANGELOG.md)** | 版本变更记录 |
| **[licenses/THIRD_PARTY_NOTICES.md](licenses/THIRD_PARTY_NOTICES.md)** | 上游来源与版权声明 |

## 包含什么

| 来源 | 内容 | 许可证 |
|---|---|---|
| **[addyosmani/agent-skills](https://github.com/addyosmani/agent-skills)** | 六阶段全流程 24 技能（DEFINE→PLAN→BUILD→VERIFY→REVIEW→SHIP）+ 7 检查清单 | MIT |
| **[iZiTTMarvin/BuildRail](https://github.com/iZiTTMarvin/BuildRail)** | 中文显式命令 13 个（`/br-full-dev`、`/br-bugfix`、`/br-iterate` 等）+ 10 基础技能 | MIT |
| **[plugin87/ux-ui-agent-skills](https://github.com/plugin87/ux-ui-agent-skills)** | 设计层 16 技能（design-tokens、a11y-audit、apply-aesthetic 等）+ 完整设计 kit（138 设计系统） | MIT |
| **[obra/superpowers](https://github.com/obra/superpowers)** | 方法论参考（git worktree / subagent 驱动）；核心子代理方法论已被吸收进本包 `subagent-delegation` 技能 | MIT |
| **[DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)** | YAGNI 决策阶梯规则集；核心方法论已被吸收进本包 `yagni-decision-ladder` 技能 | MIT |
| **[Nutlope/hallmark](https://github.com/Nutlope/hallmark)** | 反 AI 味设计方法论；slop-test 门禁与宏结构多样性被吸收进 `references/anti-slop-checklist.md`、`references/macrostructures.md`，study 工作流被吸收进 `image-to-code` | MIT |
| **[pbakaus/impeccable](https://github.com/pbakaus/impeccable)** | 反 AI 味 detector 规则、四 register、craft-floor、DESIGN.md 便携契约被吸收进本包 references 与设计技能 | **Apache 2.0** |

> **注意**：本包由维护者单独维护，可在既有技能基础上直接增强；上游来源保留署名（MIT 合规），各上游详情见 [licenses/THIRD_PARTY_NOTICES.md](licenses/THIRD_PARTY_NOTICES.md)。

## 安装

### 方式一：AI 一键安装（推荐）

把 [AI-INSTALL.md](AI-INSTALL.md) 给 AI 看，或直接对 AI 说："安装 fullstack-agent-skills 到当前环境"。AI 会自动检测所在工具并执行安装。

### 方式二：命令行安装

```bash
# 自动检测当前环境（推荐）
node cli/install.js

# 指定工具
node cli/install.js --agent opencode      # OpenCode
node cli/install.js --agent claude-code   # Claude Code
node cli/install.js --agent cursor        # Cursor
node cli/install.js --agent gemini        # Gemini CLI
node cli/install.js --agent windsurf      # Windsurf

# 只对当前项目生效
node cli/install.js --scope project

# 先预览再执行
node cli/install.js --dry-run
```

### 方式三：Codex CLI（官方 plugin 机制）

```bash
codex plugin marketplace add https://github.com/Jiayz00/fullstack-agent-skills.git
# 使用: 会话中 @spec-driven-development 等
```

> 完整安装选项（`--agent` / `--scope` / `--prefix` / `--dry-run` / `--no-vendor`）与逐工具说明见 [docs/USAGE.md#2-安装](docs/USAGE.md#2-安装)。

## 专项审查 Personas（agents/）

仓库根 `agents/` 提供 4 个专项审查人格（上游 addyosmani 引入），作为 `/br-review` 复检轮子代理按根因动态派发（映射见 [docs/agents.md](docs/agents.md)）：

- **code-reviewer** — 五轴全景审查（默认复检执行者）
- **security-auditor** — 安全专项（安全根因 / 任何 Critical）
- **test-engineer** — 覆盖与测试专项
- **web-performance-auditor** — Web 性能专项

安装时自动接入：opencode → `~/.config/opencode/agents/`（注入 subagent+read-only）；Claude Code → `~/.claude/agents/`（原样复制，自动发现）。

## 评价与质量门禁（evals + 测试）

- **结构校验**：`npm run test:validate` 校验 24 个 addyosmani 技能 frontmatter。
- **触发路由**：`npm run test:evals` 对 24 个 addyosmani 技能做 TF-IDF 触发路由测试（rank-1 基线，硬门禁=危险反向路由 + rank-1 率，词表缺口输出为诊断）。
- **CI**：`node --test` + validate + evals 三关全绿（Node 18/20/22）。

## 文档留痕与溯源（.buildrail/index.md）

每次需求/计划/审查/验证/调试都落盘留痕，`.buildrail/index.md` 作为路由文档记录所有子文档（文档路由表 / 运行历史 / 决策记录），`/br-status` 渲染溯源视图；发布时 br-ship 把文档链路与决策快照进 CHANGELOG。契约见 [references/traceability.md](references/traceability.md)，审查纪律见 [references/review-convergence.md](references/review-convergence.md)。

## 各工具安装位置

| 工具 | 技能目录 | 命令 | 指令文件 |
|---|---|---|---|
| opencode | `~/.config/opencode/skills/` | `.opencode/commands/` | AGENTS.md + opencode.json |
| Claude Code | `~/.claude/skills/` | `.claude/commands/` | CLAUDE.md |
| Cursor | `~/.cursor/skills/` | 生成 `.cursor/rules/` 路由规则 | rules |
| Gemini CLI | `~/.gemini/skills/` | `.gemini/commands/` | GEMINI.md |
| Codex CLI | plugin 机制 | `@skill` 调用 | AGENTS.md |
| Windsurf | rules 目录（无原生 skills 发现） | workflows | .windsurfrules |

## 使用方式

安装后向 AI 自然语言描述任务即可，路由规则自动触发：

- **全流程开发**：直接说"帮我开发 XX 功能" → addosmani 六阶段自动路由
- **中文一条龙**：`/br-full-dev 帮我开发登录注册功能` → BuildRail 全自动
- **修 bug**：`/br-bugfix <报错信息>`
- **UI/风格**：`/apply-aesthetic stripe 让仪表盘像 Stripe` → ux-ui 设计层
- **改前端但说不清需求**：`我想改一下首页让它更好看，但具体改哪我说不清` → 自动加载 `frontend-requirement-interview` 现状盘点+十维澄清，产出需求清单让你逐项确认
- **UI 验收反 AI 味**：`帮我审查这个页面是不是像 AI 生成的` → `design-review` + `references/anti-slop-checklist.md`（诚实文案/伪 chrome/token 纪律/结构轮换）
- **借鉴某站风格**：`这个网站排版我很喜欢，帮我做个类似的` → `image-to-code` DNA 诊断先行（截图/URL 均可）

> 路由机制详解、日常使用场景示例、各工具差异与常见问题见 **[docs/USAGE.md](docs/USAGE.md)**。

## 更新

```bash
git pull                            # 拉取本包最新版
node cli/install.js --dry-run       # 预览变更
node cli/install.js                 # 覆盖式更新（标记块幂等，不重复追加）
```

## 卸载

删除对应配置目录下本包内容，并删除带 `<!-- fullstack-agent-skills:start/end -->` 标记的指令片段。各工具具体路径见上方表格。

## 路由规则

- **一个主路由**：addosmani 六阶段为唯一自动路由；禁止同时运行两套完整方法论
- **显式命令**：`/br-*` 走 BuildRail；**UI 任务**走 ux-ui 设计层；**子代理委派**由模型按 `subagent-delegation` 技能自主触发（已吸收 superpowers 方法论）；**写前最小化**由 `yagni-decision-ladder` + 轻量常驻规则执行（已吸收 ponytail 方法论）；**改前端需求含糊先澄清**由 `frontend-requirement-interview` + 常驻规则执行（现状盘点+十维澄清，明确后再动手，与 interview-me/redesign/apply-aesthetic 边界分工）；**方案/计划动手前冲突审查**由增强版 `br-scope-check` + 常驻规则执行（18 维检查 + 多轮多角色多角度无上限，收敛才 APPROVED，审方案与执行计划 vs 现有项目）；**合并前代码审查多轮复检**由 `br-review`/`code-review-and-quality` 执行（任务级 review + 大审查复检轮无上限 + verdict 二态，连续两轮零问题（所有严重度）才 pass，见 docs/USAGE.md 3.8）；**UI 产物交稿/验收前反 AI 味审查**由 `design-review` + 常驻规则执行（加载 `references/anti-slop-checklist.md`，吸收 Hallmark/Impeccable 方法论，见 docs/USAGE.md 3.9）
- 完整规则见 [config/agents-rules.md](config/agents-rules.md)

## 开发

```bash
node cli/install.js --help   # 安装器帮助
npm test                     # 单元/集成测试（node --test，38 项）
npm run test:validate        # 24 个 addyosmani 技能结构校验
npm run test:evals           # 触发路由测试（rank-1 基线）
```

## 致谢

本包是对多个上游开源项目的工作流整合，特别致谢 BuildRail 的安装器模式、addosmani 的六阶段工程方法论、ux-ui 的设计体系、Hallmark 与 Impeccable 的反 AI 味设计方法论，以及 superpowers 与 ponytail 的方法论参考。在保留上游署名（MIT/Apache 2.0）的前提下，本包基于上游技能直接增强与整合。

## License

本包 MIT（见 [licenses/LICENSE](licenses/LICENSE)）；上游内容版权归原作者所有（见 [licenses/THIRD_PARTY_NOTICES.md](licenses/THIRD_PARTY_NOTICES.md)）。
