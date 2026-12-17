"use strict";
(() => {
  const W=840,H=355;
  const shapes={box:"步骤 / 模块",tree:"树",graph:"关系图",table:"表格",document:"文档",storage:"存储",state:"状态",formula:"公式","mini-flow":"局部流程",actor:"参与方",decision:"判定"};
  const kinds={arrow:"有向箭头",dash:"虚线箭头",plain:"无方向线"};
  const themes={paper:"纸白 · 墨绿",gray:"黑白灰",contrast:"蓝色强调"};
  const modes={pipeline:"横向主流程",offline:"准备与运行",offlineStack:"上下双阶段",lanes:"角色轴 / 泳道",compare:"并行比较",evidence:"证据汇合",consumer:"共用模块",zoom:"总览与局部",layers:"上下分层",alignment:"横向对齐",branch:"分支用途",loop:"反馈与出口"};
  const seed={
    title:"双路证据汇合",reason:"两路各自产出证据，共同进入分析，汇合前保留产物名称。",cards:["R05"],theme:"paper",width_mm:176,
    nodes:[
      {id:"input",label:"研究材料",x:34,y:142,shape:"document"},
      {id:"a",label:"日志检查",x:188,y:59,shape:"box"},
      {id:"b",label:"样本核对",x:188,y:224,shape:"box"},
      {id:"ar",label:"日志摘要",x:356,y:59,shape:"table"},
      {id:"br",label:"样本记录",x:356,y:224,shape:"document"},
      {id:"merge",label:"联合分析",x:557,y:142,shape:"box",tone:"accent"},
      {id:"out",label:"结果",x:702,y:142,shape:"box"},
    ],
    edges:[
      {from:"input",to:"a"},{from:"input",to:"b"},{from:"a",to:"ar"},{from:"b",to:"br"},
      {from:"ar",to:"merge"},{from:"br",to:"merge"},{from:"merge",to:"out"}
    ],
    groups:[{label:"证据提取",x:171,y:27,w:321,h:288,dashed:true}]
  };
  const peerExample={
    title:"Spill the TeA · 图 8",
    reason:"以参考论文已核定的架构图为例。两路证据保留独立产物并共同进入分析。草图用来比较布局，具体标注须回看原图。",
    cards:["R05","R15"],theme:"paper",width_mm:176,
    nodes:[
      {id:"images",label:"Firmware Images",x:28,y:142,shape:"storage"},
      {id:"extract",label:"TA Extractor",x:177,y:142},
      {id:"ta",label:"Trusted\nApplications",x:318,y:142,shape:"storage"},
      {id:"counters",label:"Rollback Counter\nExtraction",x:456,y:53,w:127},
      {id:"public",label:"Public Vulnerability\nReview",x:456,y:232,w:127},
      {id:"rc",label:"RC++ TAs",x:592,y:53,w:115,shape:"storage"},
      {id:"vuln",label:"Vulnerable TAs",x:592,y:232,w:115,shape:"storage"},
      {id:"results",label:"Analyses\n& Results",x:718,y:142,tone:"accent"},
    ],
    edges:[
      {from:"images",to:"extract"},{from:"extract",to:"ta"},{from:"ta",to:"counters"},{from:"ta",to:"public"},
      {from:"counters",to:"rc"},{from:"public",to:"vuln"},{from:"rc",to:"results"},{from:"vuln",to:"results"}
    ],groups:[]
  };
  function sized(n) {
    const longest=Math.max(...String(n.label).split("\n").map(x=>Array.from(x).length));
    return {w: n.w || Math.min(180,Math.max(108,longest*7.1+21)), h:n.h || (["box","decision"].includes(n.shape)?55:73)};
  }
  const finite=(v,min,max,def)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):def;
  function normalize(x) {
    if(!x || typeof x!=="object" || !Array.isArray(x.nodes) || !Array.isArray(x.edges))throw Error("JSON 需要 nodes 和 edges 数组。");
    if(x.nodes.length>40||x.edges.length>80)throw Error("每张草图最多 40 个模块、80 条连线。");
    const ids=new Set();
    const nodes=x.nodes.map((n,i)=>{
      if(typeof n?.id!=="string"||!n.id.trim()||ids.has(n.id))throw Error("模块 ID 必须存在并且唯一。");
      ids.add(n.id);
      const label=typeof n.label==="string"?n.label.trim().slice(0,90):"";
      if(!label)throw Error("模块 "+n.id+" 缺少名称。");
      const r={id:n.id,label,shape:shapes[n.shape]?n.shape:"box",tone:["","alt","accent"].includes(n.tone)?n.tone:"",x:finite(n.x,0,W-100,30+i%5*155),y:finite(n.y,0,H-50,52+Math.floor(i/5)%4*75)};
      if(Number.isFinite(n.w))r.w=finite(n.w,70,232,115);
      if(Number.isFinite(n.h))r.h=finite(n.h,36,145,55);
      const size=sized(r);
      r.x=Math.min(r.x,W-size.w-3);r.y=Math.min(r.y,H-size.h-2);
      return r;
    });
    const edges=x.edges.map(e=>{
      if(!ids.has(e?.from)||!ids.has(e?.to))throw Error("连线引用了不存在的模块。");
      return {from:e.from,to:e.to,label:typeof e.label==="string"?e.label.trim().slice(0,60):"",kind:kinds[e.kind]?e.kind:"arrow"};
    });
    const groups=Array.isArray(x.groups)?x.groups.slice(0,8).map(g=>({
      x:finite(g.x,4,W-20,12),y:finite(g.y,4,H-20,15),w:finite(g.w,20,W,130),h:finite(g.h,20,H,120),
      label:typeof g.label==="string"?g.label.slice(0,40):"",dashed:g.dashed===true
    })).map(g=>({...g,w:Math.min(g.w,W-g.x-3),h:Math.min(g.h,H-g.y-3)})):[];
    const cards=Array.isArray(x.cards)?x.cards.filter(i=>typeof i==="string" && (catalog.cards.some(c=>c.id===i)||catalog.singles.some(c=>c.id===i))).slice(0,10):[];
    return {title:typeof x.title==="string"?x.title.slice(0,90):"架构草图",reason:typeof x.reason==="string"?x.reason.slice(0,1200):"",width_mm:finite(x.width_mm,45,250,176),theme:themes[x.theme]?x.theme:"paper",nodes,edges,groups,cards};
  }
  function byId(state,id) {
    return state.nodes.find(n=>n.id===id);
  }
  function wrap(label,length=19) {
    return String(label).split("\n").flatMap(v=>{
      if(v.length<=length)return [v];
      const words=v.includes(" ")?v.split(/\s+/):Array.from(v);
      const separator=v.includes(" ")?" ":"";
      const result=[];
      let current="";
      for(const word of words){
        if(current&&current.length+separator.length+word.length>length){result.push(current);current=word;}
        else current+=current?separator+word:word;
      }
      if(current)result.push(current);
      return result;
    }).slice(0,3).join("\n");
  }
  function figure(state, selected="", interactive=false) {
    const d=drawComponent.render(W,H,state.theme,state.title);
    const {svg,rect,line,path,box,group,text,c,layer}=d;
    rect(0,0,W,H,"white","none",0);
    state.groups.forEach(g=>group(g.x,g.y,g.w,g.h,g.label,g.dashed));
    const incoming=new Map();
    const outgoing=new Map();
    for(const e of state.edges){
      if(!incoming.has(e.to))incoming.set(e.to,[]);
      if(!outgoing.has(e.from))outgoing.set(e.from,[]);
      incoming.get(e.to).push(e);outgoing.get(e.from).push(e);
    }
    const labels=[];
    const offset=(map,key,edge,h)=> {
      const list=map.get(key);
      return (list.indexOf(edge)-(list.length-1)/2)*Math.min(12,h/Math.max(2,list.length));
    };
    for(const e of state.edges){
      const a=byId(state,e.from),b=byId(state,e.to);
      const as=sized(a),bs=sized(b);
      let lx,ly;
      if(a.id===b.id){
        const x=a.x+as.w,y=a.y+as.h/2,m=Math.min(W-8,x+28),yy=Math.max(10,a.y-20);
        path("M"+x+" "+y+"H"+m+"V"+yy+"H"+(a.x+as.w/2)+"V"+a.y,e.kind);
        lx=(a.x+as.w/2+m)/2;ly=yy-8;
      }else if(b.x>=a.x+as.w+5){
        const x=a.x+as.w,y=a.y+as.h/2+offset(outgoing,a.id,e,as.h);
        const xx=b.x,yy=b.y+bs.h/2+offset(incoming,b.id,e,bs.h);
        const mid=(x+xx)/2;
        path("M"+x+" "+y+"H"+mid+"V"+yy+"H"+xx,e.kind);
        lx=(x+mid)/2;ly=y-11;
      }else if(Math.abs(b.x-a.x)<as.w+14 && (b.y>a.y+as.h+5 || a.y>b.y+bs.h+5)){
        const down=b.y>a.y,x=a.x+as.w/2,xx=b.x+bs.w/2,y=down?a.y+as.h:a.y,yy=down?b.y:b.y+bs.h,mid=(y+yy)/2;
        path("M"+x+" "+y+"V"+mid+"H"+xx+"V"+yy,e.kind);
        lx=(x+xx)/2+28;ly=mid-7;
      }else{
        const x=a.x+as.w/2,xx=b.x+bs.w/2;
        const below=(Math.max(a.y+as.h,b.y+bs.h)+22)<H-15;
        const y=below?a.y+as.h:a.y,yy=below?b.y+bs.h:b.y;
        const route=below?Math.max(y,yy)+20:Math.max(12,Math.min(y,yy)-20);
        path("M"+x+" "+y+"V"+route+"H"+xx+"V"+yy,e.kind);
        lx=(x+xx)/2;ly=route+(below?11:-9);
      }
      if(e.label)labels.push([e.label.slice(0,33),lx,ly]);
    }
    for(const n of state.nodes){
      const start=layer.children.length;
      const {w,h}=sized(n);
      box(n.x,n.y,w,h,wrap(n.label,n.label.match(/[\u4e00-\u9fff]/)?Math.max(6,Math.floor(w/15)):Math.floor(w/7)),{shape:n.shape,tone:n.tone,selected:interactive&&selected===n.id});
      if(interactive){
        const g=drawComponent.make("g",{"data-node-id":n.id,tabindex:"0",role:"button","aria-label":"编辑 "+n.label});
        const kids=Array.from(layer.children).slice(start);
        kids.forEach(k=>g.append(k));layer.append(g);
      }
    }
    for(const [v,x,y] of labels)text(v,Math.max(28,Math.min(W-28,x)),Math.max(10,Math.min(H-9,y)),{"font-size":11,fill:c.accent,stroke:"white","stroke-width":4,"paint-order":"stroke","pointer-events":"none"});
    svg.append(drawComponent.make("title",{},state.title));
    return svg;
  }
  function depthByNode(state) {
    const depth=new Map(state.nodes.map(n=>[n.id,0]));
    for(let i=0;i<state.nodes.length;i++){
      let changed=false;
      for(const e of state.edges){
        if(e.from===e.to)continue;
        const after=depth.get(e.from)+1;
        if(after>depth.get(e.to)){
          depth.set(e.to,after);changed=true;
        }
      }
      if(!changed)return depth;
    }
    return null;
  }
  function arrange(state,mode) {
    const depth=depthByNode(state);
    const rows=new Map();
    for(const [i,n] of state.nodes.entries()){
      const k=depth&&["pipeline","evidence","compare","consumer","branch","offline","alignment"].includes(mode)?depth.get(n.id):i;
      if(!rows.has(k))rows.set(k,[]);
      rows.get(k).push(n);
    }
    const columns=[...rows].sort(([a],[b])=>a-b).map(([,nodes])=>nodes);
    const vertical=["lanes","layers","offlineStack"].includes(mode);
    if(vertical){
      const boxes=state.nodes;
      const split=Math.ceil(boxes.length/2);
      boxes.forEach((n,i)=>{
        const column=Math.floor(i/split),row=i%split;
        if(mode==="lanes"){n.x=36+(split<=1?0:row*680/(split-1));n.y=65+column*155;}
        else{n.x=35+(split<=1?0:row*665/(split-1));n.y=56+column*157;}
      });
    }else{
      columns.forEach((nodes,i)=>nodes.forEach((n,j)=>{
        n.x=30+(columns.length===1?320:i*680/(columns.length-1));
        n.y=nodes.length===1?144:35+j*216/(nodes.length-1);
      }));
    }
    state.nodes=normalize(state).nodes;
  }
  window.workbenchModel={W,H,shapes,kinds,themes,modes,seed,peerExample,normalize,figure,byId,sized,arrange};
})();
