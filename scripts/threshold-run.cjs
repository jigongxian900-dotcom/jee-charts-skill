'use strict';
const fs=require('node:fs'),p=require('node:path'),assert=require('node:assert/strict');
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mIndex=s=>{const m=String(s).match(/^(\d{4})-(0[1-9]|1[0-2])$/);assert.ok(m&&Number(m[1])>=1900&&Number(m[1])<=2199,'月份须为 YYYY-MM');return Number(m[1])*12+Number(m[2])-1;};
const iso=i=>Math.floor(i/12)+'-'+String(i%12+1).padStart(2,'0');
const month=i=>(i%12+1)+'月';
const E=1000000n;
function decimal(x){
 const m=String(x).match(/^(\d{1,12})(?:\.(\d{1,6}))?$/);
 assert.ok(m,'金额与阈值须为非负十进制数，最多六位小数；缺报用 null');
 return BigInt(m[1])*E+BigInt((m[2]??'').padEnd(6,'0'));
}
const short=(s,n)=>typeof s==='string'&&s.trim().length>0&&[...s].length<=n;
function model(q){
 const from=mIndex(q.from), end=mIndex(q.through), periods=end-from+1;
 assert.ok(periods>=3&&periods<=8,'图面支持连续 3–8 个自然月');
 assert.ok(short(q.title,50)&&short(q.numeratorLabel,12)&&short(q.denominatorLabel,12)&&short(q.unit,8)&&short(q.sourceLabel,150),'必须给出指标、单位和来源');
 assert.ok(q.ruleAction===undefined||short(q.ruleAction,16),'规则处置过长');
 assert.ok(Array.isArray(q.groups)&&q.groups.length>=1&&q.groups.length<=3,'支持 1–3 个可比组');
 const count=q.consecutive??2; assert.ok(Number.isInteger(count)&&count>=2&&count<=periods,'连续期数超出范围');
 const threshold=decimal(q.threshold);assert.ok(threshold>0n&&threshold<=100n*E,'阈值须在 0–100%');
 const groups=new Set();
 const entities=q.groups.map(g=>{
  assert.ok(short(g.name,8)&&!groups.has(g.name)&&Array.isArray(g.rows),'分组名称需要短且不重复');groups.add(g.name);
  const seen=new Map();
  for(const row of g.rows){
   const j=mIndex(row.period);assert.ok(j>=from&&j<=end&&!seen.has(j),'月份重复或不在范围');
   assert.ok(row.unit===undefined||row.unit===q.unit,'混用单位');
   const n=row.numerator===null?null:decimal(row.numerator),d=row.denominator===null?null:decimal(row.denominator);
   let state='missing',rate=null,rank=null;
   if(n!==null&&d!==null&&d!==0n){
    const c=n*100n*E-threshold*d;
    state=c>0n?'over':c===0n?'at':'under';
    rate=100*Number(n)/Number(d);assert.ok(rate<=1000,'数值超出此图显示范围，应换含详细原值的图');
    // Round only the label; if rounding would erase relation to the cutoff, state is added separately.
    rank=state;
   } else if(n!==null&&d===0n)state='zero-base';
   seen.set(j,{j,state,rate,n:row.numerator,d:row.denominator,rank});
  }
  const series=Array.from({length:periods},(_,k)=>seen.get(from+k)??{j:from+k,state:'missing',rate:null,n:null,d:null});
  const known=[],possible=[];
  for(let i=count-1;i<series.length;i++){
   const slice=series.slice(i-count+1,i+1);
   if(slice.every(v=>v.state==='over'))known.push([i-count+1,i]);
   else if(slice.every(v=>['over','missing','zero-base'].includes(v.state)))possible.push([i-count+1,i]);
  }
  const last=series.at(-1);
  return {name:g.name,series,known,possible,last,status:known.length?'triggered':possible.length?'unverified':'not-triggered',first:known[0]??null};
 });
 return {from,end,periods,count,threshold:String(q.threshold),entities,context:{title:q.title,numeratorLabel:q.numeratorLabel,denominatorLabel:q.denominatorLabel,unit:q.unit,sourceLabel:q.sourceLabel,ruleAction:q.ruleAction}};
}
const T=(x,y,s,cl,anchor='start')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" class="'+cl+'">'+escape(s)+'</text>';
const line=(x,y,z,w,c,attr='')=>'<line x1="'+x+'" x2="'+z+'" y1="'+y+'" y2="'+w+'" class="'+c+'" '+attr+'/>';
const point=(x,y,c)=>'<circle cx="'+x+'" cy="'+y+'" r="4.4" class="'+c+'"/>';
const rounded=n=>new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n)+'%';
function decisions(m,g){
 if(g.first){const [a,b]=g.first,r=g.series[a],s=g.series[b];return [(r.j/12|0)===(s.j/12|0)?month(r.j)+'–'+month(s.j):iso(r.j)+' 至 '+iso(s.j),(m.context.ruleAction||'确认触发')+' · '+month(s.j)+'触发',escape(r.n)+' ÷ '+escape(r.d)+' → '+escape(s.n)+' ÷ '+escape(s.d)+' '+escape(m.context.unit)];}
 if(g.status==='unverified'){const [a,b]=g.possible.at(-1);return ['待补 '+g.series.slice(a,b+1).filter(x=>x.rate===null).map(x=>month(x.j)).join('、'),'连续期未核实', '缺报或分母为零不视为达线、未越线或已触发。'];}
 return ['未见连续 '+m.count+' 月越线','当前区间未触发','不等于批准恢复或扩张。'];
}
function geometry(m,g,mobile){
 const W=mobile?360:960,H=mobile?157:179, l=mobile?44:78,r=mobile?W-28:W-33,x=i=>l+(r-l)*i/(m.periods-1);
 const cap=Number(m.threshold), rates=m.entities.flatMap(o=>o.series.map(v=>v.rate)).filter(v=>v!==null), lo=Math.min(cap,...rates),hi=Math.max(cap,...rates),d=Math.max(hi-lo,.6);
 const y=v=>(mobile?112:130)-((v-(lo-d*.14))/(d*1.28))*(mobile?79:96);
 let fig='';
 const [wi,wj]=g.first??[];
 if(wi!==undefined){const left=x(wi)-9,right=x(wj)+9;fig+='<rect x="'+left+'" y="13" width="'+(right-left)+'" height="'+(mobile?107:125)+'" class="window" data-confirmed-window="true"/>';}
 const cy=y(cap);
 fig+=line(l-14,cy,r+12,cy,'limit')+T(0,cy+4,m.threshold+'%','tick');
 for(const [i,v] of g.series.entries()){
  const X=x(i),pv=g.series[i-1], labelY=mobile?146:163;
  const crossYear=Math.floor(m.from/12)!==Math.floor(m.end/12);
  fig+=T(X,labelY,crossYear?(mobile?iso(v.j).slice(2):iso(v.j)):month(v.j),'tick','middle');
  if(v.rate===null){
   fig+=T(X,labelY-17,v.state==='zero-base'?'分母为零':'缺报','missing','middle');
   continue;
  }
  const Y=y(v.rate),hot=v.state==='over',record='data-month="'+iso(v.j)+'" data-state="'+v.state+'" data-rate="'+v.rate+'"';
  if(pv?.rate!==null&&pv?.rate!==undefined){const pair=(i>wi&&i<=wj);fig+=line(x(i-1),y(pv.rate),X,Y,pair?'joined':'trace',pair?'data-run-link="1"':'data-series-link="1"');}
  const edge=v.state!=='at'&&Number(v.rate.toFixed(2))===cap;
  fig+='<g '+record+'><title>'+escape(iso(v.j)+'：'+v.n+' ÷ '+v.d+' '+m.context.unit+'；'+(v.state==='at'?'等于阈值':hot?'严格越线':'低于阈值'))+'</title>'+point(X,Y,v.state)+T(X,Y+(v.state==='under'?17:-10),edge?(hot?'>':'<')+m.threshold+'%':rounded(v.rate),hot?'hot value':'value','middle')+'</g>';
 }
 return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+escape(g.name+'，共用'+m.context.numeratorLabel+'占比量尺；虚线为判定门槛，连续线段突出经核实的首次触发')+'" class="'+(mobile?'narrow':'wide')+'">'+fig+'</svg>';
}
const css=String.raw`
.rt{margin:0;color:#193730;background:#f7f5ed;padding:clamp(14px,3vw,32px);border-top:4px solid #183f35;font-family:system-ui,"Microsoft YaHei",sans-serif}.rt .rubric{font-size:12px;color:#557065;font-weight:700;letter-spacing:.09em}.rt h3{font-size:clamp(21px,3vw,37px);line-height:1.18;margin:8px 0 5px}.rt .formula{font-size:13px;color:#496359;margin:0 0 14px}.rt .row{border-top:1px solid #b6c5b8;padding:12px 0 4px}.rt .state-line{display:grid;grid-template-columns:minmax(55px,1fr) auto;align-items:baseline;gap:9px}.rt .state-line b{font-size:20px}.rt .state-line strong{font-size:13px;text-align:right;color:#285b4d}.rt .triggered .state-line strong{color:#8c3523}.rt svg{width:100%;height:auto;display:block;overflow:visible}.rt svg.narrow{display:none}.rt .tick{font-size:13px;fill:#49685d}.rt .value{font-size:15px;fill:#1d4c40;font-weight:650}.rt .value.hot{fill:#8b3524}.rt .limit{stroke:#866d55;stroke-dasharray:4 4}.rt .trace{stroke:#4e786d;stroke-width:1.8}.rt .joined{stroke:#a4432b;stroke-width:3.8}.rt .over{fill:#a4432b}.rt .at{fill:#f7f5ed;stroke:#7e613b;stroke-width:2}.rt .under{fill:#f7f5ed;stroke:#2c6755;stroke-width:1.8}.rt .window{fill:#eeddcf;opacity:.78}.rt .missing{font-size:12px;fill:#68736b}.rt .raws{font-size:11px;color:#516458;margin:0 0 10px;line-height:1.55}.rt .rfoot{font-size:11px;color:#4f6157;margin:10px 0 0;border-top:1px solid #abbfae;padding-top:7px}.rt [hidden]{display:none}@media screen and (max-width:600px){.rt{padding:12px 10px}.rt .wide{display:none}.rt svg.narrow{display:block}.rt .value{font-size:10px}.rt .tick,.rt .missing{font-size:9px}.rt .state-line strong{font-size:11px}.rt .state-line b{font-size:17px}}@media print{.rt{break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
`;
function draw(input){
 const m=model(input), c=m.context;
 const html='<style>'+css+'</style><div class="rt" data-chart-family="threshold-run"><div class="rubric">连续月份判定　/　'+escape(iso(m.from)+'—'+iso(m.end))+'</div>'+
  (!input.embedded?'<h3>'+escape(c.title)+'</h3>':'')+'<p class="formula">'+escape(c.numeratorLabel)+' ÷ 同月'+escape(c.denominatorLabel)+' · 连续 '+m.count+' 个相邻已报月严格高于 '+escape(m.threshold)+'% 才触发；恰好等于不算。</p>'+
  m.entities.map(g=>{const [label,state,raw]=decisions(m,g);return '<section class="row '+g.status+'" data-group="'+escape(g.name)+'" data-outcome="'+g.status+'"><div class="state-line"><b>'+escape(g.name)+'</b><strong>'+escape(label+' ｜ '+state)+'</strong></div>'+geometry(m,g,false)+geometry(m,g,true)+'<p class="raws">'+raw+'</p></section>';}).join('')+
  '<p class="rfoot">灰棕虚线＝阈值。红底与红线＝经确认的首个连续窗口，不是两个月都触发。'+escape(c.sourceLabel)+'。已触发的处置不因后续比例回落自动取消。</p></div>';
 return html;
}
module.exports={model,draw,decimal,mIndex};
if(require.main===module){
 const [a,b]=process.argv.slice(2);assert.ok(a&&b,'threshold-run INPUT.json OUTPUT.html');
 const q=JSON.parse(fs.readFileSync(a,'utf8'));fs.writeFileSync(b,'<!doctype html><html lang=zh-CN><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>'+escape(q.title)+'</title><body style="margin:0;background:#f7f5ed"><main style="max-width:1120px;margin:3vw auto">'+draw(q)+'</main></body></html>');
}
