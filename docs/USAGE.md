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
├── skills/                    # 53 个技能（SKILL.md 标准格式）
│   ├── (24 个无前缀)          # addyosmani 六阶段全流程
│   ├── br-* / idea            # BuildRail 基础技能
│   ├── design-* 等 16 个      # ux-ui 设计层
│   ├── subagent-delegation    # 本包自有：子代理自主委派（执行引擎）
│   ├── yagni-decision-ladder  # 本包自有：写代码前最小化决策阶梯（吸收 ponytail）
│   └── frontend-requirement-interview # 本包自有：改前端需求含糊时现状盘点+十维澄清
├── commands/                  # 13 个 BuildRail 中文命令
├── references/                # 11 个清单/契约（7 addyosmani + 2 吸收自 Hallmark/Impeccable + 2 本包自研 review-convergence/traceability）
├── agents/                    # 4 个专项审查 persona（code-reviewer 等，安装时复制到 opencode/claude）
├── evals/                     # 24 个 addyosmani 技能的评价用例（Tier 2 触发路由，配合 scripts/run-evals.js）
├── scripts/                   # 自研校验/评价脚本（validate-skills.js、run-evals.js）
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
├── docs/                      # 使用/落地/技能规范/上游快照文档
├── licenses/                  # 本包 MIT + 上游来源声明
├── .codex-plugin/             # Codex 插件清单
├── CHANGELOG.md               # 变更记录
└── AI-INSTALL.md              # AI 场景感知安装指引
```

**技能内容来源（MIT，详见 [licenses/THIRD_PARTY_NOTICES.md](../licenses/THIRD_PARTY_NOTICES.md)）：**

| 来源 | 贡献 | 角色 |
|---|---|---|
| addyosmani/agent-skills | 24 技能 + 7 检查清单 + 4 personas + 24 evals cases | 六阶段主流程（自动路由） |
| iZiTTMarvin/BuildRail | 10 技能 + 13 命令 | 中文显式命令 |
| plugin87/ux-ui-agent-skills | 16 技能 + 设计 kit | UI 风格/设计系统/无障碍 |
| obra/superpowers | 方法论文档（vendor） | 方法论已被吸收进 `subagent-delegation`，仅深度参考 |
| DietrichGebert/ponytail | YAGNI 阶梯规则集（vendor） | 方法论已被吸收进 `yagni-decision-ladder`，仅深度参考 |
| Nutlope/hallmark | 反 AI 味方法论（吸收） | slop-test 门禁/宏结构多样性 → `references/anti-slop-checklist.md`、`references/macrostructures.md`；study → `image-to-code` |
| pbakaus/impeccable | 反 AI 味方法论（吸收，Apache 2.0） | detector 规则/四 register/craft-floor/DESIGN.md 契约 → 本包 references 与设计技能 |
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
| `--no-vendor` | 关 | 跳过 vendor（ux-ui kit / superpowers / ponytail）git 拉取 |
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

- **skills**：53 个技能 → 工具的全局技能目录
- **commands**：13 个命令 → 工具的命令目录（Cursor 无命令机制，改为生成路由规则）
- **references**：11 个清单/契约 → 配置根目录 `references/`
- **personas**（opencode/claude）：4 个审查 persona → `agents/`（opencode 注入 subagent+read-only frontmatter，claude 原样复制）
- **路由规则**：追加到 AGENTS.md / CLAUDE.md / GEMINI.md 等（带标记块，幂等）
- **配置**（仅 opencode）：合并 `instructions` + `permission` 到 opencode.json
- **vendor**（仅 global）：git 拉取 ux-ui kit + superpowers + ponytail 到 `vendor/`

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
| DEFINE | 新项目/功能/模糊需求 | `spec-driven-development`；需求含糊先 `interview-me` / `idea-refine`；**改前端/UI 且需求含糊先 `frontend-requirement-interview`**（现状盘点+十维澄清）；方案文档编写用**增强模板**（现状盘点/技术栈/数据接口边界/影响范围逐文件/冲突风险预分析，见 3.7） |
| PLAN | 有 spec 需拆任务 | `planning-and-task-breakdown`（增强任务模板：前置条件/验证命令/影响冲突/风险回滚）；**方案/计划产出后、动手实现前先过冲突审查**（多轮多角色多角度无上限，收敛才 APPROVED，见 3.7） |
| BUILD | 实现 | `incremental-implementation` + `test-driven-development`；UI 用 `frontend-ui-engineering`；API 用 `api-and-interface-design`；框架决策用 `source-driven-development` |
| VERIFY | 测试/调试 | `browser-testing-with-devtools`、`debugging-and-error-recovery` |
| REVIEW | 合并前 | `code-review-and-quality`、`security-and-hardening`、`performance-optimization`；审查 UI/设计产物时用 `design-review`（含 `references/anti-slop-checklist.md` 反 AI 味清单） |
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

**轻量常驻规则**：改前端/UI 且需求含糊（说不出改什么/怎么改）时，必须先澄清再动手，不得跳过（`/br-*` 显式命令除外）——①读现有代码确认现状；②按十维（范围/布局/组件/风格/色彩/排版/密度/状态/响应式/无障碍）+数据/交互/文案澄清；③产出需求清单逐项确认；④明确后进入 `spec-driven-development` 或 `frontend-ui-engineering`。深度流程见 `frontend-requirement-interview` 技能（现状盘点+模糊词翻译+《UI 修改需求清单》模板）。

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

### 3.7 方案/计划细节与冲突审查

**更细致的方案文档模板**（`br-office-hours` / `br-brainstorming` / `spec-driven-development` 已增强）：
- **现状盘点**：动手写方案前先读现有代码/架构/依赖，产出清单（技术栈、目录、关键模块、依赖、数据模型、样式体系）
- **技术栈与架构约束**：不能动的模块、既有模式、性能/安全/合规要求
- **数据模型与接口边界**：数据来源/API 契约/类型定义，与现有契约的兼容方式
- **影响范围（逐现有文件）**：每个现有文件/模块 + 影响方式（新增/修改/删除/替换）+ 是否影响现有行为
- **冲突风险预分析**：初步列出与现有架构/命名/契约/依赖的潜在冲突，待审查验证
- **验收标准写法指导**：具体可验证（含命令/可观察行为），内嵌好/坏例子

**更细致的执行计划模板**（`br-task-breakdown` / `planning-and-task-breakdown` 已增强）：每任务含 前置条件/现状、验证命令（写死具体命令）、影响与冲突说明（break 谁）、风险/回滚；计划头部含「冲突审查结果」回填区。

**冲突审查（多轮多角色多角度，无上限，收敛才通过）**：`br-scope-check` 已增强为 18 维检查——
- 基础质量 6 项（复用/最小变更集/复杂度/技术选型/完整性/Not Doing 一致性）
- 代码级冲突 6 维（架构模式/现有功能破坏/命名符号/数据模型与API契约/依赖配置/重复造轮子）
- 包级一致性 4 维（技能名唯一/config 多变体同步/测试断言与技能数/文档-CHANGELOG-licenses 同步）
- 合理性 2 维（范围复杂度时序/方案自洽）

审查按**多轮多角色多角度**执行：第 1 轮工程实现（第二步全量 18 维）→ 后续轮架构/设计系统/包维护者 → **对抗全组复查（全 18 维）必须至少执行一次**；有子代理能力时每轮角色视角**派独立 read-only 子代理**（不传主代理结论），无子代理则降级顺序执行并标注。**收敛 = 连续两轮 HIGH=0 且 MEDIUM=0 且 LOW=0 且 NIT=0** 才 APPROVED；未决 Critical/High 不再自动记 tradeoff，升级用户或用户显式豁免（收敛与失效自适应契约见 `references/review-convergence.md`）。**小改动豁免**：单文件精确改动、已过 `/br-iterate` 范围门控、`/br-bugfix`、spec 已含明确任务时跳过。`/br-plan` 已把"审方案文档 + 审执行计划"编为标准步骤。

### 3.8 代码审查多轮循环（复检轮，无上限，零问题才 pass）

合并前的代码审查按**复检轮**循环，直到**连续两轮全量审查零问题（所有严重度，含 NIT）**才 `pass`（无固定轮数上限）：

- **任务级 review（`/run` 内）**：每个任务验收通过后做一次代码质量 review（子代理优先/降级自查标注）；**Critical/High 当场修**（修后重验 + 重派 reviewer 复检）；Medium/Low 记入 `review.issues[]` 账本；豁免门控（`<100 行且 ≤1 文件且非核心业务且非配置`，实现后按实际 diff 判定）。
- **大审查复检轮（`/br-review`）**：第 1 轮五轴全量 + 合并任务级问题 → 问题汇总表 + 根因分析 → 修复 → fresh-context 复检；后续轮复检（上轮问题 + 修复 diff 独立五轴 + 调用方回归 + 全量测试重跑，不传 CLAIM）。连续多轮未收敛触发方向诊断与自动策略调整（切 persona、重定 BASE、回退换方案、回 spec 修订，见 `references/review-convergence.md`）。
- **verdict 二态**：`pass`（连续两轮零问题）/ `block`（有任何未决问题）；不再有 `conditional`/`conditional_with_debt`/`debt`；未决问题唯一出口 = 用户显式豁免（`waived` 证据链）或升级用户。
- **问题账本**：`review.issues[]` 单一权威（稳定 id、去重键去 line、fixed 由下一轮独立复检翻转、修复必须带 fix_evidence）；豁免独立数组（`waived`），下次运行复查旧豁免。

> **三个"无轮数上限 + 收敛才放行"的区分**：本节的**复检轮**（代码审查，连续两轮零问题才 pass）≠ 3.7 的**视角轮**（计划冲突审查，HIGH=0 且 MEDIUM=0 且 LOW=0 且 NIT=0 才 APPROVED）≠ 4.5 的**修复轮**（子代理单任务修复，问题清零才收敛）。收敛判据与失效自适应见 `references/review-convergence.md`。

### 3.9 反 AI 味设计审查（吸收 Hallmark + Impeccable）

**交稿/验收前**对 UI 产物做反 AI 味审查（常驻规则，config 已内置）：

- **清单**：`references/anti-slop-checklist.md`——合并 Hallmark 57 条 slop-test 门禁 + Impeccable 59 条 detector 规则，**只收录本包设计 kit（`taste/design-taste.md`）未覆盖的门禁**：
  - **诚实文案**（Critical/HIGH）：禁编造指标/证言/logo/可验证事实——"+47% 转化率"、"trusted by 50,000+ teams" 一律替换为 `—`+标注灰块或问用户
  - **伪 chrome**（MEDIUM）：禁手画浏览器栏/手机框/代码窗/IDE chrome——用真实截图包 `<figure>`
  - **token 纪律**（HIGH）：禁内联色值/字体绕过 token 块
  - **响应式翻车项**：图片轨道裸 `1fr`、双行可点击文字、display 长词溢出、双 sticky 重叠、radio tab 滚动跳变
  - **结构轮换**：连续输出不同宏结构（`references/macrostructures.md`）
  - **advisory 分级**（LOW，默认不计数）：em-dash 饱和、shape-assembled 插图等
- **执行**：`design-review` 技能加载清单逐条核对，输出分级 punch list（rule id · 严重级 · file:line · 一句修复）；Critical/HIGH 修复后再交。
- **机器核对（可选）**：如项目已装 `npx impeccable detect <path>`（Impeccable CLI），可跑 59 条确定性规则进 CI（`--json`），与人工清单互补。
- **豁免**：品牌锚定的字体/色板即使命中 overused-font/cream-palette 也保留（注释记录理由）；单文件可用 `<!-- impeccable-disable <rule-id>: <reason> -->` 豁免。

**借鉴风格（study 工作流）**：用户贴截图/URL 想模仿某站 → `image-to-code` 走 DNA 诊断先行流程（URL 模式读 HTML/CSS 提取精确字体色值 → 诊断报告 → 三选一：build with DNA / lock design.md / 仅诊断）。拒绝模板市场（ThemeForest/Framer/Webflow），远程内容按不可信数据处理（防注入），design.md 导出需出处 attestation。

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
→ 每个子代理任务走"派发 → 报告 → 验收 → 修复循环（无上限，收敛才停）" → 记账 → 标完成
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

### 4.7 改 UI 验收前反 AI 味审查 / 借鉴某站风格

```
用户: 帮我看看这个落地页是不是像 AI 生成的 / 这个页面要上线了先审查一遍
→ AI: 加载 design-review（REVIEW 阶段）
   · 6 维评分 + Nielsen 10 + a11y 维度
   · 过 references/anti-slop-checklist.md：诚实文案（有没有编造指标/证言）→ 伪 chrome →
     token 纪律 → 结构轮换 → 响应式翻车项
   · 输出分级 punch list（rule id · Critical/HIGH/MEDIUM/LOW/NIT · file:line · 一句修复）
   · pre-emit 6 轴自审（P/H/E/S/R/V，<3 触发修订）
→ Critical/HIGH 修复后再交；可选用 npx impeccable detect <path> 机器核对

用户: 这个网站的排版和配色我很喜欢，帮我做个差不多的
→ AI: 加载 image-to-code（study 工作流）
   · URL 模式读 HTML/CSS 提取精确字体/色值（远程内容当不可信数据处理，拒绝模板市场）
   · 诊断报告先行（宏结构/原型/字型配对/色彩锚点/节奏盲区如实披露）
   · 三选一：build with DNA / lock design.md（需出处证明）/ 仅诊断
→ 按提取的 DNA 生成你自己的内容，不复制对方像素/图片/文案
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
- **废弃技能清理**：安装器只覆盖源中存在的技能，不会删除目标目录里已被本包废弃的旧技能目录（如本次更新起废弃的 `performance`）。升级后如发现旧技能仍被工具注册，手动删除对应技能目录（opencode: `~/.config/opencode/skills/performance/` 等，路径见 [第 5 节](#5-各工具适配说明)）。

---

## 7. 卸载

删除以下内容（按工具不同路径有差异，见 [第 5 节](#5-各工具适配说明)）：

1. 技能目录中本包的 53 个技能目录
2. 命令目录中本包的 13 个 .md
3. 配置根目录 `references/`（如无其他用途）
4. `vendor/` 目录（ux-ui-agent-skills、superpowers、ponytail）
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

### 9.3 维护模式（自维护，保留上游署名）

本项目由维护者**单独维护**，skills/commands/references 不再是不可改的上游快照——**可以直接修改、增强任何技能与命令**（如 3.7 的模板与冲突审查增强、3.9 的反 AI 味清单与宏结构目录，均是直接增强/吸收）。

- **保留上游署名**：修改内容仍遵守 MIT/Apache 2.0 许可的版权声明要求，见 [licenses/THIRD_PARTY_NOTICES.md](../licenses/THIRD_PARTY_NOTICES.md)；从上游吸收了方法论的技能须在正文保留来源署名（如 `subagent-delegation`、`yagni-decision-ladder`；`references/anti-slop-checklist.md` 与 `references/macrostructures.md` 吸收自 Hallmark/Impeccable，正文已注明）。
- **新增参考文件**：`references/` 下的检查清单（`anti-slop-checklist.md` 等）会随安装器复制到各工具配置的 references 目录，技能内以 `references/<name>.md` 引用。
- **上游仅作参考**：如需对比上游最新内容，可选择性拉取（不强制同步）：
  ```bash
  # 以 addyosmani 为例，仅作参考对比
  git clone --depth 1 https://github.com/addyosmani/agent-skills.git /tmp/as
  ```
- 注意：不打包 cangjie-skill、backend/frontend/integration 等用户私有技能（版权归属不明）。

### 9.4 版本与发布（双轨制）

> **核心原则：PR 与 Release 分离。** 日常修改一律走流程 A（PR，手动 merge），**不**自动发版；仅当维护者**显式给出 release 指令**时才执行流程 B。**PR 绝不自动 merge**，必须由维护者手动确认。

#### 流程 A：日常变更（PR 流程，默认）

适用于：bug 修复、功能增强、文档更新、技能增强（自维护直接改）等所有非版本发布的变更。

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
