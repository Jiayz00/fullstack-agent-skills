# Changelog

本项目的所有重要变更都将记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### 新增
- 新增 `frontend-requirement-interview` 技能（第 54 个，本包自有）：改前端/UI 但需求含糊、说不出专业术语时，先读现有代码做现状盘点，再按十维澄清（范围/布局/组件/风格/色彩/排版/密度/状态/响应式/无障碍）+ 数据/交互/文案补充，把模糊想法翻译成术语，产出《UI 修改需求清单》逐项确认后交接下游（spec-driven-development / frontend-ui-engineering / apply-aesthetic / image-to-code）。只澄清需求不写码
- 新增 `tests/config-sync.test.js` 前端澄清常驻行标记断言（`FRONTEND_CLARIFY_MARKER`，5 个路由 config 变体均含且 opencode.json 不含）

### 变更
- config 5 个路由变体（agents-rules/claude/gemini/windsurf/cursor）DEFINE 阶段挂载 `frontend-requirement-interview`；新增轻量常驻规则「改前端/UI 前先做十维澄清」（内嵌最小清单，弱技能发现工具也能执行）；分层路由决策新增前端澄清与 interview-me/redesign/apply-aesthetic 的边界分工表
- `tests/install.test.js` 技能总数断言 53 → 54、`tests/config-sync.test.js` 自有技能数组 2 → 3

### 文档
- docs/USAGE.md 新增 3.6「前端需求澄清（改前端但说不清）」与 4.6「改前端但说不清需求」场景；技能数 53→54（3 处）
- README.md 路由规则与使用示例更新（`frontend-requirement-interview`）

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
