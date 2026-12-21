'use strict';
// h/l/r are fractions of full thickness. A null total is deliberately unknown.
module.exports = function bands({rows,columns,values,ordered=false,additive=false}){
  for(const names of [rows,columns]){
    if(!Array.isArray(names)||!names.length||new Set(names).size!==names.length||
       Array.from(names).some(x=>typeof x!=='string'||!x.trim()))throw TypeError('Unique row and column labels required');
  }
  if(typeof ordered!=='boolean'||typeof additive!=='boolean'||!Array.isArray(values)||values.length!==rows.length||
     Array.from(values).some(a=>!Array.isArray(a)||a.length!==columns.length||Array.from(a).some(v=>v!==null&&!Number.isFinite(v))))
    throw TypeError('Expected a rectangular grid of finite numbers or null, and boolean options');
  const max=values.reduce((m,a)=>a.reduce((n,v)=>v===null?n:Math.max(n,Math.abs(v)),m),0);
  const scale=v=>max?Math.abs(v)/max:0;
  const cells=values.map(a=>a.map((v,j)=>{
    if(v===null)return {v:null,h:null,l:null,r:null,sign:null};
    const h=scale(v),sign=v===0?0:Math.sign(v);
    const edge=w=>!ordered||w==null?null:Math.sign(w)===sign?(h+scale(w))/2:0;
    return {v,h,l:edge(a[j-1]),r:edge(a[j+1]),sign};
  }));
  function sum(a){
    if(a.includes(null))return null;
    const z=a.reduce((s,v)=>s+v,0);
    if(!Number.isFinite(z))throw RangeError('Total overflow');
    return z;
  }
  const out={max,ordered,cells};
  if(additive){
    out.rowTotals=values.map(sum);
    out.columnTotals=columns.map((_,i)=>sum(values.map(a=>a[i])));
    out.total=sum(out.rowTotals);
  }
  return out;
};
