'use strict';
// The general gate checks keyboard/motion features when a specimen actually has them.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(process.env.JEE_REPO||path.join(__dirname,'../..'));
const fixtures=path.resolve(__dirname,'../../docs/templates/editorial');
const {preflight}=require(path.join(root,'scripts/artifact_preflight.cjs'));
(async()=>{
 let count=0;
 for(const item of require(path.join(fixtures,'manifest.json'))){
 const spec=require(path.join(fixtures,item.spec));
 const plan=require('./'+item.type+'s.cjs')[item.id](spec.data);
 const contract=item.type==='deck'?{settleMs:430,requireControls:true,rapidSelectors:['[data-to="0"]','[data-to="3"]'],finalText:plan.pages[0].title.split('，')[0]}:
 {settleMs:180,required:['runtime-errors','console-errors','aria-references','reduced-motion-css-waapi']};
 const out=await preflight(path.join(fixtures,item.preview),{contract});
 if(!out.passed){count++;console.error(item.id,'failed',JSON.stringify(out.checks.filter(c=>c.status==='fail'||out.required.includes(c.name)&&c.status==='untested')).slice(0,800))}
 else console.log(item.id,'pass',out.checks.length);
 }
 assert.equal(count,0,'Off-line preflight gates did not pass');
})().catch(e=>{console.error(e);process.exitCode=1});
