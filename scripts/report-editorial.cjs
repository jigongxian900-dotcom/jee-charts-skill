'use strict';
const {h}=require('./editorial-charts.cjs');
const num=new Intl.NumberFormat('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
const fmt=(x)=>num.format(x/10000), sg=x=>(x<0?'−':x>0?'+':'')+fmt(Math.abs(x));
const mode=m=>m.edition??'classic';
function signals(source,z){
 const latest=z.months.at(-1).label, by=new Map(z.regions.map(x=>[x.label,[]]));
 for(const r of source.rows)by.get(r.region).push(r);
 return [...z.regions].sort((a,b)=>a.d-b.d).map(q=>{
  const rr=by.get(q.label), last=rr.find(r=>r.month===latest), gap=last.actualRevenue-last.planRevenue, below=rr.filter(r=>r.actualRevenue<r.planRevenue).length;
  const f=q.ex<0||q.ef<0?Math.abs(Math.min(0,q.ex))+Math.abs(Math.min(0,q.ef)):0;
  const driver=q.d>0?(q.ex>0&&q.ef>0?'两项均为正贡献':q.ex>0?'营业店日支撑':'日店均支撑'):!f?'无负向分项':Math.abs(q.ex-q.ef)<.16*f?'两项共同拖累':q.ex<q.ef?'店日项拖累较大':'日店均项拖累较大';
  return {name:q.label,net:q.d,gap,below,periods:rr.length,driver,latest,ex:q.ex,ef:q.ef};
 });
}
function priorities(source,z,m){
 const rows=signals(source,z), index=new Map(rows.map(x=>[x.name,x])), seen=new Set();
 for(const q of m.priorities){if(!index.has(q.region)||seen.has(q.region)||typeof q.action!=='string'||!q.action.trim())throw Error('地区行动必须对应唯一来源区域和已审阅的动作');seen.add(q.region);}
 const leads=m.priorities.map(q=>{const x=index.get(q.region),s=x.gap<0?'neg':x.gap>0?'pos':'flat';
 return '<div class="reading-row"><strong>'+h(x.name)+'</strong><div class="reading-num"><span>累计 <b>'+sg(x.net)+'</b></span><span>最近月 <b class="'+s+'">'+sg(x.gap)+'</b></span></div><p>'+h(x.driver)+' · '+x.below+'/'+x.periods+' 月低于计划<br>'+h(q.action)+'</p></div>';});
 return '<aside class="reading-brief" aria-label="地区决策对照"><div class="reading-brief-head"><strong>区域先查什么</strong><span>累计与最近月 · 万元</span></div>'+leads.join('')+'</aside>';
}
function archive(s,rows,months,tables,heads){
 const groups=new Map();
 s.rows.forEach((r,i)=>{const mon=r.month;if(!groups.has(mon))groups.set(mon,[]);groups.get(mon).push(Object.assign([...rows[i]],{docIndex:i}));});
 groups.forEach((g)=>g.sort((a,b)=>a[0].localeCompare(b[0],'zh')));
 const k=Math.max(1,Math.floor(26/(s.rows.length/months.length))), packs=[];
 for(let i=0;i<months.length;i+=k)packs.push(months.slice(i,i+k));
 return packs.map((p,i)=>{const f=p[0].label,l=p.at(-1).label;return '<section class="archive-slice"><h3>逐区台账 '+(i+1)+' / '+packs.length+' <span>'+h(f+(f===l?'':' 至 '+l))+'</span></h3>'+tables(heads,p.flatMap(x=>groups.get(x.label)))+'</section>';}).join('');
}
const strip=(m,i)=>'<div class="chapter-flag"><span>'+String(i+1).padStart(2,'0')+'</span><span>'+h(m.label)+'</span></div>';
module.exports={mode,signals,priorities,archive,strip};
