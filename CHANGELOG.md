# Changelog

本项目的所有重要变更都将记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### 新增
- 详细使用文档 `docs/USAGE.md`（包结构/安装/路由机制/日常场景/各工具适配/更新卸载/故障排查/开发维护/FAQ）
- README 文档导航（跳转 USAGE / AI-INSTALL / CHANGELOG / THIRD_PARTY_NOTICES）
- CI workflow（GitHub Actions，Node 18/20/22 跑 node:test）
- 六工具安装器支持（opencode / Claude Code / Cursor / Gemini CLI / Codex CLI / Windsurf）
- `--agent auto` 场景感知检测与环境变量/进程名/目录特征三级探测
- `--dry-run` 预览、`--scope project` 项目级安装、`--no-vendor` 跳过拉取
- JSONC 兼容配置合并（保留既有 provider 配置）
- 幂等路由规则写入（标记块防重复）
- 51 个技能快照（addyosmani 六阶段 24 + BuildRail 10 + ux-ui 设计层 17）
- 13 个 BuildRail 中文命令
- 7 个 addyosmani 参考检查清单
- AI-INSTALL.md 场景感知安装指引
- 零依赖自动化测试（node:test，9 用例）

## [0.1.0] - 2026-08-03

### 新增
- 首个发布版本：完整技能包 + 多工具安装器 + 文档
- MIT 许可与 THIRD_PARTY_NOTICES（四上游来源声明）
