'use strict';
const fs=require('node:fs');
const check=(ok,m)=>{if(!ok)throw Error(m)};
const cmp=(a,b)=>a>b?-1:a<b?1:0;
function prepare(input){
 const {capPercent,periods,rows}=input;
 check(typeof capPercent==='string'&&/^\d{1,3}(\.\d{1,6})?$/.test(capPercent),'capPercent: percent string, 6 decimals max');
 let [h,l='']=capPercent.split('.'), top=BigInt(h+l), base=100n*10n**BigInt(l.length);
 check(top<=base,'cap exceeds 100%');
 check(Array.isArray(periods)&&periods.length&&periods.every(p=>typeof p==='string'&&p.trim())&&new Set(periods).size===periods.length,'unique ordered periods required');
 check(Array.isArray(rows)&&rows.length,'rows required');
 const map=new Map(), names=new Set();
 for(const row of rows){
  let {object,period,numerator,denominator}=row;
  check(typeof object==='string'&&object.trim()&&periods.includes(period),'invalid object/period');
  check(Number.isSafeInteger(numerator)&&Number.isSafeInteger(denominator)&&numerator>=0&&denominator>0&&numerator<=denominator,'invalid counts');
  const key=JSON.stringify([period,object]);check(!map.has(key),'duplicate object/period');
  map.set(key,{object,period,numerator,denominator});names.add(object);
 }
 const objs=[...names];
 function fact(n,d){const limit=Number(BigInt(d)*top/base);
 const raw=BigInt(n)*base-BigInt(d)*top;
 return {numerator:n,denominator:d,allowed:limit,delta:n-limit,status:raw>0n?'over':raw===0n?'at':'under',rate:n/d};}
 const sum=(rs,k)=>{let v=rs.reduce((a,r)=>a+r[k],0);check(Number.isSafeInteger(v),'overflow');return v};
 const months=periods.map(period=>{let cells=objs.map(object=>{let r=map.get(JSON.stringify([period,object]));return r?{object,...fact(r.numerator,r.denominator)}:{object,status:'missing'}});
  let complete=cells.every(c=>c.status!=='missing');
  return {period,cells,region:complete?fact(sum(cells,'numerator'),sum(cells,'denominator')):null};});
 const last=months.at(-1);
 let ranked=last.region?last.cells.filter(r=>r.status==='over').sort((a,b)=>cmp(a.delta,b.delta)):null;
 let priority=ranked?.length?ranked.filter(r=>r.delta===ranked[0].delta).map(r=>r.object):[];
 return {capPercent,periods,months,latest:last.period,priority:ranked===null?null:priority,ranked};}
 module.exports={prepare};
 if(require.main===module){try{const [i,o]=process.argv.slice(2);check(i&&o,'usage: input.json facts.json');fs.writeFileSync(o,JSON.stringify(prepare(JSON.parse(fs.readFileSync(i,'utf8').replace(/^\uFEFF/,''))),null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
