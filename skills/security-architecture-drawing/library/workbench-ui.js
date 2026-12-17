"use strict";
(() => {
  const m=workbenchModel;
  const p=componentPreviews;
  const all=[...catalog.cards,...catalog.singles];
  const $=id=>document.getElementById(id);
  const ui={
    title:$("draft-title"),canvas:$("diagram-canvas"),status:$("studio-status"),width:$("figure-width"),
    theme:$("figure-theme"),layout:$("figure-layout"),pick:$("node-picker"),form:$("node-form"),
    label:$("node-label"),shape:$("node-shape"),tone:$("node-tone"),edges:$("edge-list"),
    from:$("edge-from"),to:$("edge-to"),payload:$("edge-label"),kind:$("edge-kind"),
    groups:$("group-list"), load:$("draft-file"), options:$("studio-options"), rationale:$("studio-rationale"),
    recs:$("studio-recommendations"),json:$("agent-json"),prompt:$("agent-prompt"),intent:$("design-intent"),
    drafts:$("draft-options"),edgeEdit:$("edge-edit"),active:$("active-components")
  };
  const cacheKey="security-architecture-drawing-studio-v1";
  const themes=m.themes;
  let drafts=[m.normalize(m.seed)];
  let index=0;
  let state=drafts[0];
  let selected=state.nodes[0].id;
  let nextId=0;
  let drag;
  let editedEdge=-1;

  function el(tag, text, className) {
    const n=document.createElement(tag);
    if(text)n.textContent=text;
    if(className)n.className=className;
    return n;
  }
  function say(text){ui.status.textContent=text;}
  function options(control,items,value,placeholder) {
    control.replaceChildren(...(placeholder?[new Option(placeholder,"")]:[]),...items.map(([k,v])=>new Option(v,k)));
    if(value!==undefined)control.value=value;
  }
  function keep() {
    drafts[index]=state;
    try {localStorage.setItem(cacheKey,JSON.stringify({drafts,index}));} catch {}
  }
  function restore() {
    try {
      const saved=JSON.parse(localStorage.getItem(cacheKey)||"null");
      if(saved?.drafts?.length){
        drafts=saved.drafts.map(m.normalize);
        index=Math.max(0,Math.min(drafts.length-1,saved.index||0));
        state=drafts[index];selected=state.nodes[0]?.id||"";
      }
    } catch {}
  }
  function draw() {
    const svg=m.figure(state,selected,true);
    ui.canvas.replaceChildren(svg);
  }
  function chosen() {return m.byId(state,selected);}
  function references(ids){
    return ids.map(id=>all.find(c=>c.id===id)).filter(Boolean);
  }
  function paperLinks(card) {
    const list=el("div","","studio-evidence");
    for(const id of card.sources.slice(0,3)){
      const paper=catalog.papers[id];
      if(!paper)continue;
      const part=[paper.title.split(":")[0].slice(0,45),paper.figure?"图 "+paper.figure:""].filter(Boolean).join(" · ");
      const href=paper.image||paper.url||(paper.doi?"https://doi.org/"+paper.doi:"");
      if(href){const a=el("a",part);a.href=href;a.target="_blank";a.rel="noopener";list.append(a);}
      else list.append(el("span",part));
    }
    return list;
  }
  function panel() {
    ui.title.value=state.title;
    ui.width.value=state.width_mm;
    ui.theme.value=state.theme;
    const ids=state.nodes.map(n=>[n.id,n.label.replace(/\n/g," ")]);
    options(ui.pick,ids,selected,"选中一个模块");
    const node=chosen();
    ui.form.disabled=!node;
    if(node){ui.label.value=node.label;ui.shape.value=node.shape;ui.tone.value=node.tone;}
    const from=ids.some(([id])=>id===ui.from.value)?ui.from.value:selected;
    const to=ids.some(([id])=>id===ui.to.value)?ui.to.value:"";
    options(ui.from,ids,from,"起点");
    options(ui.to,ids,to,"终点");
    ui.edges.replaceChildren(...state.edges.map((e,i)=>{
      const li=el("li");
      const a=m.byId(state,e.from).label.replace(/\n/g," ");
      const b=m.byId(state,e.to).label.replace(/\n/g," ");
      const edit=el("button",a+" → "+b+(e.label?" · "+e.label:""),"link-button");
      edit.type="button";edit.dataset.editEdge=i;edit.title="编辑这条连线";
      const remove=el("button","移除","link-button danger");remove.type="button";remove.dataset.edge=i;
      li.append(edit,remove);return li;
    }));
    ui.groups.replaceChildren(...state.groups.map((g,i)=>{
      const li=el("li","","group-row");
      const input=el("input");input.value=g.label;input.dataset.groupLabel=i;input.setAttribute("aria-label","分区名称");
      const remove=el("button","移除","link-button danger");remove.type="button";remove.dataset.group=i;
      const coordinates=el("div","","group-coordinates");
      for(const [key,name] of [["x","横坐标"],["y","纵坐标"],["w","宽"],["h","高"]]){
        const label=el("label",name);
        const position=el("input");
        position.type="number";position.value=g[key];position.min=0;
        position.dataset.groupIndex=i;position.dataset.coordinate=key;
        label.append(position);coordinates.append(label);
      }
      li.append(input,remove,coordinates);return li;
    }));
    ui.rationale.textContent=state.reason;
    ui.rationale.hidden=!state.reason;
    ui.active.replaceChildren(...references(state.cards).map(card=>{
      const li=el("li",card.title);
      li.append(paperLinks(card));
      return li;
    }));
    ui.drafts.hidden=drafts.length<=1;
    options(ui.drafts,drafts.map((d,i)=>[String(i),d.title]),String(index));
  }
  function commit() {keep();draw();panel();}
  function changeSelection(id) {selected=id;draw();panel();}
  function install(data) {
    if(data?.format==="paper-figure-v1"){window.paperEditor.open(data);return;}
    const items=Array.isArray(data?.drafts)?data.drafts:[data];
    if(!items.length||items.length>5)throw Error("每次可导入 1–5 个方案。");
    const parsed=items.map(m.normalize);
    drafts=parsed;index=0;state=drafts[index];selected=state.nodes[0]?.id||"";
    editedEdge=-1;ui.edgeEdit.textContent="添加连线";
    commit();
    say("已载入 "+items.length+" 个可编辑方案。");
  }
  function loadJSON(text) {
    try {install(JSON.parse(text.replace(/^\uFEFF/,"").trim()));}
    catch(e){say("导入失败。"+e.message);}
  }
  const filename=()=> (state.title||"architecture").replace(/[\\/:*?"<>|\r\n]/g,"-").trim().slice(0,64) || "architecture";
  function download(name,content,type) {
    const url=URL.createObjectURL(new Blob([content],{type}));
    const link=el("a");
    link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function exportedFigure() {
    const svg=m.figure(state);
    const w=state.width_mm, h=w*m.H/m.W;
    svg.setAttribute("width",w+"mm");svg.setAttribute("height",h.toFixed(3)+"mm");
    return new XMLSerializer().serializeToString(svg);
  }
  function openPDF() {
    if(!state.nodes.length){say("请先添加模块。");return;}
    const popup=window.open("","_blank");
    if(!popup){say("浏览器拦截了打印窗口。允许弹窗后重试，也可先导出 SVG。");return;}
    const w=state.width_mm, h=(w*m.H/m.W).toFixed(3);
    const doc=popup.document;
    doc.title=filename();
    const style=doc.createElement("style");
    style.textContent="@page{size:"+w+"mm "+h+"mm;margin:0}body{margin:0}svg{display:block}@media print{button{display:none}}button{margin:10px;font:16px system-ui}";
    doc.head.append(style);
    const button=doc.createElement("button");
    button.textContent="打印 / 保存为 PDF";button.addEventListener("click",()=>popup.print());
    const graphic=m.figure(state);
    graphic.setAttribute("width",w+"mm");graphic.setAttribute("height",h+"mm");
    doc.body.append(button,doc.importNode(graphic,true));
    say("已打开矢量打印页。选择「另存为 PDF」，关闭页眉页脚并使用 100% 比例。");
  }

  function newNode() {
    if(state.nodes.length>=40){say("每张草图最多 40 个模块。");return;}
    let id;
    do {id="n"+(++nextId);} while(m.byId(state,id));
    const affected=chosen();
    const position=affected?{x:Math.min(708,affected.x+100),y:Math.min(273,affected.y+68)}:{x:38,y:105};
    state.nodes.push({id,label:"新模块",shape:"box",tone:"",...position});
    selected=id;
    commit();ui.label.focus();ui.label.select();
    say("已添加模块。可拖动定位或在右侧改名。");
  }

  function setNode() {
    const n=chosen();
    if(!n)return;
    if(!ui.label.value.trim()){say("请输入模块名。");ui.label.value=n.label;return;}
    n.label=ui.label.value.trim();n.shape=ui.shape.value;n.tone=ui.tone.value;
    state.nodes=m.normalize(state).nodes;
    commit();
  }
  function resetEdge(){
    editedEdge=-1;ui.edgeEdit.textContent="添加连线";ui.payload.value="";
  }
  function addEdge() {
    if(!ui.from.value || !ui.to.value){say("请选择连线起点和终点。");return;}
    if(state.edges.length>=80&&editedEdge<0){say("每张草图最多 80 条连线。");return;}
    const e={from:ui.from.value,to:ui.to.value,kind:ui.kind.value,label:ui.payload.value.trim()};
    if(editedEdge>=0)state.edges[editedEdge]=e;
    else state.edges.push(e);
    resetEdge();commit();
  }
  function addGroup() {
    if(state.groups.length>=8){say("每张草图最多 8 个分区。");return;}
    const n=chosen()||{x:50,y:80,label:"分区",shape:"box"};
    state.groups.push({label:"分区",x:Math.max(4,n.x-18),y:Math.max(4,n.y-23),w:m.sized(n).w+35,h:m.sized(n).h+40,dashed:true});
    state.groups=m.normalize(state).groups;
    commit();
  }

  function apply(card) {
    const type=p.type(card);
    if(card.category==="布局"){
      const mode=m.modes[type]?type:"pipeline";
      if(!state.nodes.length){newNode();}
      m.arrange(state,mode);ui.layout.value=mode;
      say("已调整模块位置。原有连线和模块名称已保留。");
    }else if(card.category==="视觉"){
      if(type==="before")state.theme="contrast";
      else if(type==="layers")state.theme="gray";
      else if(type==="boundary"){addGroup();state.theme="paper";}
      else {if(chosen())chosen().tone="accent";state.theme="paper";}
      say("已应用视觉选择，可继续调整配色或强调位置。");
    }else if(card.category==="交互"){
      const kind=type==="lineKey"?"dash":"arrow";
      ui.kind.value=kind;
      say("已选连线样式。根据论文选起点、终点和载荷后添加。");
    }else{
      if(!chosen()){newNode();}
      chosen().shape=p.microShapes[type]||"mini-flow";
      say("画法已用到选中模块。");
    }
    state.cards=[card.id,...state.cards.filter(id=>id!==card.id)].slice(0,10);
    commit();
  }
  function recommend(){
    const value=ui.intent.value;
    const focus={
      compare:["R04","R19"],
      evidence:["R05","R08","R15"],
      consumer:["R13","D16"],
      overview:["R06","R10"],
      offline:["R02","D02"],
      messages:["R03","R11"],
      feedback:["R12","D18"],
      hierarchy:["R07","D11"]
    };
    const picks=focus[value]||["R01","R17"];
    ui.recs.replaceChildren(...references(picks).map(card=>{
      const row=el("article","","reco");
      row.append(p.preview(card),el("strong",card.title),el("p",card.when));
      const btn=el("button","应用到草图","small-button");btn.type="button";btn.addEventListener("click",()=>apply(card));
      row.append(btn,paperLinks(card));return row;
    }));
  }
  function makeAgentPrompt(){
    return "使用 security-architecture-drawing 的 SKILL.md 和 references/author.md。从论文方法正文独立提取关键路径和证据，即使没有图也应完成。查询组件库并按论文专门设计结构缩影、分组、留白、连线和退出路径。完成一幅能让作者直接修改的矢量架构图。交付独立 HTML、paper-figure-v1 JSON、SVG 和矢量 PDF。实测编辑、导入和缩版可读性，列出选用的组件和依据。";
  }
  async function copyPrompt(){
    const prompt=makeAgentPrompt();
    ui.prompt.value=prompt;ui.prompt.hidden=false;
    try{await navigator.clipboard.writeText(prompt);say("提示词已复制。");}
    catch{ui.prompt.focus();ui.prompt.select();say("已选中提示词，可手动复制。");}
  }

  function pointerPosition(svg,event){
    const pt=svg.createSVGPoint();pt.x=event.clientX;pt.y=event.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }
  ui.canvas.addEventListener("pointerdown",e=>{
    const group=e.target.closest("[data-node-id]");
    if(!group||e.button!==0)return;
    e.preventDefault();
    const n=m.byId(state,group.dataset.nodeId);
    selected=n.id;
    const cursor=pointerPosition(ui.canvas.firstElementChild,e);
    drag={pointer:e.pointerId,dx:cursor.x-n.x,dy:cursor.y-n.y};
    ui.canvas.setPointerCapture(e.pointerId);draw();panel();
  });
  ui.canvas.addEventListener("pointermove",e=>{
    if(!drag||e.pointerId!==drag.pointer)return;
    const node=chosen();
    const pt=pointerPosition(ui.canvas.firstElementChild,e);
    const {w,h}=m.sized(node);
    node.x=Math.round(Math.max(4,Math.min(m.W-w-4,pt.x-drag.dx)));
    node.y=Math.round(Math.max(4,Math.min(m.H-h-4,pt.y-drag.dy)));
    draw();
  });
  for(const event of ["pointerup","pointercancel","lostpointercapture"])ui.canvas.addEventListener(event,()=>{if(drag){drag=null;keep();}});
  ui.canvas.addEventListener("keydown",event=>{
    const id=event.target.closest("[data-node-id]")?.dataset.nodeId;
    if(id&&(event.key==="Enter"||event.key===" ")){event.preventDefault();changeSelection(id);ui.label.focus();}
  });
  ui.pick.addEventListener("change",()=>changeSelection(ui.pick.value));
  ui.form.addEventListener("change",setNode);
  ui.title.addEventListener("change",()=>{state.title=ui.title.value.trim()||"架构草图";commit();});
  ui.theme.addEventListener("change",()=>{state.theme=ui.theme.value;commit();});
  ui.width.addEventListener("change",()=>{state.width_mm=m.normalize({...state,width_mm:Number(ui.width.value)}).width_mm;commit();});
  ui.layout.addEventListener("change",()=>{
    if(ui.layout.value){
      m.arrange(state,ui.layout.value);commit();
      say(state.groups.length?"模块已重新排布。请按需要调整分区的位置和尺寸。":"模块已重新排布。");
    }
  });
  ui.drafts.addEventListener("change",()=>{keep();index=Number(ui.drafts.value);state=drafts[index];selected=state.nodes[0]?.id||"";resetEdge();commit();});
  $("add-node").addEventListener("click",newNode);
  $("delete-node").addEventListener("click",()=>{
    if(!chosen())return;
    state.nodes=state.nodes.filter(n=>n.id!==selected);
    state.edges=state.edges.filter(e=>e.from!==selected&&e.to!==selected);
    selected=state.nodes[0]?.id||"";resetEdge();commit();
  });
  ui.edgeEdit.addEventListener("click",addEdge);
  $("add-group").addEventListener("click",addGroup);
  ui.edges.addEventListener("click",e=>{
    if(e.target.dataset.edge!==undefined){state.edges.splice(Number(e.target.dataset.edge),1);resetEdge();commit();}
    if(e.target.dataset.editEdge!==undefined){
      editedEdge=Number(e.target.dataset.editEdge);
      const edge=state.edges[editedEdge];
      ui.from.value=edge.from;ui.to.value=edge.to;ui.kind.value=edge.kind;ui.payload.value=edge.label;
      ui.edgeEdit.textContent="更新连线";ui.payload.focus();
    }
  });
  ui.groups.addEventListener("click",e=>{if(e.target.dataset.group!==undefined){state.groups.splice(Number(e.target.dataset.group),1);commit();}});
  ui.groups.addEventListener("change",e=>{
    const t=e.target;
    if(t.dataset.groupLabel!==undefined)state.groups[Number(t.dataset.groupLabel)].label=t.value.trim().slice(0,40);
    else if(t.dataset.coordinate!==undefined)state.groups[Number(t.dataset.groupIndex)][t.dataset.coordinate]=Number(t.value);
    state.groups=m.normalize(state).groups;commit();
  });
  $("load-example").addEventListener("click",()=>addVariant(m.normalize(m.peerExample)));
  function replaceWith(x){if(state.nodes.length&&!window.confirm("替换工作台草图？可先导出 JSON 保存当前版本。"))return;install(x);}
  $("blank-draft").addEventListener("click",()=>replaceWith({title:"新架构草图",nodes:[],edges:[]}));
  $("import-draft").addEventListener("click",()=>ui.load.click());
  ui.load.addEventListener("change",async()=>{const f=ui.load.files[0];if(f)loadJSON(await f.text());ui.load.value="";});
  $("read-agent-json").addEventListener("click",()=>loadJSON(ui.json.value));
  $("copy-agent").addEventListener("click",copyPrompt);
  $("save-json").addEventListener("click",()=>{keep();download(filename()+".json",JSON.stringify(drafts.length>1?{drafts}:state,null,2),"application/json");});
  $("save-svg").addEventListener("click",()=>{if(state.nodes.length)download(filename()+".svg",exportedFigure(),"image/svg+xml");else say("请先添加模块。");});
  $("print-vector").addEventListener("click",openPDF);
  ui.intent.addEventListener("change",recommend);
  options(ui.shape,Object.entries(m.shapes));
  options(ui.kind,Object.entries(m.kinds));
  options(ui.theme,Object.entries(themes));
  options(ui.layout,Object.entries(m.modes),"","选择布局");
  restore();commit();recommend();
  function trial(card){
    const fresh=m.normalize(m.seed);
    fresh.cards=[card.id];
    fresh.title=card.title;
    fresh.reason=card.when+"。"+card.how;
    if(card.id==="R04"){
      fresh.groups=[];
      fresh.nodes=fresh.nodes.filter(n=>n.id!=="merge"&&n.id!=="out");
      fresh.nodes.find(n=>n.id==="a").label="方案 A";
      fresh.nodes.find(n=>n.id==="b").label="方案 B";
      fresh.nodes.find(n=>n.id==="ar").label="方案 A 结果";
      fresh.nodes.find(n=>n.id==="br").label="方案 B 结果";
      fresh.nodes.push({id:"eval-a",label:"独立评价 A",x:607,y:59,shape:"box",tone:"accent"},
                       {id:"eval-b",label:"独立评价 B",x:607,y:224,shape:"box",tone:"alt"});
      fresh.edges=fresh.edges.filter(e=>e.to!=="merge"&&e.from!=="merge");
      fresh.edges.push({from:"ar",to:"eval-a"},{from:"br",to:"eval-b"});
    } else if(card.id==="R13"){
      fresh.nodes.find(n=>n.id==="merge").label="共用检查模块";
      fresh.edges.find(e=>e.from==="ar"&&e.to==="merge").label="供关联";
      fresh.edges.find(e=>e.from==="br"&&e.to==="merge").label="供验证";
    }
    addVariant(m.normalize(fresh));
  }
  function addVariant(fresh){
    keep();
    const existing=drafts.findIndex(d=>d.title===fresh.title&&d.cards[0]===fresh.cards[0]);
    if(existing>=0){index=existing;}
    else if(drafts.length>=5){say("已打开五张草案。可先导出留存，再载入一张新草案。");return;}
    else{drafts.push(fresh);index=drafts.length-1;}
    state=drafts[index];selected=state.nodes[0]?.id||"";resetEdge();commit();
    say("已显示示例，可切换回原草图。");
  }
  window.architectureStudio={apply,trial};
})();
