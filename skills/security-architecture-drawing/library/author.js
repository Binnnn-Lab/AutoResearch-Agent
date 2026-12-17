function paperAuthor(){
 const NS='http://www.w3.org/2000/svg';
 const esc=s=>JSON.stringify(s).replaceAll('<','\\u003c');
 function pack(data){return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Figure editor</title><body style="margin:0"><script type="application/json" id="paper-project">'+esc(data)+'</scr'+'ipt><script>('+paperAuthor.toString()+')()</scr'+'ipt></body></html>'}
 function openFigure(source){
 const standalone=document.getElementById('paper-project');
 let d=structuredClone(source),chosen=null,drag=null,history=[],redo=[],edited=false;
 const tags='text rect path polyline polygon circle ellipse line'.split(' ');
 const attrs='d points x y rx ry width height x1 y1 x2 y2 cx cy r stroke stroke-width stroke-linecap stroke-dasharray stroke-linejoin fill opacity font-family font-size font-style font-weight text-anchor letter-spacing paint-order transform'.split(' ');
 const valid=n=>Number.isFinite(n)&&Math.abs(n)<100000;
 const ids=new Set();
 if(d.format!=='paper-figure-v1'||![d.width,d.height,d.width_mm].every(x=>valid(x)&&x>0)||!d.groups?.length)throw Error('画幅或版本无效');
 for(const g of d.groups){
 if(!/^[a-zA-Z][\w-]*$/.test(g.id)||ids.has(g.id)||![g.x,g.y].every(valid))throw Error('请检查图元 ID 或坐标');
 ids.add(g.id);
 for(const [t,a] of g.parts) if(!tags.includes(t)||Object.keys(a).some(k=>!attrs.includes(k))||Object.values(a).some(v=>/url|[\\<>]/i.test(v)))throw Error('不支持的图元 '+g.id);
 }
 for(const e of d.edges)if(!ids.has(e.from)||!ids.has(e.to)||e.points.length<2||!e.points.every(p=>p.length===2&&p.every(valid)))throw Error('请检查连线端点');
 const host=document.createElement('div');host.id='author-host';const root=host.attachShadow({mode:'open'});
 const pg=document.createElement('style');pg.textContent='@media print{@page{size:'+d.width_mm+'mm '+(d.width_mm*d.height/d.width)+'mm;margin:0}body>*:not(#author-host){display:none!important}body,html{margin:0!important;padding:0!important;overflow:visible!important}}';
 document.head.append(pg);document.body.append(host);
 root.innerHTML=`<style>
 :host{position:fixed;inset:0;z-index:99999;display:block;overflow:auto;background:#f3f5f7;color:#1d2e40;font:14px/1.5 system-ui,sans-serif}
 header,footer,aside{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
 header{padding:15px 3%;background:white;border-bottom:1px solid #dae2e7}
 b{font-size:16px;margin-right:auto}button,input{border:1px solid #cbd5de;border-radius:6px;padding:7px 13px;color:inherit;background:white;font:inherit}
 button{cursor:pointer}button:hover{border-color:#147365;color:#147365}button:disabled{opacity:.45}button.primary{background:#176b62;color:white}
 main{width:94%;max-width:1860px;margin:3vh auto}
 article{background:white;box-shadow:0 1px 6px #2639491a;touch-action:none;user-select:none}
 svg{width:100%;height:auto;display:block}g[data-i]{cursor:move}text{cursor:text}
 aside{padding:14px 0;color:#526779}footer{margin:18px 0}input{width:min(45vw,500px)}
 details{padding:15px 0;border-top:1px solid #d7dfe6;max-width:100ch;line-height:1.8}summary{cursor:pointer}
 @media print{:host{position:static;background:white;overflow:visible}header,footer,aside,details,.guide{display:none!important}main,article{width:100%;margin:0;box-shadow:none;max-width:none}svg{width:${d.width_mm}mm;height:${d.height*d.width_mm/d.width}mm}}
 </style><header><b></b><button id="undo">撤销</button><button id="redo">重做</button><button id="json">保存 JSON</button><button id="svg">导出 SVG</button><button id="pdf">打印 / PDF</button><button id="html" class="primary">保存可编辑副本</button><button id="quit">返回工作台</button></header>
 <main><aside></aside><article></article><footer><span></span><input hidden aria-label="修改文字"><button id="apply" hidden>应用文字</button></footer><details><summary>构图依据与组件</summary><p></p></details></main>`;
 const q=s=>root.querySelector(s),stage=q('article'),input=q('input');
 q('b').textContent=d.title;q('aside').textContent=d.width_mm+' mm　·　单击文字修改，拖动模块或折点调整位置。方向键微调，Shift 加速。修改后请保存副本。';
 q('p').textContent=[d.reason,(d.cards||[]).join(' · ')].join('　');
 q('#quit').hidden=!!standalone;
 function exit(){if(edited&&!confirm('当前更改尚未保存，仍要返回吗？'))return;host.remove();pg.remove();window.removeEventListener('keydown',keys);window.removeEventListener('beforeunload',warn)}
 function warn(e){if(edited){e.preventDefault();e.returnValue=''}}
 window.addEventListener('beforeunload',warn);q('#quit').onclick=exit;
 function el(parent,t,a={},v){const o=document.createElementNS(NS,t);for(const k in a)o.setAttribute(k,a[k]);if(v!=null)o.textContent=v;parent.append(o);return o}
 function draw(clean=false){
 const svg=el(document.createDocumentFragment(),'svg',{xmlns:NS,viewBox:'0 0 '+d.width+' '+d.height,width:d.width_mm+'mm',height:d.height*d.width_mm/d.width+'mm','font-family':'Arial, Helvetica, sans-serif','font-size':21,fill:'#192b3c','stroke-linejoin':'round','stroke-linecap':'round'});
 const defs=el(svg,'defs');el(svg,'rect',{width:d.width,height:d.height,fill:'white'});
 function group(g,i){
 const node=el(svg,'g',{id:'part-'+g.id,transform:'translate('+g.x+' '+g.y+')'});
 if(!clean)node.dataset.i=i;
 g.parts.forEach(([t,a,v],j)=>{const o=el(node,t,a,v);if(t==='text'&&!clean)o.dataset.j=j})
 }
 d.groups.forEach((g,i)=>{if(g.back)group(g,i)});
 d.edges.forEach((e,i)=>{
 const color=/^#[0-9a-f]{6}$/i.test(e.color)?e.color:'#263948';
 const id='arrow'+i;
 if(!e.noArrow)el(el(defs,'marker',{id,viewBox:'0 0 10 10',markerWidth:11,markerHeight:11,markerUnits:'userSpaceOnUse',refX:9,refY:5,orient:'auto'}),'path',{d:'M0 1L10 5L0 9L2.4 5Z',fill:color});
 const pts=e.points.join(' ');
 el(svg,'polyline',{points:pts,fill:'none',stroke:color,'stroke-width':valid(e.weight)?e.weight:2.2,'stroke-dasharray':e.dashed?'7 6':'none','marker-end':e.noArrow?'none':'url(#'+id+')'});
 if(!clean)el(svg,'polyline',{points:pts,fill:'none',stroke:'transparent','stroke-width':15,cursor:'pointer','data-edge':i,class:'guide'});
 });
 d.groups.forEach((g,i)=>{if(!g.back)group(g,i)});
 if(clean)return svg;
 stage.replaceChildren(svg);
 if(chosen?.i!=null){
 const g=svg.querySelector('[data-i="'+chosen.i+'"]'),b=g.getBBox();
 el(g,'rect',{x:b.x-5,y:b.y-5,width:b.width+10,height:b.height+10,fill:'none',stroke:'#2c8ede','stroke-width':1.3,'stroke-dasharray':'4 4','pointer-events':'none',class:'guide'})
 }else if(chosen?.e!=null)d.edges[chosen.e].points.forEach(([cx,cy],k)=>el(svg,'circle',{cx,cy,r:6,fill:'white',stroke:'#2585cc','stroke-width':2,'data-k':k,cursor:'move',class:'guide'}));
 q('#undo').disabled=!history.length;q('#redo').disabled=!redo.length
 }
 function select(c){chosen=c;const g=d.groups[c?.i],p=g?.parts[c?.j];input.hidden=q('#apply').hidden=!p;input.value=p?.[2]||'';
 q('span').textContent=g?g.id:(c?'拖动蓝色端点或折点':'选择文字、图元或连线即可编辑');draw()}
 function save(){history.push(JSON.stringify(d));if(history.length>70)history.shift();redo=[];edited=true}
 function shift(dx,dy){if(chosen.i==null){let p=d.edges[chosen.e].points[chosen.k];p[0]+=dx;p[1]+=dy;return}
 const g=d.groups[chosen.i];g.x+=dx;g.y+=dy;
 for(const e of d.edges){const p=e.points;
 function move(i,j){const a=p[i],b=p[j];if(p.length>2){if(a[0]===b[0])b[0]+=dx;else if(a[1]===b[1])b[1]+=dy}a[0]+=dx;a[1]+=dy}
 if(e.from===g.id)move(0,1);if(e.to===g.id)move(p.length-1,p.length-2)
 }}
 stage.onpointerdown=e=>{
 const t=e.target,group=t.closest('[data-i]');let c=null;
 if(group)c={i:+group.dataset.i,j:t.dataset.j};else if(t.dataset.edge!=null)c={e:+t.dataset.edge};else if(t.dataset.k!=null)c={e:chosen.e,k:+t.dataset.k};
 select(c);if(!c||c.i==null&&c.k==null)return;
 stage.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,scale:d.width/stage.clientWidth,dx:0,dy:0,changed:false}
 };
 stage.onpointermove=e=>{if(!drag)return;const x=Math.round((e.clientX-drag.x)*drag.scale),y=Math.round((e.clientY-drag.y)*drag.scale);
 if(!drag.changed){if(Math.abs(x)+Math.abs(y)<3)return;save();drag.changed=true}
 shift(x-drag.dx,y-drag.dy);drag.dx=x;drag.dy=y;draw()};
 stage.onpointerup=stage.onpointercancel=()=>{drag=null};
 function change(){if(!input.hidden&&input.value.trim()){const p=d.groups[chosen.i].parts[chosen.j];if(p[2]!==input.value){save();p[2]=input.value;draw()}}}
 q('#apply').onclick=change;input.onchange=change;
 q('#undo').onclick=()=>{if(history.length){redo.push(JSON.stringify(d));d=JSON.parse(history.pop());edited=true;select(null)}};
 q('#redo').onclick=()=>{if(redo.length){history.push(JSON.stringify(d));d=JSON.parse(redo.pop());edited=true;select(null)}};
 function keys(e){if(root.activeElement===input){if(e.key==='Enter')input.blur();return}
 if(e.key==='Escape')select(null);
 if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();q(e.shiftKey?'#redo':'#undo').click()}
 if((chosen?.i!=null||chosen?.k!=null)&&e.key.startsWith('Arrow')){e.preventDefault();const v=e.shiftKey?10:1;save();shift((+(e.key==='ArrowRight')-(e.key==='ArrowLeft'))*v,(+(e.key==='ArrowDown')-(e.key==='ArrowUp'))*v);draw()}}
 window.addEventListener('keydown',keys);
 function download(s,ext,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type}));a.download='figure.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
 q('#json').onclick=()=>{download(JSON.stringify(d,null,2),'json','application/json');edited=false};
 q('#html').onclick=()=>{download(pack(d),'html','text/html');edited=false};
 q('#svg').onclick=()=>download(new XMLSerializer().serializeToString(draw(true)),'svg','image/svg+xml');
 q('#pdf').onclick=()=>{select(null);window.print()};
 select(null)
 }
 window.paperEditor={open:openFigure,pack};
 const project=document.getElementById('paper-project');if(project)openFigure(JSON.parse(project.textContent))
}
paperAuthor();
