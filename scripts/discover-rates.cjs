'use strict';
const assert=require('node:assert/strict');
// Exact fractions are used for direction, including a zero net change.
const add=(a,b)=>[a[0]*b[1]+b[0]*a[1],a[1]*b[1]];
const diff=(a,b)=>add(a,[-b[0],b[1]]);
function percent([n,d]){
 const sign=n<0n?-1:1,abs=n<0n?-n:n;
 return sign*Number((abs*1000000000000n+d/2n)/d)/1e10;
}
const direction=([n])=>n>0n?1:n<0n?-1:0;
function pair(p){
 if(p==null||p.count==null||p.total==null)return null;
 assert.ok(Number.isSafeInteger(p.count)&&Number.isSafeInteger(p.total)&&p.count>=0&&p.total>=p.count,'分子分母须为合法非负计数，分子不大于分母');
 return p.total?[BigInt(p.count),BigInt(p.total)]:null;
}
function discover(x){
 const {groups,metric,periods,source}=x;
 const text=s=>typeof s==='string'&&s.trim().length>0;
 assert.ok(text(metric)&&text(source)&&periods?.length===2&&periods.every(text)&&periods[0]!==periods[1],'需注明指标、来源与两个不同期间');
 assert.ok(Array.isArray(groups)&&groups.length>=2&&groups.length<=100&&groups.every(g=>text(g.name))&&new Set(groups.map(g=>g.name.trim())).size===groups.length,'需要 2–100 个唯一分组');
 const data=groups.map(g=>[pair(g.before),pair(g.after)]);
 const rows=data.map(([a,b],i)=>{
  const change=a&&b&&x.comparable===true?diff(b,a):null;
  return {...groups[i],beforePct:a&&percent(a),afterPct:b&&percent(b),deltaPp:change&&percent(change),direction:change&&direction(change)};
 });
 const out={metric,periods,source,rows};
 if(x.comparable!==true||x.completePartition!==true||data.some(([a,b])=>!a||!b))
  return {...out,status:'partial',reason:'只读已知值，未确认可比、互斥完备或存在缺失及无效分母'};
 const total=i=>data.reduce(([c,t],r)=>[c+r[i][0],t+r[i][1]],[0n,0n]);
 const a=total(0),b=total(1),net=diff(b,a),sign=direction(net);
 const weighted=(rate,weight,t)=>data.reduce((acc,r)=>add(acc,[r[rate][0]*r[weight][1],r[rate][1]*t[1]]),[0n,1n]);
 const u=weighted(1,0,a),v=weighted(0,1,b);
 rows.forEach((row,i)=>{
  const [p,q]=data[i];
  row.weightDeltaPp=percent(diff([q[1],b[1]],[p[1],a[1]]));
 });
 const counts=t=>({count:String(t[0]),total:String(t[1]),pct:percent(t)});
 return {...out,status:'ready',before:counts(a),after:counts(b),direction:sign,netPp:percent(net),
  opposite:rows.filter(r=>sign&&r.direction===-sign).map(r=>r.name),
  counterfactual:{
   baseWeights:{afterPct:percent(u),withinPp:percent(diff(u,a)),mixPp:percent(diff(b,u))},
   currentWeights:{beforePct:percent(v),withinPp:percent(diff(b,v)),mixPp:percent(diff(v,a))}
  },basis:'算术拆分，非因果推断。方向按原值，显示最多十位小数。'};
}
module.exports={discover};
if(require.main===module){
 try{const x=JSON.parse(require('node:fs').readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''));console.log(JSON.stringify(discover(x),null,2));}
 catch(e){console.error(e.message);process.exitCode=1;}
}
