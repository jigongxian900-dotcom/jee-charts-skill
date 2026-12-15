'use strict';
// Use the two-period contract, including its decimal reconciliation and
// independent totals. Both chapters read the same audited partition.
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {route}=require('./c25-question.cjs'),{renderChapters}=require('./report-chapters.cjs'),{h}=require('./editorial-charts.cjs');
const N=v=>v.toLocaleString('zh-CN',{maximumFractionDigits:10});
const signed=n=>(n>0?'+':n<0?'−':'')+N(Math.abs(n));
const pct=v=>v>0&&v<.05?'&lt;0.1%':v<100&&v>99.95?'&gt;99.9%':v.toFixed(1)+'%';
function prepare(x){
 a.ok(x?.comparable===true&&typeof x.source==='string'&&x.source.trim(),'两期口径和来源须明确');
 const m=route({...x,question:'整体净变化如何对账？'}).model;
 a.ok(m.fair,m.why||'需核对两期独立合计');
 a.ok(m.rows.length<=6&&m.rows.every(r=>r.before>=0&&r.after>=0&&r.label.length<=8)&&m.reported.before>0&&m.reported.after>0,'需 2–6 个短名称、非负分项和正的合计');
 a.ok([...m.rows.flatMap(r=>[r.before,r.after,r.delta]),m.ga,m.lo,m.net,m.reported.before,m.reported.after].every(v=>N(v).length<=9&&Number(N(v).replaceAll(',',''))===v),'长数字请统一换算单位或采用普通报告');
 return m;
}
function bridge(m){
 const steps=m.steps.concat({label:'净变化',from:0,to:m.net,delta:m.net,total:true});
 const vals=steps.flatMap(s=>[s.from,s.to]),min=Math.min(...vals),max=Math.max(...vals),range=max-min||1;
 const pos=x=>100*(x-min)/range;
 return '<figure class="bridge"><figcaption><b>'+h(m.metric)+'变动</b><span>'+m.periods.map(h).join(' → ')+'　/　'+h(m.unit)+'</span></figcaption>'+
 '<div class="fall" style="--n:'+steps.length+';--zero:'+pos(0)+'%">'+steps.map((r,i)=>{
 const row=m.rows[i]||m.reported;
 return '<div class="change '+(r.total?'net':r.delta<0?'loss':'gain')+'" style="--start:'+pos(Math.min(r.from,r.to))+'%;--size:'+Math.abs(r.delta)/range*100+'%;--end:'+pos(r.to)+'%">'+
 '<div class="track"><i></i><strong>'+signed(r.delta)+'</strong></div><b>'+h(r.label)+'</b><small>'+N(row.before)+' → '+N(row.after)+'</small></div>';
 }).join('')+'</div></figure>';
}
function mix(m){
 const rows=[...m.rows].sort((a,b)=>b.after-a.after);
 const gaps=rows.map(r=>r.after/m.reported.after*100-r.before/m.reported.before*100);
 const span=Math.max(...gaps.map(Math.abs))||1;
 const cap=Math.max(...rows.flatMap(r=>[r.before/m.reported.before,r.after/m.reported.after]))*100;
 return '<figure class="mix"><figcaption><b>占'+h(m.metric)+'比重</b><span>'+m.periods.map((p,i)=>'<span class="legend l'+i+'">'+h(p)+'</span>').join('')+'</span><b class="gap-key">占比变化　/　百分点</b></figcaption>'+
 rows.map(r=>{
 const u=r.before/m.reported.before*100,v=r.after/m.reported.after*100,pp=v-u;
 const label=Math.abs(pp)<1e-10?'0.0':(pp<0?'−':'+')+(Math.abs(pp)<.05?'&lt;0.1':Math.abs(pp).toFixed(1));
 return '<div class="share" style="--dist:'+Math.abs(pp)/span+'"><b>'+h(r.label)+'</b><div class="rails">'+[u,v].map((s,i)=>'<div class="bar l'+i+'"><i style="width:'+s/cap*100+'%"></i><span>'+pct(s)+'</span></div>').join('')+'</div><div aria-hidden="true" class="gap-rail"><i class="'+(pp<0?'down':'up')+'" style="width:'+Math.abs(pp)/span*50+'%"></i></div><strong class="'+(pp<0?'neg':'')+'">'+label+'<small> 个百分点</small></strong></div>';
 }).join('')+'<div class="denom">分母为各期'+h(m.metric)+'总额（'+[m.reported.before,m.reported.after].map(N).join(' → ')+' '+h(m.unit)+'）。占比及其变化分别按原值计算，显示至一位小数。</div></figure>';
}
function build(p){
 const x=p.changeAndMix,m=prepare(x);
 a.ok(p.format==='report'&&p.chapters?.length===2&&p.title?.trim()&&p.scope?.trim()&&!p.figures&&!p.heroChart&&!p.operatingStory,'结构报告用两章、标题及范围，不混入其他独立图件');
 const done=[];
 const doc=renderChapters(p.chapters,[{id:'data',label:m.source,url:'#chapter-'+p.chapters[0].id}],id=>{
  a.equal(id,['change','mix'][done.length],'依次引用 change 与 mix');done.push(id);return id==='change'?bridge(m):mix(m);
 },()=>a.fail('需要附表时用常规自读报告'));
 a.ok(p.chapters.every((c,i)=>c.blocks.flatMap(b=>b.refs||[]).join()===(i?'mix':'change'))&&done.length===2,'每章需要不同主证据');
 const css=fs.readFileSync(path.join(__dirname,'../assets/change-and-mix.css'),'utf8');
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+h(p.title)+'</title><style>'+css+'</style><body><main>'+
 '<header class="mast"><b>'+h(p.scope)+'</b>'+doc.nav+'</header><h1>'+h(p.title)+'</h1>'+doc.sections+'</main></body></html>';
}
module.exports={build,prepare};
