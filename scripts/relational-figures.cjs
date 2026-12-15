'use strict';
const {h}=require('./editorial-charts.cjs');
const f=new Intl.NumberFormat('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
const money=x=>f.format(x/1e4), sign=x=>(x<0?'−':x>0?'+':'')+money(Math.abs(x));
const state=x=>x<0?'down':x>0?'up':'even';
const unit=(x,m)=>m?x.slice(2).replace('-','/'):Number(x.slice(5))+'月';
const mixed=ms=>new Set(ms.map(q=>q.label.slice(0,4))).size>1;
const chunks=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,i*n+n));
const pv=(x,cap)=>100*x/cap;
const pct=x=>x===null?'无目标':(x*100).toLocaleString('zh-CN',{minimumFractionDigits:1,maximumFractionDigits:1})+'%';
const bars=()=>'<span class="new-key"><i class="real"></i>实际<i class="plan"></i>目标<i class="short"></i>未达<i class="surplus"></i>超额</span>';
function month(ms){
 const cap=Math.max(1,...ms.flatMap(q=>[q.A,q.P])), b=Math.max(1,...ms.map(q=>Math.abs(q.d))), m=mixed(ms);
 return '<div class="new-viz new-month"><div class="new-legend">'+bars()+'<small>营业额 · 万元</small></div>'+chunks(ms,6).map(set=>
 '<div class="new-month-group" style="--cols:'+set.length+'"><div class="new-month-axis"><span>实际<br>目标</span><span>超额<br>零<br>未达</span></div>'+set.map(q=>{
  const a=pv(q.A,cap), p=pv(q.P,cap), g=pv(Math.abs(q.d),b)/2;
  return '<div class="new-month-col '+state(q.d)+'" data-actual="'+q.A+'" data-target="'+q.P+'" data-gap="'+q.d+'" data-period="'+q.label+'"><div class="new-pairplot" style="--a:'+a+'%;--p:'+p+'%;--from:'+Math.min(a,p)+'%;--gap:'+Math.abs(a-p)+'%"><i class="p"></i><i class="a"></i><i class="g"></i></div><strong class="new-period">'+unit(q.label,m)+'</strong><div class="new-values"><b>'+money(q.A)+'</b><span>'+money(q.P)+'</span></div><div class="new-gapplot" style="--gap:'+g+'%"><i></i></div><strong class="new-gapvalue">'+sign(q.d)+'</strong></div>';
 }).join('')+'</div>').join('')+'</div>';
}
function region(rs){
 const b=Math.max(1,...rs.map(q=>Math.abs(q.d)));
 return '<div class="new-viz new-region"><div class="new-legend"><span>累计净差</span><small>实际 / 目标 · 万元</small></div><div class="new-region-head"><span>区域</span><span class="new-rail-head"><i><b>未达</b><b>0</b><b>超额</b></i></span><span>实际 / 目标</span><span>达成</span></div>'+
 rs.map(q=>'<div class="new-region-row '+state(q.d)+'" data-actual="'+q.A+'" data-target="'+q.P+'" data-gap="'+q.d+'"><strong>'+h(q.label)+'</strong><div class="new-range"><div class="new-diverge" style="--gap:'+pv(Math.abs(q.d),b)/2+'%"><i></i></div><b>'+sign(q.d)+'</b></div><div class="new-amounts"><b>'+money(q.A)+'</b><span> / '+money(q.P)+'</span></div><b class="new-rate">'+pct(q.rate)+'</b></div>').join('')+'</div>';
}
function matrix(s,z){
 if(z.months.length<2||z.regions.length<2||!s.rows.some(r=>r.actualRevenue!==r.planRevenue))return '';
 const lookup=new Map(s.rows.map(r=>[JSON.stringify([r.region,r.month]),r]));
 const cap=Math.max(1,...s.rows.map(r=>Math.abs(r.actualRevenue-r.planRevenue))), m=mixed(z.months);
 const rs=[...z.regions].sort((a,b)=>a.d-b.d);
 return '<div class="new-viz new-matrix"><div class="new-legend"><span class="new-key"><i class="short"></i>未达<i class="surplus"></i>超额</span><small>圆面积＝差额绝对值 · 万元</small></div>'+
 chunks(z.months,6).map(ms=>'<table><thead><tr><th scope="col">区域</th>'+ms.map(q=>'<th scope="col">'+unit(q.label,m)+'</th>').join('')+'<th scope="col">未达月<small>全期</small></th></tr></thead><tbody>'+rs.map(q=>{
  const hit=z.months.filter(t=>{const r=lookup.get(JSON.stringify([q.label,t.label]));return r.actualRevenue<r.planRevenue;}).length;
  return '<tr><th scope="row">'+h(q.label)+'</th>'+ms.map(t=>{
   const r=lookup.get(JSON.stringify([q.label,t.label])),d=r.actualRevenue-r.planRevenue,rad=17*Math.sqrt(Math.abs(d)/cap);
   return '<td class="'+state(d)+'" data-month="'+t.label+'" data-gap="'+d+'" title="实际 '+money(r.actualRevenue)+'／目标 '+money(r.planRevenue)+'"><svg viewBox="0 0 38 38" aria-hidden="true">'+(d?'<circle cx="19" cy="19" r="'+rad+'"/>':'<circle class="zero" cx="19" cy="19" r="2.1"/>')+'</svg><b>'+sign(d)+'</b></td>';
  }).join('')+'<td class="new-count"><b>'+hit+'</b><small> / '+z.months.length+'</small></td></tr>';
 }).join('')+'</tbody></table>').join('')+'</div>';
}

const monthNum=s=>Number(s.slice(0,4))*12+Number(s.slice(5));
function patternChoice(s,z,task='anomaly'){
 if(!['anomaly','continuity'].includes(task))throw Error('未知区域月证据任务');
 if(z.regions.length<2||z.months.length<2||!s.rows.some(r=>r.actualRevenue!==r.planRevenue))return null;
 return task==='continuity'&&z.months.length>=3&&z.months.some((m,i)=>i&&monthNum(m.label)-monthNum(z.months[i-1].label)===1)?'series':'matrix';
}
function regionSeries(s,z){
 const lim=Math.max(1,...s.rows.map(q=>Math.abs(q.actualRevenue-q.planRevenue))), multi=mixed(z.months);
 const rs=[...z.regions].sort((a,b)=>a.d-b.d);
 const fullStart=monthNum(z.months[0].label),fullEnd=monthNum(z.months.at(-1).label);
 return '<div class="new-viz new-series" data-encoding="series"><div class="new-legend"><span>月度偏差走势 · 万元</span><small>各区共用比例｜虚线为零</small></div>'+
 chunks(z.months,6).map(set=>{
  const x=q=>12+216*(monthNum(q.label)-fullStart)/Math.max(1,fullEnd-fullStart),y=d=>29-20*d/lim;
  const cols=set.map(q=>'<span style="left:'+(5+90*(monthNum(q.label)-monthNum(set[0].label))/Math.max(1,monthNum(set.at(-1).label)-monthNum(set[0].label)))+'%">'+unit(q.label,multi)+'</span>').join('');
  return '<div class="series-head"><span>区域</span><div style="--n:'+set.length+'">'+cols+'</div><span>累计净差</span><span>未达月</span></div>'+rs.map(r=>{
   const points=set.map(q=>{const t=s.rows.find(v=>v.region===r.label&&v.month===q.label);return {id:q.label,d:t.actualRevenue-t.planRevenue}});
   const px=q=>12+216*(monthNum(q.label)-monthNum(set[0].label))/Math.max(1,monthNum(set.at(-1).label)-monthNum(set[0].label));
   const core=points.map((q,i)=>i&&monthNum(q.id)-monthNum(points[i-1].id)===1?'<line class="actual-trace" x1="'+px(set[i-1])+'" x2="'+px(set[i])+'" y1="'+y(points[i-1].d)+'" y2="'+y(q.d)+'"/>':'').join('');
   const cir=points.map((q,i)=>'<circle class="'+state(q.d)+'" cx="'+px(set[i])+'" cy="'+y(q.d)+'" r="3" data-period="'+q.id+'" data-gap="'+q.d+'"><title>'+unit(q.id,multi)+' '+sign(q.d)+'万</title></circle>').join('');
   const below=s.rows.filter(q=>q.region===r.label&&q.actualRevenue<q.planRevenue).length;
   return '<div class="series-row" data-region="'+h(r.label)+'"><strong>'+h(r.label)+'</strong><svg class="series-plot" viewBox="0 0 240 58" preserveAspectRatio="none" role="img" aria-label="'+h(r.label+'，'+points.map(q=>q.id+'：'+sign(q.d)).join('；'))+'"><line class="series-zero" x1="0" x2="240" y1="29" y2="29"/>'+core+cir+'</svg><b class="'+state(r.d)+'">'+sign(r.d)+'</b><span>'+below+' / '+z.months.length+'</span></div>';
  }).join('');
 }).join('')+'</div>';
}

module.exports={month,region,matrix,regionSeries,patternChoice};
