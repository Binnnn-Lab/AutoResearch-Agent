"use strict";
const search = document.querySelector("#search");
const filter = document.querySelector("#filter");
const count = document.querySelector("#count");
const results = document.querySelector("#results");
const next = document.querySelector("#next");
const tabs = [...document.querySelectorAll("[data-tab]")];
const categories = ["布局", "模块", "算法", "交互", "图元", "视觉"];
const origins = ["本轮语料", "CCS / NDSS 试标", "早期示例"];
const paperList = Object.values(catalog.papers);
let tab = "cards";
let visible = 30;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(text, url) {
  const node = element("a", text);
  node.href = url;
  node.target = "_blank";
  node.rel = "noopener";
  return node;
}

function sourceView(paper) {
  const section = document.createDocumentFragment();
  if (paper.image) {
    const figure = element("figure");
    const pic = element("img");
    pic.src = paper.image;
    pic.alt = paper.title + (paper.figure ? " · 图 " + paper.figure : "");
    pic.loading = "lazy";
    figure.append(link("打开原图", paper.image), pic);
    section.append(figure);
  }
  const location = [
    paper.figure ? "图 " + paper.figure : "",
    paper.page ? "PDF 第 " + paper.page + " 页" : "",
    paper.section || ""
  ].filter(Boolean).join(" · ");
  if (location) section.append(element("p", location, "meta"));
  if (paper.caption) section.append(element("p", paper.caption));
  const listing = element("ul");
  (paper.findings || []).slice(0, 3).forEach(note => listing.append(element("li", note)));
  if (listing.childElementCount) section.append(listing);
  if (paper.examples?.length) {
    const details = element("details");
    const items = element("ul");
    for (const example of paper.examples) {
      items.append(element("li", example.method + " → " + example.location.join(" / ") + " · " + example.form));
    }
    details.append(element("summary", "方法与画法对应"), items);
    section.append(details);
  }
  if (paper.issues?.length) {
    const details = element("details");
    const items = element("ul");
    paper.issues.forEach(note => items.append(element("li", note)));
    details.append(element("summary", "待核问题"), items);
    section.append(details);
  }
  if (paper.pilot?.length) section.append(element("p", "试标轮次 " + paper.pilot.join("、"), "meta"));
  const links = element("p", "", "source-links");
  if (paper.pdf_local) links.append(link("本地论文", encodeURI(paper.pdf_local) + (paper.page ? "#page=" + paper.page : "")));
  const external = paper.url || (paper.doi ? "https://doi.org/" + paper.doi : "");
  if (external) links.append(link("论文来源", external));
  if (links.childElementCount) section.append(links);
  return section;
}

function sourceDetails(paper) {
  const details = element("details");
  details.append(element("summary", paper.title));
  details.addEventListener("toggle", () => {
    if (details.open && details.childNodes.length === 1) details.append(sourceView(paper));
  });
  return details;
}

function field(label, content, className) {
  const p = element("p", "", className);
  p.append(element("span", label, "field"), document.createTextNode(content));
  return p;
}

function thumbnail(card) {
  const image = element("figure", "", "thumbnail");
  image.append(componentPreviews.preview(card));
  return image;
}

function applyButton(card, label = "用到工作台", example = false) {
  const button = element("button", label, "small-button");
  button.type = "button";
  button.dataset.component = card.id;
  button.addEventListener("click", () => {
    if(example)architectureStudio.trial(card);
    else architectureStudio.apply(card);
    switchTab("studio");
    window.scrollTo({top:0});
  });
  return button;
}

function cardView(card) {
  const node = element("article", "", "card");
  const meta = element("div", "", "tagline");
  meta.append(element("span", card.category), element("span", card.status + " · 画法示意"));
  node.append(meta, element("h2", card.title), thumbnail(card), field("适用条件", card.when, "when"));
  const tools = element("div", "", "card-tools");
  tools.append(applyButton(card));
  node.append(tools);
  const sources = element("details", "", "sources");
  sources.append(element("summary", "画法说明与论文原图"));
  sources.append(field("画法", card.how, "way"), field("适用边界", card.limit, "end"));
  for (const id of card.sources) sources.append(sourceDetails(catalog.papers[id]));
  node.append(sources);
  return node;
}

function paperView(paper) {
  const node = element("article", "", "card");
  const meta = [paper.venue, paper.year, paper.origin].filter(Boolean).join(" · ");
  node.append(element("div", meta, "meta"), element("h2", paper.title));
  const details = element("details", "", "sources");
  details.append(element("summary", "查看出处与图文对应"));
  details.addEventListener("toggle", () => {
    if (details.open && details.childNodes.length === 1) details.append(sourceView(paper));
  });
  node.append(details);
  return node;
}

function matches(row, terms) {
  if (!terms.length) return true;
  let words;
  if (tab === "papers") {
    words = [row.id, row.title, row.caption, row.venue, row.findings?.join(" ")];
  } else {
    const titles = row.sources.map(id => catalog.papers[id].title);
    words = [row.title, row.category, row.when, row.how, ...row.keywords, ...titles];
  }
  const haystack = words.join(" ").toLowerCase();
  return terms.every(term => haystack.includes(term));
}

function draw() {
  const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const key = tab === "papers" ? "origin" : "category";
  const rows = tab === "papers" ? paperList : catalog[tab];
  const selected = rows.filter(row => (!filter.value || row[key] === filter.value) && matches(row, terms));
  count.textContent = "共 " + selected.length + " 条";
  results.replaceChildren(...selected.slice(0, visible).map(tab === "papers" ? paperView : cardView));
  if (!selected.length) results.append(element("p", "没有匹配。试试更短的关键词，或切换分类。", "none"));
  next.hidden = selected.length <= visible;
}

function resetList() {
  visible = 30;
  draw();
}

function switchTab(value) {
  const previous = tab;
  const studio = value === "studio";
  tab = value;
  tabs.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.tab === value)));
  document.querySelector("#gallery-panel").hidden = studio;
  document.querySelector("#studio-panel").hidden = !studio;
  if (studio) return;
  document.querySelector("#comparison").hidden = tab !== "cards";
  document.querySelector("#current-heading").textContent = {cards:"全部组件",singles:"深度候选卡",papers:"参考论文"}[tab];
  const opts = tab === "papers" ? origins : categories;
  filter.replaceChildren(new Option(tab === "papers" ? "所有来源" : "全部分类", ""), ...opts.map(name => new Option(name, name)));
  filter.setAttribute("aria-label", tab === "papers" ? "来源" : "分类");
  if(previous!==tab)search.value="";
  search.placeholder = tab === "papers" ? "搜索论文题名、编号、会议或观察" : "搜索技术关系，例如 离线 在线、抽象语法树、汇聚";
  resetList();
}

function drawComparison() {
  const cases = [
    ["R04", "并行比较", "各路共享阶段，结果分别成立。"],
    ["R05", "证据汇合", "保留两份产物，再送往联合分析。"],
    ["R13", "共用模块", "同一落点，在线上标明两路产物各用来做什么。"]
  ];
  const tiles = cases.map(([id,title,caption]) => {
    const card = catalog.cards.find(c => c.id === id);
    const tile = element("article", "", "compare-card");
    tile.append(thumbnail(card), element("h3", title), element("p", caption), applyButton(card, "试用这个画法", true));
    return tile;
  });
  document.getElementById("comparison-cards").replaceChildren(...tiles);
}

tabs.forEach(button => button.addEventListener("click", () => switchTab(button.dataset.tab)));
document.querySelector("[data-go-studio]").addEventListener("click", () => switchTab("studio"));
search.addEventListener("input", resetList);
filter.addEventListener("change", resetList);
next.addEventListener("click", () => { visible += 30; draw(); });
drawComparison();
switchTab("cards");
