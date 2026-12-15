'use strict';
const {h}=require('./editorial-charts.cjs');
const {cls}=require('./chart-cues.cjs');
const af=new Intl.NumberFormat('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
const amt=x=>af.format(x/1e4), sign=x=>(x<0?'−':x>0?'+':'')+amt(Math.abs(x));
const mth=x=>x.slice(2,4)+'年'+String(Number(x.slice(5)))+'月';
const color=x=>x<0?'neg':x>0?'pos':'neutral';
const ratio=(a,b)=>b?Math.max(0,Math.min(1,a/b)):0;
const width=x=>(x*100).toFixed(6)+'%';
const vars=(name,p)=>' style="--'+name+':'+width(p)+'"';
const track=(q,cap)=>'<span class="v5-pair" aria-hidden="true"><i'+vars('value',ratio(q.A,cap))+'></i><b'+vars('value',ratio(q.P,cap))+'></b></span>';
const diff=(v,cap)=>'<span class="v5-zero" aria-hidden="true"><i class="'+color(v)+'"'+vars('value',ratio(Math.abs(v),cap)/2)+'></i></span>';
const kv=(label,val,extra='')=>'<span class="v5-kv '+extra+'"><small>'+h(label)+'</small><b>'+h(val)+'</b></span>';
const key=(a,b)=>'<div class="v5-key"><span>'+h(a)+'</span><span>'+h(b)+'</span></div>';
function compact(qs,{period=false,cue}={}){
 const cap=Math.max(1,...qs.flatMap(q=>[q.A,q.P])), gap=Math.max(1,...qs.map(q=>Math.abs(q.d)));
 const rows=qs.map(q=>'<div class="v5-row'+cls(cue,q.label)+'" role="listitem"><strong>'+h(period?mth(q.label):q.label)+'</strong><div>'+track(q,cap)+'<span class="v5-pair-n">'+kv('实际',amt(q.A))+kv('计划',amt(q.P))+'</span></div><div>'+diff(q.d,gap)+kv('差额',sign(q.d),color(q.d))+'</div></div>');
 return '<div class="v5-bars" role="group" aria-label="实际、计划与差额（万元）">'+key('实心条＝实际；细线＝同期计划','差额从零线向左右展开')+'<div role="list">'+rows.join('')+'</div></div>';
}
function matrix(s,z){
 if(z.months.length<2||z.regions.length<2)return '';
 const grid=new Map(s.rows.map(r=>[JSON.stringify([r.region,r.month]),r.actualRevenue-r.planRevenue]));
 const cap=Math.max(1,...[...grid.values()].map(Math.abs)), qs=[...z.regions].sort((a,b)=>a.d-b.d);
 const monthBlocks=[];for(let i=0;i<z.months.length;i+=6)monthBlocks.push(z.months.slice(i,i+6));
 return '<div class="v5-matrix" role="group" aria-label="各区逐月营业额差额，万元">'+key('暖色＝低于计划；青色＝超过计划','深浅共尺｜金额：万元')+
 monthBlocks.map(months=>'<div class="v5-block" style="--cols:'+months.length+'"><div class="v5-month-head"><span>区域</span>'+months.map(m=>'<span>'+h(mth(m.label))+'</span>').join('')+'</div>'+qs.map(q=>'<div class="v5-matrix-row"><strong>'+h(q.label)+'</strong>'+months.map(m=>{
 const v=grid.get(JSON.stringify([q.label,m.label])); const k=v===0?0:0.08+ratio(Math.abs(v),cap)*.25;
 return '<div class="v5-cell '+color(v)+'" style="--tone:'+k.toFixed(4)+'"><small>'+h(mth(m.label))+'</small><span>'+sign(v)+'</span></div>';
 }).join('')+'</div>').join('')+'</div>').join('')+'</div>';
}
function effects(series,cue){
 const lim=Math.max(1,...series.flatMap(q=>[q.ex,q.ef]).map(Math.abs));
 return '<div class="v5-effects" role="group" aria-label="两种期间的店日影响与日店均影响，万元">'+
 key('分项共用零线和金额尺度','净差＝店日影响＋日店均影响')+series.map((q,qi)=>'<div class="v5-effect"><strong>'+h(q.label)+'<small class="'+color(q.d)+'">净差 '+sign(q.d)+'</small></strong>'+[['店日影响',q.ex],['日店均影响',q.ef]].map(([k,v],i)=>'<div class="'+cls(cue,qi+':'+i).trim()+'">'+kv(k,sign(v),color(v))+diff(v,lim)+'</div>').join('')+'</div>').join('')+'</div>';
}
function signedList(title,head,rows,formatter=sign){
 const max=Math.max(1,...rows.map(([,v])=>v===null?0:Math.abs(v)));
 return '<div class="v5-signlist" role="group" aria-label="'+h(title)+'"><div class="v5-key">'+h(head)+'</div>'+rows.map(([k,v])=>'<div class="v5-signrow"><strong>'+h(k)+'</strong>'+(v===null?'<span>未营业</span>':diff(v,max)+'<b class="'+color(v)+'">'+h(formatter(v))+'</b>')+'</div>').join('')+'</div>';
}
module.exports={compact,matrix,effects,signedList};
