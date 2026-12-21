'use strict';
const assert = require('node:assert/strict');
const safe = Number.isSafeInteger;
const ops = {'>':d=>d>0n,'>=':d=>d>=0n,'<':d=>d<0n,'<=':d=>d<=0n};
function compare({kind,operator,thresholds,rows}){
  const ratio = kind === 'ratio';
  assert((ratio || kind === 'amount') && Object.hasOwn(ops,operator),'kind or operator');
  assert(Array.isArray(thresholds) && thresholds.length && thresholds.every(safe) &&
         new Set(thresholds).size === thresholds.length,'distinct integer thresholds');
  assert(Array.isArray(rows) && rows.length,'rows');
  const map = new Map();
  for(const r of rows){
    assert(Array.isArray(r) && r.length === (ratio?3:2),'row width');
    const [name,x] = r;
    const y = ratio ? r[2] : 1;
    assert(typeof name==='string' && name.trim() && name===name.trim(),'group name');
    if(!map.has(name)) map.set(name,{name,valid:0,missing:0,sum:0,base:0,hits:thresholds.map(()=>0)});
    const g = map.get(name);
    assert(x===null || (safe(x)&&(!ratio||x>=0)),'value');
    assert(y===null || (safe(y)&&y>=0),'base');
    if(ratio&&x!==null&&y!==null)assert(x<=y,'value exceeds base');
    if(x===null||y===null||!y){g.missing++;continue}
    g.valid++;g.sum+=x;g.base+=y;
    assert(safe(g.sum)&&safe(g.base),'unsafe total');
    thresholds.forEach((t,i)=>{
      if(ops[operator](BigInt(x)*(ratio?100n:1n)-BigInt(y)*BigInt(t)))g.hits[i]++;
    });
  }
  const groups = [...map.values()];
  const complete = groups.every(g=>g.missing===0);
  // Preserve ties, including zero. An all-zero hit count names no priority.
  function greatest(cmp){
    let a=[];
    for(const g of groups){
      const d = a.length ? cmp(g,a[0]) : 1;
      if(d>0)a=[g];else if(!d)a.push(g);
    }
    return a.map(g=>g.name);
  }
  const leaders = !complete?null:{
    sum:greatest((a,b)=>a.sum-b.sum),
    ...(ratio?{ratio:greatest((a,b)=>BigInt(a.sum)*BigInt(b.base)-BigInt(b.sum)*BigInt(a.base))}:{}),
    hits:thresholds.map((_,i)=>groups.some(g=>g.hits[i])?greatest((a,b)=>a.hits[i]-b.hits[i]):[])
  };
  for(const g of groups){
    if(ratio)g.percent=g.valid?g.sum/g.base*100:null;
    else delete g.base;
    if(!g.valid){g.sum=null;g.hits=null;if(ratio)g.base=null}
  }
  return {kind,operator,thresholds,complete,groups,leaders};
}
module.exports=compare;
if(require.main===module){
  try{
    const s=require('node:fs').readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,'');
    console.log(JSON.stringify(compare(JSON.parse(s)),null,2));
  }catch(e){console.error(e.message);process.exitCode=2}
}
