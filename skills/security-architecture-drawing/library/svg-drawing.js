"use strict";
(() => {
  const ns = "http://www.w3.org/2000/svg";
  const colors = {
    paper: {ink:"#293b3a", accent:"#195b51", tint:"#e6f1eb", soft:"#f3f6f3", line:"#b9c9c0", alt:"#865925", altTint:"#f6edda"},
    gray: {ink:"#303639", accent:"#3f4649", tint:"#e2e8e7", soft:"#f1f3f2", line:"#b8c0be", alt:"#505759", altTint:"#e9eaea"},
    contrast: {ink:"#203b55", accent:"#245f9c", tint:"#e4f0fb", soft:"#f1f5f8", line:"#adbfd0", alt:"#8e5426", altTint:"#fbecd8"}
  };
  let serial = 0;
  function make(tag, attrs = {}, label) {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (label !== undefined) node.textContent = label;
    return node;
  }
  function render(width, height, theme = "paper", label = "") {
    const c = colors[theme] || colors.paper;
    const id = "arrow-" + (++serial);
    const svg = make("svg", {viewBox:"0 0 "+width+" "+height,role:"img","aria-label":label,
      "font-family":"Arial, Microsoft YaHei, sans-serif", "stroke-linecap":"round","stroke-linejoin":"round"});
    const marker = make("marker",{id,markerWidth:7,markerHeight:7,refX:6,refY:3.5,orient:"auto",markerUnits:"userSpaceOnUse"});
    marker.append(make("path",{d:"M0 0L7 3.5L0 7Z",fill:c.accent}));
    const defs = make("defs");
    defs.append(marker);
    svg.append(defs);
    const layer = make("g");
    svg.append(layer);
    function add(name, attrs, t) {
      const n = make(name, attrs, t);
      layer.append(n);
      return n;
    }
    const rect = (x,y,w,h,fill,stroke=c.line,r=8,extra={}) => add("rect",{x,y,width:w,height:h,rx:r,fill,stroke,"stroke-width":1.15,...extra});
    const path = (d,style="arrow") => add("path",{d,fill:"none",stroke:style==="guide"?c.line:c.accent,
      "stroke-width":style==="guide"?1.15:1.65,...(style==="dash"?{"stroke-dasharray":"4 4"}:{}),
      ...(["arrow","dash"].includes(style)?{"marker-end":"url(#"+id+")"}:{})});
    const line = (x,y,xx,yy,style="arrow") => path("M"+x+" "+y+"L"+xx+" "+yy,style);
    const text = (v,x,y,o={}) => add("text",{x,y,fill:c.ink,"font-size":13,"text-anchor":"middle","dominant-baseline":"central",...o},v);
    const dot = (x,y,r=3,fill=c.accent) => add("circle",{cx:x,cy:y,r,fill});
    function glyph(type,x,y) {
      if(type==="tree"){
        path("M"+x+" "+(y-10)+"l-16 15m16 -15l16 15m0 0l-8 10m8 -10l8 10","plain");
        for(const [dx,dy] of [[0,-10],[-16,5],[16,5],[8,15],[24,15]])dot(x+dx,y+dy);
      } else if(type==="graph"){
        path("M"+(x-18)+" "+(y-8)+"l30 -5l2 22l-28 3z m0 0l30 4","plain");
        for(const [dx,dy] of [[-18,-8],[12,-13],[14,9],[-14,12]])dot(x+dx,y+dy);
      } else if(type==="table"){
        rect(x-20,y-13,40,26,"white",c.accent,2);rect(x-20,y-13,40,8,c.tint,"none",0);
        path("M"+(x-20)+" "+(y-5)+"h40m-40 9h40m-26 -17v26m13 -26v26","plain");
      } else if(type==="document"){
        path("M"+(x-11)+" "+(y+12)+"v-27h15l8 8v19z m15 -27v8h8m-19 6h13m-13 5h13","plain");
      } else if(type==="storage"){
        rect(x-14,y-10,28,22,c.tint,c.accent,3);
        add("ellipse",{cx:x,cy:y-10,rx:14,ry:5,fill:"white",stroke:c.accent});
        path("M"+(x-14)+" "+(y+1)+"q14 8 28 0","plain");
      } else if(type==="state"){
        dot(x-14,y+5,6,c.line);dot(x+14,y+5,6);
        line(x-8,y+5,x+6,y+5);
        path("M"+(x+13)+" "+(y-2)+"q14 -18 -1 -16q-10 1 -4 13");
      } else if(type==="formula"){
        text("f(x) = y",x,y,{"font-size":13,"font-style":"italic"});
      } else if(type==="mini-flow"){
        rect(x-22,y-6,13,12,c.tint,c.accent,2);line(x-8,y,x+7,y);rect(x+8,y-6,14,12,c.tint,c.accent,2);
      } else if(type==="actor"){
        dot(x,y-8,5);
        path("M"+(x-10)+" "+(y+11)+"q0 -24 20 0z","plain");
      }
    }
    function box(x,y,w,h,label,opts={}){
      const {shape="box",tone="",sub="",selected=false}=opts;
      const edge = selected ? c.accent : tone==="accent"?c.accent:tone==="alt"?c.alt:c.line;
      const fill = tone==="accent"?c.tint:tone==="alt"?c.altTint:"white";
      const n = rect(x,y,w,h,fill,edge,shape==="decision"?3:7,selected?{"stroke-width":2.6}:{});
      if(shape==="decision"){
        n.remove();
        add("path",{d:"M"+(x+w/2)+" "+y+"L"+(x+w)+" "+(y+h/2)+"L"+(x+w/2)+" "+(y+h)+"L"+x+" "+(y+h/2)+"Z",fill,stroke:edge});
      }
      const hasGlyph = !["box","decision"].includes(shape);
      if(hasGlyph) glyph(shape,x+w/2,y+h/2-8);
      const lines = String(label).split("\n").slice(0,3);
      const middle = hasGlyph?y+h-13:sub?y+h/2-6:y+h/2;
      lines.forEach((v,i)=>text(v,x+w/2,middle+(i-(lines.length-1)/2)*14,{"font-weight":tone==="accent"?650:500,"font-size":v.length>17?11.5:13}));
      if(sub)text(sub,x+w/2,y+h/2+13,{"font-size":10.8,fill:c.accent});
      return n;
    }
    const group = (x,y,w,h,title,dashed=false) => {
      rect(x,y,w,h,c.soft,c.line,11,dashed?{"stroke-dasharray":"5 4"}:{});
      if(title)text(title,x+12,y+13,{"text-anchor":"start","font-size":11,"font-weight":650,fill:c.accent});
    };
    return {svg,c,add,rect,line,path,text,dot,box,glyph,group,get layer(){return layer;}};
  }
  window.drawComponent = {render,make,colors};
})();
