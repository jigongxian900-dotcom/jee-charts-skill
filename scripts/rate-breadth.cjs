'use strict';
const a=require('node:assert/strict');
const {resolvePalette}=require('./chart-palette.cjs'),palettes=require('../assets/color-system.json').themes;
const txt=(x,n=80)=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=n;
const esc=x=>String(x).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const short=(x,n=4)=>Number(x.toFixed(n)).toString();
function rate(pair){
 if(pair==null)return null;
 a.ok(typeof pair==='object'&&Number.isSafeInteger(pair.count)&&Number.isSafeInteger(pair.total)&&pair.count>=0&&pair.total>=0&&pair.count<=pair.total,'需要合法分子与分母');
 return {count:BigInt(pair.count),total:BigInt(pair.total)};
}
function evidence(before,after,rule){
 const t=String(rule.thresholdPp),scale=10n**BigInt(t.split('.')[1]?.length||0);
 const n=100n*(after.count*before.total-before.count*after.total), d=after.total*before.total;
 const diff=(rule.direction==='increase'?1n:-1n)*n*scale-BigInt(t.replace('.',''))*d;
 return {delta:Number(n)/Number(d),diff};
}
function model(x){
 a.ok(x.reading===undefined||txt(x.reading,180),'单图旁注需为 180 字以内的说明');
 a.ok(x.countLabel===undefined||txt(x.countLabel,50),'读数口径需为 50 字以内的短语');
 a.ok(txt(x.metric,24)&&txt(x.source,120),'需要指标与来源');
 a.ok(x.periods?.length===2&&x.periods.every(v=>txt(v,24))&&x.periods[0]!==x.periods[1],'需要两个不同观察期');
 a.ok(x.comparable===true,'需核实两期口径、对象和观察窗可比');
 a.ok(Array.isArray(x.groups)&&x.groups.length>=2&&x.groups.length<=12,'需要 2–12 个可比分组');
 a.ok(x.groups.every(g=>txt(g.name,26))&&new Set(x.groups.map(g=>g.name)).size===x.groups.length,'需要唯一的分组名称');
 const r=x.rule||{}, t=String(r.thresholdPp);
 a.ok(/^\d{1,3}(?:\.\d{1,6})?$/.test(t)&&Number(t)>0&&Number(t)<=100,'阈值用正的百分点 (≤100)，最多六位小数');
 a.ok(['increase','decrease'].includes(r.direction)&&['atLeast','greaterThan'].includes(r.operator),'方向和等号规则必须明确');
 a.ok(r.independent===undefined||typeof r.independent==='boolean','需明确逐组还是联合处理');
 if(r.independent){
  a.ok(x.visualCue===undefined||x.visualCue==='junction','逐组处理只接受分流图或常规版');
  a.ok(r.minGroups===undefined&&r.sharedAction===undefined&&r.sharedLabel===undefined,'逐组处理与跨组条件冲突');
  a.ok(txt(r.triggerLabel,26)&&txt(x.countLabel,50),'逐组处理需给触发动作与计数口径');
  a.ok(x.region===undefined||txt(x.region,48),'请缩短范围名称');
 }else{
  a.ok(Number.isInteger(r.minGroups)&&r.minGroups>=2&&r.minGroups<=x.groups.length,'需明确多少组进入跨组处理');
  a.ok(txt(r.sharedAction,70),'需给联合动作');
 }
 a.ok(txt(r.localAction,70)&&r.localAction.includes('{groups}')&&txt(r.noAction,70),'需给两项动作，局部动作用 {groups} 标出对象');
 for(const key of ['groupUnit','groupLabel','rateLabel','overallLabel','basis'])a.ok(x[key]===undefined||txt(x[key],key==='basis'?180:32),'需要简短的'+key);
 for(const key of ['sharedLabel','triggerLabel'])a.ok(r[key]===undefined||txt(r[key],26),'需要简短的'+key);
 a.ok(x.periodLabels===undefined||(Array.isArray(x.periodLabels)&&x.periodLabels.length===2&&x.periodLabels.every(v=>txt(v,12))&&x.periodLabels[0]!==x.periodLabels[1]),'需要两个不同的期间简称');
 for(const key of ['completePartition','showContrast'])a.ok(x[key]===undefined||typeof x[key]==='boolean',key+' 需为布尔值');
 if(x.palette!==undefined)resolvePalette(x.palette,palettes);
 const direction=r.direction==='increase'?1n:-1n;
 const rows=x.groups.map(g=>{
  const before=rate(g.before),after=rate(g.after);let delta=null,hit=null;
  if(before?.total>0n&&after?.total>0n){
   const {diff,delta:value}=evidence(before,after,r);
   hit=r.operator==='atLeast'?diff>=0n:diff>0n;
   delta=value;
  }
  return {name:g.name,before,after,hit,delta};
 }).sort((b,c)=>Number(c.hit===true)-Number(b.hit===true)||(c.delta===null?-Infinity:c.delta*Number(direction))-(b.delta===null?-Infinity:b.delta*Number(direction))||(b.name<c.name?-1:1));
 const hits=rows.filter(g=>g.hit===true), unknown=rows.filter(g=>g.hit===null).length;
 const status=r.independent?(hits.length?'local':unknown?'pending':'none'):hits.length>=r.minGroups?'shared':unknown?'pending':hits.length?'local':'none';
 const action=(status==='shared'?r.sharedAction:status==='local'?r.localAction:status==='none'?r.noAction:'先补可比数据，再定处理范围').replaceAll('{groups}',()=>hits.map(g=>g.name).join('、'));
 let overall=null;
 if(x.completePartition===true&&unknown===0){
  overall=['before','after'].map(key=>rows.reduce((acc,g)=>({count:acc.count+g[key].count,total:acc.total+g[key].total}),{count:0n,total:0n}));
 }
 return {rows,hitCount:hits.length,status,action,unknown,overall,boundary:Number(t)*Number(direction),rule:r};
}
function axisFor(inputs){
 a.ok(Array.isArray(inputs)&&inputs.length>=2,'共同轴至少包含两图');
 a.ok(inputs.every(x=>x.metric===inputs[0].metric),'共同轴只能放同口径指标');
 const all=inputs.map(model), points=all.flatMap(m=>[m.boundary,...m.rows.map(g=>g.delta??0)]);
 const nice=v=>{if(!v)return 0;const base=10**Math.floor(Math.log10(v));return [1,2,5,10].map(n=>base*n).find(n=>n>=v);};
 return [-nice(-Math.min(0,...points))||0,nice(Math.max(0,...points))];
}
function align(input){
 const sets=new Map();
 for(const x of input) if(x.kind==='rateBreadth'&&x.comparisonGroup!==undefined){
  a.ok(txt(x.comparisonGroup,40),'comparisonGroup 需为短标识');
  const s=sets.get(x.comparisonGroup)||[];s.push(x);sets.set(x.comparisonGroup,s);
 }
 const scales=new Map([...sets.entries()].map(([k,series])=>[k,axisFor(series)]));
 return input.map(x=>x.kind==='rateBreadth'&&scales.has(x.comparisonGroup)?{...x,axisRangePp:scales.get(x.comparisonGroup)}:x);
}
const displayRate=r=>r==null?'缺报':r.total===0n?'分母为零':short(Number(r.count)*100/Number(r.total))+'%';

const css=require('node:fs').readFileSync(require('node:path').join(__dirname,'../assets/rate-breadth.css'),'utf8');
const pct=(v,n=6)=>Number(v.toFixed(n))+'%';
const minus=v=>v<0?'−':v>0?'+':'';
const signLabel=v=>minus(v)+short(Math.abs(v),6);
const words={increase:'上升',decrease:'下降',atLeast:'至少',greaterThan:'超过'};
const rateLabel=r=>{
 if(!r||!r.total)return displayRate(r);
 const v=100*Number(r.count)/Number(r.total);
 if(v>0&&v<.005)return '&lt;0.01%';
 if(r.count!==r.total&&v>=99.995)return '&gt;99.99%';
 return pct(v,2);
};
const numberLabel=(delta,precision=2)=>{
 if(delta===null)return '—';
 if(delta!==0&&Math.abs(delta)<.000001)return minus(delta)+'&lt;0.000001';
 const digits=Math.abs(delta)<.01?6:precision;
 return minus(delta)+short(Math.abs(delta),digits);
};
function geometry(x,m){
 const samples=[0,m.boundary,...m.rows.map(g=>g.delta??0)], min=Math.min(...samples),max=Math.max(...samples);
 const domain=x.axisRangePp??[min,max];
 a.ok(Array.isArray(domain)&&domain.length===2&&domain.every(Number.isFinite)&&domain[0]>=-100&&domain[1]<=100&&domain[0]<=min&&domain[1]>=max,'共用变化尺度必须覆盖零线、阈值和全部变化');
 const span=domain[1]-domain[0], margin=span*.11;
 const pos=v=>100*(v-domain[0]+margin)/(span+2*margin);
 return {domain,pos,zero:pos(0),cut:pos(m.boundary)};
}
function raw(r){
 if(!r)return '缺报';
 return String(r.count)+' / '+String(r.total);
}
function reversal(x,m,period){
 if(!x.showContrast)return null;
 const direction=m.boundary>0?1n:-1n;
 const level=(a,b)=>Number(direction*(a.after.count*b.after.total-b.after.count*a.after.total));
 const hits=m.rows.filter(v=>v.hit).sort(level);
 const rest=m.rows.filter(v=>v.hit===false).sort(level);
 const focus=rest.at(-1),ref=hits[0];
 if(!ref||!focus||level(focus,ref)<=0||rateLabel(focus.after)===rateLabel(ref.after))return '';
 const word=m.boundary>0?'高':'低';
 const choice=m.boundary>0?'升幅':'降幅';
 const unmet=evidence(focus.before,focus.after,m.rule).diff===0n?'等于门槛':(focus.delta*m.boundary<=0?'变化方向不符':'未到 '+short(Math.abs(m.boundary),6)+' 个百分点');
 return {row:focus,note:`<p class="contrast">${esc(focus.name)}${period}${esc(x.rateLabel||x.metric)}${word}于${esc(ref.name)}，${focus.delta*m.boundary>0?choice:''}${unmet}。</p>`};
}
function mark(row,m,g,contrast){
 const {name,before,after,hit,delta}=row;
 const d=delta??0, zero=g.zero,end=g.pos(d), w=Math.abs(end-zero);
 const signedHit=hit===true, unknown=hit===null;
 const localised=m.status==='local'&&signedHit;
 const relation=unknown?'missing':delta===0?'zero':signedHit?'hit':'other';
 const status=unknown?'未核实':signedHit?'<em>达到门槛</em>':'<em>未达到门槛</em>';
 const measures=[before,after], fields=measures.map(rateLabel);
 let precision=Math.max(2,(String(m.rule.thresholdPp).split('.')[1]||'').length);
 const exact=!unknown&&evidence(before,after,m.rule).diff===0n;
 const sameLabel=()=>!unknown&&!exact&&delta.toFixed(precision)===m.boundary.toFixed(precision);
 while(precision<6&&sameLabel())precision++;
 const qual=sameLabel();
 const precise=exact?(signedHit?'恰好触发':'等于门槛，未触发'):qual?(signedHit?'越线':'未越线'):'';
 const ratios=measures.map(raw).map(value=>'<span class="br-fraction">'+value+'</span>');
 const drop=delta<0;
 const caption='<span class="br-name">'+esc(name)+(exact?'<em class="br-eq">'+precise+'</em>':'')+'</span>';
 const right='<span class="br-values"><span class="br-rates">'+fields.join(' → ')+'</span><small class="br-raw">'+ratios.join(' → ')+'</small></span>';
 const measure='<span class="br-delta">'+(unknown?'未核实':(qual?'≈':'')+numberLabel(delta,precision))+'<small> 个百分点</small>'+(precise&&!exact?'<em>'+precise+'</em>':'')+'</span>';
 const bound=hit?(m.boundary>0?Math.max(0,end-g.cut):Math.max(0,g.cut-end)):0;
 const stem=unknown?'':'<b class="br-stem" style="--start:'+Math.min(zero,end)+'%;--length:'+w+'%"></b>'+
 (bound>1e-8?'<i class="br-excursion" style="--at:'+Math.min(g.cut,end)+'%;--over:'+bound+'%"></i>':'')+
 '<i class="br-dot"></i>';
 return '<div class="br-row" role="listitem" data-hit="'+(unknown?'unknown':hit)+'" data-mark="'+relation+'" data-orientation="'+(drop?'negative':'positive')+'"'+
 (localised?' data-focus':'')+' style="--end:'+end+'%">'+caption+
 '<div class="br-track">'+stem+measure+'</div>'+right+'<span class="br-sr">'+status+'</span>'+(contrast?.row===row?contrast.note:'')+'</div>';
}
function draw(x,{id,roleClass='',host='standalone',headingId,sourceHref,includeStyle=true}={}){
 const m=model(x), r=m.rule, g=geometry(x,m);
 const {rows,overall,unknown}=m;
 const count=rows.length, periods=(x.periodLabels||x.periods).map(esc);
 const measure=x.periodLabels?x.periods.map((v,i)=>periods[i]+'（'+esc(v)+'）').join(' → '):periods.join(' → ');
 const contrast=host==='standalone'&&reversal(x,m,periods[1]);
 const unit=esc(x.groupUnit||'组'),group=esc(x.groupLabel||''),meta=esc(x.countLabel||'分子 / 分母');
 const tint=host==='standalone'&&x.palette!==undefined?resolvePalette(x.palette,palettes):null;
 const palette=tint?' style="--ink:'+tint.ink+';--paper:'+tint.paper+';--accent:'+tint.accent+'"':'';
 const relation=(r.operator==='atLeast'?(m.boundary>0?'≥':'≤'):m.boundary>0?'&gt;':'&lt;');
 const threshold=signLabel(m.boundary);
 const when=words[r.direction]+words[r.operator]+' '+esc(r.thresholdPp)+' 个百分点';
 const totalChange=overall&&host==='standalone'?'<em>'+numberLabel(evidence(overall[0],overall[1],r).delta)+' 个百分点</em>':'';
 const summary=overall?'<div class="br-total"><span>'+esc(x.overallLabel||'总体')+' '+overall.map(rateLabel).join(' → ')+'</span>'+totalChange+'<small>'+overall.map(raw).join(' → ')+'</small></div>':'';
 const scale=x.axisRangePp?'<span class="br-scale">统一刻度　'+g.domain.map(signLabel).join(' 至 ')+'</span>':'';
 const scope=r.triggerLabel?count+' '+unit+group+'中，'+m.hitCount+' '+unit+(unknown?'已确认':'')+'需'+esc(r.triggerLabel):m.hitCount+' / '+count+' '+unit+(unknown?'已确认达到门槛':'达到门槛');
 const proof='<div class="br-rule-copy"><strong>'+scope+'</strong>'+
 (unknown?'<span>'+unknown+' '+unit+'未核实</span>':'')+
 '<span>'+when+(r.triggerLabel?'即'+esc(r.triggerLabel):'')+(r.independent?'，逐组判定':'，'+r.minGroups+' '+unit+'及以上'+(r.sharedLabel?esc(r.sharedLabel):m.status==='shared'?'统一处理':'转为跨组处理'))+'</span></div>';
 const maxChars=Math.max(...rows.map(v=>[...v.name].length));
 const layout=count<6&&maxChars<=12?'columns':'rails';
 const hint=m.hitCount>1&&rows.filter(q=>q.hit).every(q=>q.delta===rows[0].delta)?'aligned':m.hitCount===1?'isolated':'mixed';
 const plot='<div class="br-field" data-layout="'+layout+'" data-count="'+count+'" data-rhythm="'+hint+'" style="--n:'+count+';--zero:'+g.zero+'%;--cut:'+g.cut+'%">'+
 '<div class="br-measure">'+(group&&!r.triggerLabel?group+' · ':'')+esc(x.rateLabel||'')+'变化 / 百分点'+scale+'</div>'+
 '<div class="br-axis" aria-hidden="true">'+
 '<div class="br-zero"><span>0</span></div>'+
 '<div class="br-cut"><span>'+relation+' '+threshold+'</span></div>'+
 '</div><div class="br-list" role="list" aria-label="分组变化、两期比率及原始计数">'+rows.map(row=>mark(row,m,g,contrast)).join('')+'</div></div>';
 const source=sourceHref?'<a href="'+esc(sourceHref)+'">'+esc(x.source)+'</a>':esc(x.source);
 const header='<figcaption><div class="br-heading"><p class="br-kicker">'+esc(x.metric)+'<i></i>'+measure+'</p><h2'+(headingId?' id="'+esc(headingId)+'"':'')+'>'+esc(m.action)+'</h2></div>'+summary+'</figcaption>';
 const note=(host==='standalone'&&x.basis?'<p class="br-basis">'+esc(x.basis)+'</p>':'')+(host==='standalone'&&txt(x.reading,180)?'<p class="br-reading">'+esc(x.reading)+'</p>':'')+'<div class="br-source"><span>来源：'+source+'</span><span>'+meta+' · 按原值判定</span></div>';
 return (includeStyle?'<style>'+css+'</style>':'')+'<figure class="jee-breadth '+esc(roleClass)+'"'+(id?' id="'+esc(id)+'"':'')+
 palette+' data-decision="'+m.status+'" data-host="'+esc(host)+'" data-space="'+(Math.abs(g.cut-g.zero)<16?'tight':'normal')+'" data-density="'+(count>8?'dense':'standard')+'" data-rows="'+count+'">'+header+proof+plot+note+'</figure>';
}
// As a row moves past the top edge of a phone, keep the category,
 // signed value and rule together. The underlying rows remain complete without JS.
function followRow(){
 const figure=document.querySelector('.br-page .jee-breadth');
 const field=figure.querySelector('.br-field'), key=field.querySelector('.br-measure');
 const rows=[...field.querySelectorAll('.br-row')];
 const hint=document.createElement('span');hint.className='br-context';hint.setAttribute('aria-hidden','true');
 key.append(hint);
 const rule=field.querySelector('.br-cut span').textContent,unit=figure.querySelector('.br-source span:last-child').textContent.split(' · ')[0];
 let active;
 function refresh(){
  const visible=figure.clientWidth<620&&field.getBoundingClientRect().top<0;
  const row=visible&&rows.find(r=>r.getBoundingClientRect().bottom>key.offsetHeight);
  if(active===row)return;
  active=row;key.toggleAttribute('data-reading',Boolean(row));
  if(!row)return;
  const name=row.querySelector('.br-name').firstChild.textContent;
  const number=row.querySelector('.br-delta').firstChild.textContent;
  const state=row.querySelector('.br-sr').textContent;
  hint.textContent=name+'　'+(row.dataset.hit==='unknown'?state:number+' 个百分点，'+state)+'　/　门槛 '+rule+'　·　'+unit;
 }
 addEventListener('scroll',refresh,{passive:true});addEventListener('resize',refresh);refresh();
}
function page(x){
 if(x.rule?.independent)return independentPage(x);
 const tint=x.palette!==undefined?resolvePalette(x.palette,palettes):null;
 const surface=tint?' style="background:'+tint.paper+'"':'';
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(x.metric)+' · 处理范围</title><style>'+css+'</style></head><body class="br-page"'+surface+'><main>'+draw(x,{includeStyle:false})+'</main><script>('+followRow.toString()+')()</script></body></html>';
}
module.exports={model,draw,page,axisFor,align,geometry};

// Independent thresholds use the same rational comparison and domain as joint decisions.
// A line per group, in the same order as the chart. The split encodes status only.
function junction(m){
 // Reserve space for the outer ring even when all twelve lines turn upward.
 const n=m.rows.length,dy=Math.min(13,33/((n-1)/2+.42)),width=dy*.6;
 const ink=m.rows.map((d,i)=>{
  const y=57+(i-(n-1)/2)*dy;
  const split=d.hit?-22:d.hit===false?12:0;
  const tone=d.hit?'#ff632b':d.hit===false?'#143344':'#798288';
  return `<path d="M0 ${y} H28 Q35 ${y} 40 ${y+split*.23} L54 ${y+split*.77} Q59 ${y+split} 66 ${y+split} H96" fill="none" stroke="${tone}" stroke-width="${width}"/><circle cx="97" cy="${y+split}" r="${dy*.42}" fill="${tone}"/><circle cx="97" cy="${y+split}" r="${dy*.19}" fill="#fff9e9"/>`;
 }).join('');
 return `<svg class="junction" aria-hidden="true" viewBox="0 0 105 117">${ink}</svg>`;
}
function independentPage(x){
 const m=model(x),r=m.rule,g=geometry(x,m),edge=signLabel(m.boundary);
 const op=r.operator==='atLeast'?(m.boundary>0?'≥':'≤'):(m.boundary>0?'&gt;':'&lt;');
 const cuts=`${op} ${edge}`;
 const rows=m.rows.filter(d=>d.hit);
 const names=rows.map(d=>d.name).join('、');
 const groupTag=r.localAction.startsWith('{groups}')?'<span>':'<span style="display:inline">';
 const headline=m.status==='local'?esc(r.localAction).replaceAll('{groups}',()=>groupTag+esc(names)+'</span>'):esc(m.action);
 const label=esc(x.overallLabel||'总体'),unit=esc(x.groupUnit||'组');
 const periods=x.periods.map(esc);
 const fmt=v=>v.toLocaleString('zh-CN');
 const fraction=v=>v&&v.total&&!/[&]/.test(rateLabel(v))?(100*Number(v.count)/Number(v.total)).toFixed(2)+'%':rateLabel(v);
 const reading=(items,full=false)=>items.map(v=>`<span class="observation"><b>${full?fraction(v):rateLabel(v)}</b>${v?`<small class="frac">${fmt(v.count)} / ${fmt(v.total)}</small>`:''}</span>`).join('<i>→</i>');
 const delta=(value,equal)=>{
  if(value===null)return '待核';
  let dp=Math.max(1,(String(r.thresholdPp).split('.')[1]||'').length);
  const same=()=>!equal&&value.toFixed(dp)===m.boundary.toFixed(dp);
  while(dp<6&&(same()||Math.abs(+value.toFixed(dp)-value)>.00000001&&dp<2))dp++;
  if(value!==0&&Math.abs(value)<.000001)return numberLabel(value);
  return (same()?'≈':'')+minus(value)+Math.abs(value).toFixed(dp);
 };
 const whole=m.overall?evidence(...m.overall,r):null;
 const tight=Math.abs(g.zero-g.cut)<34||cuts.length>9;
 const axis=`<div class="rail guide"${tight?' style="min-height:40px"':''}><span class="zero"${tight?' style="top:20px"':''}>0</span><strong>${cuts}</strong></div>`;
 const list=m.rows.map(d=>{
  const unknown=d.hit===null,exact=!unknown&&evidence(d.before,d.after,r).diff===0n;
  const end=g.pos(d.delta??0);
  const bar=unknown?'':`<i class="stem" style="left:${Math.min(end,g.zero)}%;width:${Math.abs(end-g.zero)}%"></i><i class="pin" style="left:${end}%"></i>`;
  return `<section data-hit="${unknown?'unknown':d.hit}">
   <div class="place"><b>${esc(d.name)}</b><span>${exact&&d.hit?`<em title="等于门槛">达线${esc(r.triggerLabel)}</em>`:(unknown?'待补数':esc(d.hit?r.triggerLabel:r.noAction))+(exact?'<em>等于门槛</em>':'')}</span></div>
   <div class="rail">${bar}</div>
   <strong class="change">${delta(d.delta,exact)}</strong>
   <div class="pair">${reading([d.before,d.after])}</div></section>`;
 }).join('');
 const summary=whole?`<aside><b>${label}</b><div class="pair">${reading(m.overall,true)}</div><strong>${delta(whole.delta,whole.diff===0n)}<small> 个百分点</small></strong></aside>`:'';
 const style=require('node:fs').readFileSync(require('node:path').join(__dirname,'../assets/rate-actions.css'),'utf8');
 const wide=m.rows.some(d=>[d.before,d.after].some(v=>v&&fmt(v.count).length+fmt(v.total).length>9));
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${esc(m.action)}</title><style>${style}</style></head>
 <body><main${wide?' class="wide"':''} style="--zero:${g.zero}%;--cut:${g.cut}%">
 <header><div><b>${esc(x.region||x.metric)}</b><time>${periods[1]}</time></div>
 <div class="hero"><h1>${headline}</h1>${x.visualCue==="junction"&&m.unknown===0?junction(m):""}</div>
 <p>${esc(x.metric)}${words[r.direction]} <b>${words[r.operator]} ${esc(r.thresholdPp)} 个百分点</b> 即${esc(r.triggerLabel)}</p>
 </header>
 <article>${x.reading?'<p class="reading">'+esc(x.reading)+'</p>':''}
 <div class="key"><b>${periods.join(' → ')}</b><span>${esc(r.triggerLabel)} ${m.hitCount} / ${m.rows.length} ${unit}${m.unknown?' · '+m.unknown+unit+'待核':''}</span></div>
 <p class="caption">${esc(x.rateLabel||x.metric)} ＝ ${esc(x.countLabel)}</p>
 <div class="frame"><div class="scale"><b>${esc(x.groupLabel||'分组')}</b>${axis}<span>百分点</span><span>两期读数</span></div>
 ${list}</div>${summary}
 <footer>${x.basis?'<div>'+esc(x.basis)+'</div>':''}来源　${esc(x.source)}</footer></article></main></body></html>`;
}
