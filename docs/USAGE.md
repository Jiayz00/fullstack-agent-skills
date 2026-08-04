# 详细使用文档

本文档是 fullstack-agent-skills 的完整使用指南。安装方法见 [README](../README.md)，AI 自动安装见 [AI-INSTALL.md](../AI-INSTALL.md)。

---

## 目录

1. [包结构](#1-包结构)
2. [安装](#2-安装)
3. [工作流路由（核心机制）](#3-工作流路由核心机制)
4. [日常使用场景](#4-日常使用场景)
5. [各工具适配说明](#5-各工具适配说明)
6. [更新](#6-更新)
7. [卸载](#7-卸载)
8. [故障排查](#8-故障排查)
9. [开发与维护](#9-开发与维护)
10. [常见问题](#10-常见问题)

---

## 1. 包结构

```
fullstack-agent-skills/
├── skills/                    # 54 个技能（SKILL.md 标准格式）
│   ├── (24 个无前缀)          # addyosmani 六阶段全流程
│   ├── br-* / idea            # BuildRail 基础技能
│   ├── design-* 等 17 个      # ux-ui 设计层
│   ├── subagent-delegation    # 本包自有：子代理自主委派（执行引擎）
│   ├── yagni-decision-ladder  # 本包自有：写代码前最小化决策阶梯（吸收 ponytail）
│   └── frontend-requirement-interview # 本包自有：改前端需求含糊时现状盘点+十维澄清
├── commands/                  # 13 个 BuildRail 中文命令
├── references/                # 7 个 addyosmani 检查清单
├── config/
│   ├── agents-rules.md        # 通用路由规则（写入各工具指令文件）
│   ├── opencode.json          # opencode 配置片段
│   ├── claude.md              # Claude Code 指令片段
│   ├── gemini.md              # Gemini CLI 指令片段
│   ├── cursor-rule.mdc        # Cursor 规则文件
│   └── windsurf-rules.md      # Windsurf 规则片段
├── cli/
│   ├── agents.json            # 六工具映射表
│   └── install.js             # 零依赖安装器
├── tests/                     # node:test 自动化测试
├── licenses/                  # 本包 MIT + 上游来源声明
├── .codex-plugin/             # Codex 插件清单
├── CHANGELOG.md               # 变更记录
└── AI-INSTALL.md              # AI 场景感知安装指引
```

**技能内容来源（MIT，详见 [licenses/THIRD_PARTY_NOTICES.md](../licenses/THIRD_PARTY_NOTICES.md)）：**

| 来源 | 贡献 | 角色 |
|---|---|---|
| addyosmani/agent-skills | 24 技能 + 7 检查清单 | 六阶段主流程（自动路由） |
| iZiTTMarvin/BuildRail | 10 技能 + 13 命令 | 中文显式命令 |
| plugin87/ux-ui-agent-skills | 17 技能 + 设计 kit | UI 风格/设计系统/无障碍 |
| obra/superpowers | 方法论文档（vendor） | 方法论已被吸收进 `subagent-delegation`，仅深度参考 |
| DietrichGebert/ponytail | YAGNI 阶梯规则集（vendor） | 方法论已被吸收进 `yagni-decision-ladder`，仅深度参考 |
| 本包自有 | `subagent-delegation`、`yagni-decision-ladder`、`frontend-requirement-interview` | 子代理委派 + 写前最小化 + 前端需求澄清（执行引擎/行为） |

---

## 2. 安装

### 2.1 AI 一键安装（推荐）

对任意 AI 编码工具说："安装 fullstack-agent-skills 到当前环境"。AI 读取 [AI-INSTALL.md](../AI-INSTALL.md) 后自动完成：

1. 自检所在工具（环境变量 / 进程名 / 目录特征）
2. 执行对应安装命令
3. 汇报结果

### 2.2 命令行安装

```bash
# 自动检测当前环境（推荐）
node cli/install.js

# 指定工具
node cli/install.js --agent opencode      # OpenCode
node cli/install.js --agent claude-code   # Claude Code
node cli/install.js --agent cursor        # Cursor
node cli/install.js --agent gemini        # Gemini CLI
node cli/install.js --agent windsurf      # Windsurf

# Codex 用官方 plugin 机制（见 2.4）

# 只对当前项目生效（写入 .opencode/ 等项目级目录）
node cli/install.js --scope project

# 先预览再执行（不写任何文件）
node cli/install.js --dry-run

# 跳过 vendor 拉取（离线环境）
node cli/install.js --no-vendor
```

### 2.3 安装器选项一览

| 选项 | 默认 | 说明 |
|---|---|---|
| `--agent <名>` | auto | 指定工具；auto 自动检测 |
| `--scope <范围>` | global | global=用户级（所有项目生效）；project=当前项目 |
| `--prefix <目录>` | 用户主目录 | 自定义安装根目录（测试用） |
| `--dry-run` | 关 | 只预览写入位置，不落盘 |
| `--no-vendor` | 关 | 跳过 vendor（ux-ui kit / superpowers）git 拉取 |
| `--help` | — | 显示帮助 |

### 2.4 Codex CLI 专用安装（plugin 机制）

```bash
# 方式一：远程仓库（需先推送到 GitHub）
codex plugin marketplace add https://github.com/Jiayz00/fullstack-agent-skills.git

# 方式二：本地克隆
git clone https://github.com/Jiayz00/fullstack-agent-skills.git
codex plugin marketplace add ./fullstack-agent-skills

# 使用：会话中 @skill-name，如 @spec-driven-development
```

> 需要 Codex CLI v0.122+。安装器对 codex 只输出指引命令，不复制文件（官方机制更优）。

### 2.5 安装了什么

- **skills**：54 个技能 → 工具的全局技能目录
- **commands**：13 个命令 → 工具的命令目录（Cursor 无命令机制，改为生成路由规则）
- **references**：7 个检查清单 → 配置根目录 `references/`
- **路由规则**：追加到 AGENTS.md / CLAUDE.md / GEMINI.md 等（带标记块，幂等）
- **配置**（仅 opencode）：合并 `instructions` + `permission` 到 opencode.json
- **vendor**（仅 global）：git 拉取 ux-ui kit + superpowers 到 `vendor/`

---

## 3. 工作流路由（核心机制）

安装后，向 AI 自然语言描述任务即可，路由自动触发：

```
用户需求
   │
   ├─ 显式 /br-* 命令 ──────→ BuildRail 中文流水线
   │
   └─ 自然语言 → addosmani 六阶段自动路由
        DEFINE → PLAN → BUILD → VERIFY → REVIEW → SHIP
            │
            └─ UI/风格任务 → ux-ui 设计层
```

### 3.1 主路由：addosmani 生命周期映射

| 阶段 | 触发条件 | 技能 |
|---|---|---|
| DEFINE | 新项目/功能/模糊需求 | `spec-driven-development`；需求含糊先 `interview-me` / `idea-refine`；**改前端/UI 且需求含糊先 `frontend-requirement-interview`**（现状盘点+十维澄清） |
| PLAN | 有 spec 需拆任务 | `planning-and-task-breakdown` |
| BUILD | 实现 | `incremental-implementation` + `test-driven-development`；UI 用 `frontend-ui-engineering`；API 用 `api-and-interface-design`；框架决策用 `source-driven-development` |
| VERIFY | 测试/调试 | `browser-testing-with-devtools`、`debugging-and-error-recovery` |
| REVIEW | 合并前 | `code-review-and-quality`、`security-and-hardening`、`performance-optimization` |
| SHIP | 交付 | `shipping-and-launch`、`ci-cd-and-automation`、`observability-and-instrumentation`、`documentation-and-adrs` |

### 3.2 显式命令：BuildRail

| 命令 | 用途 | 特点 |
|---|---|---|
| `/br-full-dev <需求>` | 完整开发一条龙 | 需求→计划→编码→审查→发布全自动；发布前停下询问 |
| `/br-bugfix <报错>` | 修 bug | S1/S2/S3 三级自适应 |
| `/br-iterate <改动>` | 小改动/微调 | 范围门控，快速路 |
| `/idea <需求>` | 分步入口 | 智能分流到探索 skill |
| `/br-plan` | 只出计划 | 含范围挑战 + 任务拆分 |
| `/run` | 执行已有计划 | 任务循环 + 验收 + 调试 |
| `/br-review` | 五轴代码审查 | 正确性/可读性/架构/安全/性能 |
| `/br-ship` | 提交推送 | 需用户确认 |
| `/br-status` | 查看进度 | 可观测性 |

### 3.3 设计层：ux-ui

| 命令/技能 | 用途 |
|---|---|
| `/apply-aesthetic stripe` | 让界面像 Stripe（138 套设计系统可选） |
| `/design-tokens` | 生成 DTCG 设计令牌（颜色/字体/间距/动效） |
| `/design-component` | 组件规范（8 状态 + 无障碍） |
| `/design-code` | 生成任意框架的生产级组件代码 |
| `/a11y-audit` | WCAG 2.2 无障碍审查 |
| `/design-review` | 六维设计评分 |
| `/ux-writing` | 界面文案/错误提示/空状态 |
| `/redesign` | 现有 UI 升级不破坏功能 |
| `/prototype` | 保真度阶梯原型 |

> **路径失效回退**：design-* 技能内部引用 kit 文件（`tokens/`、`CLAUDE.md`、`scripts/`）时，从 `<配置根>/vendor/ux-ui-agent-skills/` 读取（安装时已拉取）。

### 3.4 子代理委派与 superpowers 参考

**子代理委派是活跃能力**：执行已拆计划时，由模型按 `subagent-delegation` 技能规则**自主决定**是否派发子代理（该技能已吸收 superpowers 方法论，自包含内联，不依赖外部脚本）。触发路径：`planning-and-task-breakdown` 产出计划后 → BUILD 阶段模型按决策条件自主触发。

superpowers 完整技能仍以参考形式存在（不作为独立活跃技能），需要深度细节时参考 `<配置根>/vendor/superpowers/skills/`：

- `using-git-worktrees/` — 并行分支隔离开发
- `subagent-driven-development/` — 子代理驱动 + 两段式审查（其核心已被吸收进 `subagent-delegation`）
- `writing-plans/` — 可执行计划编写方法论

### 3.5 最小化决策阶梯（YAGNI）与 ponytail 参考

**轻量常驻规则**：config 路由片段内置一行常驻阶梯（YAGNI→复用→标准库→原生平台→已装依赖→一行→最小可工作），**只约束代码实现，不影响需求/计划/文档产出**；深度方法论见 `yagni-decision-ladder` 技能（安全护栏、`debt:` 记账注释、one-check 底线、审查镜片附录）。

ponytail 完整规则集仍以参考形式存在（不作为独立活跃技能），需要深度细节时参考 `<配置根>/vendor/ponytail/`（`AGENTS.md`、`skills/`）。

### 3.6 前端需求澄清（改前端但说不清）

**轻量常驻规则**：改前端/UI 且需求含糊（说不出改什么/怎么改）时，必须先澄清再动手，不得跳过——①读现有代码确认现状；②按十维（范围/布局/组件/风格/色彩/排版/密度/状态/响应式/无障碍）+数据/交互/文案澄清；③产出需求清单逐项确认；④明确后进入 `spec-driven-development` 或 `frontend-ui-engineering`。深度流程见 `frontend-requirement-interview` 技能（现状盘点+模糊词翻译+《UI 修改需求清单》模板）。

**边界分工**（防技能冲突）：

| 场景 | 路由 |
|---|---|
| 改前端/UI 且需求含糊 | `frontend-requirement-interview`（先澄清） |
| 全栈/新项目需求含糊 | interview-me → spec-driven-development（其中前端部分再走本技能） |
| 修改已明确具体 | frontend-ui-engineering 直接实现 |
| 系统性升级现有 UI | redesign |
| 明确风格诉求（像 stripe） | apply-aesthetic |
| 通用（非前端）需求含糊 | interview-me |
| 显式 `/br-*` 命令 | BuildRail |

---

## 4. 日常使用场景

### 4.1 新项目全流程

```
用户: 帮我开发一个 TODO 应用
→ AI: 加载 spec-driven-development → 产出 PRD（含技术栈/风格/边界）
→ 你确认 → planning-and-task-breakdown 拆任务 → 逐任务实现+测试
→ code-review 审查 → shipping-and-launch 交付
```

### 4.2 中文一条龙（新手友好）

```
用户: /br-full-dev 帮我开发登录注册功能
→ 全自动：设计 → 计划 → 编码 → 审查
→ 发布前停下汇报，问你是否提交
```

### 4.3 快速修 bug

```
用户: /br-bugfix 登录超时后 app 崩溃，控制台报错: ...
→ 三级自适应：S1 极速 / S2 标准 TDD / S3 深度调试
```

### 4.4 让界面变好看

```
用户: /apply-aesthetic linear 让仪表盘像 Linear
→ 生成设计令牌 → 组件规范 → 生产级代码 → a11y 校验
```

### 4.5 子代理协作（模型自主委派）

```
用户: 按计划实现 XX 功能（计划已由 planning-and-task-breakdown 拆好）
→ 模型执行计划时按 subagent-delegation 决策条件自主判断：
   · 任务独立/S-M 大小/上下文压力大 → 派发 implementer 子代理执行
   · 独立只读调查/验证 → 并行派发 explore 类子代理
   · 单文件小改/强耦合/共享状态 → 自己直接做，不派发
→ 每个子代理任务走"派发 → 报告 → 验收 → 修复循环(≤5轮)" → 记账 → 标完成
→ 全部完成后交给 code-review-and-quality 终审
```

> 子代理派发是模型的**工作方式**，不是用户命令。无需用户显式触发；也无需为单文件改动派发子代理。

### 4.6 改前端但说不清需求（前端需求澄清）

```
用户: 我想改一下我的落地页，让它更有高级感，但具体怎么改我说不太清楚
→ AI: 加载 frontend-requirement-interview
   · 第 0 步现状盘点：读现有代码，把布局/组件/样式翻译成术语向用户确认
   · 十维澄清（一问一答）：范围→布局→组件→风格（先问参照物，再给 6 原型/设计系统）
     →色彩→排版→密度→状态→响应式→无障碍，每问给术语选项，容"你推荐"
   · 补充问：数据来源 / 交互行为 / 内容文案
   · 产出《UI 修改需求清单》逐项确认（打勾/修改/跳过）
→ 确认后交接：风格已定→apply-aesthetic / 直接实现→frontend-ui-engineering / 要规格→spec-driven-development
```

---

## 5. 各工具适配说明

| 工具 | 技能目录 | 命令目录 | 指令文件 | 注意事项 |
|---|---|---|---|---|
| opencode | `~/.config/opencode/skills/` | `.config/opencode/commands/` | `AGENTS.md` + `opencode.json` | 配置合并保留 provider；已放行 `~/.config/opencode/**` 读取 |
| Claude Code | `~/.claude/skills/` | `.claude/commands/` | `CLAUDE.md` | 重启后 `/plugin` 无需操作，自动发现 |
| Cursor | `~/.cursor/skills/` | —（生成 `.cursor/rules/*.mdc`） | rules | 技能在设置中可见；无斜杠命令 |
| Gemini CLI | `~/.gemini/skills/` | `.gemini/commands/` | `GEMINI.md` | `/plan` 与内置冲突，用 `/br-plan`；技能激活需你确认 |
| Codex CLI | plugin 机制 | — | `AGENTS.md` | 需 v0.122+；`@skill` 调用 |
| Windsurf | `.codeium/windsurf/rules/`（无原生技能发现，作为参考） | `.codeium/windsurf/workflows/` | `.windsurfrules` | 技能作为 rules 参考，核心价值在路由规则 |

---

## 6. 更新

```bash
cd fullstack-agent-skills
git pull                          # 拉取本包最新版
node cli/install.js --dry-run     # 预览变更
node cli/install.js               # 覆盖式更新
```

- 技能/命令为覆盖式复制，更新安全
- 指令文件为幂等追加（标记块替换），不会重复
- vendor 已存在则 `git pull --ff-only` 更新

---

## 7. 卸载

删除以下内容（按工具不同路径有差异，见 [第 5 节](#5-各工具适配说明)）：

1. 技能目录中本包的 54 个技能目录
2. 命令目录中本包的 13 个 .md
3. 配置根目录 `references/`（如无其他用途）
4. `vendor/` 目录（ux-ui-agent-skills、superpowers）
5. 指令文件中带 `<!-- fullstack-agent-skills:start/end -->` 的段落
6. （opencode）opencode.json 中本包合并的 `instructions` 与 `permission.external_directory` 键

---

## 8. 故障排查

| 症状 | 原因 | 解决 |
|---|---|---|
| 技能列表里找不到 | 技能名重复被忽略 / 目录权限 | 检查目标 skills 目录；重跑安装 |
| 技能加载但引用文件缺失 | kit 未拉取（--no-vendor 或网络失败） | 手动 `git clone --depth 1 https://github.com/plugin87/ux-ui-agent-skills.git <配置根>/vendor/ux-ui-agent-skills` |
| 命令不生效 | 工具无命令机制（Cursor/Codex） | Cursor 用路由规则；Codex 用 `@skill` |
| 路由规则没追加 | 指令文件被其他工具接管 | 检查 AGENTS.md/CLAUDE.md 是否含标记块 |
| opencode 配置合并失败 | 配置文件非常规 JSON/JSONC | 安装器已兼容 JSONC；如仍失败检查手写格式 |
| Gemini 下 `/plan` 冲突 | Gemini 内置 /plan | 用 `/br-plan` |
| vendor 拉取慢/失败 | 网络 | 加 `--no-vendor` 装主体，之后手动补拉 |

---

## 9. 开发与维护

### 9.1 测试

```bash
npm test          # 等价 node --test（自动发现 tests/ 下全部用例）
```

CI（`.github/workflows/ci.yml`）在 Node 18/20/22 上跑同一套测试。

### 9.2 包结构改动规范

- 新增技能：放进 `skills/<name>/SKILL.md`（frontmatter 必须含 `name` + `description`，全小写连字符）
- 新增命令：放进 `commands/<name>.md`
- 改工具映射：编辑 `cli/agents.json`
- 改路由规则：编辑 `config/agents-rules.md`（各工具片段保持同步）

### 9.3 上游同步

skills/commands/references 是上游快照，升级流程：

```bash
# 以 addyosmani 为例
git clone --depth 1 https://github.com/addyosmani/agent-skills.git /tmp/as
robocopy /tmp/as/skills D:\fullstack-agent-skills\skills /E   # 或 rsync -a
# 重新跑 npm test + 检查 CHANGELOG 补记
```

> 注意：不打包 cangjie-skill、backend/frontend/integration 等用户私有技能（版权归属不明）。

### 9.4 版本与发布（双轨制）

> **核心原则：PR 与 Release 分离。** 日常修改一律走流程 A（PR，手动 merge），**不**自动发版；仅当维护者**显式给出 release 指令**时才执行流程 B。**PR 绝不自动 merge**，必须由维护者手动确认。

#### 流程 A：日常变更（PR 流程，默认）

适用于：bug 修复、功能增强、文档更新、上游快照同步等所有非版本发布的变更。

1. 本地 `npm test` 全绿
2. 建分支（`fix/`、`feat/`、`docs/`、`chore/` 前缀）→ commit → push
3. 创建 PR → 等 CI 通过（Node 18/20/22）
4. **维护者手动 review 并 merge**（AI 不自动 merge）
5. merge 后删除远端分支

**文档改动范围**：只改与本次变更直接相关的文件；`CHANGELOG.md` 的改动记入 `[Unreleased]` 段，**不**创建新版本条目；**不**改 version、**不**打 tag、**不**建 release。

#### 流程 B：版本发布（Release 流程，仅显式指令）

适用于：维护者明确要求发版时（说"发布 / release / 发版 / 打 tag / 出个版本"）。无指令不得执行。

1. 前置：待发布变更已合并到 main（可先走流程 A，或随 release 分支一次 PR 合并——同样手动 merge）
2. 更新 `CHANGELOG.md`：`[Unreleased]` → `[X.Y.Z] - YYYY-MM-DD`
3. 更新 `package.json` 的 `version`
4. 本地 `npm test` 全绿 → push → PR → **手动 merge**
5. `git tag vX.Y.Z` → push → `gh release create vX.Y.Z --title "vX.Y.Z — <一句话>" --notes-file <说明>`

**四者一致性**：CHANGELOG 版本条目 = package.json version = git tag = Release title 中的版本（必须全部相等）。

**语义化版本**：`patch`=bug 修复 / `minor`=新功能（向后兼容）/ `major`=破坏性变更。

**文档改动范围**：必须改 `CHANGELOG.md` 与 `package.json`（version）；README/docs 提及版本处如有变化同步；Release notes 内容基于 CHANGELOG 对应条目。

#### 提交与说明规范

**commit message**（conventional commits，中文摘要）：
```
feat: 新增 XX 功能        # 类型: 一句话摘要（动词开头）
fix: 修复 XX 问题
docs: 更新 XX 文档
ci: 调整 XX 流水线
```

**PR 描述**（中文）：
```
## 概要
## 内容
## 验证        # 勾选：npm test / CI / 其他
## 待办 / 备注
```

**Release notes**：基于 CHANGELOG 条目，按"新增 / 修复 / 变更 / 移除"分类。

---

## 10. 常见问题

**Q：装完后所有项目都生效吗？**
A：`--scope global`（默认）所有项目生效；`--scope project` 仅当前项目。

**Q：技能和我的现有技能冲突怎么办？**
A：安装器会检测同名冲突并警告。本项目技能名设计为与前缀区分（br-*、design-* 等），一般无冲突。

**Q：为什么有"两个 TDD"？**
A：仅 addyosmani 提供 `test-driven-development`；superpowers 的未注册。遵循"一个主路由"原则。

**Q：Codex 上没命令怎么用 BuildRail？**
A：Codex 无斜杠命令机制。用 `@br-full-dev` 不行的话，直接自然语言"按 BuildRail 全自动流程开发 XX"。

**Q：想长期维护这套包？**
A：建自己的 fork，用 9.3 的上游同步流程定期拉新，改 CHANGELOG 后发版本。
