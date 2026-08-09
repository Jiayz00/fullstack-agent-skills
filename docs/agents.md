# Agent Personas（专项审查人格）

> 本文件为上游 addyosmani/agent-skills `docs/agents.md` 的本地化版本：调用入口改为本包的 `/br-review` 复检轮与 `/br-ship`，并新增「persona ↔ 复检轮」映射。上游原文：`docs/UPSTREAM-SNAPSHOT.md` 标注来源 commit。

专项人格（persona）是扮演单一角色、持有单一视角的专家。每个 persona 是一个 Markdown 文件，由宿主工具作为系统提示词/子代理消费。

| Persona | 角色 | 最佳用途 |
|---------|------|----------|
| [code-reviewer](../agents/code-reviewer.md) | 资深 Staff 工程师 | 合并前五轴审查 |
| [security-auditor](../agents/security-auditor.md) | 安全工程师 | 漏洞检测、OWASP 风格审计 |
| [test-engineer](../agents/test-engineer.md) | QA 工程师 | 测试策略、覆盖分析、Prove-It 模式 |
| [web-performance-auditor](../agents/web-performance-auditor.md) | Web 性能工程师 | Core Web Vitals 审计、加载/渲染/网络分析 |

## persona 与 skill / 命令的关系（三层模型）

| 层 | 是什么 | 例子 | 编排角色 |
|---|---|---|---|
| **Skill** | 带步骤与退出条件的工作流 | `code-review-and-quality` | *how*——在 persona 或命令内部被调用 |
| **Persona** | 带视角与输出格式的角色 | `code-reviewer` | *who*——采纳视角、产出报告 |
| **Command** | 用户入口 | `/br-review`、`/br-ship` | *when*——编排 persona 与 skill |

用户（或斜杠命令）是编排者。**personas 不得调用其他 personas**——编排是命令/用户的职责。

## 何时使用

### 直接调用（用户主动）
- "审查这个 PR" → 调 `code-reviewer`
- "`auth.ts` 有没有安全问题？" → 调 `security-auditor`
- "checkout 流程缺什么测试？" → 调 `test-engineer`
- "审计产品页的 Core Web Vitals" → 调 `web-performance-auditor`

### 经命令调用
- `/br-review` → 复检轮默认派 `code-reviewer`；按根因切到对应专项（见下方映射）
- `/br-full-dev` 阶段 4 → 综合复检轮（同上）
- `/br-ship` → 发布前按 `review` 门禁判断，不放行即升级

## persona ↔ 复检轮映射（本包集成核心）

本包审查纪律：**无轮数上限 · 零问题（所有严重度含 NIT）才放行 · 连续两轮全零确认 · 方向失效自动调整**（契约见 `references/review-convergence.md`）。persona 是复检轮子代理的**角色定义**，按轮次与问题根因动态选择。

### 映射 A：轮次 → 默认 persona

| 轮次 | 默认 | 触发追加（并行） |
|---|---|---|
| 第 1 轮初检 | **code-reviewer**（五轴全景） | diff 涉安全敏感面 → 并行 **security-auditor**；纯前端/性能敏感 → **web-performance-auditor**；测试覆盖受质疑 → **test-engineer** |
| 后续复检轮 | 按上轮 `root_cause` 分布选（映射 B） | 多根因类 → 并行 2 个 persona，报告合并 |

### 映射 B：`review.issues[].root_cause` → 复检 persona

| 上轮根因 | 复检 persona | 主视角 |
|---|---|---|
| 安全（含任何 Critical） | **security-auditor** | OWASP/威胁建模/密钥/输入边界/依赖审计 |
| 性能 | **web-performance-auditor** | Core Web Vitals/网络/渲染/N+1 |
| 正确性（覆盖/测试受质疑） | **test-engineer** | 测试策略/覆盖分析/Prove-It |
| 外部依赖 | **security-auditor**（审计）或 code-reviewer | 依赖维护/许可证/已知漏洞 |
| 可读性 / 架构 / 规范设计 | **code-reviewer** | 五轴全景 |
| 混合多类 | code-reviewer + 对应专项**并行** | 合并报告 |

### 映射 C：无子代理能力时的降级视角

| 原降级视角 | 新增 persona 视角 |
|---|---|
| 工程 → | **code-reviewer** |
| 架构 / 设计系统 / 包维护者 / 对抗 | 保留现有 |
| （新增） | **security-auditor** / **test-engineer** / **web-performance-auditor** 按根因顶替通用轮次 |

### 契约要点（复检轮派发时必须遵守）
1. **persona 是主视角，不豁免独立五轴扫描**——防复检退化为只验修复。
2. **全部 read-only**：persona 子代理禁 edit 类工具（安装器注入 frontmatter 强制）。
3. **不传 CLAIM**：上轮问题清单只作"审查对象范围"，结论不传给复检 persona。
4. **方向失效即切 persona**：连续多轮未收敛时，切换 persona/多视角并行是方向自适应的手段之一（见 `references/review-convergence.md`）。
5. 无 persona 匹配的根因（如 `规范设计`）回落 `code-reviewer`。

## persona 规则

1. 一个 persona = 单一角色 + 单一输出格式；要加第二个角色就建第二个 persona。
2. **personas 不得调用其他 personas**。编排是命令或用户的职责。
3. persona 可调用 skill（*how*）。
4. 每个 persona 文件末尾有 "Composition" 块，说明它处于三层模型的哪个位置。

## 工具接入

- **opencode**：安装器把 persona 写入 `~/.config/opencode/agents/`（项目级 `.opencode/agents/`），frontmatter 注入 `mode: subagent` + `permission{edit:deny, bash:deny}`（read-only）。主代理经 `task` 工具以 `subagent_type: code-reviewer` 等调用。
- **Claude Code**：安装器把 persona 原样复制到 `~/.claude/agents/`，自动发现为 subagent，经 Agent 工具调用。
- **cursor / gemini / codex / windsurf**：无本包 persona 自动安装；按系统提示词直接使用 persona 正文，或降级为映射 C 的换角色自查。
- 各 persona 正文末尾的相对引用 `../docs/agents.md`：安装器在复制时若目标不含 docs/，该链接失效——用系统提示词使用 persona 时忽略该链接（本文件即为权威说明）。
- **references 类相对引用**（如 web-performance-auditor 正文的 `references/performance-checklist.md`）：安装到用户配置后同样失效——子代理按 CWV 标准执行，不依赖失效链接。
- **web-performance-auditor 的 CLI 路径**：安装器为审查子代理注入 `permission{bash: deny}`（read-only），deep mode 依赖 `npx lighthouse`/Chrome DevTools MCP 等 CLI 采集时会受限于此。默认放行只读安全；需要 CLI 采集时，用户可自行把安装出的 persona 文件里 `bash: deny` 改为 `bash: ask`，或依赖 MCP 通道。

## 新增 persona

1. 在 `agents/<role>.md` 建文件，frontmatter 用现有 persona 的格式（`name`+`description`）。
2. 定义角色、范围、输出格式、规则。
3. 文末加 **Composition** 块。
4. 把 persona 加入上方表格；若启用新编排模式，先在 `references/orchestration-patterns.md` 记录再实现。
