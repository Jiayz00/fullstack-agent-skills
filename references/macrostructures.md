# Macrostructures — 页面宏观结构目录（结构多样性）

吸收自 [Nutlope/hallmark](https://github.com/Nutlope/hallmark)（MIT）的 21 种命名页面宏观结构。**目的**：让两个不同 brief 生成的页面像不同"站点"，而非同一模板换配色。生成/改造 UI 前先挑一个宏结构，再按 `references/anti-slop-checklist.md` 的"结构轮换"条目确保连续输出不同构。

## 使用方式（配合 redesign / apply-aesthetic / image-to-code）

1. **先挑结构，再写代码**：从下方索引选一个命名宏结构，确定页面形状（标题位置/正文构成/分隔语言/按钮声/图片处理/reveal）。
2. **强制轮换**：本次选择必须与（a）项目已有 CSS stamp、或（b）本会话上一次输出**不同**。连续输出同构 = AI tell。
3. **明示选择**：写代码前口头/书面说出"Macrostructure: <name>。Theme: <name>。与上次差异：<依据>"。
4. **vague brief 不默认**：无明确风格时，从分类不同的三类中各给用户一个选项（如 网格类 + 文档类 + 海报类），让用户选。

## 例外：design.md 管理的多页项目走一致性

轮换规则适用于**不同 brief / 不同产品**的新页面。当项目已有 `DESIGN.md`（见 `design-tokens` 技能）或执行 `redesign` 多页流程时，**多样性反转**——同一产品的多个页面必须共享系统（theme/type/CTA voice），只允许在系统允许的宏结构族内变化，不得为"换花样"而轮换出分裂风格。判断依据：有没有一个锁定系统（`DESIGN.md` / `tokens.css` / 既有 stamp）在约束你。有 → 一致性优先；没有 → 轮换优先。

## 21 种宏结构索引

| # | 名称 | 页面形状 | 适合 |
|---|---|---|---|
| 01 | **Bento Grid** | 不等尺寸模块拼不规则网格（feature/quote/image/stat），节奏来自尺寸变化 | SaaS 功能展示、模块化内容 |
| 02 | **Long Document** | 像备忘录/信/日记，连续散文 + 行内 section 头，无营销结构 | 产品即文学、深度叙述 |
| 03 | **Marquee Hero** | hero 即整屏：单一 bold 声明/视觉填满视口，无副标题、fold 内无 CTA | 强声明、品牌宣言页 |
| 04 | **Stat-Led** | hero 是巨型数字/指标，后续一切支撑或限定它 | 数据即叙事、量化产品 |
| 05 | **Workbench** | 产品截图装帧为主内容，页面是应用使用导览 | dev tool、SaaS 演示 |
| 06 | **Conversational FAQ** | 大胆问题 + 简短答案，像诚实访谈；常见手风琴 | 答疑、透明化 |
| 07 | **Manifesto** | 论战大字号，先说服你相信再谈买 | 理念驱动、政治海报美学 |
| 08 | **Photographic** | 单张大图主导每个 fold，文字是小注释非标题 | 视觉先行（电商/旅行/图录） |
| 09 | **Quote-Led** | hero 是带署名的引语，标题借用他人可信度 | 社会证明主导 |
| 10 | **Specimen** | 左缘编号标签 + 巨型衬线 + 不对称跨栏 + hairline + 纯排版 CTA | **编辑/字库专属**，非默认 |
| 11 | **Catalogue** | 同一物变化的统一网格——字型/色板/SKU | 库存视觉索引 |
| 12 | **Letter** | 第一人称书信，以"Dear friend"开场，fold 内无按钮 | 创始人手写、亲密感 |
| 13 | **Index-First** | 页面即链接列表，无 hero 无叙事流 | 纯导航即设计 |
| 14 | **Narrative Workflow** | 编号阶段讲用户如何使用产品（1.0→2.0→3.0） | 流程时间线 |
| 15 | **Split Studio** | 二分屏，每个内容块文字/证明分屏，方向交替 | 工作室、对开式 |
| 16 | **Feature Stack** | 粘性左栏（标签/描述）+ 滚动同步右栏（截图轮播） | 电影化节奏、功能深潜 |
| 17 | **Type Specimen** | 字体即设计，字库首页或设计系统营销 | 自定义字体品牌 |
| 18 | **Portfolio Grid** | 可筛选项目卡 | 工作室/设计师首页 |
| 19 | **Map / Diagram** | 单张大空间图组织页面——流程图/平面图/网络图 | 空间信息 |
| 20 | **Ecosystem Index** | 多发现面——featured/latest/by-category/by-people | 平台浏览价值 |
| 21 | **Component Playground** | 交互式代码+预览块为主内容 | 组件库营销 |

## 强制避开的默认（Specimen fall-through）

Specimen（编号左缘标签 + 巨型衬线 + 不对称跨栏 + 纯排版 CTA）是 AI 最容易收敛的输出，**只允许在 brief 明确是编辑/字库/刊物能量时使用**。vague brief 时从 01-09 中选，不要碰 10。

## 导航与页脚原型（结构指纹的一部分）

宏结构也隐含 nav/footer 选择——它们是页面结构指纹的一部分，不是可选装饰：

- **Nav**：N1a minimal 2-link / N1b canonical SaaS 三区 / N2 floating chip / N3 side-rail / N4 hidden ⌘K / N5 floating pill / N6 masthead / N7 brutal slab / N8 terminal / N9 edge-aligned / N10 scroll-morph / N11 mega-menu / N12 banner+retract / N13 inline ⌘K-pill。**默认避开 N1a（wordmark+2 链接+按钮右）与 N3 的 4 列页脚**——它们是最高辨识度 AI 指纹。
- **Footer**：Ft1 mast-headed / Ft2 inline single-line / Ft3 index columns（仅真实 hub/docs 根）/ Ft4 dense colophon / Ft5 statement / Ft6 letter close / Ft7 newsletter-first / Ft8 marquee。

轮换同样适用于 nav/footer：连续输出不得共享同一 nav 原型或同一 footer 原型。

## 项目记忆（轻量轮换依据）

复用本包 BuildRail 的 `.buildrail/state.json` 记账习惯（或任何现有变更记录），记下本次选择的 `macrostructure` + `theme` + `brief`。下次选择时查最近 3-5 次：宏结构不得与最近三次重复；主题至少在一个轴（纸面色带/显示字体风格/强调色相）上与上次不同。

---

来源：Hallmark（MIT）方法论吸收，重写裁剪。完整上游见 `licenses/THIRD_PARTY_NOTICES.md`。保留上游署名。
