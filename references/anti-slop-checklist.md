# Anti-AI-Slop Checklist

UI 验收/审查时逐条过的反 AI 味清单。合并自 [Nutlope/hallmark](https://github.com/Nutlope/hallmark)（MIT，57 条 slop-test 门禁）与 [pbakaus/impeccable](https://github.com/pbakaus/impeccable)（Apache 2.0，59 条 detector 规则）的方法论，**以验收/审查视角为主**——大多数条目是本项目现有设计 kit 未覆盖的门禁；个别条目与 kit 原则重叠（标注 `extends kit`），此处补的是**可测量的判定边界与具体严重级**，供审查时逐条核对。kit 文件位置：`vendor/ux-ui-agent-skills/`（`taste/design-taste.md`、`workflows/design-review.md`）。与 `design-taste.md` 的关系：taste 是"生成时遵循"，本清单是"验收/审查时逐条核对"。

使用方式：`design-review` 技能审查 UI 时加载；`redesign`/`design-code` 交稿前自检。每条：判定 → 严重级（Critical/HIGH/MEDIUM/LOW/NIT，对齐包内代码审查 5 级；ux-ui kit 的 6 维审查仍用其 4 级 Critical→Major→Minor→Enhancement，两套等级分属不同输出流，见 `design-review` 技能 Output 段）→ 修复。

## 诚实性（生成类页面最高优先——本包唯一完整覆盖项）

1. **编造指标**：页面含未由用户提供、无来源的量化声明（"+47% 转化率"、"trusted by 50,000+ teams"、"10× faster"、"99.9% uptime"）填充 stat-led/对比行/proof bar → **Critical**。修复：替换为 `—` + 标注灰块（"metric to confirm"）、改成问用户、或重排该段去掉 proof 槽。stat 也永不单独充当 hero 唯一主标题——大数字必须配一句说明它含义的话。
2. **编造证言/logo**：无真实来源的客户证言、logo 墙、案例数 → **HIGH**。同 gate 1 处理。
3. **编造可验证事实**：截图/徽章/审计声明（"SOC2 in five weeks"）无来源 → **HIGH**。未实现能力不得宣称。
4. **数字签名文案**（extends kit "Marketing filler verbs"）：营销陈词（streamline/empower/supercharge/world-class/enterprise-grade/next-generation/cutting-edge）→ **MEDIUM**。用一个具体动词+名词说产品实际做什么。
5. **格言式文案节律**：3+ 个 section 收在短反驳句（"X. No Y." / "Not a feature. A platform."）→ **MEDIUM**。一次可以，重复成模式即 tell。

## 伪 chrome（本包未覆盖）

6. **手画浏览器栏**（URL pill + 红绿灯圆点）、**假手机框**（圆角+刘海+听筒缝）、**假代码窗**（标题栏+dots 包 `<pre>`）、**假终端/IDE chrome**（文件 tab+activity bar）→ **MEDIUM**。修复：用真实截图包 `<figure>`（最多 1px hairline），或去掉 chrome 让内容自立。用户环境已提供真 chrome，再画一次就是 tell。
7. **假光标/扫描线装饰**：hero 里漂浮打字光标/扫描线/渐变 blob/抽象形状，无内容语义锚点 → **MEDIUM**。装饰必须有动机（光标在真命令里=「你将输入」；数字命名期号/版本；响应交互的渐变）。

## Token 纪律（本包部分覆盖——此处补硬边界）

8. **中途即兴 token**：主题选定后，产物里出现内联色值（`#hex`/`oklch(...)`/`rgb(...)`）或 `font-family: "Some Font"` 绕过 token 块 → **HIGH**。修复：把值提升进 token 块为命名变量再引用。此规则与 kit 的 `lint_hardcodes.py` 一致，此处补"字体同样必须走 token"。
9. **零色度中性色**：所有中性色 `oklch(... 0 ...)` 纯灰，无向锚色的 0.005+ 色度偏移 → **LOW**。modern-minimal 学派豁免（白纸风）。

## 响应式翻车项（本包有 320/280 门禁，此处补已知漏网）

10. **图片轨道裸 `1fr`**：含 `<img>` 的 grid track 用 `1fr`（=minmax(auto,1fr)，原生图固有宽度把布局推超视口）→ **HIGH**。修复：`minmax(0, 1fr)`。
11. **双行可点击文字**：按钮/导航链接/页脚链接/面包屑/CTA 在 320-1920 任何宽度折成两行 → **MEDIUM**。修复：缩短文案（"Get started free"→"Start free"）、`white-space: nowrap`、窄屏丢次要导航项、或折叠成菜单。
12. **display 长词溢出**：`h1`/hero display/`--text-2xl+` 缺 `overflow-wrap: anywhere; min-width: 0`，长连字词（"AI-generated"）溢出视口 → **MEDIUM**。
13. **双 sticky top:0 重叠**：页面存在顶层 sticky nav，另有一个元素也 `position: sticky; top: 0` → **MEDIUM**。修复：`--banner-height` token + 次级 sticky 偏移 `top: var(--banner-height)`；nav 用更高 `--z-sticky-nav`。
14. **CSS-only radio tab 滚动跳变**：`<input type="radio">` sibling + `:checked` 切换，radios 在 `position: absolute; top:0` 且无 JS 守卫 → 每次点击页面跳到 section 顶 → **MEDIUM**。修复：radios 保持正常流（0 尺寸+opacity 0），或 JS `preventDefault`+`scrollIntoView` 守卫。

## 排版（kit 已禁 emoji 图标等；此处补斜体标题、eyebrow 布局、字距等未覆盖项）

15. **斜体标题**：`font-style: italic` 用于 h1-h6/wordmark/stat/hero 标题，或标题内单个斜体强调词（"Built to *think*"）→ **MEDIUM**。强调用字重/强调色/手画下划线；斜体只保留正文段落内强调。
16. **kicker/eyebrow 悬在标题上**：标题上方独立的超小大写追踪标签块（`01 · THE TOUR` / pill chip）→ **MEDIUM**（Impeccable 直接 ban，Hallmark 默认 off）。修复：删除标签让标题自立；若词重要并入标题或正文。上限 1-2/页且需内容真正有序。
17. **eyebrow 与标题并排双列**（tag-left/header-right hanging header）→ **HIGH**。修复：标题垂直堆叠在 eyebrow 正下方同一列；任何含 eyebrow+heading 的 wrapper 必须 `display: block/flex-column/grid 1fr`。
18. **全大写 display 行高 <1.0**：`text-transform: uppercase` + `line-height < 1.0` → 换行时 cap 顶撞上一行逗号 → **MEDIUM**。修复：`--lh-tight ≥ 1.0`（推荐 1.02-1.08）或去 uppercase。
19. **过度使用字体**：Inter/Roboto/Open Sans/Poppins/Fraunces/Geist/Space Grotesk/Plus Jakarta Sans 单独充当全页字体且无配对 → **MEDIUM**（Impeccable advisory、Hallmark gate 1 组合）。修复：配一个特色 display face + 精致 body face（见 kit `aesthetic-systems.md`）。**品牌确实在用的除外**（`ignore-values` 思想）。
20. **扁平层级**（extends kit "Timid scale contrast"）：字号步进 ≤1.2 倍、无清晰 h1-h3 对比 → **MEDIUM**。目标 ≥1.25 倍步进。
21. **破坏性字距**：letter-spacing 负到字符变形（< -0.04em 显示面）→ **MEDIUM**。光学收紧，不破坏性压扁。
22. **段测量超 75ch**（extends kit "Body measure: 60–75ch"）：prose 容器 `max-width` > 75ch（或 < 45ch 过窄）→ **LOW**。
23. **`line-height < 1.3` 正文**：多行正文行高低于 1.3 → **LOW**。用 1.5-1.7。

## 色彩与对比（本包已强覆盖对比度——此处补已知漏网）

24. **黑底黑字/ink-on-ink**：深色 section 设了 `background: <dark>` 但没同步翻转 `color`（子元素继承默认 ink）→ **Critical**。修复：同一规则内 `background` 与 `color` 成对出现，或父级包裹。
25. **按钮文字≈按钮填充**：按钮 text 与 fill 在 OKLCH 上 L 差 <5% 且 chroma 差 <0.05 → **Critical**。修复：定义 `--color-accent-ink` 并验证 ≥4.5:1。
26. **`--color-accent-ink` 缺失**：accent 填充面承载文字但无对应 ink token → **HIGH**。
27. **灰字彩色底**：灰色文字放彩色背景上被洗白 → **MEDIUM**。用背景色的深色同色相变体，或近白。
28. **奶油/米色默认底**：暖奶油/米色作为"安全高级感"默认表面 → **MEDIUM**（Impeccable 独有的 2026 时代 tell）。修复：从刻意调色板选底，而非安全暖白。品牌确实如此设计的除外。
29. **纯黑/纯白基底**（extends kit "Off-black, warm-white. Avoid #000/#fff"）：`#000`/`#fff` 作 base → **LOW**。向锚色 tint；modern-minimal 白纸风豁免。

## 布局（本包已禁嵌套卡片/均匀间距，此处补）

30. **edge-flush 卡片**：横滚容器/tab 面板内卡片靠容器边缘贴死，另一侧留 gutter，圆角被切 → **MEDIUM**。保持双侧一致 inset。
31. **text-occlusion 文字遮挡**：装饰盒/堆叠层/漏内边距的元素盖住文字 → **HIGH**。给重叠层让位。
32. **首屏列失衡**：多列开篇 section 一列远超 fold、兄弟列一屏内放完 → 短列浮空 → **MEDIUM**。平衡列或让长内容流到下方。
33. **cramped padding**：容器内文字距可见边界（border/outline/彩色底）过近 → **MEDIUM**。至少 8px（理想 12-16px）。
34. **body 文字贴视口边**：正文段落无横向 padding 容器直接贴左/右缘 → **MEDIUM**。容器 ≥16px 横向 padding 或 `max-width`+`mx-auto`。
35. **heading 与上块拥挤**：标题距上方块 ≤ 距下方自己的内容 → 每段读作给上一段配说明 → **MEDIUM**。标题上方留更多空间。

## 动效（本包已禁 bounce/transition-all，此处补）

36. **pulsing dot 装饰**：装饰性脉动状态点模拟"活着的"数据 → **LOW**（Impeccable advisory）。修复：静态指示器+明确标签，或绑定真实时数据。
37. **装饰性打字光标**：hero/落地页动画假光标模拟"正在输入" → **LOW**（advisory）。真输入框有自己的 caret；其他地方让构图自立。
38. **auto-scroll marquee**：内容持续自动横滚（抓注意力且藏内容）→ **MEDIUM**。保留给真变化内容；慢速+可暂停。
39. **image hover transform**：图片 hover 缩放/旋转 → **LOW**（advisory）。让图片静止或用更克制的交互。

## 结构轮换（吸收 Hallmark 宏结构多样性，配合 `references/macrostructures.md`）

40. **连续输出同构**：本会话/本项目的连续两个 UI 输出共享同一宏观结构（hero→3 feature→CTA→footer，或相同 stamp）→ **MEDIUM**。修复：从 `references/macrostructures.md` 选不同宏结构，明示轮换依据。
41. **stamp 说谎**：CSS 顶部 `/* Hallmark · macrostructure: <name> */` stamp 声明的结构与实际页面不符 → **HIGH**（审查他人输出时检查）。stamp 必须如实或删除。

## Advisory 分级（Impeccable 概念：检出但默认不计失败）

42. **em-dash 饱和**（extends kit——kit 无条件禁用 UI 文案内 em-dash；本条目仅适用于**长正文**）：正文 em-dash 密度 ≥ 1/500 字且总数 ≥8 → **LOW**（advisory，人工用 em-dash 合法）。换逗号/冒号/句号/括号。UI 文案内 em-dash 一律按 kit 禁用。
43. **shape-assembled 插图**：大号内联 SVG 用一堆基础形状拼成写实场景 → **LOW**（advisory）。图标/logo/数据图没问题；hero 级视觉用真图/照片/刻意的画。

## 附：豁免与逃生阀

- **品牌锚定豁免**：品牌指定的字体/色板/风格即使命中 overused-font/cream-palette 也保留（Impeccable `ignore-values` 思想，需在配置或注释记录理由）。
- **文件级豁免**：单个文件可用注释豁免：`<!-- impeccable-disable <rule-id>: <reason> -->`（作用于整个文件）或 `impeccable-disable-line` / `impeccable-disable-next-line`。规则 id 见各条英文括号标注。
- **确定性检测**：如项目已装 `npx impeccable detect <path>`（Impeccable CLI），可用它跑 59 条确定性规则做机器核对；本清单是人工/LLM 逐条核对版本，两者互补。CLI 无 LLM、无 API key，可进 CI（`--json`）。

---

来源与许可：合并自 Hallmark（MIT）与 Impeccable（Apache 2.0）方法论，主体为本项目 kit 未覆盖的门禁，个别与 kit 重叠处以 `extends kit` 标注（补可测量边界与严重级）。完整上游见 `licenses/THIRD_PARTY_NOTICES.md`。保留上游署名。
