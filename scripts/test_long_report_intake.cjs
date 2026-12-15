const a=require('node:assert/strict'),m=require('./render_long_operating_report.cjs');
a.throws(()=>m.ledger({rows:[]}),/至少/);
const data={scope:'模拟',brand:'测试',source:'fixture',rows:[{month:'2026-01',region:'全部',planDays:1,actualDays:1,planRevenue:0,actualRevenue:1000}]};
const bad=structuredClone(data);bad.rows[0].month='2026-99';a.throws(()=>m.ledger(bad),/期间/);
const doc={title:'测试',deck:'摘要',sections:Array.from({length:6},(_,i)=>({id:'item-'+i,label:'标题',title:'判断',chart:'',before:[],after:[]})),actions:[]};
const html=m.render(data,doc);a.match(html,/同期达成<\/dt><dd>无有效目标/);a.ok(!html.includes('同期达成</dt><dd>0.0%'));console.log('Missing input, invalid calendar and zero target verified');
const requested=structuredClone(doc);requested.sections[0].chart='bridge';a.throws(()=>m.render(data,requested),/至少两个期间/);
