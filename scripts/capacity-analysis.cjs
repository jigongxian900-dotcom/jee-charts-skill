'use strict';
// Two reconciled periods. No inference of demand or choice of experiment from a ranking.
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {prepare}=require('./change-and-mix.cjs'),{renderChapters}=require('./report-chapters.cjs'),{h}=require('./editorial-charts.cjs');
const pair=f=>[f(0),f(1)];
const N=(v,d=2)=>v.toLocaleString('zh-CN',{maximumFractionDigits:d}),signed=v=>(v<0?'−':v>0?'+':'')+N(Math.abs(v));
const percent=v=>(100*v).toFixed(1)+'%';
const phrase=v=>typeof v==='string'&&v.trim().length>0;
const count=v=>Number.isSafeInteger(v)&&v>0;
function model(x){
 const base=prepare(x),{labels,focus,currencyFactor,trial}=x;
 a.ok(['events','sold','capacity','group','price','use','currency','unit'].every(k=>phrase(labels?.[k])),'需核实数量、容量、计价及利用率名称');
 a.ok(Number.isFinite(currencyFactor)&&currencyFactor>0,'给出收入单位到单价货币的换算倍数');
 a.ok(trial&&count(trial.first)&&count(trial.budget)&&trial.first<=trial.budget&&phrase(trial.unit),'试验规模必须在可用总量内');
 const rows=base.rows;
 a.ok(rows.every(r=>['events','sold','capacity'].every(k=>Array.isArray(r[k])&&r[k].length===2&&r[k].every(count))&&r.sold.every((v,i)=>v<=r.capacity[i])),'需要每组两期正整数次数、容量和已用量，已用量不可超过容量');
 const target=rows.find(r=>r.label===focus);
 a.ok(target,'试验对象必须是已核实的分组');
 const totals={label:'合计',...base.reported};
 for(const k of ['events','capacity','sold']){
  totals[k]=pair(i=>rows.reduce((s,r)=>s+r[k][i],0));
  a.ok(totals[k].every(count),'合计超出整数范围');
 }
 for(const row of rows.concat(totals)){
  row.use=pair(i=>row.sold[i]/row.capacity[i]);
  row.prices=pair(i=>[row.before,row.after][i]*currencyFactor/row.sold[i]);
  a.ok(row.prices.every(Number.isFinite),'单价超出显示范围');
 }
 const first=target.before/target.events[0],last=target.after/target.events[1];
 const quantity=(target.events[1]-target.events[0])*first,productivity=target.delta-quantity;
 return {...base,totals,labels,target,trial,first,last,quantity,productivity};
}
const ranked=m=>[...m.rows].sort((a,b)=>b.after-a.after);
function changes(m){
 const list=ranked(m);
 const max=Math.max(...list.map(d=>d.after)),positive=Math.max(0,...list.map(d=>d.delta)),negative=Math.max(0,...list.map(d=>-d.delta));
 const span=(positive+negative)||1,z=negative/span*100;
 const title=h(m.metric),unit=h(m.unit),periods=m.periods.map(h).join(' → ');
 return `<figure class="income"><figcaption><b>${title}　/　${unit}</b><span>${periods}</span></figcaption>
 <div class="income-head"><span>${h(m.labels.group)}</span><span>两期原值</span><span class="domain">本期规模 <i>0 – ${N(max)}</i></span><span><span style="position:absolute;left:${z>50?0:48}%">增减至 ${z>50?"−"+N(negative):"+"+N(positive)}</span><span class="zero-label">0</span></span><span>净变化</span></div>
 ${list.map(d=>`<div class="income-row" style="--start:${z}%">
 <b>${h(d.label)}</b><div class="money">${N(d.before)} <i>→</i> <strong>${N(d.after)}</strong></div>
 <div class="amount"><i style="width:${d.after/max*100}%"></i></div>
 <div class="shift"><i class="${d.delta<0?'neg':'pos'}" style="left:${Math.min(z,z+d.delta/span*100)}%;width:${Math.abs(d.delta)/span*100}%"></i></div>
 <strong class="${d.delta<0?'neg':'pos'}">${signed(d.delta)}</strong></div>`).join('')}
 <div class="reconcile"><b>合计</b><span>${N(m.reported.before)} → ${N(m.reported.after)}</span><span>增收 ${N(m.ga)}　−　减收 ${N(Math.abs(m.lo))}</span><b>${signed(m.net)}</b></div></figure>`.replace('class="zero-label"',`class="zero-label" style="left:${z}%"`);
}
// Update total event count, group weights, capacity per event, utilization, then price.
// Every intermediate value is an arithmetic scenario, never a causal estimate.
function bridgeModel(m){
 const {totals:t,rows}=m;
 const sum=fn=>rows.reduce((v,r)=>v+fn(r),0);
 const mix={events:t.events[1],
  capacity:sum(r=>r.capacity[0]*r.events[1]/r.events[0]),
  sold:sum(r=>r.sold[0]*r.events[1]/r.events[0]),
  money:sum(r=>r.before*r.events[1]/r.events[0])};
 const steps=[[m.labels.events+'总量',t.before*t.events[1]/t.events[0]],[m.labels.group+'组合',mix.money]];
 const changed=rows.some(r=>BigInt(r.capacity[0])*BigInt(r.events[1])!==BigInt(r.capacity[1])*BigInt(r.events[0]));
 if(changed)steps.push(['单'+m.trial.unit+'容量',sum(r=>r.before*r.capacity[1]/r.capacity[0])]);
 steps.push([m.labels.use,sum(r=>r.before*r.sold[1]/r.sold[0])],[m.labels.price,t.after]);
 const stages=steps.map(([name,total],i)=>{
  const start=i?steps[i-1][1]:t.before;
  return {name,start,total,delta:total-start};
 });
 const perUnit=[t.sold[0]/t.events[0],mix.sold/mix.events,t.sold[1]/t.events[1]];
 const perAmount=[t.before/t.events[0],mix.money/mix.events,t.after/t.events[1]];
 return {stages,perUnit,perAmount,mix,changed};
}
function decomposition(m){
 const {totals:t,trial:u,labels:l}=m;
 const {stages,perUnit,perAmount,mix,changed}=bridgeModel(m);
 const low=Math.min(t.before,...stages.map(s=>s.total)),high=Math.max(t.before,...stages.map(s=>s.total));
 const pos=v=>100*(v-low)/(high-low||1);
 const fixed=(v,d=2)=>v.toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d});
 const mark=v=>Math.abs(v)>0&&Math.abs(v)<.005?(v<0?'−':'＋')+'&lt;0.01':(v<0?'−':v>0?'+':'')+fixed(Math.abs(v));
 const header=['上期实际','仅换排期','本期实际'];
 const line=(label,series,format,feature=false)=>`<div class="scenario-row${feature?' accent':''}"><b>${h(label)}</b>${series.map(v=>`<span>${format(v)}</span>`).join('')}</div>`;
 const matrix=line('',header,h)+line(l.events,[t.events[0],mix.events,t.events[1]],v=>N(v))+
 line(l.sold,[t.sold[0],mix.sold,t.sold[1]],v=>N(v))+
 line('每'+u.unit+'（'+l.unit+'）',perUnit,v=>fixed(v),true)+
 line(m.metric,[t.before,mix.money,t.after],v=>N(v))+
 line('每'+u.unit+'（'+m.unit+'）',perAmount,v=>fixed(v,3));
 const effect=(name,v)=>`<div><span>${h(name)}</span><strong>${mark(v)}</strong> ${h(l.unit)}</div>`;
 const book=stages.map(s=>`<div class="bridge-step"><span>${h(s.name)}</span><b class="${s.delta<0?'neg':'pos'}">${mark(s.delta)}</b>
 <div class="water-step" style="--from:${pos(Math.min(s.start,s.total))}%;--to:${pos(s.total)}%;--extent:${Math.abs(pos(s.total)-pos(s.start))}%">
 <i class="${s.delta<0?'neg':'pos'}"></i></div><strong>${N(s.total)}</strong></div>`).join('');
 return `<div class="scenario">
 <div><h3>每${h(u.unit)}${h(l.sold)}　<span>金额单位为${h(m.unit)}</span></h3>
 <div class="scenario-table">${matrix}</div>
 <div class="effects-line">${effect(l.group+'组合',perUnit[1]-perUnit[0])}${effect('各'+l.group+'内变化',perUnit[2]-perUnit[1])}</div>
 <p>中列用本期${h(l.events)}乘各${h(l.group)}上期每${h(u.unit)}的${h(l.sold)}和收入。<br>中列减左列看组合，右列减中列看各${h(l.group)}内变化。</p></div>
 <div><h3>${h(m.metric)}变动　<span>${N(t.before)} → ${N(t.after)} ${h(m.unit)}</span></h3>
 <div class="waterfall" style="--base:${pos(t.before)}%"><div class="bridge-step"><span>依次替换</span><span>增减</span><span>相对上期</span><span>替换后合计</span></div>
 ${book}<div class="bridge-step total"><b>合计</b><b>${mark(m.net)}</b><span></span><b>${N(t.after)}</b></div></div>
 <p>从上期起逐行换成本期值，右列为每一步的合计。<br>替换顺序会影响分项金额。${changed?'':'各'+h(l.group)+'的每'+h(u.unit)+'容量不变。'}</p></div>
 </div>`;
}

function capacity(m,definition){
 const {labels:l,totals:t}=m;
 const width=Math.max(...t.capacity);
 const keys=['events','capacity','sold','use','prices'];
 const names=keys.map(k=>h(k==='prices'?l.price+'（'+l.currency+'）':l[k]));
 const table=`<div class="ledger" role="table" aria-label="两期原始业务量与计算结果">
 <div role="row" class="top"><b role="columnheader">${h(l.group)}</b>${names.map(k=>`<span role="columnheader">${k}</span>`).join('')}</div>
 ${ranked(m).concat(t).map(d=>`<div role="row" class="${d===m.target?'featured':''}"><b role="rowheader">${h(d.label)}</b>${keys.map((k,i)=>`<span role="cell"><small>${names[i]}</small><span>${d[k].map(v=>k==='use'?percent(v):N(v)).join(' <i>→</i> ')}</span></span>`).join('')}</div>`).join('')}</div>`;
 return `<figure class="capacity">${decomposition(m)}<figcaption><b>${h(l.capacity)}　/　${h(l.sold)}与${h(l.unused||'未售')}</b><span>${h(l.use)}变化　<strong>${signed(100*(t.use[1]-t.use[0]))} 个百分点</strong></span></figcaption>
 ${m.periods.map((v,i)=>`<div class="util"><b>${h(v)}<small>${N(t.capacity[i])} 合计</small></b>
 <div class="track"><div style="width:${100*t.capacity[i]/width}%"><div class="used" style="width:${100*t.use[i]}%"></div></div>
 <div class="util-numbers" style="--proportion:${100*t.capacity[i]/width}%"><span>${h(l.sold)} ${N(t.sold[i])}</span><span>${h(l.unused||'未售')} ${N(t.capacity[i]-t.sold[i])}</span></div></div>
 <strong>${percent(t.use[i])}</strong></div>`).join('')}
 <p class="key">${m.periods.map(h).join(' → ')}　·　${h(definition)}</p>
 ${table}</figure>`;
}
function experiment(m){
 const {target:d,trial:t,labels:l,quantity:q,productivity:u}=m,unit=h(m.unit);
 const scale=Math.abs(q)+Math.abs(u);
 const parts=[q,u].map((v,i)=>`<div><b>${signed(v)} <small>${unit}</small></b><span>${i?'单'+h(t.unit)+'收入变化':h(l.events)+'变化'}</span></div>`).join('');
 return `<figure class="trial">
 <div class="split"><div><b>${h(d.label)}　/　${h(m.metric)} ${signed(d.delta)} ${unit}</b>
 <div class="effects">${parts}</div>
 ${scale&&q>=0&&u>=0?`<div class="split-bar"><i style="width:${100*q/scale}%"></i></div>`:''}
 <p>先按上期单${h(t.unit)}收入计算${h(l.events)}增减，再计单${h(t.unit)}收入的变化。<br>（${N(d.events[1])} − ${N(d.events[0])}）× ${N(m.first)} ＋ ${N(d.events[1])} ×（${N(m.last)} − ${N(m.first)}）≈ ${N(d.delta)} ${unit}</p></div>
 <div class="allocation"><b>试验建议　/　可用 ${N(t.budget)} ${h(t.unit)}</b><div class="effects"><div><b>${N(t.first)} <small>${h(t.unit)}</small></b><span>首轮</span></div><div><b>${N(t.budget-t.first)} <small>${h(t.unit)}</small></b><span>暂留</span></div></div>
 ${t.budget<=24?`<div class="slots" aria-hidden="true">${Array.from({length:t.budget},(_,i)=>`<i class="${i<t.first?'first':''}"></i>`).join('')}</div>`:''}
 </div></div></figure>`;
}
// Equal size marks, one whole mark per percentage point. The partial mark
// shows the exact remainder. No conversion to a real seat assignment.
function seating(m){
 const {totals:t,labels:l}=m,extent=t.use[1]*100;
 const chairs=Array.from({length:100},(_,i)=>{
  const row=Math.floor(i/20),idx=i%20;
  const active=Math.min(1,Math.max(0,extent-i));
  const x=(idx-9.5)*(18+row*1.18),u=(idx-9.5)/9.5;
  const y=64+row*27-37*u*u,theta=-u*(20-row*.8);
  const body='<path d="M-7 2V-4Q-7-8-3-8H3Q7-8 7-4V2Z"/><rect x="-7.5" y="3.6" width="15" height="3.5" rx="1.3"/>';
  const partial=active>0&&active<1;
  return `<g class="chair" data-fill="${active}" transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${theta.toFixed(2)})">
  <g fill="${active===1?'#ffba68':'#794644'}">${body}</g>
  ${partial?`<clipPath id="seat-part"><rect x="-7.5" y="-10" width="${15*active}" height="20"/></clipPath><g fill="#ffba68" clip-path="url(#seat-part)">${body}</g>`:''}</g>`;
 }).join('');
 return `<figure class="auditorium"><svg viewBox="-245 0 490 186" aria-hidden="true">${chairs}</svg>
 <figcaption><strong>${percent(t.use[1])}</strong><span><b>${h(l.use)}　</b>上期 ${percent(t.use[0])}<small>每席代表 1 个百分点，亮色按比例填充</small></span></figcaption></figure>`;
}
function build(plan){
 const x=plan.capacityAnalysis,m=model(x);
 a.ok(x.visualCue===undefined||x.visualCue==="auditorium","容量分析只接受可核实的座位图或常规版");
 a.ok(plan.format==='report'&&plan.chapters?.length===3&&[plan.title,plan.scope,plan.lead,plan.limitation,plan.definition].every(phrase)&&!plan.figures&&!plan.changeAndMix&&!plan.operatingStory&&!plan.heroChart,'供给与使用分析需要三章、判断、口径和试验限制');
 const auditorium=x.visualCue==='auditorium';
 const modules={change:changes,capacity:m=>capacity(m,plan.definition),trial:experiment};
 a.ok(plan.chapters.every((c,i)=>c.blocks?.length>=2&&c.blocks[0].type==='evidence'&&c.blocks[0].refs?.join(',')===Object.keys(modules)[i]&&c.blocks.slice(1).every(b=>b.type==='text')),'请依次给出 change、capacity、trial 各一份证据与解释');
 const doc=renderChapters(plan.chapters,[{id:'book',label:x.source,url:'#chapter-'+plan.chapters[0].id}],id=>modules[id](m));
 const css=fs.readFileSync(path.join(__dirname,'../assets/capacity-analysis.css'),'utf8');
 const growth=100*m.net/m.reported.before;
 const digits=N(m.reported.after).length;
 const type=digits>5?`@media(min-width:851px){.read b{white-space:nowrap;font-size:min(${30/digits}vw,${388/digits}px)}}`:'';
 const prose=plan.chapters.some((c,i)=>i>0&&c.blocks.length===2)?'.doc-chapter .doc-prose:nth-child(3):last-child{grid-column:1/-1}':'';

 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${h(plan.title)}</title><style>${css}${type}${prose}</style></head><body>
 <header class="opening${auditorium?" stage":""}"><div class="bound">
 <div class="mast"><b>${h(plan.scope)}</b><span>${m.periods.map(h).join('　→　')}</span>${doc.nav}</div>
 <div class="lead"><div>${auditorium?`<div class="gross">${h(m.metric)}　<strong>${N(m.reported.after)} ${h(m.unit)}</strong>　上期 ${N(m.reported.before)}　${signed(growth)}%</div>`:""}<h1>${plan.title.split(/(?<=，)/u).map(chunk=>`<span>${h(chunk)}</span>`).join("")}</h1><p>${h(plan.lead)}</p></div>
 ${auditorium?seating(m):`<div class="read"><span>${h(m.metric)} / ${h(m.unit)}</span><b>${N(m.reported.after)}</b><span>上期 ${N(m.reported.before)}　<em>${signed(growth)}%</em></span></div>`}</div></div></header>
 <main class="bound">${doc.sections.replace('<section class="doc-credits"',()=>`<div class="notes"><p>${h(plan.limitation)}</p></div><section class="doc-credits"`)}</main></body></html>`;
}
module.exports={model,build,bridgeModel};
