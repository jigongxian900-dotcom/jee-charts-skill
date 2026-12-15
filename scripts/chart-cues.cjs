'use strict';
const {h}=require('./editorial-charts.cjs');
const n=(x,d=2)=>new Intl.NumberFormat('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d}).format(Math.abs(x));
const sg=(x,d=2)=>(x<0?'−':x>0?'+':'')+n(x,d);
const money=x=>sg(x/10000)+' 万元';
const months=x=>x.slice(0,4)+' 年 '+Number(x.slice(5))+' 月';
const pick=(xs,v,way='max')=>{
 if(!xs.length)return null;
 const all=xs.map(v).map(x=>Math.round(x*1e8)/1e8), best=(way==='min'?Math.min:Math.max)(...all);
 const selected=xs.filter((x,i)=>all[i]===best);
 return {first:selected[0],count:selected.length};
};
const plan=(key,k,raw,value,label,note,tone)=>({key,k,raw,value,label,note,tone});
function compute(s,z){
 const out={};
 const sign=v=>v<0?'under':v>0?'over':'neutral';
 const monthly=pick(z.months,q=>q.d,'min'), last=z.months.at(-1);
 if(monthly&&monthly.first.d<0){
   const x=monthly.first;out.monthly=plan('monthly',x.label,x.d,money(x.d),monthly.count===1?months(x.label)+' · 缺口最大':months(x.label)+' · 并列最大缺口','最新月 '+money(last.d)+(last===x?'（同一月）':''),sign(x.d));
 }else{
   const over=pick(z.months,q=>q.d);
   if(over&&over.first.d>0){const x=over.first;out.monthly=plan('monthly',x.label,x.d,money(x.d),months(x.label)+(over.count===1?' · 超额最多':' · 并列超额最多'),'各月均未低于计划。',sign(x.d));}
 }
 const worst=pick(z.regions.filter(r=>r.d<0),r=>r.d,'min'), mostOver=pick(z.regions.filter(r=>r.d>0),r=>r.d);
 const r0=worst||mostOver;
 if(r0){const x=r0.first;out.regions=plan('regions',x.label,x.d,money(x.d),x.label+(r0.count===1?'':' · 并列')+(worst?' · 累计缺口最大':' · 累计超额最多'),'同一地区同期实际 '+n(x.A/1e4)+' / 计划 '+n(x.P/1e4)+' 万元。',sign(x.d));}
 const delta=r=>r.actualRevenue-r.planRevenue;
 const cells=pick(s.rows.filter(r=>delta(r)<0),delta,'min'), maxCells=pick(s.rows.filter(r=>delta(r)>0),delta);
 const cell=cells||maxCells;
 if(cell&&z.regions.length>1&&z.months.length>1){const x=cell.first, d=delta(x), observed=s.rows.filter(r=>r.region===x.region), streak=observed.filter(r=>delta(r)<0).length, status=cells?(cell.count>1?'并列最大缺口':'最大缺口'):(cell.count>1?'并列最大超额':'最大超额');
   const short=months(x.month);
   out.pattern=plan('pattern',JSON.stringify([x.region,x.month]),d,money(d),x.region+' · '+short+' · '+status,streak===observed.length?'该区 '+observed.length+' 期都低于计划。':'该区 '+streak+'/'+observed.length+' 期低于计划。',sign(d));
 }
 const prev=z.months.at(-2);
 if(prev){
  const v=[last.ex-prev.ex,last.ef-prev.ef], labels=['店日项','日店均项'];
  const drive=pick([0,1],i=>Math.abs(v[i]));
  if(drive.count===1&&Math.abs(v[drive.first])>.005){const j=drive.first;out.turn=plan('turn',String(j+1),v[j],money(v[j]),labels[j]+' · 对净差变化影响最大',labels[1-j]+' '+money(v[1-j])+'；两项合计 '+money(last.d-prev.d)+'。',sign(v[j]));}
 }
 const total=[z.total.ex,z.total.ef], t=pick([0,1],i=>Math.abs(total[i]));
 if(t.count===1&&Math.abs(total[t.first])>.005){const j=t.first;out.drivers=plan('drivers','0:'+j,total[j],money(total[j]),j===0?'累计 · 店日项金额更大':'累计 · 日店均项金额更大','同一项本月 '+money(j===0?last.ex:last.ef)+'。',sign(total[j]));}
 const region=[...z.regions].sort((a,b)=>a.d-b.d)[0];
 const q=Math.abs(region.ex)>Math.abs(region.ef)?0:Math.abs(region.ex)<Math.abs(region.ef)?1:null;
 if(q!==null){
   const measure=r=>q===0?r.actualDays-r.planDays:r.actualDays?r.actualRevenue/r.actualDays-r.planRevenue/r.planDays:null;
   const rs=s.rows.filter(r=>r.region===region.label&&measure(r)!==null);const extreme=pick(rs,r=>Math.abs(measure(r)));
   if(extreme&&Math.abs(measure(extreme.first))>.005){
    const x=extreme.first,d=measure(x),unit=q===0?' 个':' 元';
    out.focus=plan('focus',q+':'+x.month,d,sg(d,q===0?0:1)+unit,months(x.month)+(q===0?' · 店日偏差':' · 日店均偏差')+(extreme.count>1?'并列最大':'最大'),'只在这条轨内比较；另一轨单位不同。',sign(d));
   }
 }
 return out;
}
function note(c){return c?'<aside class="jcue-note '+c.tone+'" data-cue="'+h(c.key)+'" data-cue-key="'+h(c.k)+'" data-cue-raw="'+c.raw+'"><span><span class="jcue-topic">'+h(c.label)+'</span><b class="jcue-value">'+h(c.value)+'</b></span><small>'+h(c.note)+'</small></aside>':'';}
function frame(id,core,c){return c?'<div class="jcue-shell jcue-'+id+'"><div class="jcue-core">'+core+'</div>'+note(c)+'</div>':core;}
const cls=(c,k)=>c&&c.k===k?' jcue-hit':'';
module.exports={compute,note,frame,cls};
