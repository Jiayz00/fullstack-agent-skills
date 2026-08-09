# Changelog

本项目的所有重要变更都将记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### 变更
- **审查门限全面收紧：ALL 清零 + 连续两轮确认**：所有五级严重度（Critical/HIGH/MEDIUM/LOW/NIT）必须全零才放行，NIT 不再豁免；退出条件从"某轮零问题"改为"连续两轮全量审查零问题"（防止修复引入新低严重度问题）；视角轮收敛条件从 HIGH=0 扩展为 HIGH=0 且 MEDIUM=0 且 LOW=0 且 NIT=0；子代理修复轮一并记录 Nit 到 deferred-minor；task-level review 同步记录 Nit；design-review 新增审查上下文收敛引用。全仓 ~55 处同步（references/skills/commands/config/docs）。

### 新增
- **审查纪律统一收紧（三处无上限 + 零问题才放行 + 方向失效自适应）**：新增共享契约 `references/review-convergence.md`（失效信号含净数量弹跳、方向诊断、自动策略调整、方向调整预算 ≤3、收敛才放行）；`br-review` 复检轮 / `br-scope-check` 视角轮 / `subagent-delegation` 修复轮去掉 ≤5 轮上限；verdict 四态改**二态（pass/block）**——零非-NIT 问题才 pass，删除 `conditional`/`conditional_with_debt`/`debt[]` 自动放行，未决问题唯一出口 = 用户显式豁免（`waived` 证据链）；移除 scope-check 的 tradeoff 自动放行（未决冲突收敛 HIGH=0 才 APPROVED）。全仓 ~60 处引用点同步（skills/commands/config 5 变体/docs/README）。
- **4 个专项审查 persona**（`agents/`，上游引入）：code-reviewer / security-auditor / test-engineer / web-performance-auditor；`docs/agents.md` 写入 persona↔复检轮映射；安装器接入（opencode 注入 subagent+read-only frontmatter，claude 原样复制）。
- **evals 评价装置（Tier 2 触发路由）**：引入上游 `evals/cases/*.json` ×24；自研 `scripts/run-evals.js`（TF-IDF 触发路由，语料限定 24 个 addyosmani 技能；硬门禁 = negative 反向路由 + positive 灾难性误路由(rank>8) + rank-1 率）+ `scripts/validate-skills.js`（结构校验）；进 CI；rank-1 基线 ≈82%。
- **溯源路由留痕**：新增 `references/traceability.md`（登记契约 + `.buildrail/index.md` 四节 + 发布快照）；13 个 writer skill 接入登记；`br-status` 渲染溯源视图。
- 上游快照记录 `docs/UPSTREAM-SNAPSHOT.md`；移植 adoption-guide / skill-anatomy / comparison / agents 文档。

### 变更
- `documentation-and-adrs` description 补充 ADR 路由词表（evals 触发言语料对齐）。

### 修复
- evals `--min-rank1` NaN/非法值静默失效 → 参数校验；分词先滤停用词再词干、保护 s 结尾实义词。
- traceability 权威方向修正（index.md 为唯一权威，documents[] 降级可选镜像）。

## [0.3.0] - 2026-08-04

### 新增
- **新增反 AI 味设计方法论（吸收 Hallmark + Impeccable，去冗余落地）**：
  - 新增 `references/anti-slop-checklist.md`：合并 Hallmark 57 条 slop-test 门禁 + Impeccable 59 条 detector 规则，**以验收/审查视角为主**（主体为 kit 未覆盖门禁，个别与 kit 重叠处以 `extends kit` 标注补可测量边界与严重级）：诚实文案禁编造指标/证言/logo、伪 chrome 禁手画浏览器/手机/IDE 框、token 纪律、响应式翻车项、结构轮换、advisory 分级、豁免逃生阀 + `npx impeccable detect` 外部工具对接
  - 新增 `references/macrostructures.md`：21 种命名页面宏结构 + 强制轮换规则 + 项目记忆（吸收 Hallmark 结构多样性机制，防连续输出同构）
  - 增强 `design-review`：审查步骤补反 AI 味清单 + **pre-emit 6 轴自审**（P/H/E/S/R/V，<3 触发修订）+ 诚实文案/伪 chrome 非协商输出项
  - 增强 `image-to-code`：**吸收 Hallmark `study` 工作流**——URL/截图双模式、诊断先行三选一（build with DNA / lock design.md / 仅诊断）、拒绝层（模板市场拒收 + 远程内容不可信防注入）、design.md 导出含出处 attestation
  - 增强 `design-tokens`：新增 **DESIGN.md 便携设计契约**格式（YAML 色板/字号阶梯/圆角/组件，与 DTCG 互补，可被机器校验）
  - 增强 `redesign`：Diagnose 补反 AI 味清单 + 宏结构轮换（"换结构指纹而非换色"）
  - 增强 `frontend-requirement-interview`：风格维度加**四 register**（Persuade/Operate/Read/Experience）+ 参考 URL/截图走 image-to-code DNA 诊断
  - 增强 `design-code`/`design-component`：输出规则补诚实文案/伪 chrome 引用
  - **去冗余**：`performance`（ux-ui）与 `performance-optimization`（addyosmani）前端 CWV 高度重复 → 合并。`performance` 独有增量（动画性能/设计系统 runtime 成本/skeleton 防 CLS）并入 `performance-optimization` 后**废弃 `performance`**，技能数 54→53
  - 测试断言同步：`tests/install.test.js` `EXPECTED_SKILL_COUNT` 54→53、references 计数 7→9；`tests/config-sync.test.js` `UPSTREAM_SNAPSHOT_COUNT` 51→50、新增反 AI 味 marker 与参考文件存在断言
  - **分工边界表**：`frontend-ui-engineering` 与 `design-code` 互加分工边界表（工程/state vs token 驱动渲染 vs spec 先行），`design-component` 作为两表中分工行；防重复评审
  - config 5 变体：REVIEW 阶段补"审查 UI 用 design-review 含反 AI 味清单"；新增轻量常驻行「设计/UI 产物交稿或验收前先过反 AI 味清单」；ux-ui 来源表删除 `performance`
  - 新增 `tests/config-sync.test.js` 反 AI 味清单 marker 断言与参考文件存在断言

- 新增 `frontend-requirement-interview` 技能（第 54 个，本包自有；后随 `performance` 废弃净回落到 53）：改前端/UI 但需求含糊、说不出专业术语时，先读现有代码做现状盘点，再按十维澄清（范围/布局/组件/风格/色彩/排版/密度/状态/响应式/无障碍）+ 数据/交互/文案补充，把模糊想法翻译成术语，产出《UI 修改需求清单》逐项确认后交接下游（spec-driven-development / frontend-ui-engineering / apply-aesthetic / image-to-code）。只澄清需求不写码
- **新增代码审查多轮循环（复检轮，≤5 轮）**：`/run` 每任务验收后加任务级 review（子代理优先/降级自查标注；Critical/High 当场修 + 重派 reviewer 复检，返工 ≤2 轮独立预算；Medium/Low 记 `review.issues[]` 账本；豁免门控按实现后实际 diff 判定）；`br-review`/`code-review-and-quality` 大审查升级为复检轮（第 1 轮五轴 + 合并账本 → 汇总表 + 根因分析 → fresh-context 复检，第 2-5 轮复检含独立五轴 + 调用方回归 + 全量测试重跑）；新增 **verdict 四态**（pass / conditional / conditional_with_debt / block）；问题账本单一权威（稳定 id、去重键去 line、fixed 由下一轮独立复检翻转、修复带 fix_evidence、debt 下次运行复查）
- 新增 `tests/config-sync.test.js` 前端澄清常驻行标记断言（`FRONTEND_CLARIFY_MARKER`，5 个路由 config 变体均含且 opencode.json 不含）
- 增强 `br-scope-check` 为 **18 维检查 + 多轮多角色多角度审查（上限 5 轮）**：基础质量 6 项 + 代码级冲突 6 维（架构模式/现有功能破坏/命名符号/数据模型与API契约/依赖配置/重复造轮子）+ 包级一致性 4 维（技能名唯一/config 多变体同步/测试断言与技能数/文档-CHANGELOG-licenses 同步）+ 合理性 2 维；审查对象扩展为**方案文档 + 执行计划**
- 新增 `tests/config-sync.test.js` 冲突审查常驻行标记断言（`CONFLICT_REVIEW_MARKER`）、REVIEW 多轮复检标记断言（`REVIEW_MULTIROUND_MARKER`）与代码审查契约字段/四端引用断言

### 变更
- **修复 opencode 侧边栏 todo 不实时更新**：`/run` 任务循环各状态变化点（开始/完成/跳过/需修复）补齐实时 `todowrite` 同步指令；`br-task-breakdown`/`br-plan` 计划确认后创建 todo 清单；config/agents-rules.md todo 映射段强化"执行类流程逐任务实时同步 + 压缩后读 state.json 重建 todo 列表"（防上下文压缩丢失）；新增 opencode-todo 压缩恢复断言
- **强化 todo 实时更新为硬门禁**：config/agents-rules.md 新增 **todo-first 硬门禁**（每完成一个可独立验证单元——每个文件改动/计划任务/检查项/审查轮次——后、开始下一个之前，必须先调用 `todowrite` 更新侧边栏，未更新不得开始下一步，攒批=违规）；`incremental-implementation` 增量清单加 todowrite 门禁项；`subagent-delegation` 单任务循环加逐轮 todowrite 同步；新增 opencode-todo todo-first 硬门禁断言
- config 5 个路由变体（agents-rules/claude/gemini/windsurf/cursor）DEFINE 阶段挂载 `frontend-requirement-interview`；新增轻量常驻规则「改前端/UI 前先做十维澄清」（内嵌最小清单，弱技能发现工具也能执行；`/br-*` 显式命令除外）；分层路由决策新增前端澄清与 interview-me/redesign/apply-aesthetic 的边界分工表，且**前端澄清优先于 ux-ui 设计层直接落地**（防"让页面更高级"被直接路由到 apply-aesthetic 而跳过澄清）
- config 5 个路由变体新增常驻行「方案/计划产出后、动手实现前先过冲突审查」（marker：`动手实现前先过冲突审查`）
- 增强方案文档模板（br-office-hours / br-brainstorming / spec-driven-development）：现状盘点、技术栈与架构约束、数据模型与接口边界、影响范围逐现有文件、冲突风险预分析、验收标准写法指导
- 增强执行计划模板（br-task-breakdown / planning-and-task-breakdown）：每任务加 前置条件/现状、验证命令、影响与冲突说明、风险/回滚；计划头部加「冲突审查结果」回填区
- 深集成编排：`commands/br-plan.md` 新增"审执行计划"步骤（计划产出后跑多轮多角色冲突审查，≤5 轮）；`commands/br-full-dev.md` 阶段 2 更新（18 维多轮范围挑战 + 计划冲突审查）
- **维护模式变更**：本项目由维护者单独维护，skills/commands/references 不再视为不可改的上游快照，可直接修改/增强；上游来源保留署名（MIT）
- **审查修复（首轮多角色审查）**：README 致谢"未修改上游技能内容"→改为"保留署名前提下直接增强/整合"；br-plan 异常处理 2 轮→5 轮；br-scope-check 状态契约补 `artifacts.plan`；config 常驻行补"自动路由流用 planning-and-task-breakdown 内置冲突自检"；scope-check tally 注明以最后一轮为准、br-task-breakdown 自检加字段完整性检查
- **审查修复（第 2 轮，多角色子代理审查）**：同步 `commands/br-scope-check.md`（原仍为 6 项旧措辞）；br-scope-check 轮次表补检查 4/8/9 归属、第二步明确定义为第 1 轮全量初检、第四步从第 2 轮起、提前通过改为"第 4 轮包维护者 HIGH=0 才允许"、新增 Critical 严重级、多角色派发规则明确"角色间串行、同角色子代理可并行、不传 CLAIM"、路径 B 防轮内死循环（同 HIGH 最多 2-3 次）、P1 支持 tasks/plan.md 探测与"只有计划无方案"分支、硬性规则澄清"可就地修订不从头创建"；config 5 变体常驻行加**小改动豁免**（单文件精确改动/br-iterate 门控/br-bugfix/spec 已含任务）与自动路由"自检为降级形态、复杂改动升级子代理"；spec-driven Phase 2 冲突审查改为单一门（planning Step 6）并去掉 br-scope-check 首选项；planning 任务大小统一（L 默认拆分可保留须写明理由）、Estimated scope 对齐 5 桶、Verification 清单补冲突自检、同文件修改并行指导统一；br-full-dev 阶段 2 改为委托 /br-plan 不重复执行；方案文档技能补现状盘点执行步骤；USAGE vendor 枚举补 ponytail（3 处，v0.2.0 遗留）；十维澄清中间态仲裁与下游补 redesign/apply-aesthetic、DEFINE 显式分支、前端常驻行 4 变体同步；cursor /br-* 命令清单对齐；br-plan 文档过短阈值 10→5 行；LOW 批量（frontmatter 补检查 13、下一步提示去冗余、config-sync 注释、`**` 修复、/plan→/br-plan、检查 18 去重、USAGE marker 措辞对齐、自检 4 覆盖全部字段）
- **新增代码审查多轮循环配套变更**：config 5 变体 REVIEW 行追加"（多轮复检 ≤5 轮）"；`br-full-dev` 阶段 4 重写为复检轮 + verdict 分流、阶段 5 汇报披露 debt/unresolved；`br-status` 新增审查结论与问题账本渲染、`needs_fix` 任务状态；`br-ship` 门禁升级为 verdict 四态 + review 缺失提示 + debt 豁免确认；`br-debug` 重试上限统一 2→3；`subagent-delegation` 加 BuildRail 流子代理审查豁免句 + 严重度引用对齐 5 级；`br-scope-check` 落地"视角轮"术语；`br-bugfix`/`br-iterate` 的 br-review 调用降级单轮；严重度统一 5 级（Critical/HIGH/MEDIUM/LOW/NIT）+ 旧词映射
- **审查修复（代码审查多轮循环实现，多角色子代理审查）**：verdict 四态补"路径 A 第 5 轮安全类 High → block、任何 Critical 一律 block、debt 仅承载非安全 High"；br-review 增单轮模式（bugfix/iterate）、空 diff 短路、旧 debt 复查、独立入口 BASE 初始化、编排判定改用 full-auto 防覆盖；run.md 任务级 review 补 fixed/fix_pending/root_cause schema、重验 attempts=3 出口、needs_fix 不被 3.5 覆盖、skip 回滚残留、降级路径 A/B 分流、豁免按任务基线快照判定、核心业务判定规则；br-ship 门禁补 verdict 缺失提示、global_check 失败即停、debt.waived 审计字段；br-debug 命令层与 br-bugfix S3 重试上限统一 3 次；code-review-and-quality 旧词残留（Required/Optional/Nit）清理为 5 级、Round 1 范围明确；br-scope-check 命令补视角轮术语、tally 补 Critical；subagent-delegation 补三处术语对照；br-full-dev 阶段 3 注明含任务级 review；br-status 账本渲染去掉 debt 状态、MEDIUM/LOW 计数改为 issues[] 现算
- **审查修复（复检轮，多角色子代理复审）**：修复上一轮引入的回归——3.4 回滚改为按任务开始前快照为基线（禁止对含前序任务/用户预存改动的文件整体 checkout，非 git 仓库跳过）并定义快照机制；`failure.residue` 由 br-review 第 1 轮读取排除、br-status 诊断渲染；br-review 编排判定补 `run.status === "running"`（防 br-bugfix/br-iterate 被误判独立入口覆盖）；run.md attempts 出口区分验收期（skipped+回滚）与 C/H 修复期（needs_fix 不回滚）、status 枚举补全 6 值并注明任务级子集、severity 小写、found_round、降级自查 Critical 一律不自标 fixed；br-review 第 1 轮排除任务级已清洁 hunk（统一双流不重审）、承接 needs_fix 任务复检通过后翻回 done、reopen 同时更新 state+todowrite、复检后按实测刷新 global_check、debt 补 file/line/severity/waived_by；br-ship 入口判定补 full-auto/running 防 full-dev 阶段 5 误覆盖、verdict 缺失软门禁标注用户覆盖型并与第零步合并、conditional_with_debt 校验 debt 非空且逐条 waived；br-full-dev/USAGE 的 block 措辞改"任何 Critical（含功能损坏）"；br-status 概览渲染 needs_fix、诊断渲染 residue；code-review LOW 行词避撞、Verification 清单旧词清理；br-scope-check 完成通知补 Critical；br-bugfix/br-iterate 单轮触发词统一；"任何 Critical 即时 block"补入三处术语压缩表述
- `tests/install.test.js` 技能总数断言 53 → 54、`tests/config-sync.test.js` 自有技能数组 2 → 3
- **审查修复（吸收 Hallmark/Impeccable 后全量多角色审查，第 1 轮 5 视角 + 第 2 轮复检）**：文档计数残留清零（USAGE/README/THIRD_PARTY/AGENTS 的 ux-ui 17→16、技能 54→53、references 7→9、"五个上游"→"多个"）；`image-to-code` 过期编号修复（five-step→Steps、steps 3-5→build+verify 防跳过强制验证）；`design-tokens` DESIGN.md 契约修复（文件名统一大写、重复 Output 合并、YAML `...` 占位/尾部 `---` 消除、Exports/Provenance 追加位置明示）；anti-slop-checklist 去重声明诚实化（头部改为"主体未覆盖 + 个别 `extends kit` 补边界"，#4/#20/#22/#29 标注、#33 排版段头误称修正、#42 em-dash 域限定长正文）；design-review 严重级两套词汇明示（kit 4 级 6 维表 vs 包 5 级清单，勿合并）；macrostructures 补 design.md 多页一致性例外；apply-aesthetic 补宏结构选择引用；br-ship 补 `name` frontmatter；config 5 变体补"裁剪版"措辞 + references 映射表更新（含新增两个吸收文件）；USAGE 补 REVIEW 行 design-review 备注、升级段废弃技能清理指引、orphan performance 目录说明；测试注释 51→50 对齐

### 文档
- docs/USAGE.md 新增 3.6「前端需求澄清（改前端但说不清）」、3.7「方案/计划细节与冲突审查」与 4.6「改前端但说不清需求」场景；技能数 53→54（3 处）；9.3 改为「维护模式（自维护，保留上游署名）」
- README.md 路由规则、使用示例与"上游快照"措辞更新
- licenses/THIRD_PARTY_NOTICES.md 措辞更新（自维护、保留署名）
- AGENTS.md（本机维护文档）更新为自维护规则

## [0.2.0] - 2026-08-03

### 新增
- 新增 `subagent-delegation` 技能（第 52 个）：执行已拆计划时由模型按决策条件自主决定是否派发子代理（吸收 superpowers 方法论并裁剪：只含派发→验收→修复循环，终审委托 code-review-and-quality + shipping-and-launch）
- 新增 `yagni-decision-ladder` 技能（第 53 个）：写代码前的最小化决策阶梯（YAGNI→复用→stdlib→原生→依赖→一行→最小可工作），含安全护栏、`debt:` 记账注释、one-check 底线与审查镜片附录（吸收 DietrichGebert/ponytail 方法论并重写裁剪）
- 新增 `tests/config-sync.test.js`（9 用例/5 类校验）：校验本包自有技能 frontmatter、技能名唯一、5 个路由 config 变体同步（含常驻标记与 vendor 回退行）、opencode.json 不动、安装器未改

### 变更
- config 5 个路由变体（agents-rules/claude/gemini/windsurf/cursor）BUILD 生命周期挂载 `subagent-delegation` 与 `yagni-decision-ladder`，新增轻量常驻规则（最小化决策阶梯，只约束代码实现）；superpowers 由"仅参考不注册"改为"方法论已被吸收进 subagent-delegation，vendor 仅深度参考"；ponytail 同待遇
- `cli/agents.json` vendors 追加 ponytail（安装时拉取 `vendor/ponytail/`）
- `skills/subagent-delegation/SKILL.md` 派发指令增加最小化决策阶梯联动一句
- `licenses/THIRD_PARTY_NOTICES.md` 第 4 条收录范围更新，新增第 5 条 DietrichGebert/ponytail
- 既有测试技能数断言 51 → 53、vendors 2 → 3（tests/install.test.js）；config-sync 测试泛化为多技能数组

### 文档
- docs/USAGE.md 新增 4.5「子代理协作」场景、3.5「最小化决策阶梯（YAGNI）」；3.4 改为「子代理委派与 superpowers 参考」；技能数 52→53
- README.md 路由规则与来源表更新（superpowers/ponytail 吸收说明）

## [0.1.1] - 2026-08-03

### 修复
- opencode 侧边栏 todo 列表不更新的问题：config/agents-rules.md 增加「opencode todo 工具映射」说明（创建/更新/标记完成须实时调用 todowrite）
- 回归测试命令跨平台：`npm test` 改为 `node --test`（自动发现测试文件，兼容 Windows）
- 新增 3 个 opencode todo 映射回归测试（tests/opencode-todo.test.js），测试总数 9 → 12

### 变更
- docs/USAGE.md 新增 9.4「版本与发布（双轨制）」：日常变更走 PR 流程（不自动发版）；仅显式 release 指令才执行发布；PR 绝不自动 merge，由维护者手动确认
- 发布说明与维护文档规范更新（AGENTS.md 本机维护说明，不入库）

### 文档
- 命令与技能说明汉化（16 文件）：13 个 br-* 命令 + 6 个 BuildRail 技能 + config/cursor-rule.mdc 全文中文化
- 状态机取值（APPROVED/DRAFT/PASS/FAIL 等）保留英文并加中文注释，保持 .buildrail 契约兼容
- 跨技能锚点同步：`## 范围挑战结果`、`## 风险与权衡取舍（Tradeoff）`（写入端/读取端精确一致，兼容旧英文锚点）

## [0.1.0] - 2026-08-03

### 新增
- 首个发布版本：完整技能包 + 多工具安装器 + 文档
- 51 技能快照（addyosmani 六阶段 24 + BuildRail 10 + ux-ui 设计层 17）
- 13 个 BuildRail 中文命令
- 7 个 addyosmani 参考检查清单
- 六工具安装器支持（opencode / Claude Code / Cursor / Gemini CLI / Codex CLI / Windsurf）
- `--agent auto` 场景感知检测与环境变量/进程名/目录特征三级探测
- `--dry-run` 预览、`--scope project` 项目级安装、`--no-vendor` 跳过拉取
- JSONC 兼容配置合并（保留既有 provider 配置）
- 幂等路由规则写入（标记块防重复）
- AI-INSTALL.md 场景感知安装指引
- docs/USAGE.md 详细使用文档（10 章节）
- CI workflow（GitHub Actions，Node 18/20/22）
- 零依赖自动化测试（node:test，9 用例）
- MIT 许可与 THIRD_PARTY_NOTICES（四上游来源声明）
