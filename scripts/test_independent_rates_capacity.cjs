'use strict';
const a=require('node:assert/strict');
const {render}=require('./first-draft-entry.cjs'),rate=require('./rate-breadth.cjs'),{model,bridgeModel}=require('./capacity-analysis.cjs');
const chart={kind:'rateBreadth',metric:'完好率',periods:['前期','本期'],groupLabel:'库区',countLabel:'完好件数 / 检查件数',source:'模拟抽检',completePartition:true,comparable:true,
 groups:[['一号',45,50,88,100],['二号',18,20,17,20],['三号',38,40,100,100]].map(([name,n,d,u,v])=>({name,before:{count:n,total:d},after:{count:u,total:v}})),
 rule:{independent:true,direction:'decrease',operator:'atLeast',thresholdPp:'2',triggerLabel:'复查',localAction:'复查{groups}',noAction:'按期检查'}};
const page=x=>render({delivery:'figure',chart:x});
a.equal(page(chart).route.action,'复查二号、一号');
a.deepEqual(rate.model(chart).overall,[{count:101n,total:110n},{count:205n,total:220n}]);
a.match(page(chart).html,/等于门槛/);
const exclude={...chart,rule:{...chart.rule,operator:'greaterThan'}};
a.equal(page(exclude).route.action,'复查二号');
a.match(page(exclude).html,/按期检查<em>等于门槛/);
const swapped=structuredClone(chart);
[swapped.groups[0].after.total,swapped.groups[2].before.total]=[110,50];
a.equal(page(swapped).route.action,'复查一号、二号');
const switchBase=structuredClone(chart);
[switchBase.groups[1].before.total,switchBase.groups[0].before.total]=[50,20];
a.equal(page(switchBase).route.status,'review'); // count greater than denominator
const valid=structuredClone(chart);
valid.groups[1].after.count=18;
[valid.groups[1].after.total,valid.groups[2].after.total]=[100,20];
valid.groups[2].after.count=19;
a.equal(page(valid).route.action,'复查二号、一号');
for(const bad of [null,{count:0,total:0}]){
 const cut=structuredClone(chart);cut.groups[0].after=bad;
 a.equal(page(cut).route.action,'复查二号');
 a.equal(rate.model(cut).overall,null);a.match(page(cut).html,/data-hit="unknown"/);
 a.doesNotMatch(page(cut).html,/<aside>/);
}
a.equal(page({...chart,rule:{...chart.rule,minGroups:2}}).route.status,'review');
const cap={metric:'实收收入',unit:'元',periods:['去年','今年'],source:'模拟体验课记录',reported:{before:1000,after:1020},comparable:true,additive:true,partition:'exclusive-and-complete',
 labels:{group:'工作室',capacity:'可约名额',sold:'已约名额',events:'课次',use:'预约率',price:'每人次收入',currency:'元',unit:'人次'},currencyFactor:1,focus:'陶艺',trial:{budget:8,first:3,unit:'节'},
 rows:[{label:'版画',before:800,after:750,events:[10,10],capacity:[90,90],sold:[80,75]},{label:'陶艺',before:200,after:270,events:[4,6],capacity:[40,60],sold:[20,30]}]};
const plan={format:'report',scope:'工坊',title:'陶艺收入增幅更大',lead:'先核实供给与使用情况。',definition:'按期汇总。',limitation:'成本待核。',chapters:['change','capacity','trial'].map((id,i)=>({id,label:id,title:['收入','预约','试验'][i],blocks:[{type:'evidence',refs:[id]},{type:'text',paragraphs:['模拟案例。']}]}))};
const report=x=>render({delivery:'report',plan:{...plan,capacityAnalysis:x}});
a.equal(report(cap).route.status,'ready');a.equal(model(cap).quantity,100);a.equal(model(cap).productivity,-30);
a.equal(model(cap).net,20);a.equal(model(cap).totals.use[1],.7);
a.match(report(cap).html,/−30 /);
const bridge=bridgeModel(model(cap));
a.deepEqual(bridge.mix,{events:16,sold:110,capacity:150,money:1100});
a.deepEqual(bridge.perUnit,[100/14,110/16,105/16]);
a.deepEqual(bridge.perAmount,[1000/14,1100/16,1020/16]);
a.deepEqual(bridge.stages.map(d=>d.total),[1000*16/14,1100,1050,1020]);
a.equal(bridge.stages.reduce((v,d)=>v+d.delta,0),20);
a.match(report(cap).html,/替换顺序会影响分项金额/);
const adjusted=structuredClone(cap);
adjusted.rows[1].capacity[1]=48;
const split=bridgeModel(model(adjusted));
a.ok(split.changed);
a.deepEqual(split.stages.map(d=>d.total),[1000*16/14,1100,1040,1050,1020]);
a.deepEqual(split.stages.slice(2).map(d=>d.delta),[-60,10,-30]);
const fixed=structuredClone(cap);
fixed.reported.after=fixed.reported.before;
for(const row of fixed.rows){
 row.after=row.before;
 for(const key of ['sold','events','capacity'])row[key][1]=row[key][0];
}
a.ok(bridgeModel(model(fixed)).stages.every(d=>d.delta===0));
a.doesNotMatch(report(fixed).html,/NaN|Infinity/);
for(const bad of [{trial:{...cap.trial,first:10}},{reported:{before:900,after:920}},{reported:{before:1000,after:1021}},{focus:'未知'},{currencyFactor:0},{partition:'partial'},{additive:false},{comparable:false},...['capacity','sold','events'].map(key=>({rows:[{...cap.rows[0],[key]:[0,0]},cap.rows[1]]} ) ),{rows:[{...cap.rows[0],sold:[100,100]},cap.rows[1]]}]){
 const out=report({...cap,...bad});a.equal(out.route.status,'review');a.ok(!out.html);
}
const months={kind:'thresholdRun',from:'2025-12',through:'2026-02',threshold:10,title:'退款率',numeratorLabel:'退款',denominatorLabel:'结算',unit:'元',sourceLabel:'模拟结算',groups:[{name:'网店',rows:['2025-12','2026-02'].map(period=>({period,numerator:11,denominator:100}))}]};
a.equal(page(months).route.outcomes[0].status,'unverified');
months.groups[0].rows.push({period:'2026-01',numerator:10,denominator:100});a.equal(page(months).route.outcomes[0].status,'not-triggered');
months.groups[0].rows[2].numerator=11;a.equal(page(months).route.outcomes[0].status,'triggered');
// Verify the generated evidence, including fallback when a result is unknown.
const junction={...chart,visualCue:'junction'};
const splitPage=page(junction).html;
a.equal((splitPage.match(/<path d="M0 /g)||[]).length,chart.groups.length);
a.equal((splitPage.match(/stroke="#ff632b"/g)||[]).length,2);
a.equal((page({...exclude,visualCue:'junction'}).html.match(/stroke="#ff632b"/g)||[]).length,1);
a.doesNotMatch(page(chart).html,/<svg class="junction"/);
// All rings must remain visible, including when every group meets the rule.
for(const n of [2,5,6,8,12]){
 const groups=Array.from({length:n},(_,i)=>({...chart.groups[1],name:'组'+i}));
 const out=page({...junction,groups}).html;
 const rings=[...out.matchAll(/<circle cx="97" cy="([0-9.-]+)" r="([0-9.]+)"/g)];
 a.equal(rings.length,n*2);
 for(const [,y,r] of rings)a.ok(+y-r>=0 && +y+(+r)<=117);
}
const partial=structuredClone(junction);partial.groups[1].before=null;
a.doesNotMatch(page(partial).html,/<svg class="junction"/);
a.equal(page({...chart,visualCue:'unknown'}).route.status,'review');
const seats=x=>[...report({...x,visualCue:'auditorium'}).html.matchAll(/data-fill="([0-9.eE+-]+)"/g)].map(m=>Number(m[1]));
a.doesNotMatch(report(cap).html,/<g class="chair"/);
a.equal(report({...cap,visualCue:'unknown'}).route.status,'review');
const uneven=structuredClone(cap);uneven.rows[0].sold[1]=74;
for(const [input,target] of [[cap,70],[uneven,10400/150],[adjusted,10500/138]]){
 const marks=seats(input);
 a.equal(marks.length,100);a.ok(marks.every(v=>v>=0&&v<=1));
 a.ok(marks.filter(v=>v>0&&v<1).length<=1);
 a.ok(Math.abs(marks.reduce((x,y)=>x+y)-target)<1e-10);
}
console.log('PASS countable groups, optional visual cues, fallback and fractional use');
console.log('PASS independent thresholds, signed changes, equal edge, weighted totals, denominator checks, unknowns, capacity checks, 12 stop cases, calendar gaps, weighted scenarios and 4/5-stage bridges');
