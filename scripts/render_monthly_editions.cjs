'use strict';
const fs=require('node:fs');
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>new Intl.NumberFormat('zh-CN',{maximumFractionDigits:4}).format(x);
const signed=x=>(x<0?'−':x>0?'+':'')+fmt(Math.abs(x));
const amountFactor=10000;
function toScaled(v){const raw=Math.round(v*amountFactor);if(!Number.isSafeInteger(raw)||raw>Math.floor(Number.MAX_SAFE_INTEGER/16)||raw/amountFactor!==v)throw Error('月度金额限四位小数及安全范围');return raw;}
function model(input){
 if(!input||!input.scope||!input.unit||!Array.isArray(input.rows)||input.rows.length<2||input.rows.length>8)throw Error('需要同口径的2–8个月、单位和来源说明');
 let last;
 for(const r of input.rows){
  if(!r||!String(r.month).match(/^\d{4}-(0[1-9]|1[0-2])$/)||!['observed','missing','future'].includes(r.status)||!Number.isFinite(r.target)||r.target<0||!(r.status==='observed'?Number.isFinite(r.actual)&&r.actual>=0:r.actual===null))throw Error('月份、状态或原值无效');
  const [y,m]=r.month.split('-').map(Number), index=y*12+m;
  if(last&&(index!==last.index+1||last.status==='future'&&r.status!=='future'))throw Error('请明确标出断月或未来月');
  last={index,status:r.status};
 }
 const rows=input.rows.map(r=>({...r,delta:r.actual===null?null:(toScaled(r.actual)-toScaled(r.target))/amountFactor}));
 const firstShort=rows.findIndex(r=>r.status==='observed'&&r.delta<0);
 const recovery=firstShort>=0&&!rows.slice(0,firstShort).some(r=>r.status==='missing')?rows.find((r,i)=>i>firstShort&&r.status==='observed'&&r.delta>=0&&rows.slice(firstShort,i).every(z=>z.status==='observed')):null;
 let net=0,complete=true;
 for(const r of rows){if(r.status==='missing')complete=false;r.cumulative=r.status==='observed'&&complete?(net+=toScaled(r.actual)-toScaled(r.target))/amountFactor:null;}
 const seen=rows.filter(r=>r.status==='observed');
 if(!seen.length)throw Error('没有实绩');
 const windowActual=seen.reduce((a,r)=>a+toScaled(r.actual),0),windowTarget=seen.reduce((a,r)=>a+toScaled(r.target),0); for(const r of rows)toScaled(r.target);
 return {rows,recovery:recovery??null,latest:seen.at(-1),farthest:seen.reduce((a,b)=>a.delta<=b.delta?a:b),windowActual:windowActual/amountFactor,windowTarget:windowTarget/amountFactor,windowDelta:(windowActual-windowTarget)/amountFactor,scale:Math.max(1,...rows.flatMap(r=>[r.target,r.actual??0]))};
}
function page(input){
 const d=model(input), t=d.latest, delta=d.windowDelta;
 const verdict=t.delta>0?'最新实绩月超目标':t.delta<0?'最新实绩月仍未达标':'最新实绩月刚好达标';
 const windowVerdict=delta<0?'已报月份合计仍差'+fmt(-delta)+e(input.unit):delta>0?'已报月份合计超出'+fmt(delta)+e(input.unit):'已报月份合计已达标';
 const mark=m=>m.month.slice(0,4)+' 年 '+Number(m.month.slice(-2))+' 月';
 const plate='<svg class="plate" aria-hidden="true" viewBox="0 0 110 175" fill="none"><path stroke="currentColor" stroke-width="3" d="M8 159V38Q8 15 30 15h50q22 0 22 23v121zM17 60h76M17 94h76M17 128h76M18 155V42m74 113V42" /><path stroke="currentColor" stroke-width="2" d="M28 55q7-21 15 0m6 0q7-21 15 0m6 0q7-21 15 0M28 89q7-21 15 0m6 0q7-21 15 0m6 0q7-21 15 0M28 123q7-21 15 0m6 0q7-21 15 0m6 0q7-21 15 0"/></svg>';
 const chart=()=>'<ol class="timeline" aria-label="逐月目标和实绩">'+d.rows.map(r=>{
  const prop='--t:'+100*r.target/d.scale+'%;--a:'+100*(r.actual??0)/d.scale+'%;--g:'+100*Math.abs(r.delta??0)/d.scale+'%;--p:'+100*Math.min(r.actual??0,r.target)/d.scale+'%';
  const state=r.status==='future'?'未来仅有目标':r.status==='missing'?'实绩未报':r.delta===0?'月差 0':'月差 '+signed(r.delta);
  return '<li data-month="'+r.month+'" data-status="'+r.status+'"'+(r.delta<0&&r.delta===d.farthest.delta?' class="focus"':'')+'><time datetime="'+r.month+'">'+mark(r)+'</time><div class="plot" aria-hidden="true" style="'+prop+'"><i class="track"></i><i class="tick"></i>'+(r.actual===null?'':'<i class="actual"></i><i class="delta"></i>')+'</div><div class="numbers"><span>实际 '+(r.actual===null?'—':fmt(r.actual))+'</span><span>目标 '+fmt(r.target)+'</span><strong>'+state+'</strong>'+(r.cumulative===null?'':'<span class="net">累计 '+signed(r.cumulative)+'</span>')+(d.recovery===r?'<span class="turn">本期首次回到月目标</span>':'')+'</div></li>';
 }).join('')+'</ol>';
 const pane=(scene)=>'<article class="'+(scene?'scene':'meeting')+'" aria-label="'+(scene?'专题图':'会议图')+'"><header><h2>'+verdict+'<br>'+windowVerdict+'</h2><p>'+e(input.scope)+' · '+e(input.unit)+'</p></header><figure><figcaption>浅轨为目标，深条为实际，端点之间为差额</figcaption>'+chart()+'</figure><footer>'+mark(t)+'实际 '+fmt(t.actual)+'，目标 '+fmt(t.target)+'。已报月份合计 '+fmt(d.windowActual)+'／'+fmt(d.windowTarget)+'。'+(scene?plate:'')+'</footer></article>';
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>逐月达成｜同题两种版面</title><style>'+
 '*{box-sizing:border-box}body{margin:0;background:#edf0eb;color:#1e342e;font:16px/1.58 "Microsoft YaHei",sans-serif}main{margin:auto;max-width:1460px;padding:clamp(12px,3vw,38px)}.intro{margin:0 0 24px}h1{font-size:clamp(25px,3.5vw,40px);margin:0 0 3px}p{margin:0}.spread{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(14px,3vw,36px)}.column{min-width:0}.column>p{margin:0 0 8px;font-weight:bold}article{--paper:#fff;--ink:#20372d;--muted:#4b6259;--rail:#cbd9d3;--bar:#2d6958;--accent:#943714;--divider:#d4dfd8;background:var(--paper);color:var(--ink);padding:clamp(16px,2.5vw,35px);border-top:5px solid var(--bar)}.scene{--paper:#e8edee;--ink:#152f42;--muted:#3d5667;--rail:#c0d1da;--bar:#254b63;--accent:#873218;--divider:#b9ccd5}h2{font-size:clamp(20px,2.2vw,26px);line-height:1.24;margin:0 0 9px;font-weight:800}.scene figure{border-inline:3px solid var(--divider);margin-inline:0;padding-inline:10px}.scene .timeline{border-top:2px solid var(--muted)}.scene .timeline li{grid-template-columns:60px minmax(0,1fr);gap:4px 12px;border-bottom:2px solid var(--divider)}.scene .timeline time{grid-row:span 2;align-self:center}.scene .numbers{align-items:baseline}.scene figcaption{padding-top:4px}.scene .plate{display:none}@media(max-width:520px){.scene .timeline li{grid-template-columns:1fr}.scene .timeline time{grid-row:auto}}article p,figcaption{color:var(--muted);font-size:14px}figure{margin:22px 0 12px}figcaption{margin:0 0 10px}.timeline{list-style:none;margin:0;padding:0;border-top:1px solid var(--divider)}.timeline li{padding:9px 0;border-bottom:1px solid var(--divider);display:grid;grid-template-columns:1fr;gap:4px}.timeline time,.numbers{font-size:14px;font-variant-numeric:tabular-nums}.timeline time{font-weight:bold}.plot{height:20px;position:relative}.plot i{position:absolute;display:block}.track{left:0;top:2px;height:16px;width:var(--t);background:var(--rail)}.tick{left:var(--t);top:0;width:1px;height:20px;background:var(--muted)}.actual{left:0;top:6px;height:8px;width:var(--a);background:var(--bar)}.delta{left:var(--p);top:9px;height:2px;width:var(--g);background:var(--ink)}.focus .delta{height:4px;top:8px;background:var(--accent)}.numbers{display:flex;flex-wrap:wrap;column-gap:14px;row-gap:2px;color:var(--muted)}.numbers strong{color:var(--ink)}.net{margin-left:auto;color:var(--ink);font-weight:bold}.turn{flex-basis:100%;border-left:2px solid var(--bar);padding-left:8px;color:var(--muted)}.focus strong{color:var(--accent)}footer{display:flex;gap:16px;align-items:center;min-height:59px;font-size:14px;color:var(--muted)}.plate{width:39px;height:59px;flex:none;color:var(--bar)}@media(max-width:900px){.spread{grid-template-columns:1fr}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}@media print{main{max-width:none;padding:0}.spread{display:block}article{break-inside:avoid}.column + .column{break-before:page}*{print-color-adjust:exact}}</style><main><div class="intro"><h1>逐月达成，同题两种版面</h1><p>同一份模拟数据、同一比例。会议版先读证据，专题版参考烘焙出炉架的横向层板与读序。</p></div><div class="spread"><div class="column"><p>会议正文</p>'+pane(false)+'</div><div class="column"><p>烘焙专题</p>'+pane(true)+'</div></div></main></html>';
}
module.exports={model,page};
if(require.main===module){const [input,out]=process.argv.slice(2);fs.writeFileSync(out,page(JSON.parse(fs.readFileSync(input,'utf8').replace(/^\uFEFF/,''))),'utf8');}
