'use strict';
const assert=require('node:assert/strict');
const {h}=require('./editorial-charts.cjs');
const count=v=>Number.isSafeInteger(v)&&v>=0&&v<=1e8;
const clean=(s,n)=>typeof s==='string'&&s.trim()===s&&s.length>0&&s.length<=n;
const nf=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:0});
const num=x=>nf.format(x);
const signed=x=>x<0?'−'+num(-x):x>0?'+'+num(x):'0';
const month=k=>k.slice(0,4)+'年'+Number(k.slice(5))+'月';
const compact=(k,m)=>new Set(m.map(r=>r.key.slice(0,4))).size>1?k.slice(2):Number(k.slice(5))+'月';
const qty=(x,u)=>num(x)+' '+u;
function facts(s) {
 assert.ok(s&&s.comparable===true&&s.coverage==='complete'&&clean(s.measure,12)&&clean(s.unit,4)&&clean(s.scope,100),'需要完整且同口径的区月计数与目标');
 assert.ok(Array.isArray(s.rows)&&s.rows.length>=6&&s.rows.length<=36,'提供 3–6 期 × 2–6 组');
 const seen=new Set(),kinds=new Set(),keys=new Set();
 for(const r of s.rows){
  assert.ok(r&&/^\d{4}-(0[1-9]|1[0-2])$/.test(r.period)&&clean(r.group,6)&&count(r.actual)&&count(r.plan)&&r.plan>0,'期间、组别或计数无效');
  const id=JSON.stringify([r.period,r.group]);
  assert.ok(!seen.has(id),'重复的期组记录');
  seen.add(id);keys.add(r.period);kinds.add(r.group);
 }
 const months=[...keys].sort(), groups=[...kinds].sort((a,b)=>a.localeCompare(b,'zh-CN'));
 const mkey=k=>12*Number(k.slice(0,4))+Number(k.slice(5));
 assert.ok(months.length>=3&&months.length<=6&&groups.length>=2&&groups.length<=6&&seen.size===months.length*groups.length,'缺期缺组不是零');
 assert.ok(months.every((k,i)=>!i||mkey(k)-mkey(months[i-1])===1),'有缺月不可连线');
 const sum=rs=>{const actual=rs.reduce((x,r)=>x+r.actual,0),plan=rs.reduce((x,r)=>x+r.plan,0);return {actual,plan,gap:actual-plan};};
 const M=months.map(key=>({key,...sum(s.rows.filter(r=>r.period===key))}));
 const G=groups.map(key=>({key,...sum(s.rows.filter(r=>r.group===key))})).sort((a,b)=>a.gap-b.gap||a.key.localeCompare(b.key,'zh-CN'));
 const total=sum(s.rows), prior=M.at(-2),last=M.at(-1),worst=G[0];
 assert.equal(total.gap,G.reduce((n,r)=>n+r.gap,0));
 const watch=last.gap<0?'核查最新月缺口':last.gap===0?'观察最新月能否维持达标':'观察最新月超额能否维持';
 const priority=worst.gap<0?'先复核'+G.filter(r=>r.gap===worst.gap).map(r=>r.key).join('、'):'各组累计均达标；不预设问题组';
 return {M,G,total,last,prior,watch,priority,worst,rows:[...s.rows].sort((a,b)=>a.period.localeCompare(b.period)||a.group.localeCompare(b.group,'zh-CN'))};
}
function evidenceClaim(s,claim){
 assert.ok(claim&&['net-change','covered-zero','identify-record'].includes(claim.kind),'不支持的证据主张');
 if(claim.kind==='net-change') {
  assert.ok(count(claim.before)&&count(claim.after),'净差必须有两期已核计数');
  return '汇总 '+num(claim.before)+' → '+num(claim.after)+'；净差 '+signed(claim.after-claim.before)+'。仅凭汇总不能确定逐项变动或原因。';
 }
 if(claim.kind==='covered-zero'){
  assert.ok(s?.coverage==='complete'&&s?.value===0,'缺记录或未知覆盖不能说零');
  return '在本范围内，已覆盖的记录计数为 0。';
 }
 assert.ok(Array.isArray(s?.records)&&typeof claim.id==='string'&&claim.id&&
   s.records.filter(x=>x?.id===claim.id).length===1,'汇总净差不能锁定具体记录');
 return '按已提供的逐项明细核查该记录。';
}
const tx=(x,y,s,klass='',align='middle')=>'<text x="'+x+'" y="'+y+'" class="'+klass+'" text-anchor="'+align+'">'+h(String(s))+'</text>';
const ln=(x,y,u,v,klass='',attrs='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" class="'+klass+'" '+attrs+'/>';
const rr=(x,y,w,b,c,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+b+'" class="'+c+'" '+extra+'/>';
const point=(x,y,k,c,attrs='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+k+'" class="'+c+'" '+attrs+'/>';
const svg=(width,height,a,v)=>'<svg viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+h(a)+'">'+v+'</svg>';
function figure(f,body,table,unit,key){
 return '<figure class="op-proof" id="'+h(f.id)+'" data-op-figure="'+key+'"><figcaption><b>'+h(f.kicker)+'</b><span>'+h(unit)+'</span></figcaption><div class="op-plot" tabindex="0" aria-label="图形，可横向浏览">'+body+'</div>'+
 '<div class="op-source">可核对原数 <a href="#chapter-ledger">查看分期分组附表 ↓</a></div>'+table+'</figure>';
}
const table=(heads,rows)=>'<div class="op-raw"><table><thead><tr>'+heads.map(x=>'<th scope="col">'+h(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((x,i)=>i?'<td>'+h(x)+'</td>':'<th scope="row">'+h(x)+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';
function chronology(f){
 const {M,unit}=f,W=760,H=278,x=i=>108+i*584/(M.length-1);
 const max=Math.max(...M.flatMap(r=>[r.actual,r.plan])), y=v=>164-v/max*115;
 let g=ln(69,164,730,164,'op-rule','data-time-baseline')+tx(58,170,'0','op-muted','end');
 g+=ln(81,22,108,22,'op-actual')+tx(116,27,'实绩','op-label','start')+
 ln(178,22,205,22,'op-plan')+tx(213,27,'目标','op-label','start')+tx(58,199,'期间','op-muted','end')+tx(58,222,'实绩','op-muted','end')+tx(58,245,'目标','op-muted','end')+tx(58,268,'净差','op-muted','end');
 const path=(field,c)=>'<path class="'+c+'" d="'+M.map((r,i)=>(i?'L':'M')+x(i)+' '+y(r[field])).join(' ')+'"/>';
 g+=path('actual','op-actual')+path('plan','op-plan');
 M.forEach((r,i)=>{
 const xx=x(i),last=i===M.length-1;
 const tag=' data-time-i="'+i+'"';
 g+=point(xx,y(r.plan),5,'op-hollow',tag+' data-time-plan="'+r.plan+'"')+point(xx,y(r.actual),last?6:4,'op-dot'+(last?' op-current':''),tag+' data-time-value="'+r.actual+'"');
 g+=ln(xx,170,xx,180,'op-rule');
 for(const [lane,yy,text] of [['period',199,compact(r.key,M)],['actual',222,num(r.actual)],['plan',245,num(r.plan)],['gap',268,signed(r.gap)]]){
  g+=tx(xx,yy,text,(last?'op-current-text ': '')+(r.gap<0&&lane==='gap'?'op-neg-text':'' )).replace('<text ','<text data-time-lane="'+lane+'" data-time-i="'+i+'" ');
 }
 });
 return figure(f,svg(W,H,M.map(r=>month(r.key)+' 实绩 '+num(r.actual)+'，目标 '+num(r.plan)+'，净差 '+signed(r.gap)).join('；'),g),'',unit,'chronology');
}
function signedContribution(f){
 const {G,total,unit}=f,W=760,H=48+G.length*42,z=339;
 const max=Math.max(1,...G.map(r=>Math.abs(r.gap))), x=d=>z+(d/max)*118;
 let g=ln(z,32,z,H-6,'op-rule','data-gap-zero')+tx(z,22,'0','op-muted')+tx(524,22,'实际 / 目标','op-muted')+tx(733,22,'净差','op-muted','end');
 G.forEach((r,i)=>{
  const y=51+i*42,end=x(r.gap), from=Math.min(z,end), width=Math.abs(end-z), c=r.gap<0?'op-loss':'op-gain';
  g+=tx(12,y+5,r.key,'op-label','start')+(r.gap===0?point(z,y,3,'op-zero','data-gap="0"'):rr(from,y-6,width,12,c,'data-gap="'+r.gap+'"'))+
     tx(524,y+5,num(r.actual)+' / '+num(r.plan),'op-label')+tx(733,y+5,signed(r.gap),r.gap<0?'op-neg-text':'op-label','end');
 });
 const audit='<p class="op-bridge-read"><span>总目标 '+num(total.plan)+'</span><span>净差 '+signed(total.gap)+'</span><strong>总实绩 '+num(total.actual)+'</strong></p>';
 return figure(f,svg(W,H,'各组净差；'+G.map(r=>r.key+' '+signed(r.gap)).join('；'),g)+audit,'',unit,'contribution').replace('data-op-figure="contribution"','data-op-figure="contribution" data-encoding="signed-gap"');
}
function contribution(f){
 const {G,total,unit}=f,W=760,H=280, xs=i=>70+i*620/(G.length+1);let running=total.plan;
 const steps=[{name:'总目标',from:0,to:running,value:running,total:true}];
 for(const r of G){steps.push({name:r.key,from:running,to:running+r.gap,value:r.gap});running+=r.gap;}
 assert.equal(running,total.actual);
 steps.push({name:'总实绩',from:0,to:running,value:running,total:true});
 const max=Math.max(1,...steps.map(r=>r.to)); if(G.some(r=>r.gap!==0&&Math.abs(r.gap)*151/max<4))return signedContribution(f); const y=v=>203-v/max*151;
 let g=ln(40,y(0),723,y(0),'op-rule','data-bridge-zero')+tx(32,y(0)+5,0,'op-muted','end');
 steps.forEach((r,i)=>{
  const x=xs(i),top=y(Math.max(r.from,r.to)),bottom=y(Math.min(r.from,r.to));
  const c=r.total?'op-total':r.value<0?'op-loss':r.value>0?'op-gain':'op-zero';
  g+=r.value===0?ln(x-22,top,x+22,top,'op-rule','data-bridge-zero-step') :rr(x-22,top,44,bottom-top,c,'data-bridge-step="'+i+'" data-bridge-from="'+r.from+'" data-bridge-to="'+r.to+'"');
  if(i<steps.length-1)g+=ln(x+22,y(r.to),xs(i+1)-22,y(r.to),'op-connector');
  g+=tx(x,top-11,r.total?num(r.value):signed(r.value),r.value<0&&!r.total?'op-neg-text':'op-label')+tx(x,228,r.name,'op-muted');
 });
 const summary='<p class="op-bridge-read"><span>总目标 '+num(total.plan)+'</span><span>净差 '+signed(total.gap)+'</span><strong>总实绩 '+num(total.actual)+'</strong></p>';
 return figure(f,svg(W,H,'总目标 '+num(total.plan)+'；'+G.map(r=>r.key+' '+signed(r.gap)).join('；')+'；总实绩 '+num(total.actual),g)+summary,
 table(['组别','实绩','目标','差额'],G.map(r=>[r.key,num(r.actual),num(r.plan),signed(r.gap)])),unit,'contribution');
}
function prepare(p) {
 assert.ok(p.format==='report'&&!p.chapters&&!p.figures&&!p.heroChart&&!p.single&&!p.order&&!p.operatingRhythm,'完整的区月故事应由一个入口生成');
 const s=p.operatingStory,z=facts(s),{M,G,total,last,prior,watch,priority,worst,rows}=z,u=s.unit;
 const period=month(last.key), gap=signed(last.gap);
 const gapText=g=>g===0?'正好达标':g>0?'比目标多 '+qty(g,u):'比目标少 '+qty(-g,u);
 const almost=last.gap-prior.gap;
 const trendTitle=period+'，'+gapText(last.gap);
 const cTitle=worst.gap<0?'从各组对账，'+worst.key+'缺口'+(G[1]?.gap===worst.gap?'并列最大':'最大'):'按组核实超额与达标';
 const lead='累计'+gapText(total.gap)+'。'+priority+'；'+watch+'。';
 const positive=G.filter(r=>r.gap>0).reduce((n,r)=>n+r.gap,0),negative=G.filter(r=>r.gap<0).reduce((n,r)=>n+r.gap,0);
 const source=[{id:'records',label:'输入区月原始记录（附表）',url:'#chapter-ledger'}];
 const clause=almost===0?'相对目标的差额与上一月持平。':'比上一月'+(last.gap<0&&prior.gap<0?(almost>0?'少差 ':'多差 '):(almost>0?'净差上升 ':'净差下降 '))+qty(Math.abs(almost),u)+'。';
 const evidence=(id,heading,...paragraphs)=>({type:'evidence',refs:[id],reading:{heading,paragraphs}});
 const text=(...paragraphs)=>({type:'text',paragraphs});
 return {...p,operatingRhythm:true,layout:p.layout||'annual',anonymous:p.anonymous!==false,scope:s.scope,
 title:p.title||s.measure+'｜月度复盘',lead,figures:[
  {id:'month-flow',kind:'operatingChronology',kicker:'月度趋势与目标',M,unit:u},
  {id:'group-bridge',kind:'operatingContribution',kicker:'各组累计偏差',G,total,unit:u}
 ],metrics:[{value:num(total.actual)+' / '+num(total.plan),label:'累计实绩 / 目标 · '+u},{value:signed(total.gap),label:'累计净差 · '+u},{value:gap,label:period+'净差 · '+u}],sources:source,chapters:[
  {id:'period',label:'何时变',title:trendTitle,blocks:[evidence('month-flow','最新月读法',s.measure+'实绩 '+qty(last.actual,u)+'，同月目标 '+qty(last.plan,u)+'。'+clause,watch+'。'+(last.gap<0?'先对照该月原表，区分缺口在哪些组，暂不直接归到人或流程。':'下一月用同样的月口径复查，不拿累计数替代最新月表现。'))]},
  {id:'group',label:'哪里偏',title:cTitle,blocks:[evidence('group-bridge','累计如何对账','负差合计 '+signed(negative)+'，正差合计 '+signed(positive)+'，合计净差 '+signed(total.gap)+' '+u+'。这是对目标偏差的加总，不是造成短缺的原因。',priority+'。不能用别组超额替代本组目标。')]},
  {id:'action',label:'怎么查',title:'先复核原数，再判断下一步',blocks:[text(watch+'：核对最新月原始条目是否与附表同一期间、同一范围，再看缺口分布。'+priority+'：先核该组累计实绩和目标，再按月份逐段比对。',evidenceClaim(s,{kind:'net-change',before:prior.actual,after:last.actual})+'如需定位具体记录，另取带唯一编号的明细。')]},
  {id:'ledger',label:'查原数',title:'原始记录与口径',blocks:[{type:'table',heading:'各组逐月输入',headers:['月份','组别','实绩（'+u+'）','目标（'+u+'）','净差（'+u+'）'],rows:rows.map(r=>[month(r.period),r.group,num(r.actual),num(r.plan),signed(r.actual-r.plan)]),note:'实绩与目标同口径。净差＝实绩减目标；组、月与累计按原计数加总。'}]}
 ]};
}
module.exports={facts,evidenceClaim,prepare,chronology,contribution};
