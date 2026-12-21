'use strict';
// Offline comparison of independently specified facts against rendered labels.
const assert=require('node:assert/strict'),fs=require('node:fs');
const normalize=s=>s.normalize('NFKC').replace(/[−﹣]/g,'-').replace(/(?<=\d)[,\u202f\u00A0](?=\d{3}(?:\D|$))/g,'').replace(/\s+/g,' ').trim();
const broken=/(?:undefined|\bNaN\b|(?:^|[^A-Za-z])(?:null|Infinity|Invalid Date)(?:[^A-Za-z]|$)|\[object Object\])/i;
function day(s){
 assert(typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s),'date must be YYYY-MM-DD');
 const d=new Date(s+'T00:00:00Z');assert(Number.isFinite(+d)&&d.toISOString().slice(0,10)===s,'invalid calendar date');
 return '日一二三四五六'[d.getUTCDay()];
}
function verify({requiredStates,states}){
 const unique=(xs,context)=>{assert(Array.isArray(xs)&&xs.length&&xs.every(x=>typeof x==='string'&&x.trim())&&new Set(xs).size===xs.length,context);return new Set(xs)};
 const required=unique(requiredStates,'distinct required states');
 assert(Array.isArray(states),'states array');
 const seen=new Set(),errors=[];let tested=0;
 for(const s of states){
  const {name,expected,observed}=s;
  assert(required.has(name)&&!seen.has(name),'unexpected or duplicate state');seen.add(name);
  assert(Array.isArray(expected)&&Array.isArray(observed),'expected and observed arrays');
  const ids=unique(expected.map(r=>r.id),'distinct expected ids');
  const map=new Map();
  for(const row of observed){
   assert(Array.isArray(row)&&row.length===2,'observed pair');
   const [id,text]=row;
   if(!ids.has(id)||map.has(id))errors.push({name,id,issue:'extra or duplicate'});
   map.set(id,text);
  }
  for(const r of expected){
   const id=r.id,raw=map.get(id); tested++;
   const problems=[];
   assert(Array.isArray(r.tokens)&&r.tokens.length&&r.tokens.every(t=>typeof t==='string'&&t.trim()||Number.isFinite(t)),'tokens must be nonempty text or finite numbers');
   const weekday=r.date===undefined?null:day(r.date);
   if(typeof raw!=='string'||!raw.trim())problems.push('no visible text');
   else{
    const text=normalize(raw);
    if(broken.test(text))problems.push('unresolved text');
    const nums=(text.match(/[+-]?\d+(?:\.\d+)?/g)||[]).map(Number);
    for(const t of r.tokens){
     if(typeof t==='number'){
      const i=nums.indexOf(t);
      if(i===-1)problems.push('missing number '+t);else nums.splice(i,1);
     }else if(!text.includes(normalize(t)))problems.push('missing '+t);
    }
    if(weekday){
     const tags=Array.from(text.matchAll(/(?:星期|周|礼拜)\s*([一二三四五六日天])/g),m=>m[1].replace('天','日'));
     if(!tags.length||tags.some(t=>t!==weekday))problems.push('expected weekday '+weekday);
    }
    if(r.exact!==undefined){assert(typeof r.exact==='string');if(text!==normalize(r.exact))problems.push('text differs')}
   }
   if(problems.length)errors.push({name,id,problems});
  }
 }
 for(const name of required)if(!seen.has(name))errors.push({name,issue:'missing state'});
 return {pass:!errors.length,states:seen.size,tested,errorCount:errors.length,examples:errors.slice(0,15)};
}
module.exports={verify,day};
if(require.main===module){
 try{const v=verify(JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,'')));console.log(JSON.stringify(v,null,2));if(!v.pass)process.exitCode=1}
 catch(e){console.error(e.message);process.exitCode=2}
}
