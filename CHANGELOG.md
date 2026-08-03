# Changelog

本项目的所有重要变更都将记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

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
