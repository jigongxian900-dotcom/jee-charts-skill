'use strict';
// Optional, offline prompt layer. Does not replace the existing builders.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const stages=require('../references/prompt-stages.json'), {recommend}=require('./operating-chart-match.cjs');
const order=Object.keys(stages), read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')), hash=x=>createHash('sha256').update(x).digest('hex');
const nonempty=x=>typeof x==='string'&&x.trim().length>0;
const routes={
 report:{mode:'连续自读经营报告',build:'scripts/build_editorial_report.cjs',check:'scripts/check_editorial_report.cjs',refs:'references/professional-reports.md',analysis:'把限制写进读者离开讲者也能理解的论证。',chart:'正文给位置与差距，附表保留原值。',design:'分别检查正文栏宽、半屏、纸面直接读数。',compose:'按章节衔接论证，先判断后证据，来源和明细就近可查。',review:'实看窄栏换行及静态阅读；承诺印刷时另验打印页。'},
 projection:{mode:'会议投影原生 16:9',build:'scripts/build_evidence_deck.cjs',check:'scripts/validate_evidence_deck.cjs',refs:'references/presentation-stage.md',analysis:'只保留会场能复述的判断和例外。',chart:'兼顾远距快读，保留关键读数及同尺参照。',design:'看远距读数、屏内标签和先看哪一个对象。',compose:'用原生投影计划，证据与分析就近；行动页回引原证据，不将正文报告按比例缩小。',review:'以实际投影画幅和缩小画幅检查读序、端点、重叠和翻页。'}
};
const defaults=Object.freeze({accent:'同一强调色只标业务焦点；中性灰用于参照',type:'统一无衬线字族，判断、读数、来源三级区分',emphasis:'数量使用可复算位置或长度；固定语义，不固定版式'});
const canon=x=>Array.isArray(x)?x.map(canon):x!==null&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
const digest=x=>hash(JSON.stringify(canon(x)));
function receipt(stage,binding,result,parent){return {stage,parent,digest:digest({stage,binding,result,parent}),result};}
function checkHistory(history,binding){let parent=null;assert.ok(Array.isArray(history)&&history.length<order.length,'bad history');
 history.forEach((x,i)=>{assert.ok(own(stages,x.stage)&&(!i||order.indexOf(x.stage)===order.indexOf(history[i-1].stage)+1),'noncontiguous handoff chain');assert.deepEqual(x,receipt(x.stage,binding,x.result,parent),'upstream history digest mismatch');parent=x.digest;});return parent;}
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
function lookup(o,p){assert.ok(typeof p==='string'&&p.startsWith('/')&&!/~(?![01])/.test(p),'invalid JSON Pointer: '+p);
 for(const s of p.slice(1).split('/')){const k=s.replace(/~1/g,'/').replace(/~0/g,'~');assert.ok(own(o,k),'missing source pointer: '+p);o=o[k];}return o;}
function validate(b,data){
 assert.ok(own(routes,b.destination)&&nonempty(b.question)&&nonempty(b.source),'destination, question and JSON source required');
 assert.ok(b.facts&&typeof b.facts==='object'&&!Array.isArray(b.facts)&&Object.keys(b.facts).length,'facts required');
 for(const [id,f] of Object.entries(b.facts)){assert.ok(nonempty(id)&&f&&Number.isFinite(f.value)&&nonempty(f.unit),'invalid numeric fact: '+id);
  if(f.at!==undefined)assert.equal(lookup(data,f.at),f.value,'source value mismatch: '+id);else assert.ok(f.calc,'missing source pointer or calculation: '+id);
  for(const check of (f.identity||[])){assert.ok(nonempty(check.equals),'identity must name expected dimension');assert.equal(lookup(data,check.at),check.equals,'source dimension mismatch: '+id);}
  if(f.unitAt!==undefined)assert.equal(lookup(data,f.unitAt),f.unit,'source unit mismatch: '+id);}
 const done=new Set(),visiting=new Set();
 function checkCalc(id){assert.ok(own(b.facts,id),'unknown input: '+id);if(done.has(id))return;assert.ok(!visiting.has(id),'cyclic formula: '+id);visiting.add(id);const f=b.facts[id];
 if(f.calc){const {op,inputs,decimals}=f.calc;assert.ok(Array.isArray(inputs)&&inputs.length>=2,'formula inputs required');inputs.forEach(checkCalc);
 const fs=inputs.map(i=>b.facts[i]),vs=fs.map(x=>x.value);assert.ok(fs.every(x=>x.unit===fs[0].unit),'formula input units differ: '+id);
 let val;if(op==='rate'){assert.ok(vs.length===2&&vs[1]>0&&vs[0]>=0&&vs[0]<=vs[1]&&f.unit==='%','invalid part / total rate: '+id);val=100*vs[0]/vs[1];}
 else if(op==='pp'){assert.ok(vs.length===2&&fs[0].unit==='%'&&f.unit==='pp','pp requires percent inputs');val=vs[0]-vs[1];}
 else if(op==='sum'){assert.equal(f.unit,fs[0].unit);val=vs.reduce((a,b)=>a+b,0);}
 else if(op==='delta'){assert.ok(vs.length===2&&f.unit===fs[0].unit&&f.unit!=='%','use pp for rate difference');val=vs[0]-vs[1];}
 else throw Error('unsupported formula: '+op);
 if(decimals!==undefined){assert.ok(Number.isInteger(decimals)&&decimals>=0&&decimals<=8,'bad rounding');val=Number(val.toFixed(decimals));}
 assert.ok(Math.abs(val-f.value)<=1e-9,'formula mismatch: '+id);}
 visiting.delete(id);done.add(id);}
 Object.keys(b.facts).forEach(checkCalc);
 assert.ok(Array.isArray(b.pages)&&b.pages.length&&new Set(b.pages.map(p=>p.id)).size===b.pages.length,'unique pages required');
 for(const p of b.pages){assert.ok(nonempty(p.id)&&nonempty(p.question)&&nonempty(p.scope)&&Array.isArray(p.refs)&&p.refs.length&&new Set(p.refs).size===p.refs.length&&p.refs.every(id=>own(b.facts,id)),'bad page evidence: '+p.id);}
 assert.ok(!b.dna||(Object.keys(b.dna).every(k=>own(defaults,k)&&nonempty(b.dna[k]))),'invalid semantic DNA');
 return true;
}
function nativeChoice(p,facts){
 if(!p.chartTask)return; const t=p.chartTask;assert.ok(Array.isArray(t.rows),'chartTask.rows required');
 const units=new Set();const resolve=id=>{assert.ok(p.refs.includes(id),'chartTask uses off-page fact: '+id);units.add(facts[id].unit);return facts[id].value;};
 const chosen={...t,rows:t.rows.map(r=>{const out={label:r.label}; for(const k of ['status','x'])if(own(r,k))out[k]=r[k]; for(const k of ['actual','target','before','after','delta'])if(own(r,k)){out[k]=r[k]===null&&k==='actual'?null:resolve(r[k]); if(r[k]!==null&&k!=='delta')out[k+'Unit']=facts[r[k]].unit;} if(r.cells)out.cells=r.cells.map(x=>x===null?null:resolve(x));if(r.values)out.values=r.values.map(resolve);return out;})};
 if(['target','trend','contribution','matrix','distribution'].includes(t.intent)){if(units.size>1)chosen.sameUnit=false;else if(units.size===1){const u=[...units][0];if(chosen.unit&&chosen.unit!==u)chosen.sameUnit=false;chosen.unit=u;}}
 if(own(t,'totalDelta'))chosen.totalDelta=resolve(t.totalDelta);return recommend(chosen);
}
function master(b,data,sourceHash){validate(b,data);const semanticDNA={...defaults,...b.dna};return {destination:b.destination,projectQuestion:b.question,sourceHash:sourceHash||hash(JSON.stringify(data)),semanticDNA,dnaHash:digest(semanticDNA)};}
function compile(stage,b,data,pageId,prev,sourceHash){
 assert.ok(own(stages,stage),'stage: '+order.join('|'));validate(b,data);
 const p=pageId?b.pages.find(x=>x.id===pageId):b.pages.length===1?b.pages[0]:null;assert.ok(p,'select one valid pageId');
 const dna={...defaults,...b.dna}, r=routes[b.destination], s=stages[stage], facts=Object.fromEntries(p.refs.map(id=>[id,b.facts[id]]));
 const dependencies={};function expand(id){for(const ref of (b.facts[id].calc?.inputs||[])){if(!Object.hasOwn(dependencies,ref)&&!p.refs.includes(ref))dependencies[ref]=b.facts[ref];expand(ref);}}p.refs.forEach(expand);
 const binding={destination:b.destination,pageId:p.id,sourceHash:sourceHash||hash(JSON.stringify(data)),dnaHash:digest(dna),
  briefHash:hash(JSON.stringify([b.question,p,facts]))};
 if(prev){assert.ok(order.indexOf(stage)>0&&prev.stage===order[order.indexOf(stage)-1],'handoff must be from immediately preceding stage');
  assert.deepEqual(prev.binding,binding,'handoff binding changed');assert.deepEqual(prev.refs,p.refs,'handoff refs changed');
  assert.ok(prev.result&&stages[prev.stage].fields.every(k=>nonempty(prev.result[k])),'complete handoff result required');}
 const history=prev?[...(prev.history||[])]:[];if(prev){const parent=checkHistory(history,binding),last=history.at(-1);if(last)assert.equal(order.indexOf(last.stage)+1,order.indexOf(prev.stage),'history stage gap');history.push(receipt(prev.stage,binding,prev.result,parent));}
 const next=order[order.indexOf(stage)+1]||null;
 return {stage,binding,prompt:s.instruction+' '+r[stage],destination:r.mode,projectQuestion:b.question,pageQuestion:p.question,scope:p.scope,
  evidence:facts,...(['analysis','chart','review'].includes(stage)&&Object.keys(dependencies).length?{supportingFacts:dependencies}:{}),...(['design','compose','review'].includes(stage)?{semanticDNA:dna}:{}),...(stage==='chart'&&p.chartTask?{nativeRecommendation:nativeChoice(p,b.facts)}:{}),
  ...(prev?{upstream:prev.result}:{}),references:[...s.refs,...(['compose','review'].includes(stage)?[r.refs]:[])],
  ...(stage==='compose'?{renderer:r.build}:{}),...(stage==='review'?{nativeCheck:r.check,renderEvidenceRequired:true}:{}),
  handoff:{stage,binding,history,refs:p.refs,result:Object.fromEntries(s.fields.map(k=>[k,'']))},next};
}
function checkDeck(b,data,html){
 validate(b,data);assert.equal(b.destination,'projection');const m=html.match(/<script type="application\/json" id="page-plan">([\s\S]*?)<\/script>/);assert.ok(m,'native page plan missing');
 const plan=JSON.parse(m[1]);assert.equal(require('./build_evidence_deck.cjs').assemble(plan),html,'render no longer matches native plan');
 assert.ok(plan.facts&&plan.charts&&plan.projection===true,'standard native projection with named facts required');assert.equal(plan.pages.length,b.pages.length,'page count mismatch');
 for(const [i,p] of b.pages.entries()){
 const page=plan.pages[i],chart=plan.charts?.[page.chart],used=new Set([page.fact,chart?.reference,...(chart?.rows||[]).flatMap(r=>[r.fact,r.before,r.after,r.denominator,r.numerator]),...(page.logic||[]).map(x=>x.fact)].filter(x=>typeof x==='string'));
 for(const id of p.refs){const f=plan.facts?.[id];assert.ok(f&&used.has(id),'fact not bound to native page '+(i+1)+': '+id);
 assert.equal(f.value,b.facts[id].value,'rendered fact value mismatch: '+id);assert.equal(f.unit,b.facts[id].unit,'rendered fact unit mismatch: '+id);}}
 return {gate:'source-to-reproducible-native-plan',pages:b.pages.length,status:'passed',geometry:'not checked; inspect rendered marks separately'};
}
if(require.main===module){try{const [stage,file,third,fourth]=process.argv.slice(2);assert.ok(file,'usage: node scripts/prompt-compiler.cjs <analysis|chart|design|compose|review|audit-deck> brief.json [pageId|deck.html] [handoff.json]');
 const b=read(file);assert.ok(nonempty(b.source),'source path required');const src=path.resolve(path.dirname(file),b.source),bytes=fs.readFileSync(src),data=JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/,''));
 const shared=master(b,data,hash(bytes));if(b.master&&stage!=='freeze')assert.deepEqual(read(path.resolve(path.dirname(file),b.master)),shared,'frozen source/DNA differs: refresh master and review affected pages');
 const out=stage==='freeze'?shared:stage==='audit-deck'?checkDeck(b,data,fs.readFileSync(third,'utf8')):compile(stage,b,data,third,fourth?read(fourth):null,hash(bytes));
 console.log(JSON.stringify(out,null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={compile,validate,checkDeck,master,order};
