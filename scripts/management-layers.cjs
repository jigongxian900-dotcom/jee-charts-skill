'use strict';
const assert=require('node:assert/strict');
const {h}=require('./editorial-charts.cjs');
const kinds=['managementComparison','managementTrend','managementBridge'];
const n=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
const f=v=>n.format(v),d=v=>(v<0?'−':v>0?'+':'')+f(Math.abs(v)),p=(a,b)=>b>0?f(a/b*100)+'%':'不适用';
const value=v=>Number.isSafeInteger(v)&&v>=0;
const add=xs=>{const v=xs.reduce((a,b)=>a+b,0);assert.ok(Number.isSafeInteger(v),'Unsafe total');return v;};
function read(input){
 const {scope,unit,source,groups,periods}=input;
 assert.ok([scope,unit,source].every(s=>typeof s==='string'&&s.trim()),'Declare report scope, unit and source');
 assert.ok(Array.isArray(groups)&&groups.length>=2&&groups.length<=16&&groups.every(s=>typeof s==='string'&&s.trim())&&new Set(groups).size===groups.length,'Distinct group labels required');
 assert.ok(Array.isArray(periods)&&periods.length>=2&&periods.length<=12&&periods.every(t=>typeof t?.label==='string'&&t.label.trim()&&Array.isArray(t.rows)&&t.rows.length===groups.length&&t.rows.every(r=>Array.isArray(r)&&r.length===2&&r.every(value)))&&new Set(periods.map(t=>t.label)).size===periods.length,'Complete matched target and actual rows by unique ordered period required');
 const pair=rows=>({target:add(rows.map(r=>r[0])),actual:add(rows.map(r=>r[1]))});
 const items=groups.map((label,i)=>({label,...pair(periods.map(t=>t.rows[i]))}));
 const sequence=periods.map(t=>({label:t.label,...pair(t.rows)}));
 const total=pair(items.map(x=>[x.target,x.actual]));
 const all=[...items,...sequence,total];for(const x of all)x.delta=x.actual-x.target;
 assert.equal(add(sequence.map(x=>x.actual)),total.actual);assert.equal(add(sequence.map(x=>x.target)),total.target);
 return {scope,unit,source,items,sequence,total};
}
const rect=(x,y,w,cl)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="7" rx="2" class="'+cl+'"/>';
const line=(x,x2,y,y2,cl)=>'<path d="M'+x+' '+y+' L'+x2+' '+y2+'" class="'+cl+'"/>';
const svg=s=>'<svg viewBox="0 0 320 24" preserveAspectRatio="none" aria-hidden="true">'+s+'</svg>';
const peers=(xs,delta)=>xs.filter(x=>x.delta===delta).map(x=>x.label).join('、');
function exhibit(figure,ledger){
 const m=read(ledger),{scope,unit,source,total}=m;
 assert.ok(kinds.includes(figure.kind)&&typeof figure.question==='string'&&figure.question.trim(),'Give each management figure a reader question');
 let rows,heading,legend,picture,annotation;
 if(figure.kind==='managementBridge'){
  rows=[...m.items].sort((a,b)=>a.delta-b.delta);
  const lo=rows[0].delta,hi=rows.at(-1).delta,b=Math.max(1,...rows.map(x=>Math.abs(x.delta)));
  heading=lo<0?peers(rows,lo)+'缺口最大：'+f(-lo)+' '+unit:'各组均未低于目标';
  annotation=(hi>0?peers(rows,hi)+'超额 '+f(hi)+' '+unit+(lo<0?'，抵消了部分缺口。':'。'):'分组没有正向抵消。')+'各组差额相加等于总差 '+d(total.delta)+' '+unit+'。';
  legend='共用零线：左为低于目标，右为超额。原值保留在同一行。';
  picture=x=>svg(line(160,160,2,22,'lg-target')+rect(160+Math.min(0,156*x.delta/b),9,Math.abs(156*x.delta/b),x.delta<0?'lg-loss':'lg-gain'));
 }else{
  rows=figure.kind==='managementTrend'?m.sequence:[...m.items].sort((a,b)=>a.delta-b.delta);
  const max=Math.max(1,...rows.flatMap(x=>[x.target,x.actual])),k=v=>6+307*v/max;
  const worst=Math.min(...rows.map(x=>x.delta));
  heading=figure.kind==='managementTrend'?(worst<0?peers(rows,worst)+'缺口最大：'+f(-worst)+' '+unit:'已列期间均未低于目标'):(total.delta<0?'实际 '+f(total.actual)+' '+unit+'，少于目标 '+f(-total.delta)+' '+unit:'实际 '+f(total.actual)+' '+unit+'，达到或超过目标');
  annotation=figure.kind==='managementTrend'?'各期目标和实绩用同一金额尺；不把单月差额解释成原因。':worst<0?peers(rows,worst)+'是优先核查对象；用金额差判断影响，用达成率判断离目标的相对距离。':'各组的实绩和目标仍可同尺比较。';
  legend='实绩条 · 目标竖线 · 两端的距离是差额。所有行共用金额尺。';
  picture=x=>svg(line(6,313,13,13,'lg-track')+rect(6,10,k(x.actual)-6,'lg-actual')+
   (x.target!==x.actual?line(k(x.actual),k(x.target),5,5,x.delta<0?'lg-miss':'lg-ahead'):'')+line(k(x.target),k(x.target),3,21,'lg-target'));
 }
 const min=Math.min(...rows.map(x=>x.delta));
 const vals=x=>'<td>'+f(x.actual)+'</td><td>'+f(x.target)+'</td><td class="'+(x.delta<0?'lg-neg':'')+'">'+d(x.delta)+'</td><td>'+p(x.actual,x.target)+'</td>';
 return '<figure class="ed-figure lg" id="'+h(figure.id)+'" data-management-figure="'+h(figure.kind)+'"><figcaption><p class="lg-question">'+h(figure.question)+'</p><h2>'+h(heading)+'</h2></figcaption><p class="lg-scope">'+h(scope)+' · '+h(unit)+' · '+h(legend)+'</p><div class="lg-table"><table><thead><tr><th scope="col">对象</th><th scope="col">同口径比较</th><th scope="col">实绩</th><th scope="col">目标</th><th scope="col">差额</th><th scope="col">达成率</th></tr></thead><tbody>'+rows.map(x=>'<tr'+(x.delta<0&&x.delta===min?' class="lg-focus"':'')+'><th scope="row">'+h(x.label)+'</th><td>'+picture(x)+'</td>'+vals(x)+'</tr>').join('')+'</tbody><tfoot><tr><th scope="row">合计</th><td></td>'+vals(total)+'</tr></tfoot></table></div><p class="lg-anchor">'+h(annotation)+'</p><p class="lg-source">来源：'+h(source)+'；差额＝实绩－目标。</p></figure>';
}
function bind(report){
 if(!report.managementLedger)return report;
 const ledger=report.managementLedger;read(ledger);
 assert.equal(report.format,'report','Layered management mode is a report route');
 assert.ok(Array.isArray(report.figures)&&report.figures.length&&report.figures.every(x=>kinds.includes(x.kind)),'Give every figure a supported management evidence type; no unlayered fallback');
 const hero=report.figures.find(x=>x.id===report.heroChart);
 assert.equal(hero?.kind,'managementComparison','First read: combined actual, target and gap');
 return {...report,figures:report.figures.map(x=>({...x,ledger}))};
}
module.exports={kinds,read,exhibit,bind};
