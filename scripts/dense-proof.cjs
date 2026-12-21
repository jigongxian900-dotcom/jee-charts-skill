'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
function check({states,requiredStates}){
 assert.ok(Array.isArray(states)&&states.length,'states required');
 const errors=[],seen=new Set();let tested=0;
 if(requiredStates!==undefined){
  assert.ok(Array.isArray(requiredStates)&&requiredStates.length&&requiredStates.every(s=>typeof s==='string'&&s.trim())&&new Set(requiredStates).size===requiredStates.length,'requiredStates must be unique nonempty names');
  const required=new Set(requiredStates),actual=new Set(states.map(s=>s.name));
  for(const name of required)if(!actual.has(name))errors.push({name,error:'missing-state'});
  for(const name of actual)if(!required.has(name))errors.push({name,error:'unexpected-state'});
 }
 for(const {name,expected,observed,expectEmpty=false} of states){
  assert.ok(typeof name==='string'&&name.trim()&&!seen.has(name),'nonempty unique state name');seen.add(name);
  const map=(rows,side)=>{
   assert.ok(Array.isArray(rows),side+' must be an array');const m=new Map();
   for(const r of rows){
    assert.ok(Array.isArray(r)&&r.length===2&&typeof r[0]==='string'&&r[0].length,side+' needs [id,value] pairs');
    if(m.has(r[0]))errors.push({name,side,id:r[0],error:'duplicate'});
    m.set(...r);
   }return m;
  };
  const a=map(expected,'expected'),b=map(observed,'observed');assert.equal(typeof expectEmpty,'boolean','expectEmpty must be boolean');
  if(expectEmpty)assert.equal(a.size,0,'expected empty state has reference rows');
  else assert.ok(a.size,'empty reference');
  for(const [id,v] of a){
   tested++;
   if(!b.has(id)){errors.push({name,id,error:'missing'});continue}
   try{assert.deepEqual(b.get(id),v)}catch{errors.push({name,id,error:'different',expected:v,observed:b.get(id)})}
  }
  for(const id of b.keys())if(!a.has(id))errors.push({name,id,error:'unexpected'});
 }
 return {pass:!errors.length,states:seen.size,tested,errorCount:errors.length,examples:errors.slice(0,20)};
}
module.exports=check;
if(require.main===module){
 try{const out=check(JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))); console.log(JSON.stringify(out,null,2));if(!out.pass)process.exitCode=1}
 catch(e){console.error(e.message);process.exitCode=2}
}
