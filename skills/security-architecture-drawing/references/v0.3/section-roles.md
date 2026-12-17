# 第 2 步：逐节决定去向

## 依据

对 CCS、NDSS 论文的方法章节逐节标注“在总图里去了哪里”（试点 9 篇、114 节）：

- 51% 的节有自己的框，16% 并进别的框，19% 只剩线上标签或框内小字，14% 不在总图（放进细化图或完全省略）。
- **篇幅不决定面积**：0.8 页以上的长节只有 27% 有框、45% 不在总图。长节多是机制，作者会另画细化图。
- 只看正文的表面特征（篇幅、公式、提及次数）预测“画不画框”只能到 69%；**由只读正文的标注者判断每节的角色**能到 76%，置信度最高的那部分到 88%。

- 第一轮盲测（10 篇新论文、109 节）中，按本文件给出的去向判断“画不画框”判对 76%，与试点一致；主要错误是**画多了**：预测画框的 70 节中有 21 节作者没有画框。

所以第一步是逐节判断角色，表面特征只作第二意见；之后按下面“收紧规则”减掉多余的框。

## 角色定义与提示词

对每一节（含段落级小标题）判断它在方法描述里扮演什么角色。下面是实际使用过的提示词，判断时按它执行：

```text
Assign exactly one label per section:
- component: a distinct module, component, actor, data store, or processing step of the system — something that
  exists as an identifiable part of the method and could be pointed at.
- stage: a phase or subsystem whose role is mainly to group several of the following subsections (typically a
  parent section that introduces its children).
- variant: one of several sibling subsections that are alternative techniques or sub-steps jointly accomplishing
  their parent's single task (e.g. a static and a dynamic analysis for the same goal; computing the direct and the
  indirect edges of the same graph).
- mechanism: an internal how-it-works detail of some other part — algorithm internals, an optimization, an
  engineering trick, or an enforcement technique. A named step of the pipeline (e.g. "Stage 1: Data Extraction",
  "Bug Reproduction") or a section that produces an artifact used by the next step is a component, not a mechanism,
  even when most of its text explains how the step works.
- concept: a definition, formalization, model, goal, property or invariant, or an idea, rather than an executable step.
- flow: a walk-through of an interaction sequence or life cycle across several components.
- aux: implementation details and tools, discussion, threats to validity, use case, handling of a special case, or a
  policy choice.
Judge from the text's content, not only the heading. When two labels fit, choose the one that best describes what most
of the section's text is about, and lower your confidence (1-3). Also give the second-best label.
```

## 默认去向

| 角色 | 默认去向 | 试点中的实际情况 |
|---|---|---|
| component | 独立的框 | 34 节中 28 节有框 |
| stage | 分组框、泳道、分栏；标题照搬节标题（可缩短） | 19 节中 14 节有框；只是“概念性”父节的不画 |
| variant | 合并进父节的框，框名用父节任务的动作名 | 24 节中 13 节合并、9 节各自成框 |
| mechanism | 线上标签、框内小字，或放细化图 | 18 节中 12 节没有自己的框 |
| concept | 压成符号或一个具体小例子 | 5 节中 3 节只剩文字 |
| flow | 连线圈号 + 图注 | 4 节中 3 节没有框 |
| aux | 不画 | 10 节全部没有框 |

**最需要和用户确认的两类：**

1. **variant**：按实现工具区分模块时（如静态分析用一个框架、动态分析用另一个），或想让读者看到“两种手段互补”时，作者会把变体分开画。默认合并，问用户。
2. **置信度 1–2 的节**，以及 mechanism 与 component 难以区分的长节（长而带伪代码的核心步骤，作者常仍然画框）。

## 第二轮盲测（v0.2，27 篇有总图的新论文、397 节）

- 每节画不画框判对 85%（排除预测为“不画总图”的 3 篇后为 86%），置信度 3 的节 141/142 判对。
- 收紧规则矫枉过正：每篇平均少画 0.6 个框，27 篇中 14 篇画少了。漏掉的 23 个框里 11 个被判为 mechanism，它们其实是流程中有名字的步骤（“Stage 1: Data Extraction”“Bug Reproduce”“Coverage Information”），因此在角色定义里明确了“步骤不是机制”。
- 多画的框主要是技术变体被分开画了（9 处），因此变体默认合并的规则写得更硬。

## 收紧规则（第一轮盲测后加入）

第一轮多画的 21 节集中在四类，生成去向表后逐条检查：

1. **stage 父节**（7 处）：只有图按阶段组织时才画成分组框。图按层次、按 IR 层级、按参与方组织，或不分区时，父节不画；标题是抽象性质（“高精度检测”“模块化架构”“动态污点分析”）的父节也不画。
2. **扩展与附加分析**（如“基于 X，我们还设计了两种流量分析”）：作者整节省略，默认不画，提示用户可放细化图。
3. **数据准备、训练、特征构造、归一化**：默认不画或只留标签。
4. **“检查 / 过滤 / 学习”一类的后处理步骤**：常被作者压成连线标签（Feedback、misuse or vuln?），不单独成框。

另外，**画框预算**（两轮 46 张图校准）：由小节而来的框（含分组框）单栏中位数 5 个、四分位 4–7；通栏中位数 5.5 个、四分位 4–9。超出时按“机制 → 显著度低 → 非贡献”的顺序降级为标签；少于 4 个时回头检查是否把步骤误判为机制。

反过来，第一轮也有少画的情况：**核心概念有直观的几何或数据含义时，作者会把它画成示意图**（子空间椭圆与梯度向量、合作博弈的联盟与收益）。角色是 concept 但对应核心贡献时，考虑画一个示意面板，而不是只留标签。

## 合并、拆分与命名

- **父节加子节**通常合成一个框，以**动作**命名（“Generate or Mutate Inputs”），而不是照搬小节标题。
- **输入多的小节**拆成“输入框 + 处理框”；**连接用户的小节**（查询、输出）常被放大，因为它是叙事主线。
- **列举清单**（N 种约束、N 种规则）在图中只占一个框或一个标签，不逐项列出。
- **公式**不写成式子，压成符号（⊕、μ ± σ、[w, b]）或用 4 个元素以内的具体例子“演”出来。
- 一种稳定的变体画法：**方法做线上标签、产物做框**（框里放每一步的中间结果）。方法以数据转换为主时可以采用。

## 显著度（第二意见）

显著度 = 是否对应贡献（0/1）+ 关键词在摘要和引言中被提及的句数（篇内分位 0–1）+ 在评估章节中被提及的句数（篇内分位 0–1），范围 0–3。

- 显著度在本篇前一半、角色却不是 component / stage 的节：列给用户确认。
- 有子节的父节通常画成框或分组框（试点中 22 个里 18 个）。
- 标题含 implementation、threats to validity、use case、discussion、handling …、policy 的节一律不画框。

## 贡献覆盖检查

把引言贡献列表逐条对到去向表。试点中有贡献在总图里完全没有痕迹（被判为 concept 或 mechanism，或整节放进细化图）。生成前每条贡献至少要有一个可见对应物：框、标签，或图注中“细节见 Fig. N”的引用。
