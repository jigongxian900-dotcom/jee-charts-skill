'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path');
const {render,inspect,delivery}=require('./first-draft-entry.cjs');
const table={metric:'用电量',periods:['前期','本期'],unit:'万千瓦时',comparable:true,source:'模拟计量表',partition:'exclusive-and-complete',additive:true,reported:{before:80.5,after:80.5},
 rows:[{label:'照明',before:20.4,after:24.4},{label:'制冷',before:50.1,after:45.1},{label:'其他',before:10,after:11}]};
const plan={format:'report',scope:'用电比较',title:'总量不变，制冷占比下降',changeAndMix:table,
 chapters:['change','mix'].map((id,i)=>({id,label:i?'用电结构':'用电变动',title:i?'制冷仍占一半以上':'照明等增量抵消制冷减量',blocks:[{type:'evidence',refs:[id]}]}))};
const report=x=>render({request:'不要 PPT，写一份连续分析报告',plan:{...plan,changeAndMix:x}});
const proof=report(table);a.equal(proof.route.status,'ready');a.match(proof.html,/−6\.2/);a.match(proof.html,/80.5 → 80.5/);
a.deepEqual(JSON.parse(proof.html.match(/id="data">([^<]+)<\/script>/)[1]),table);
for(const patch of [{reported:{before:81,after:81}},{reported:{before:80.5,after:81}},{comparable:false},{partition:'partial'},{additive:false},{unit:'%'},{rows:table.rows.map((r,i)=>i?r:{...r,before:null})}]){
 const r=report({...table,...patch});a.equal(r.route.status,'review');a.ok(!r.html);
}
a.equal(render({delivery:'report',plan:{...plan,chapters:[...plan.chapters].reverse()}}).route.status,'review');
for(const [request,modes] of [
 ['给年报做一张图',['figure']],['PPT改成自读报告',['report']],['自读报告和单图',['report','figure']],
 ['做报告，包含一张图',['report']],['不做看板只画一张图',['figure']],['年报提炼成单图',['figure']],
 ['会议演示，另附单图',['deck','figure']],['流程图放入月报',['diagram']],['把图表整理成周报',['report']],
 ['做一份看板',['dashboard']],['把年报做成上会讲的演示',['deck']]])a.deepEqual(delivery({request}),modes,request);
a.equal(inspect({request:'PPTX',plan}).status,'author');
a.equal(inspect({request:'写报告',plan,outputFormat:'pdf'}).status,'author');
const threshold={kind:'thresholdRun',from:'2025-12',through:'2026-02',threshold:10,title:'退订金额占比',numeratorLabel:'退订额',denominatorLabel:'收款额',sourceLabel:'模拟记录',unit:'元',groups:[{name:'线上',rows:['2025-12','2026-01','2026-02'].map((period,i)=>({period,numerator:10+i,denominator:100}))}]};
const target={kind:'target',unit:'件',orderedTime:true,rows:[{label:'本周',actual:35,target:30},{label:'下周',actual:null,target:37,status:'plan-only'}]};
for(const [chart,family] of [[threshold,'threshold-run'],[target,'target'],[{...table,question:'解释总体净变化'},'c25']]){
 const q={chart,delivery:'figure'},out=render(q);a.equal(out.route.status,'ready',JSON.stringify(out.route));
 a.equal(out.route.family,family);a.ok(out.html.includes('<html'));a.deepEqual(inspect(q),out.route);
}
const spec=JSON.parse(fs.readFileSync(p.join(__dirname,'../references/first-draft-entry.md'),'utf8').split('\x60\x60\x60json')[1].split('\x60\x60\x60')[0]);
for(const [operator,status,hit] of [['atLeast','shared',2],['greaterThan','local',1]]){
 const chart={...spec.chart,rule:{...spec.chart.rule,operator,sharedAction:'联合查{groups}'}};
 const out=render({chart});a.equal(out.route.outcome,status);a.equal(out.html.match(/data-mark="hit"/g).length,hit);a.ok(!out.route.action.includes('{groups}'));
}
for(const id of ['report','deck']){
 const spec=require(id==='report'?'../examples/professional-reports/microsoft-report.json':'../examples/evidence-deck/plan.json');
 a.equal(render({delivery:id,plan:spec}).route.status,'ready');
}
console.log('PASS change and mix, 8 stop conditions, 11 delivery intents, HTML boundary, target, threshold, C25, rate breadth and native report/deck');
