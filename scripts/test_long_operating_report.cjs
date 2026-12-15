'use strict';
const assert=require('node:assert/strict');
const {ledger,render}=require('./render_long_operating_report.cjs');
const caseData={brand:'测试品牌',source:'模拟',scope:'二月二组',rows:[
{region:'南',month:'2026-01',planDays:10,actualDays:8,planRevenue:10000,actualRevenue:8800},
{region:'南',month:'2026-02',planDays:10,actualDays:12,planRevenue:10000,actualRevenue:13200},
{region:'北',month:'2026-01',planDays:10,actualDays:10,planRevenue:20000,actualRevenue:17000},
{region:'北',month:'2026-02',planDays:10,actualDays:0,planRevenue:20000,actualRevenue:0}]};
const m=ledger(caseData);assert.equal(m.total.ex,-20000);assert.equal(m.total.ef,-1000);assert.equal(m.total.d,-21000);assert.equal(m.total.aa,1300);
const omitted=structuredClone(caseData);omitted.rows.pop();assert.throws(()=>ledger(omitted),/缺失/);const bad=structuredClone(caseData);bad.rows[3].actualRevenue=1;assert.throws(()=>ledger(bad),/不一致/);
const secs=Array.from({length:6},(_,i)=>({id:'c'+i,label:'标签',title:'标题',before:['段落'],after:[],chart:i===5?'append':i===4?'actions':i===3?'bridge':i===2?'regions':i===1?'trend':''}));
const markup=render(caseData,{title:'测试',deck:'摘要',sections:secs,actions:[]});
assert.match(markup,/id="month"/);assert.match(markup,/店日项/);assert.match(markup,/数据缺失|口径保持|正文仍为/);assert.match(markup,/当前显示全部 4 条明细/);assert.equal(m.regions[1].a,10);console.log('Exact 区×月 attribution, zero days, missing rejection, dynamic filters');
