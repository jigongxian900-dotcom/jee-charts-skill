'use strict';
const fs=require('node:fs'),path=require('node:path');
const {ok,esc}=require('./forms.cjs');
const report=require('./reports.cjs'),deck=require('./decks.cjs');
const css=fs.readFileSync(path.join(__dirname,'ink.css'),'utf8');
const nav=`<script>
(()=>{
 const pages=Array.from(document.querySelectorAll('section')),
 links=Array.from(document.querySelectorAll('[data-to]')),
 prev=document.querySelector('#prev'),next=document.querySelector('#next');
 let pos=0;
 const show=(j,write=true)=>{
   pos=Math.max(0,Math.min(j,pages.length-1));
   pages.forEach((p,i)=>p.hidden=i!==pos);
   links.forEach((p,i)=>p.setAttribute('aria-current',String(i===pos)));
   prev.disabled=!pos; next.disabled=pos===pages.length-1;
   if(document.activeElement?.disabled)links[pos].focus({preventScroll:true});
   if(write)try{history.replaceState(null,'','#'+(pos+1))}catch{}
   scrollTo({top:0,behavior:'instant'});
 };
 const fromURL=()=>show((Number.parseInt(location.hash.slice(1),10)||1)-1,false);
 addEventListener('hashchange',fromURL);fromURL();
 links.forEach((e,i)=>e.onclick=()=>show(i));
 prev.onclick=()=>show(pos-1);next.onclick=()=>show(pos+1);
 addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const index={ArrowLeft:pos-1,ArrowRight:pos+1,PageUp:pos-1,PageDown:pos+1,Home:0,End:pages.length-1}[e.key];
  if(Number.isInteger(index)){e.preventDefault();show(index)}
 });
 let start=null;
 addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 addEventListener('touchend',e=>{if(start){let dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
 if(Math.abs(dx)>64&&Math.abs(dy)<Math.abs(dx)*.58)show(pos-(dx>0?1:-1));start=null;}},{passive:true});
})();
</script>`;
function build(spec){
 const {template:id,delivery,period,source,data}=spec;
 const isDeck=delivery==='deck',lib=isDeck?deck:report;
 ok(typeof id==='string'&&['deck','report'].includes(delivery)&&Object.hasOwn(lib,id),'未知模板或成品类型不匹配');
 for(const str of [period,source])ok(typeof str==='string'&&str.trim().length>0&&str.length<=35,'请填写简短期间及来源（各 1–35 字）');
 const {name,pages,action}=lib[id](data);
 const num=i=>('0'+(i+1)).slice(-2);
 const body=pages.map(({k,title,metric,unit,text,caption,guide,chart,note,wide},i)=>{
 const h=i?'h2':'h1',word=/[\p{L}:]/u.test(metric);
 const head=`<div><div class="eyebrow"><em>${num(i)}</em> ${esc(k)}</div><${h} id="topic${i}">${!i&&!wide&&title.includes("，")?esc(title).replace("，","，<wbr><span class=break></span>"):esc(title)}</${h}></div>`;
 const proof=`<div class="measure"><strong class="${word?'word':''}">${esc(metric)}</strong><span>${esc(unit)}</span></div>`;
 const lead=`<p>${esc(text)}</p>`;
 return `<section class="${wide?'wide':'story'}" aria-labelledby="topic${i}" ${i&&isDeck?'hidden':''}>
 <div class="intro">${wide?'<div>'+head+lead+'</div>'+proof:head+proof+lead}</div>
 <figure><figcaption>${esc(caption)}<small>${esc(guide)}</small></figcaption>${chart}<div class="note">${esc(note)}</div></figure>
 </section>`;
 }).join('\n');
 const sourceText=esc(source);
 const footer=isDeck?`<nav aria-label="翻页"><span>${sourceText}</span><span class="discreet">← → 翻页</span><div class="pager"><button id="prev">上一页</button>${pages.map((p,i)=>`<button data-to="${i}" aria-label="第 ${i+1} 页：${esc(p.k)}">${num(i)}</button>`).join('')}<button id="next">下一页</button></div></nav>`:
 `<footer><span>来源 · ${sourceText}</span><span>${name}　/　见数</span></footer>`;
 const style=isDeck?'@media print{@page{size:landscape}}':'';
 const result=`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name} · ${esc(period)} | Jee Charts</title><style>${css}${style}</style></head>
<body class="${delivery}" data-id="${id}"><article>
<header><b><i>Jee Charts</i>　${name}</b><span>${esc(period)}</span></header>
<main ${isDeck?'aria-live="polite"':''}>${body}${action?`<p class="action"><b>下一步　</b>${esc(action)}</p><br>`:''}</main>
${footer}</article>${isDeck?nav:''}</body></html>`;
 ok(!/(NaN|undefined|Infinity)/.test(result),'数据无法计算，请检查输入。');return result+'\n'
}
module.exports={build};
if(require.main===module){
 try{
 const [file,out,extra]=process.argv.slice(2);ok(file&&out&&!extra&&/\.html?$/i.test(out),'node examples/editorial-templates/build.cjs SPEC.json NEW.html');
 const html=build(JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')));
 fs.writeFileSync(out,html,{flag:'wx'});
 }catch(err){console.error(err.message);process.exitCode=1}
}
