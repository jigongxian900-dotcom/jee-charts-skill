'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
// Signed quantities in integer base units. No imputation or unconfirmed totals.
function balance({unit,rows,completePartition,comparable}){
 assert(typeof unit==='string'&&unit.trim()&&Array.isArray(rows)&&rows.length,'unit and rows required');
 const keys=new Set();
 const items=rows.map(row=>{
  assert(Array.isArray(row)&&row.length===3,'[id,before,after] required');
  const [k,a,b]=row;
  assert(typeof k==='string'&&k.trim()===k&&k&&!keys.has(k),'duplicate or empty id');keys.add(k);
  assert([a,b].every(n=>n===null||Number.isSafeInteger(n)),'integer or null');
  return {id:k,before:a,after:b,delta:a===null||b===null||comparable!==true?null:BigInt(b)-BigInt(a)};
 });
 const show=r=>({...r,delta:r.delta===null?null:String(r.delta)});
 const base={unit,items:items.map(show)};
 if(!comparable||completePartition!==true||items.some(x=>x.delta===null))return {...base,status:'partial'};
 const sum=f=>items.reduce((t,r)=>t+f(r),0n);
 const before=sum(r=>BigInt(r.before)),after=sum(r=>BigInt(r.after)),net=after-before;
 const up=sum(r=>r.delta>0n?r.delta:0n),down=sum(r=>r.delta<0n?-r.delta:0n);
 assert.equal(net,up-down);
 function top(s){
  const v=items.reduce((m,r)=>s*r.delta>m?s*r.delta:m,0n);
  return !v?[]:items.filter(r=>r.delta*s===v).map(r=>r.id);
 }
 const sign=x=>x>0n?1:x<0n?-1:0;
 return {...base,status:'ready',before:String(before),after:String(after),up:String(up),downMagnitude:String(down),
  offset:String(up<down?up:down),net:String(net),highestIncrease:top(1n),highestDecrease:top(-1n),
  withoutEach:items.map(r=>({id:r.id,net:String(net-r.delta),directionChanges:sign(net-r.delta)!==sign(net)}))};
}
module.exports=balance;
if(require.main===module)try{
 console.log(JSON.stringify(balance(JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))),null,2))
}catch(e){console.error(e.message);process.exitCode=2}
