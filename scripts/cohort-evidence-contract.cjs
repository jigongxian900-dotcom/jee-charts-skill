'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const validText=v=>typeof v==='string'&&v.trim().length>0;
const windows=['prior','current'];
const count=(a,k)=>a.filter(r=>r[k]!==null).length;
function checkDay(v){
 const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v||'');assert.ok(m,'日期应为 YYYY-MM-DD');const u=Date.parse(v+'T00:00:00Z');assert.ok(Number.isFinite(u)&&new Date(u).toISOString().slice(0,10)===v,'无效日期');return u;
}
function read(input){
 assert.ok(input&&validText(input.source)&&validText(input.brand)&&Array.isArray(input.windows)&&input.windows.length===2,'明确来源、品牌和两期口径');
 const [prev,now]=input.windows;assert.deepEqual(input.windows.map(w=>w.id),windows);
 for(const w of input.windows){assert.ok(validText(w.label)&&Number.isSafeInteger(w.days)&&w.days>0,'有效区间');assert.equal((checkDay(w.dateTo)-checkDay(w.dateFrom))/86400000+1,w.days,'区间与标注天数冲突');}
 assert.equal(prev.days,now.days,'不可比窗口：天数不同');assert.ok(checkDay(prev.dateTo)<checkDay(now.dateFrom),'区间重叠或次序错误');
 assert.ok(Array.isArray(input.stores)&&input.stores.length,'门店清单为空');const seen=new Set(), cohorts=new Set(['fixed','entry','exit','partial']);
 for(const r of input.stores){
   assert.ok(validText(r.id)&&validText(r.region)&&!seen.has(r.id)&&cohorts.has(r.cohort),'门店身份缺失、重复或未知');seen.add(r.id);
   for(const k of windows){const x=r[k];assert.ok(x===null||x&&Number.isSafeInteger(x.days)&&x.days>0&&x.days<=prev.days&&Number.isSafeInteger(x.revenue)&&x.revenue>=0,'未知/缺报不可默认为 0 或不经营');}
   if(r.cohort==='fixed')assert.ok(r.prior?.days===prev.days&&r.current?.days===now.days,'固定店必须两窗完整且同一ID');
   if(r.cohort==='entry')assert.ok(r.prior===null&&r.current!==null,'进入身份与两期在营冲突');
   if(r.cohort==='exit')assert.ok(r.current===null&&r.prior!==null,'退出身份与两期在营冲突');
   if(r.cohort==='partial')assert.ok(r.prior&&r.current&&(r.prior.days<prev.days||r.current.days<now.days),'非完整两期样本必须标明');
 }
 assert.ok(input.stores.some(r=>r.cohort==='fixed'),'缺固定样本：不发布固定店判断');
 const base=[...input.stores].sort((a,b)=>a.id.localeCompare(b.id));return {base,windows:input.windows,notes:input.notes||[],brand:input.brand,source:input.source};
}
function amount(rs,k){const days=rs.reduce((a,r)=>a+(r[k]?.days??0),0),revenue=rs.reduce((a,r)=>a+(r[k]?.revenue??0),0);assert.ok(Number.isSafeInteger(days)&&Number.isSafeInteger(revenue),'unsafe total');return {days,revenue,active:count(rs,k),daily:days?revenue/days:null};}
function pair(rs){const p=amount(rs,'prior'),c=amount(rs,'current');return {p,c,delta:c.revenue-p.revenue,growth:p.revenue?c.revenue/p.revenue-1:null,dailyGrowth:p.daily&&c.daily!==null?c.daily/p.daily-1:null};}
function make(input){
 const v=read(input), rows=v.base, fixed=rows.filter(r=>r.cohort==='fixed'),total=pair(rows);
 const groups=['fixed','entry','exit','partial'].map(key=>({key,...pair(rows.filter(r=>r.cohort===key))}));
 const regs=[...new Set(rows.map(r=>r.region))].map(label=>{const rs=rows.filter(r=>r.region===label);return {label,all:pair(rs),fixed:pair(rs.filter(r=>r.cohort==='fixed'))};});
 assert.equal(total.delta,groups.reduce((a,g)=>a+g.delta,0),'金额构成未对账');assert.equal(total.delta,regs.reduce((a,g)=>a+g.all.delta,0),'区域金额未对账');
 const [same,entry,exit,partial]=groups;
 const facts=new Map();
 const reg=(id,value,unit,from)=>{assert.ok(!facts.has(id),'duplicate claim');facts.set(id,{value,unit,from});};
 const put=(id,x,from)=>{for(const [k,n] of [['prior',x.p],['current',x.c]])for(const [q,u] of [['revenue','yuan'],['days','count'],['active','count'],['daily','daily']])reg(id+'.'+k+'.'+q,n[q],u,from);
 for(const [q,u] of [['delta','yuan'],['growth','pct'],['dailyGrowth','pct']])reg(id+'.'+q,x[q],u,from);};
 put('network',total,'1');groups.forEach(x=>put('cohort.'+x.key,x,x.key==='fixed'?'1':'2'));regs.forEach(x=>{put('region.'+x.label+'.network',x.all,'3');put('region.'+x.label+'.fixed',x.fixed,'3');});
 reg('network.maxRegionDelta',Math.max(...regs.map(q=>q.all.delta)),'yuan','3');reg('fixed.minRegionDelta',Math.min(...regs.map(q=>q.fixed.delta)),'yuan','3');reg('entry.daysShare',total.c.days?entry.c.days/total.c.days:null,'pct','4');reg('entry.revenueShare',total.c.revenue?entry.c.revenue/total.c.revenue:null,'pct','4');
 const hash=crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
 return {...v,total,groups,regs,same,entry,exit,partial,facts,hash};
}
const num=(v,d=0)=>Number(v).toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d});
function format(x,signed=false){if(x.value===null)return '不适用';const prefix=signed?(x.value<0?'−':x.value>0?'+':''):'';const n=signed?Math.abs(x.value):x.value;
 if(x.unit==='yuan')return prefix+num(n/1e4,2)+' 万元';if(x.unit==='pct')return prefix+num(n*100,2)+'%';return prefix+num(n)+(x.unit==='daily'?' 元/店日':'');}
function requireClaim(l,a){const lft=l.facts.get(a.left),r=typeof a.right==='number'?{value:a.right,unit:lft?.unit}:l.facts.get(a.right);
 assert.ok(lft&&r&&lft.value!==null&&r.value!==null&&lft.unit===r.unit,'结论没有同单位可用证据：'+a.left);assert.ok(['>','<','='].includes(a.op),'未知比较');
 assert.ok(a.op==='>'?lft.value>r.value:a.op==='<'?lft.value<r.value:lft.value===r.value,'数据变化导致结论不再成立：'+a.left+' '+a.op+' '+a.right);}
function bind(l,str,escape){assert.ok(typeof str==='string','text expected');
 const out=escape(str).replace(/\{\{([^\s{}]+?)(:s)?\}\}/g,(_,id,sign)=>{const f=l.facts.get(id);assert.ok(f,'未知证据 '+id);return '<span data-fact="'+escape(id)+'">'+escape(format(f,!!sign))+'</span>';});
 assert.ok(!out.includes('{{')&&!out.includes('}}'),'存在未闭合指标占位');return out;}
module.exports={make,read,pair,format,requireClaim,bind};
