---
name: frontend-requirement-interview
description: |
  前端 UI 修改需求澄清。当用户想修改/调整前端页面或 UI，但需求含糊、说不出改什么或怎么改
  （"让页面更好看""把这块改一下""布局有点乱"）时，用一问一答方式逐步追问：
  先读现有代码做现状盘点，再按十维澄清（范围/布局/组件/风格/色彩/排版/密度/状态/响应式/无障碍）
  + 数据来源/交互行为/内容文案补充，把模糊想法翻译成专业术语，最终产出《UI 修改需求清单》供逐项确认。
  本技能只澄清需求不写代码，明确后交接给 spec-driven-development / frontend-ui-engineering / apply-aesthetic / image-to-code 等。
  适用于：改前端但描述不清、需要术语翻译、"采访我"式引导。
  不要用于：修改需求已精确（直接 frontend-ui-engineering）、全栈/新项目含糊需求（用 interview-me）、
  系统性升级现有 UI（用 redesign）、明确风格诉求（用 apply-aesthetic）、显式 /br-* 命令（用 BuildRail）。
---

# 前端 UI 需求澄清 — 现状盘点 + 十维澄清 + 数据/交互/文案

本技能解决"改前端但说不清楚"的场景：你抛出模糊方向（"让页面更好看""把这块改一下"），
技能用一问一答把需求挤出来，并把你的大白话翻译成专业术语（组件名/布局/设计系统），
最终产出一份《UI 修改需求清单》供你逐项确认。**本技能只澄清需求，不写代码。**

## 边界声明（防技能冲突）

| 场景 | 用谁 | 为什么 |
|---|---|---|
| 改前端/UI 且需求含糊 | **本技能** | 先澄清"改什么、改成什么样" |
| 全栈/新项目需求含糊 | interview-me → spec-driven-development | 通用追问在前；其中前端部分再走本技能 |
| 修改需求已精确（"按钮变红"） | frontend-ui-engineering | 无需澄清，直接实现 |
| 系统性升级现有 UI | redesign | 已知要改造，走升级工作流 |
| 明确风格诉求（"像 stripe"） | apply-aesthetic | 方向已明确，直接落地 |
| 显式 `/br-*` 命令 | BuildRail | 用户显式指定命令 |

**本技能不是 interview-me 换个壳**：interview-me 问"给谁用/为什么/成功标准"，本技能问
"组件/布局/风格/色彩"等**设计决策**。通用追问归 interview-me，设计澄清归本技能。

## 触发条件

**触发**：用户要修改前端页面/UI，且至少缺下列之一——
- 具体改哪些页面/区块
- 改成什么样（布局/组件/风格/配色）
- 怎么改（涉及组件、交互行为）

**不触发**：
- 修改需求已精确、自包含（"把登录按钮改成红色"）
- 纯信息询问（"这个组件叫什么"）
- 非交互环境（CI/自动化）：无活跃用户可答 → 标记为阻塞项，不猜
- 显式 `/br-*` 命令

## 核心原则

1. **一问一答**：每次只问一个问题，附 2-4 个术语选项，绝不一次抛多问
2. **容"不知道"**：每个问题接受"不知道/你推荐"→ 由技能按默认推断（默认=当前流行且无障碍达标的方案），并说明推断理由
3. **参照物优先**：抽象风格选项之前，先问"有没有你喜欢的网站/产品？链接/截图/名字都行"
4. **术语翻译**：把用户大白话翻译成术语反述确认（"你说的'高级感'我理解为 High-End Agency 风格，类似 Linear，对吗？"）
5. **先盘点现状**：改的是已有界面，必须先看清现状再谈目标

## 第 0 步：现状盘点（必做，除非无现有代码）

1. 定位涉及文件（路由/组件/样式文件；无则从路由表/组件树入手）
2. 读取现有代码/结构，用术语描述现状：
   - 布局结构（Header/Sidebar/Main/Footer、Grid/Flex/单栏/多栏）
   - 已用组件（Card/Table/Modal/Tabs…）
   - 样式体系（CSS 变量/token/类名、深色模式、响应式断点）
3. 把现状复述给用户确认（"现在首页是 Header + 3 列 Grid 卡片区，对吗？"）
4. **无现有代码/纯新增页面**：视为新建，跳过盘点，直接进十维，但记录"参考既有页面风格"

> 现状盘点是地基。跳过它，后面的澄清全是盲问。

## 十维澄清框架（全问，每维最多 1-2 个问题）

### 1. 改动范围 Scope
- 白话：这次动哪些页面/区块？
- 术语选项：首页/详情页/设置页 | 全局通用组件 | 单一区块 | 整体布局
- 默认推断：涉及文件最相关的那部分

### 2. 布局结构 Layout
- 白话：页面大体怎么排？
- 术语选项：单栏/双栏/三栏 + Sidebar 侧边栏 + Grid 网格/Bento 宫格 + Header 顶栏/Main 主区/Footer 页脚 + Sticky 吸顶/Fixed 固定
- 默认推断：改栏数 / 加侧边栏 / 改对齐方式（space-between/居中）/ 改容器宽度

### 3. 组件清单 Components
- 白话：用哪些"块"来搭？
- 术语选项（原子→分子→组织）：Button/Input/Icon → Card/SearchBar/Form Field → Header/Sidebar/Data Table/Modal/Drawer → Tabs/Breadcrumb/Pagination/Stepper → Toast/Skeleton/Empty State → Popover/Command Palette
- 默认推断：列出现状组件，问"保留哪些、新增哪些、替换哪些"

### 4. 视觉风格 Style Direction
- **首问参照物**："有没有你喜欢的网站/产品？链接/截图/名字都行"（截图→交接给 image-to-code；URL/想借鉴风格→同样交接给 image-to-code 走 DNA 诊断流程）
- **先定页面 register（吸收自 Impeccable/Hallmark）**：这个页面访客的成功是什么？决定风格优先级——
  - **Persuade 说服**：访客决定并行动（落地页/营销/定价/活动页）——设计即产品，夺注意力
  - **Operate 操作**：访客完成任务（应用 UI/仪表盘/编辑器/设置）——可扫性/一致性/原生预期优先，克制表达
  - **Read 阅读**：访客理解某物（文档/文章/指南/更新日志）——结构服务于理解
  - **Experience 体验**：访客身处作品本身（作品集/画廊/展示）——工件从第一屏引领
  - register 由**页面**决定而非产品（工具型产品的落地页仍是 Persuade）；明确后按 register 收窄下方风格选项
- 无参照 → 6 原型选项：
  - 高级感 High-End Agency（Linear/Apple/Stripe/vercel）
  - 编辑简约 Editorial Minimalism（Notion/warm-editorial/kami）
  - 工业粗犷 Industrial Brutalism（brutalism/mono/warp）
  - 柔和 SaaS Warm Soft-SaaS（Duolingo/intercom/zapier）
  - 暗黑科技 Dark-Tech/Cinematic（elevenlabs/discord/runwayml）
  - 拟态 Morphism（glassmorphism/neumorphism…）
- 138 个命名设计系统作参照细选（完整目录见参考映射，不自带色值）
- 默认推断：High-End Agency 或"跟随现状"

### 5. 色彩 Color
- 白话：什么色调？
- 术语选项：主色/强调色/中性色 + 浅色/深色/双模式 + 冷暖 + 单色系
- 默认推断：保留现状 / 深色优先 / 浅色优先 / 双模式 / 品牌色指定

### 6. 排版 Typography
- 白话：字要什么气质？大标题还是小字多？
- 术语选项：字体风格（无衬线/衬线/等宽）+ 标题层级 + 字号档（紧凑/标准/宽松）
- 默认推断：跟随风格方向（如 High-End → 大显示字号+宽松行距）

### 7. 密度/圆角/阴影 Density, Radius, Shadow
- 白话：是"挤"还是"透气"？边角圆还是方？
- 术语选项：密度三档（compact 紧凑/standard 标准/spacious 宽松）+ radius（0/4/8/圆角）+ 扁平/阴影层级
- 默认推断：spacious + 中圆角 + 轻微阴影

### 8. 状态反馈 States
- 白话：鼠标悬停、点按、加载、没数据时什么样？
- 术语选项：8 态（Default/Hover/Focus/Active/Disabled/Loading/Error/Selected）+ Toast/Modal/Skeleton/Empty State
- 默认推断：全部组件补齐 8 态，Skeleton 兜底加载

### 9. 响应式 Responsive
- 白话：手机/平板上怎么变？
- 术语选项：断点（sm/md/lg/xl）+ 单列堆叠 + Sticky 吸顶 + 触控目标 ≥24px
- 默认推断：桌面→平板→手机单列堆叠

### 10. 无障碍/性能 A11y & Performance
- 白话：要不要兼顾？触屏点得到、读屏听得懂、加载快？
- 术语选项：WCAG 2.2 AA + 对比度 4.5:1 + 焦点可见 + 键盘可达 + LCP/CLS
- 默认推断：达标 WCAG AA，不引入额外库

## 三个补充问（与视觉并列，缺一不可）

- **数据来源**：这个页面/组件的数据从哪来？对接接口（给出接口）/ 用 mock / 静态写死？
- **交互行为**：点按钮后发生什么？（打开 Modal→确认→提交→跳转？表单校验？多步流程？）——与第 8 维"静态状态"分开，这里是行为流
- **内容/文案/图标**：文案要不要改？图标用哪套（默认 lucide）？有文案要写吗？

## 模糊词 → 术语翻译对照表

| 你说的话 | 技能翻译为 | 反问示例 |
|---|---|---|
| "高级感/质感/贵" | High-End Agency 原型（linear/apple/stripe） | "要 Linear 那种克制的高级感吗？" |
| "好看/顺眼" | 追问参照物 + 风格原型 | "有参考的网站吗？没有的话先定风格方向" |
| "科技感/赛博" | Dark-Tech/Cinematic 原型 | "暗黑科技风，类似 Discord/elevenlabs？" |
| "挤/乱/压抑" | 密度+间距+对齐问题 | "是 spacing 太小还是密度太紧凑？" |
| "空/太空" | 密度+布局留白 | "要放宽间距，还是加更多内容区块？" |
| "土/老气" | 字体/颜色/圆角过时 | "换更现代的字体层级+克制配色？" |
| "像 XX 那样" | 设计系统参照 | "参照 XX 的哪部分？配色/布局/组件？" |

## 产出：《UI 修改需求清单》

澄清到（每维都覆盖 或 用户明确跳过）后，输出清单并**逐项让用户确认**（打勾/修改/跳过）：

| # | 维度 | 现状 | 目标 | 术语/组件 | 涉及文件/区域 |
|---|---|---|---|---|---|
| 1 | 范围 | … | … | … | … |
| 2 | 布局 | … | … | … | … |
| … | … | … | … | … | … |
| N | 数据/交互/文案 | … | … | … | … |

确认规则：
- 用户打勾 = 采纳；标注修改 = 按新描述更新该项；跳过 = 该项按现状保留
- 确认完成后才算需求明确，**之后才进入下游技能**

## 交接（需求明确后）

| 情况 | 交接给 | 触发词 |
|---|---|---|
| 用户给了参考截图/URL，想借鉴风格 | image-to-code（DNA 诊断先行，三选一：build / lock design.md / 仅诊断） | "像参考图/这个站那样" |
| 用户给了参考截图，直接要成品代码 | image-to-code | "把参考图转成代码" |
| 风格方向已定 | apply-aesthetic \<系统名\> 或 design-tokens | "按 XX 风格落地" |
| 要正式规格文档 | spec-driven-development | "写成 PRD" |
| 需要组件规范 | design-component | "设计 XX 组件" |
| 直接实现 | frontend-ui-engineering | "开始改" |

## 参考映射

- 完整设计系统目录：`<配置根>/vendor/ux-ui-agent-skills/design-systems/library/`（138 个，权威清单）
- 审美原型与味道：`<配置根>/vendor/ux-ui-agent-skills/taste/aesthetic-systems.md`
- 组件目录：`<配置根>/vendor/ux-ui-agent-skills/components/`
- 令牌体系：`<配置根>/vendor/ux-ui-agent-skills/tokens/`
- 若 vendor 未拉取（--no-vendor），本技能自带十维+常用原型子集仍可独立工作
