'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {facts,evidenceClaim,prepare}=require('./operating-story.cjs'),{build}=require('./build_editorial_report.cjs');
const hold=require('../examples/operating-story/retail-audit.json');
const fixture=()=>({measure:'验收',unit:'单',scope:'独立模拟反向测试',comparable:true,coverage:'complete',rows:[[-6,-2,0],[-3,-1,3],[1,1,1]].flatMap((arr,j)=>arr.map((g,i)=>({group:['甲站','乙站','丙站'][j],period:'2026-0'+(i+1),actual:20+g,plan:20})))});
const up=fixture(),down={...up,rows:up.rows.map(r=>({...r,period:'2026-0'+(4-Number(r.period.at(-1)))}))};
const a=facts(up),b=facts(down);
assert.deepEqual(a.M.map(r=>r.actual),[52,58,64]);assert.deepEqual(b.M.map(r=>r.actual),[64,58,52]);
assert.deepEqual(a.total,b.total);assert.deepEqual(a.G,b.G);assert.equal(a.priority,b.priority);
assert.notEqual(a.watch,b.watch);
const pair=[up,down].map(s=>build({format:'report',operatingStory:s}));
assert.match(pair[0],/观察最新月超额能否维持/);assert.match(pair[1],/核查最新月缺口/);
assert.equal(pair[0].match(/<figure class="op-proof" id="group-bridge"[\s\S]*?<\/figure>/)[0],pair[1].match(/<figure class="op-proof" id="group-bridge"[\s\S]*?<\/figure>/)[0]);
for(const mutate of [s=>s.rows.pop(),s=>s.rows.push(s.rows[0]),s=>s.comparable=false,s=>s.coverage='unknown',s=>s.rows[0].actual=null,s=>s.rows[0].plan=0,s=>s.rows.forEach(x=>{if(x.period.endsWith('3'))x.period='2026-04';})]){
 const s=fixture();mutate(s);assert.throws(()=>facts(s));
}
assert.match(evidenceClaim({}, {kind:'net-change',before:67,after:83}),/净差 \+16.*不能确定逐项/);
assert.throws(()=>evidenceClaim({coverage:'complete',value:16},{kind:'identify-record',id:'x'}));
assert.throws(()=>evidenceClaim({coverage:'partial',value:0},{kind:'covered-zero'}));
assert.throws(()=>evidenceClaim({coverage:'complete',value:null},{kind:'covered-zero'}));
assert.match(evidenceClaim({coverage:'complete',value:0},{kind:'covered-zero'}),/本范围内/);
assert.match(evidenceClaim({records:[{id:'x'}]},{kind:'identify-record',id:'x'}),/已提供的逐项明细/);
const balanced=facts(hold.operatingStory);assert.equal(balanced.last.gap,-14);assert.equal(balanced.G[0].key,'城南');assert.equal(balanced.G[0].gap,-44);
const native=build(hold);assert.match(native,/data-op-figure="chronology"/);assert.match(native,/data-op-figure="contribution"/);
const out=process.argv[2];
if(out){fs.writeFileSync(path.join(out,'forward.html'),pair[0]);fs.writeFileSync(path.join(out,'reversed.html'),pair[1]);}
console.log('time reversal preserves bridge, 7 intake rejections, 6 granularity checks, unseen 16-cell fixture');

const tiny=facts({measure:'盘点',unit:'件',scope:'差额压扁模拟',comparable:true,coverage:'complete',rows:[[-3,0,0],[1,1,1],[2,2,1]].flatMap((xs,j)=>xs.map((g,i)=>({group:['甲站','乙站','丙站'][j],period:'2027-0'+(i+1),actual:54+g,plan:54})))});
const {contribution}=require('./operating-story.cjs');
const x=contribution({id:'small-step',kicker:'分区',...tiny,unit:'件'});
assert.match(x,/data-encoding="signed-gap"/);
assert.match(x,/data-gap="3"/);
assert.match(x,/总目标 486/);assert.match(x,/总实绩 491/);
const large=facts({measure:'盘点',unit:'件',scope:'大差额模拟',comparable:true,coverage:'complete',rows:[[-12,-12,-12],[12,12,12]].flatMap((xs,j)=>xs.map((g,i)=>({group:['甲站','乙站'][j],period:'2027-0'+(i+1),actual:20+g,plan:20})))});
assert.match(contribution({id:'large-step',kicker:'分区',...large,unit:'件'}),/data-bridge-step/);
console.log('compressed deltas auto-switch; large readable bridge preserved');
