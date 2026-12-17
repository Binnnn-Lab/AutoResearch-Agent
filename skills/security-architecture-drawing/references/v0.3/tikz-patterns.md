# 第 6 步：TikZ 画法

以 `templates/overview.tex` 为起点。模板里所有尺寸都用三个长度表示：`\Fbody`（正文字号 F）、`\Ffig`（图中字号 f）、`\uu`（模块高度 u）。改模板时保持这个约定，不要写死 pt 值。字号用 `\fsz{倍数}`（相对 f）。

## 已定义的样式

| 样式 | 用途 |
|---|---|
| `box=<宽>`、`ownbox`、`extbox`、`corebox` | 普通、自研、第三方、核心模块 |
| `data` | 数据或产物（斜体） |
| `group`、`panel=<颜色>` | 虚线分组框、浅色面板 |
| `grouptitle`、`stagetitle` | 分组标题、阶段标题 |
| `flow`、`opt`、`cross`、`feedback` | 主数据流、可选流、跨区粗箭头、闭环 |
| `bigarrow` | 空心块状箭头（节点形状，放在两栏之间） |
| `elabel` | 连线标签（白底，0.9f） |
| `num` | 圈号 ①②③ |
| `brace` | 大括号汇聚（配合 `decorate`） |
| `divider` | 栏间点划线 |
| pics：`db`、`doc`、`gear`、`lens`、`warn`、`chip`、`user`、`devil`、`nn` | 自绘图标：数据库、文件、处理、检查、告警、设备、用户、攻击者、模型 |

## 常用骨架

**多栏（三阶段）**：每栏的模块用 `positioning` 竖排，栏之间放 `divider` 竖线，栏标题用 `stagetitle` 放在栏顶。相邻栏用 `bigarrow` 节点或 `cross` 箭头连接。

```latex
\node[stagetitle] (t1) {I. Decomposition};
\node[ownbox, below=0.5\uu of t1] (a) {...};
\draw[divider] ($(t1.north east)+(0.9\uu,0)$) -- ++(0,-6\uu);
\node[bigarrow, right=0.3\uu of a] {};      % hollow block arrow between columns
```

**上下泳道（offline-online）**：两组模块各成一行，中间一条横向虚线，左上角放粗体阶段名；跨泳道只用一根 `cross` 粗箭头。

```latex
\draw[dashed, ink!60] ($(lane1.south west)+(0,-0.4\uu)$) -- ($(lane1.south east)+(0,-0.4\uu)$);
\node[stagetitle, anchor=north west] at (current bounding box.north west) {Offline Phase:};
```

**分层 / 泳道（等宽、标题在框外）**：用 `frame` 和 `frametitle`。先记下最左、最右两个横坐标，让每一层都 fit 到这两个坐标，层就等宽；标题放在框外左上角，不会压在边框线上。

```latex
\coordinate (Lx) at (leftmost.west); \coordinate (Rx) at (rightmost.east);
\begin{scope}[on background layer]
  \node[frame, fit=(a)(b)(Lx |- a)(Rx |- a), label={[frametitle]north west:Hypervisor}] {};
\end{scope}
```

**分组框**：放在背景层，用 `fit` 包住成员；标题用 `label`。

```latex
\begin{scope}[on background layer]
  \node[group, fit=(a)(b), label={[grouptitle]above:Stage I}] (g1) {};
\end{scope}
```

**分叉与汇聚**：直角折线用 `-|` / `|-`；汇聚到一个框时让各线落在框的同一侧。

```latex
\draw[flow] (in.east) -- ++(0.4\uu,0) |- (a.west);
\draw[flow] (in.east) -- ++(0.4\uu,0) |- (b.west);
```

**大括号汇聚**（多个能力共同支撑一个动作）：

```latex
\draw[brace] (x1.south east) -- (x3.south west);   % brace below a row (order: right to left)
```

**闭环**：沿外侧导轨回绕，用 `feedback` 样式和标签。

```latex
\draw[feedback] (out.south) -- ++(0,-0.6\uu) -| node[elabel, pos=0.25, below] {feedback} (in.south);
```

**圈号走查**：在连线中点旁放 `num` 节点，并在图注里逐条解释。

**结构图（拓扑 + 表）**：左侧用 `group` 画隔区、双向箭头 `<->`；右侧用 `matrix of nodes` 画权限表，行列名与左侧隔区同名。

## 端到端测试中遇到的问题（第一轮）

- 标题用 `label=north west` 会压在边框线上：改用 `frametitle`（anchor=south west，放在框外）。
- `fit` 只包住本层的节点时各层宽度不同：每层都加上同一对横坐标。
- 图标是以中心为原点、半径约 0.3u 画的，贴着框放会被边框切掉：离框边至少 0.35u，或放在两个框之间的空隙里。
- 单栏图很容易超宽：一行三个 2.75u 宽的框、间距 0.5u，加上层的内边距，已经接近 241pt。框外的批注（小字、图标）放进层内部，不要伸出两侧。编译时传入目标宽度，`compile.sh` 会在超宽时报警。

## 端到端测试中遇到的问题（第二轮，通栏四栏图）

- 图标库里的椭圆和圆弧写成 `arc(a:b:rx and ry)`、`ellipse (rx and ry)` 时，半径里一旦用了 `\uu` 就会编译失败：改用键值写法 `arc[start angle=…, end angle=…, x radius=…, y radius=…]`、`ellipse [x radius=…, y radius=…]`（模板已修正）。
- 带标签的连线，横向和纵向都要留出标签的位置：一行标签至少 1.5u，两行公式标签至少 2u；放不下时把标签放到箭头一侧（`elabel, right`）并相应加大间距。
- 框旁的图标不能越过栏的分隔线或层的边框：放在框的上方、框内左侧，或者把框整体右移出图标的位置。
- 节点内默认禁止断词（模板已设置）；公式用无衬线数学字体（模板已加载 `sansmath`）。
- 分支（菱形判断后的两个结果）用 `below left=… of` 时注意偏移量的符号，两个结果框的水平间距至少 0.5u；编译后在预览图上确认没有重叠。

## 编写约定

- 先放骨架（分区、标题），再放模块，最后连线；用相对定位（`right=… of`），少用绝对坐标。
- 同一行模块用相同的 `text width`；重复结构用 `\foreach` 生成，保证严格对齐。
- 连线标签放在线上方或用 `elabel` 白底压在线上，避免和箭头重叠。
- 图中文字不要手动换行太多；单个模块不超过 3 行。
