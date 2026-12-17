"use strict";
(() => {
  const variants = {
    R01:"pipeline",R02:"offline",R03:"lanes",R04:"compare",R05:"evidence",R06:"zoom",
    R07:"treeGraph",R08:"table",R09:"translation",R10:"boundary",R11:"request",
    R12:"loop",R13:"consumer",R14:"condition",R15:"artifact",R16:"identity",
    R17:"highlight",R18:"boundary",R19:"before",
    D01:"pipeline",D02:"offlineStack",D03:"layers",D04:"evidence",D05:"zoom",
    D06:"stack",D07:"translation",D08:"branch",D09:"table",D10:"formula",
    D11:"tree",D12:"graphTable",D13:"state",D14:"translation",D15:"evidence",
    D16:"consumer",D17:"lanes",D18:"loop",D19:"lineKey",D20:"handoff",
    D21:"document",D22:"identity",D23:"storage",D24:"graph",
    D25:"alignment",D26:"highlight",D27:"layers",D28:"boundary",
    "S002-P2":"table","S003-P5":"highlight","S006-P4":"translation","S012-P1":"lanes",
    "S013-P5":"before","S035-P3":"request","S043-P3":"consumer","S045-P1":"zoom",
    "S049-P4":"identity","U004-P4":"handoff","U010-P2":"table","U013-P1":"offline",
    "U017-P2":"boundary","U023-P5":"layers","U024-P3":"condition","U027-P2":"compare",
    "U030-P5":"before","U035-P3":"pipeline","U036-P1":"compare","U039-P4":"identity",
    "U041-P4":"graph","U042-P5":"boundary","U043-P1":"evidence","U044-P2":"translation","U050-P3":"loop"
  };
  const paper = window.drawComponent;
  const microShapes = {
    tree:"tree",treeGraph:"tree",table:"table",graphTable:"table",formula:"formula",state:"state",
    identity:"actor",storage:"storage",document:"document",graph:"graph",artifact:"document",
    translation:"graph",stack:"mini-flow",branch:"mini-flow",handoff:"document"
  };
  function type(card){return variants[card.id] || variants[card.id.split("-").slice(0,2).join("-")] || "pipeline";}
  function preview(card) {
    const kind=type(card);
    const d=paper.render(540,190,"paper",card.title+"的画法示意");
    const {box,line,text,path,glyph,group,rect,dot,c}=d;
    const label=(v,x,y)=>text(v,x,y,{"font-size":11,fill:c.accent});
    const unit=(x,y,name,opts={})=>box(x,y,94,45,name,opts);
    const artifact=(x,y,name,shape)=>box(x,y,104,65,name,{shape});
    if (["compare","evidence","consumer","branch"].includes(kind)){
      const independent=kind==="compare"||kind==="branch";
      const heads=kind==="compare"?["方案 A","方案 B"]:kind==="evidence"?["证据链 A","证据链 B"]:["处理 A","处理 B"];
      box(32,76,80,39,"共享输入");
      [44,112].forEach((y,i)=>{
        path("M112 96H137V"+(y+19)+"H164");
        box(165,y,88,39,heads[i],{tone:i?"alt":"accent"});
        line(253,y+19,288,y+19);
        box(289,y,90,39,(kind==="compare"?"结果 ":"产物 ")+(i?"B":"A"));
        if(independent){
          line(379,y+19,413,y+19);
          box(415,y,92,39,kind==="branch"?(i?"用途 B":"用途 A"):"独立结果");
        } else if(kind==="evidence")path("M379 "+(y+19)+"H410V96H439");
        else{
          path("M379 "+(y+19)+"H410V"+(i?110:82)+"H437");
          label(i?"供查询":"供判定",404,y+(i?35:1));
        }
      });
      if(!independent)box(438,73,80,47,kind==="evidence"?"联合分析":"共用模块",{tone:"accent"});
      if(kind==="compare"){[173,294,423].forEach(x=>label("同一阶段",x+25,23));}
    } else if(kind==="lanes"){
      [121,270,419].forEach((x,i)=>{
        box(x-46,22,92,31,["角色 A","角色 B","角色 C"][i],{tone:i===1?"accent":""});
        line(x,60,x,172,"guide");
      });
      line(121,76,270,76);label("请求",195,63);
      line(270,108,419,108);label("协作",340,96);
      line(419,139,270,139);line(270,162,121,162);
    } else if(["pipeline","alignment","highlight"].includes(kind)){
      const xs=[34,198,360],names=["准备输入","核心处理","结果"];
      xs.forEach((x,i)=>{
        group(x-10,36,i===2?150:144,i===1?118:85,"阶段 "+(i+1),i!==1);
        box(x+5,64,108,39,names[i],{tone:i===1?"accent":""});
        if(i<2)line(x+113,84,xs[i+1]+5,84);
      });
      if(kind==="alignment"){line(40,113,490,113,"guide");box(415,67,71,33,"短标签");}
      else if(kind==="highlight"){dot(276,133,4);label("只突出贡献",230,133);}
      else {box(236,121,97,23,"局部子步骤");line(252,104,252,121);}
    } else if(kind==="offline"||kind==="offlineStack"){
      const stacked=kind==="offlineStack";
      if(stacked){
        group(78,20,384,68,"离线准备");box(139,48,104,27,"生成策略");line(244,62,304,62);box(305,48,102,27,"策略");
        path("M355 75V104H225V128");group(67,104,406,68,"在线运行");path("M355 75V96H225V131");box(173,132,104,27,"应用策略");line(277,146,317,146);box(318,132,107,27,"运行结果");
      }else {
        group(20,42,239,96,"离线准备");group(277,42,242,96,"在线运行");
        unit(38,75,"准备策略");line(132,98,193,98);artifact(193,65,"策略","document");line(297,98,332,98);unit(333,75,"应用策略",{tone:"accent"});line(427,98,492,98);dot(496,98);
      }
    } else if(kind==="zoom"){
      group(25,42,205,106,"系统总览");box(46,75,68,38,"输入");line(114,94,131,94);box(132,75,76,38,"核心",{tone:"accent"});
      group(292,28,220,138,"局部展开",true);line(208,75,291,44,"guide");line(208,113,291,151,"guide");
      box(319,60,77,32,"表示");box(406,114,80,30,"判定");path("M396 76H448V114");
    } else if(kind==="layers"||kind==="boundary"||kind==="before"){
      if(kind==="before"){
        [37,289].forEach((x,i)=>{
          group(x,35,214,119,i?"变化后":"原状态");
          box(x+19,67,74,29,"对象 A");box(x+124,67,72,29,"对象 B",{tone:i?"accent":""});line(x+93,82,x+124,82);
          box(x+66,115,92,24,"共同基线");
        });
      }else {
        group(50,27,440,137,kind==="layers"?"同一部署层级":"共享保护域",true);
        group(73,57,394,44,"上层");box(213,66,221,26,"统一接口",{tone:"accent"});
        group(85,112,377,38,"下层");box(205,118,105,25,"职责 A");box(327,118,105,25,"职责 B",{tone:"alt"});
      }
    } else if(kind==="request"||kind==="lineKey"){
      unit(33,72,"请求方");unit(413,72,"服务方");
      line(127,80,413,80);label("请求 / 数据",270,64);
      line(413,110,127,110,kind==="lineKey"?"dash":"arrow");label("返回 / 状态",270,132);
    } else if(kind==="loop"||kind==="condition"){
      unit(29,69,"输入");unit(169,69,kind==="loop"?"更新状态":"查询");box(310,69,87,45,"继续？",{shape:"decision"});box(453,69,63,45,"输出");
      line(123,92,169,92);line(263,92,310,92);line(397,92,453,92);label("出口",426,75);
      if(kind==="loop"){path("M351 115V153H215V115");label("重复",283,169);}
      else {path("M352 114V155H417");box(418,137,93,34,"额外处理",{tone:"accent"});label("缺失",371,132);}
    } else if(kind==="handoff"){
      group(29,42,207,108,"上游");group(303,42,207,108,"下游");
      artifact(102,71,"同名工件","document");line(207,103,327,103);artifact(329,71,"同名工件","document");label("交接",268,86);
    } else if(kind==="stack"){
      ["输入","处理","输出"].forEach((v,i)=>{box(205,15+i*58,132,39,v,{tone:i===1?"accent":""});if(i<2)line(271,54+i*58,271,73+i*58);});
      group(46,66,106,44,"局部模块");
    } else {
      const pairs={
        treeGraph:[["树","tree"],["关系图","graph"]],graphTable:[["关系","graph"],["条件","table"]],
        translation:[["输入记录","document"],["中间结构","graph"],["表示结果","table"]],
        artifact:[["工件","document"],["处理","mini-flow"],["持久产物","storage"]],
        identity:[["角色 A / 前","actor"],["角色 A / 后","actor"]],
        tree:[["语法根","tree"],["相关字段","table"]],
        table:[["关键字段","table"],["关联判定","mini-flow"]],
        formula:[["输入项","document"],["局部公式","formula"]],
        state:[["事件","mini-flow"],["状态转移","state"]],
        document:[["原始文档","document"],["记录副本","document"]],
        storage:[["键值","table"],["集合","storage"]],
        graph:[["结构缩影","graph"],["输出表示","document"]]
      };
      const items=pairs[kind]||pairs.artifact;
      const step=items.length===2?230:171;
      const start=items.length===2?83:44;
      items.forEach(([name,shape],i)=>{
        artifact(start+i*step,59,name,shape);
        if(i)line(start+(i-1)*step+105,92,start+i*step,92,["treeGraph","identity"].includes(kind)?"guide":"arrow");
      });
    }
    return d.svg;
  }
  window.componentPreviews={variants,type,preview,microShapes};
})();
