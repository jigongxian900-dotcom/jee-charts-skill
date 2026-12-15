'use strict';
const assert=require('node:assert/strict');
const finite=Number.isFinite;
const total=values=>{if(!values.every(finite))return null; const result=values.reduce((a,b)=>a+b,0); assert.ok(finite(result),'Aggregate exceeds numeric range'); return result;};
const months=Array.from({length:12},(_,i)=>i+1);
const compare=(current,prior)=>finite(current)&&finite(prior)?current-prior:null;

function operatingWindow(spec, current, base, keys) {
 const {through, indicators, targets={}}=spec;
 assert.ok(months.includes(through),'Declare comparison cutoff month (1–12)');
 assert.ok(Array.isArray(indicators)&&indicators.length>0,'Declare operating indicators');
 assert.ok(new Set(indicators.map(x=>x.id)).size===indicators.length,'Duplicate operating indicator');
 const periods=months.slice(0,through);
 function value(row,key){return row?.values[key]??null;}
 function result(book,indicator,start,end){
   if(!book)return {value:null,missingMonths:[],available:false};
   const {kind}=indicator;
   const series=book.monthly.slice(start-1,end);
   const fields=kind==='ratio'?[indicator.numerator,indicator.denominator]:[indicator.field];
   const selected=kind==='snapshot'?[series.at(-1)]:series;
   const missingMonths=selected.filter(row=>fields.some(key=>!finite(value(row,key)))).map(row=>row.month);
   if(kind==='snapshot')return {value:value(selected[0],indicator.field),missingMonths,asOfMonth:end};
   if(kind==='sum')return {value:total(selected.map(row=>value(row,indicator.field))),missingMonths};
   const n=total(selected.map(row=>value(row,indicator.numerator)));
   const byMonth=selected.map(row=>value(row,indicator.denominator));
   assert.ok(byMonth.every(v=>v===null||v>=0),'Ratio denominators cannot be negative');
   const invalidMonths=selected.filter((row,i)=>byMonth[i]===0&&finite(value(row,indicator.numerator))&&value(row,indicator.numerator)!==0).map(r=>r.month);
   const d=total(byMonth);
   const ratio=finite(n)&&finite(d)&&d>0&&!invalidMonths.length?n/d*(indicator.scale??1):null;
   assert.ok(ratio===null||finite(ratio),'Ratio exceeds numeric range');
   return {value:ratio,numerator:n,denominator:d,missingMonths,invalidMonths};
 }
 for(const [id,list] of Object.entries(targets)){
   assert.ok(indicators.some(i=>i.id===id&&i.kind==='sum'),'Targets require a declared additive indicator');
   assert.ok(Array.isArray(list)&&list.length===12&&list.every(v=>v===null||(finite(v)&&v>=0)),'Provide 12 monthly targets; use null for unknown');
 }
 const metrics=indicators.map(indicator=>{
   const {id,label,unit,kind,scale}=indicator;
   assert.ok([id,label,unit].every(v=>typeof v==='string'&&v.trim()),'Name indicator, label and unit');
   assert.ok(['sum','snapshot','ratio'].includes(kind),'Unknown aggregation type');
   assert.ok(kind==='ratio'?keys.includes(indicator.numerator)&&keys.includes(indicator.denominator)&&indicator.numerator!==indicator.denominator:keys.includes(indicator.field),'Bind indicator to declared source metrics');
   assert.ok(scale===undefined||(kind==='ratio'&&finite(scale)&&scale>0),'Scale must be a positive ratio multiplier');
   assert.ok(unit!=='%'||kind==='ratio'&&scale===100,'Percentage indicators require ratio and scale 100');
   const previous=base?.year===current.year-1?base:null;
   const now=result(current,indicator,1,through), then=result(previous,indicator,1,through);
   const delta=compare(now.value,then.value);
   const goal=targets[id];
   const target=goal?{through:total(goal.slice(0,through)),full:total(goal),monthly:goal[through-1]}:null;
   if(target){
     const attainment=t=>finite(now.value)&&finite(t)&&t>0?now.value/t:null;
     Object.assign(target,{sameWindowAttainment:attainment(target.through),fullYearProgress:attainment(target.full),
       monthAttainment:finite(target.monthly)&&target.monthly>0&&finite(value(current.monthly[through-1],indicator.field))?value(current.monthly[through-1],indicator.field)/target.monthly:null});
   }
   const monthly=periods.map(month=>({month,current:result(current,indicator,month,month).value,base:result(previous,indicator,month,month).value}));
   return {id,label,unit,kind,current:now,base:previous?then:null,change:delta===null?null:{delta,unit:unit==='%'?'个百分点':unit,relative:then.value>0?delta/then.value:null},target,monthly};
 });
 return {through,currentYear:current.year,baseYear:base?.year===current.year-1?base.year:null,metrics};
}
module.exports={operatingWindow};
