'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {chooseFigure}=require('./question-figure.cjs');
const crypto=require('node:crypto');
const path=require('node:path');
const h=v=>String(v).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[a]);
const nf=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
const f=v=>nf.format(v);
const fmtDelta=v=>(v<0?'−':v>0?'+':'')+f(Math.abs(v));
const pct=v=>f(v*100)+'%';
function model(input){
 const {title,source,period,unit,rows,whole}=input;
 assert.ok([title,source,period,unit].every(v=>typeof v==='string'&&v.trim()),'Name title, source, period and unit');
 assert.ok(Array.isArray(rows)&&rows.length>=2&&rows.length<=16&&new Set(rows.map(r=>r[0])).size===rows.length,'Use 2–16 uniquely labelled objects');
 const known=v=>v===null||Number.isFinite(v)&&v>=0;
 assert.ok(rows.every(r=>r.length===3&&typeof r[0]==='string'&&r[0].trim()&&r.slice(1).every(known))&&Array.isArray(whole)&&whole.length===2&&whole.every(known),'Goals and actuals require nonnegative values or null');
 const choice=chooseFigure({title,source,unit,labels:['目标','实绩'],data:rows,whole,partition:true},'change');
 const reconciled=!!choice.figure.comparisonTotals;
 return {title,source,period,unit,whole,reconciled,net:reconciled?choice.figure.comparisonTotals.delta:null,
  rows:rows.map(([name,target,actual])=>({name,target,actual,rate:Number.isFinite(actual)&&target>0?actual/target:null,
      delta:choice.ranking.find(x=>x.label===name)?.value??null})),
  sourceHash:crypto.createHash('sha256').update(JSON.stringify(input)).digest('hex')};
}
function render(m){
 const known=v=>v!==null, val=v=>known(v)?f(v):'缺报';
 const read=(r)=>'实绩 '+val(r.actual)+' / 目标 '+val(r.target)+' '+m.unit;
 const rates=m.rows.filter(x=>x.rate!==null).sort((a,b)=>a.rate-b.rate);
 const changes=m.rows.filter(x=>x.delta!==null).sort((a,b)=>a.delta-b.delta);
 const low=rates[0],gap=changes[0], high=m.rows.filter(x=>known(x.actual)).sort((a,b)=>b.actual-a.actual)[0];
 const ratePeers=low?rates.filter(x=>x.rate===low.rate):[];
 const gapPeers=gap?changes.filter(x=>x.delta===gap.delta):[];
 const highPeers=high?m.rows.filter(x=>x.actual===high.actual):[];
 const names=xs=>xs.map(x=>x.name).join('、');
 const rmax=Math.max(1,...rates.map(x=>x.rate));
 const dmax=Math.max(1,...changes.map(x=>Math.abs(x.delta)));
 const vmax=Math.max(1,...m.rows.flatMap(x=>[x.target??0,x.actual??0]));
 const label=(x)=>h(x);
 const line=(x,y,y2,c)=>'<path d="M'+x+' '+y+'V'+y2+'" stroke="'+c+'" stroke-width="1.5"/>';
 const rect=(x,y,w,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="6" rx="3" fill="'+c+'"/>';
 const svg=(content)=>'<svg viewBox="0 0 340 20" preserveAspectRatio="none" aria-hidden="true">'+content+'</svg>';
 const no='<span class="muted">缺报或无法计算</span>';
 const row=(r,g,v,focus)=>'<li class="'+(focus?'focus':'')+'"><div class="rlabel"><b>'+label(r.name)+'</b><strong>'+h(v)+'</strong></div>'+g+'<small>'+h(read(r))+'</small></li>';
 const views=[
 {id:'target',tab:'看达标',tag:'目标达成 / 共用百分比尺',title:low?names(ratePeers)+'达成率最低：'+pct(low.rate):'没有可比较的目标达成率',
  copy:'先看谁离目标远。竖线是 100% 目标，图下保留实际与目标原数；超标会画过目标线。',
  legend:'实绩达成率 ｜ 竖线：100%', rows:[...rates,...m.rows.filter(x=>x.rate===null)].map(x=>row(x,x.rate===null?no:svg(rect(0,7,338/rmax,'#d8e8e3')+rect(0,7,338*x.rate/rmax,ratePeers.includes(x)?'#087b62':'#659f90')+line(1+336/rmax,2,18,'#172f2a')),x.rate===null?'—':pct(x.rate),ratePeers.includes(x)))},
 {id:'gap',tab:'看缺口',tag:'实绩减目标 / 共用零线',title:gap&&gap.delta<0?names(gapPeers)+'缺口最大：'+f(-gap.delta)+' '+m.unit:gap?'已报可比项均未低于目标':'没有可比较的差额',
  copy:m.reconciled?'同口径分项已对平总体。总体净差 '+fmtDelta(m.net)+' '+m.unit+'。正负项并存时不画成份额。':'分项和总体尚未对平，不能把分项差额当总体贡献。',
  legend:'左：低于目标 ｜ 右：高于目标', rows:[...changes,...m.rows.filter(x=>x.delta===null)].map(x=>row(x,x.delta===null?no:svg(line(170,2,18,'#aabbb4')+rect(170+Math.min(0,166*x.delta/dmax),7,Math.abs(166*x.delta/dmax),x.delta<0?'#ac523c':'#087b62')),x.delta===null?'—':fmtDelta(x.delta)+' '+m.unit,gapPeers.includes(x)&&x.delta<0))},
 {id:'level',tab:'看实绩',tag:'实绩与目标 / 共用金额尺',title:high?names(highPeers)+'实绩最高：'+f(high.actual)+' '+m.unit:'本期实绩未报',
  copy:'先看实绩规模，再在同一金额尺度读各自目标。规模最大不一定最接近目标。',
  legend:'实心点：实绩 ｜ 空心点：目标', rows:[...m.rows].sort((a,b)=>(b.actual??-1)-(a.actual??-1)).map(x=>{
   const px=v=>8+324*v/vmax;
   const a=x.actual,t=x.target;
   const g=(known(a)&&known(t)?'<path d="M'+px(a)+' 10H'+px(t)+'" stroke="#9abeb1" stroke-width="2"/>':'')+(known(t)?'<circle cx="'+px(t)+'" cy="10" r="4" fill="white" stroke="#46695e" stroke-width="1.8"/>':'')+(known(a)?'<circle cx="'+px(a)+'" cy="10" r="3" fill="#087b62"/>':'');
   return row(x,g?svg(g):no,known(a)?f(a)+' '+m.unit:'—',highPeers.includes(x));})}
 ];
 const ttl=m.reconciled?'总实绩 '+f(m.whole[1])+' / 目标 '+f(m.whole[0])+' '+m.unit:'分项与总体未完成对账';
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+h(m.title)+'</title><style>'+fs.readFileSync(path.join(__dirname,'../assets/question-views.css'),'utf8')+'</style><main><div class="kicker">JEE CHARTS　/　同一份数据，三种读法</div><h1>'+h(m.title)+'</h1><p class="scope">'+h(m.period)+' · '+h(ttl)+' · '+h(m.source)+'</p><nav aria-label="按问题切换">'+views.map((v,i)=>'<button data-go="'+v.id+'" aria-pressed="'+(i===0)+'">'+v.tab+'</button>').join('')+'</nav>'+views.map(v=>'<section id="'+v.id+'" class="view"><div class="story"><span class="kicker">'+v.tag+'</span><h2>'+h(v.title)+'</h2><p>'+h(v.copy)+'</p></div><div><p class="legend">'+v.legend+'</p><ul>'+v.rows.join('')+'</ul></div></section>').join('')+'<details><summary>查同一份原始数据</summary><table><thead><tr><th>分项</th><th>目标（'+h(m.unit)+'）</th><th>实绩（'+h(m.unit)+'）</th></tr></thead><tbody>'+m.rows.map(x=>'<tr><th>'+h(x.name)+'</th><td>'+val(x.target)+'</td><td>'+val(x.actual)+'</td></tr>').join('')+'</tbody></table></details><footer>三种视图只改变读法，不改变数据、期间和分母。打印时保留三种读法。<br>数据指纹 '+m.sourceHash.slice(0,12)+'</footer></main><script>const buttons=[...document.querySelectorAll("[data-go]")],panels=[...document.querySelectorAll(".view")];function show(id){buttons.forEach(b=>b.setAttribute("aria-pressed",b.dataset.go===id));panels.forEach(p=>p.hidden=p.id!==id)}for(const b of buttons)b.addEventListener("click",()=>show(b.dataset.go));show("target");</script></html>';
}
if(require.main===module){
 const [input,output]=process.argv.slice(2); assert.ok(input&&output,'node scripts/question-views.cjs facts.json output.html');
 fs.writeFileSync(output,render(model(JSON.parse(fs.readFileSync(input,'utf8').replace(/^\uFEFF/,'')))),'utf8');
}
module.exports={model,render};
