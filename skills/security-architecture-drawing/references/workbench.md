# 工作台导入

论文定制图默认按 [作者版规范](author.md) 生成 `paper-figure-v1`，单个 JSON 直接导入即可进入作者编辑页。以下内容仅供旧版草案和手动原型使用。

工作台接收 UTF-8 JSON。用户可以在浏览器导入文件或粘贴 JSON，也可以直接在编辑器里添加模块、连接和分区。草案保存为 JSON 便于交换。SVG 导出按设定栏宽写入毫米尺寸。浏览器的「打印为 PDF」使用当前草图的矢量 SVG 和该尺寸，保存时选择 100% 比例并关闭页眉页脚。精修版仍需按论文模板规定核对宽度和可读性。

## 从论文到候选草案

1. 按 SKILL.md 读论文，明确贡献、角色、步骤、数据与出入口。取每张草图的核心关系作为组图条件。只选择同一张图需要呈现的细节。
2. 用组件库查选项。把实际图号、PDF 页或小节写进 `reason`，同时说明比较的是角色布局、并列证据、方案对比或其他关系。适用条件不清楚时，在 `reason` 记录疑点，并把有据关系先画出来。
3. 用论文实际名称填入模块和载荷。坐标按 840 × 355 画布编排，`x`、`y` 为左上角。定位时给标签、分叉和回线留足空间。多个候选写作 `{"drafts": [草图一, 草图二]}`，通常给一到两个有具体取舍的方案。
4. 保存 JSON。用户在工作台比较候选，确认关系后再调整字号、线宽、配色和导出尺寸。局部模块可以沿用当前草图或替换为组件画法。

## 字段约定

| 对象 | 字段 |
| --- | --- |
| 草图 | `title`、`reason`、`cards`、`theme`、`width_mm`、`nodes`、`edges`、可选 `groups` |
| 模块 | `id` 唯一，`label` 为论文用词，`x`、`y` 为坐标，`shape` 为 `box/tree/graph/table/document/storage/state/formula/mini-flow/actor/decision`。可选 `tone` 为 `accent/alt`，可选 `w/h` 覆盖宽高。需要多行时，在字符串中用 JSON 换行转义。 |
| 连线 | `from/to` 引用模块 ID，`label` 是载荷或条件，`kind` 为 `arrow/dash/plain`。无方向关系用 `plain`。 |
| 分区 | `label,x,y,w,h,dashed`。分区是图中的归属表达，连线通过实际模块端点建立。 |
| 卡号 | `cards` 为所选卡片 ID，如 `R05` 或 `D11`。工作台根据原卡显示论文来源。 |
| 配色及尺寸 | `theme` 为 `paper/gray/contrast`。栏宽在 `width_mm` 中填写，使用论文模板允许的实际尺寸。 |

## 最小示例

```json
{
  "title": "记录与来源对照",
  "reason": "示例使用共同检查结构。两路产物分别保留名称后再合并。",
  "cards": ["R05", "R08"],
  "theme": "paper",
  "width_mm": 176,
  "nodes": [
    {"id": "records", "label": "记录摘要", "x": 85, "y": 72, "shape": "table"},
    {"id": "sources", "label": "来源说明", "x": 85, "y": 215, "shape": "document"},
    {"id": "review", "label": "共同检查", "x": 470, "y": 145, "shape": "box", "tone": "accent"}
  ],
  "edges": [
    {"from": "records", "to": "review", "label": "记录索引", "kind": "arrow"},
    {"from": "sources", "to": "review", "label": "来源索引", "kind": "arrow"}
  ],
  "groups": []
}
```

组件卡的预览是概括画法的示意。论文来源中的图像用于核对实际视觉表达和技术关系。自动排版提供起点，贡献复杂或需要精确走线时，手动调整草图或让 Agent 继续完整排版。浏览器工作台随 Skill 离线打开，论文阅读和草案生成由使用该 Skill 的 Agent 执行。
