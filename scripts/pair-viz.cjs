'use strict';
const {recommend,plot,unitClash}=require('./operating-chart-match.cjs'),{h}=require('./editorial-charts.cjs');
const fmt=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
const f=x=>fmt.format(x),sg=x=>(x>0?'+':x<0?'−':'')+f(Math.abs(x)),P='#b9c7d1',B='#365d7a',N='#94462f',G='#407365',M='#344b5b',R='#d5dfe4';
const tx=(x,y,s,aa='middle',c=M,w=550,z=14)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+aa+'" fill="'+c+'" font-weight="'+w+'" font-size="'+z+'">'+h(String(s))+'</text>';
const rect=(x,y,w,h,c,meta='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+c+'" '+meta+'/>';
const ln=(x,y,X,Y,c=R)=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'"/>';
const dot=(x,y,c,rr=4.7)=>'<circle cx="'+x+'" cy="'+y+'" r="'+rr+'" fill="'+c+'"/>';
const D='#175c59', S='#546573', C='#30424c', grid='#e1e7e6', dry='#A55034';
const rules=(x,y,X,Y,color=grid,sw=1,more='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+color+'" stroke-width="'+sw+'" '+more+'/>';
const mark=(x,y,prior,r=prior?4.8:5.5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(prior?'#fff':D)+'" stroke="'+(prior?S:'#fff')+'" stroke-width="'+(prior?1.7:1.4)+'" data-period="'+(prior?'prior':'current')+'"/>';
const rail=(x,y,w,fill,attr='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="7" rx="3.5" fill="'+fill+'" '+attr+'/>';
function progress(x,q,rows){
 const W=plot(x).W,step=W<500?65:61,H=58+step*rows.length,pad=W-14, left=16, right=W-16,w=right-left;
 const rates=rows.map(r=>r.actual/r.target), max=Math.max(...rates), top=Math.max(1.2,max*1.04), X=n=>left+w*n/top, goal=X(1);
 const fmtRate=r=>r<1&&r>=.99995?'<100%':r>1&&r<=1.00005?'>100%':f(r*100)+'%';
 const unit=[x.viewLabel,x.unit].filter(Boolean).join(' · ');
 let s=tx(left,19,unit,'start',S,650,12)+tx(goal,20,'100% 目标','middle',C,700,11);
 rows.forEach((r,i)=>{const y=44+i*step,rate=rates[i],gap=r.actual-r.target,yes=gap>=0;
   s+=tx(left,y,r.label,'start',C,750,13)+tx(pad,y,fmtRate(rate),'end',yes?D:dry,750,16);
   s+=rail(left,y+9,w,'#e7eeed')+rail(left,y+9,w*rate/top,yes?D:'#597286','data-progress="'+rate+'"')+rules(goal,y+6,goal,y+20,C,1.35,'data-goal="1"');
   s+=tx(left,y+36,'实际 '+f(r.actual)+'  /  目标 '+f(r.target),'start',S,550,11)+tx(pad,y+36,'差额 '+sg(gap),'end',yes?D:dry,700,11);
 });
 const alt=unit+'。'+rows.map((r,i)=>r.label+'：实际 '+f(r.actual)+'，目标 '+f(r.target)+'，差额 '+sg(r.actual-r.target)+'，达成 '+fmtRate(rates[i])).join('；');
 return {route:q,html:'<svg data-chart-template="progress-track" data-rate-domain="'+top+'" role="img" aria-label="'+h(alt)+'" viewBox="0 0 '+W+' '+H+'">'+s+'</svg>'};
}
function targetGap(x,q,rows){
 const lower=x.direction==='lower';
 const data=rows.map(r=>({...r,d:(r.actual-r.target)*(lower?-1:1)})).sort((a,b)=>a.d-b.d);
 const cap=Math.max(...data.map(r=>Math.abs(r.d)))||1;
 const unit=[x.viewLabel,x.unit].filter(Boolean).join(' · ');
 const exact=n=>n!==0&&f(n)==='0'?new Intl.NumberFormat('zh-CN',{maximumSignificantDigits:3}).format(n):f(n);
 const signed=n=>(n>0?'+':n<0?'−':'')+exact(Math.abs(n));
 return {route:q,html:'<section class="target-gap" data-chart-template="target-gap" aria-label="目标偏差"><header><span>'+h(unit||'同期目标')+'</span><span>'+(lower?'目标 − 实际（越低越好）':'实际 − 目标（越高越好）')+'</span></header><div class="tg-axis" aria-hidden="true"><div><span>未达</span><b>0</b><span>好于目标</span></div></div>'+data.map(r=>{
 const pos=r.d>=0, len=Math.abs(r.d)/cap*47.5;
 return '<div class="tg-row '+(r.d<0?'miss':r.d>0?'beat':'even')+'" data-actual="'+r.actual+'" data-target="'+r.target+'" data-gap="'+r.d+'"><strong>'+h(r.label)+'</strong><div class="tg-plot" aria-hidden="true"><i style="left:'+(pos?50:50-len)+'%;width:'+len+'%"></i></div><b class="tg-value">'+signed(r.d)+'</b><div class="tg-detail">实际 <b>'+exact(r.actual)+'</b><span>目标 '+exact(r.target)+'</span><span class="tg-note">'+(r.d<0?'未达':r.d>0?'好于目标':'贴线达标')+'</span></div></div>';
 }).join('')+'</section>'};
}
function targetPair(x,q,rows){
 const cap=Math.max(...rows.flatMap(r=>[r.actual,r.target]))||1;const label=[x.viewLabel,x.unit].filter(Boolean).join(' · ');const low=x.direction==='lower';
 const n=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:6});const f=v=>n.format(v);const gs=v=>(v>0?'+':v<0?'−':'')+f(Math.abs(v));
 return {route:q,html:'<section class="jp-target-pair" data-chart-template="target-pair" aria-label="实际与目标分组对照"><header><span>'+h(label||'同期目标')+'</span><span>两组同尺 · 从零起</span></header>'+rows.map(r=>{const g=r.actual-r.target;return '<div class="jpt-row"><div class="jpt-key"><strong>'+h(r.label)+'</strong><span class="'+((low?g>0:g<0)?'jpt-risk':'')+'">实际−目标 '+gs(g)+'</span></div>'+[['target','目标',r.target],['actual','实际',r.actual]].map(([k,l,v])=>'<div class="jpt-track"><span>'+l+'</span><div aria-hidden="true"><i class="'+k+'" data-value="'+v+'" style="width:'+100*(v/cap)+'%"></i></div><b>'+f(v)+'</b></div>').join('')+'</div>';}).join('')+'</section>'};
}
function draw(x){
 if(x.question&&x.metric&&x.periods&&x.rows?.some(r=>Object.hasOwn(r,'before')||Object.hasOwn(r,'after')))return require('./c25-question.cjs').draw(x);
 const q=recommend(x),rows=x.intent==="rank"?[...x.rows].sort((a,b)=>b.actual-a.actual):x.intent==='delta'&&q.id!=='value-table'?x.rows.map(r=>({...r,actual:undefined,delta:r.after-r.before})).sort((a,b)=>b.delta-a.delta):x.rows;
 if(q.id==='contribution-structure')return {route:q,html:require('./structure-evidence.cjs').render(x)};
 if(q.id==='period-overview')return {route:q,html:require('./whole-period-figure.cjs').render(x)};
 if(['target-overlap','time-line','beeswarm','box-summary','bubble-matrix','heat-count'].includes(q.id))return require('./adaptive-figures.cjs').draw(x,q);
 if(q.id==='target-pair')return targetPair(x,q,rows);
 if(q.id==='target-gap')return targetGap(x,q,rows);
 if(q.id==='progress-track')return progress(x,q,rows);
 if(q.id==='value-table'){
  const cols=x.intent==='distribution'?[['观测值','values']]:x.intent==='trend'&&rows.some(r=>Object.hasOwn(r,'target'))?[['实际','actual'],['目标','target'],['状态','status']]:x.intent==='target'?[['实际','actual'],['目标','target'],['缺口','targetGap']]:x.intent==='contribution'?[['分项差额','delta']]:x.intent==='rank'||x.intent==='trend'?[['实际','actual']]:x.intent==='matrix'?Array.from({length:Math.max(1,...rows.map(r=>r.cells?.length||0))},(_,i)=>[x.columns?.[i]||'期间 '+(i+1),i]):[['前窗','before'],['本窗','after'],['变化','gap']];
  return {route:q,html:'<table><thead><tr><th>对象</th>'+cols.map(([a])=>'<th scope="col">'+h(a)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+h(r.label)+'</th>'+cols.map(([,k])=>'<td>'+h((k==='gap'&&!unitClash(x)&&Number.isFinite(r.before)&&Number.isFinite(r.after)?sg(r.after-r.before):k==='targetGap'&&!unitClash(x)&&Number.isFinite(r.actual-r.target)?sg(r.actual-r.target):typeof k==='number'?r.cells?.[k]:k==='status'?({reported:'已报',missing:'实绩未报','plan-only':'仅有计划'})[r.status]??(r.actual==null?'实绩未报':'已报'):k==='values'&&Array.isArray(r.values)?r.values.join('、'):r[k])??'未提供')+(unitClash(x)&&typeof r.unit==='string'?' '+h(r.unit):'')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'};
 }

 if(!['paired-bar','dumbbell','single-bar','signed-bar','actual-plan'].includes(q.id))throw new Error('专项模板由 '+q.drawing+' 渲染，不伪造示意图');
 const paired=['paired-bar','dumbbell'].includes(q.id),target=q.id==='actual-plan', values=rows.flatMap(r=>paired?[r.before,r.after]:target?[r.actual,r.target]:[r.actual??r.delta]), vmin=Math.min(...values),vmax=Math.max(...values),dw=q.id==='dumbbell',gap=vmax-vmin,g=10**Math.floor(Math.log10(gap||1)),tickStep=gap/g<2?g/2:gap/g>5?g*2:g;
 const low=dw?Math.floor((vmin-gap*.12)/tickStep)*tickStep:Math.min(0,vmin),high=dw?Math.ceil((vmax+gap*.12)/tickStep)*tickStep:Math.max(0,vmax),scale=(high-low)||1;
 const {W,left,right,usable}=plot(x,paired),X=v=>left+(v-low)/scale*usable,zero=X(0),pad=W-14,step=paired?(q.id==='dumbbell'?(W<500?54:61):W<500?54:60):target?55:W<500?35:41,H=55+rows.length*step;
 if(usable<105)return draw({...x,intent:'precision',rows:rows.map(r=>({...r,before:r.before??r.actual??r.delta,after:r.after??r.target}))});
 const base=[x.viewLabel,x.unit].filter(Boolean).join(' · ');const dp=Number.isInteger(x.decimals)?x.decimals:values.some(v=>!Number.isInteger(v))?2:0;const labelValue=n=>new Intl.NumberFormat('zh-CN',{minimumFractionDigits:dp,maximumFractionDigits:dp}).format(n);
 let s=tx(15,23,base,'start',C,650,12);
 if(dw){for(let v=low;v<=high+tickStep*1e-6;v+=tickStep){const k=X(v);if(W<500&&v>low&&v<high&&Math.round((v-low)/tickStep)%2===1)continue;s+=rules(k,39,k,H-21,grid,.65)+tx(k,H-9,f(Math.round(v*1e8)/1e8),'middle',S,500,10);}}
 else s+=rules(zero,39,zero,H-21)+tx(zero,H-9,'0','middle',S,500,10);
 if(paired){
   const u=Math.max(130,Math.round(W*.44)),v=u+58;
   s+=(q.id==='dumbbell'?mark(u,18,true,3.8)+mark(v,18,false,4.4):rect(u-7,12,14,8,P)+rect(v-7,12,14,8,B))+tx(u+9,23,'前窗','start',M,550,12)+tx(v+9,23,'本窗','start',M,550,12)+tx(pad,23,'变化','end',M,650,12);
   rows.forEach((r,i)=>{const y=(q.id==='dumbbell'?56+i*step:61+i*step),x0=X(r.before),x1=X(r.after),change=r.after-r.before,c=change<0?N:G,rel=r.before>0?change/r.before:null;
    s+=tx(16,y+5,r.label,'start',M,750)+tx(pad,y+5,rel===null?sg(change):sg(rel*100)+'%','end',c,750,16);
    if(q.id==='dumbbell'){
      s+=rules(14,y+27,W-14,y+27,grid,.75)
        +rules(Math.min(x0,x1),y,Math.max(x0,x1),y,'#78928f',2.1,'stroke-linecap="round" data-link="pair"')
        +mark(x0,y,true,Math.abs(x0-x1)<1?8.3:4.8)+mark(x1,y,false)
        +tx(x0,y-12,labelValue(r.before),'middle',S,550,12)
        +tx(x1,y+19,labelValue(r.after),'middle',D,750,13);
    }
    else{
      const p0=x0>=zero,p1=x1>=zero;
      s+=rect(Math.min(x0,zero),y-16,Math.abs(x0-zero),12,P,'data-before="'+r.before+'"')+rect(Math.min(x1,zero),y+4,Math.abs(x1-zero),12,B,'data-after="'+r.after+'"');
      s+=tx(x0+(p0?6:-6),y-6,labelValue(r.before),p0?'start':'end',M,550,13)+tx(x1+(p1?6:-6),y+14,labelValue(r.after),p1?'start':'end',B,750,13);
      s+=ln(12,y+24,W-14,y+24,'#e5eaec');
    }
   });
 }else if(target){
  s+=tx(pad,23,'实际−目标','end',M,650,12);
  rows.forEach((r,i)=>{const y=55+i*step,v=X(r.actual),t=X(r.target),gap=r.actual-r.target;
   s+=tx(16,y+5,r.label,'start',M,700)+rect(Math.min(zero,v),y-6,Math.abs(v-zero),11,B,'data-actual="'+r.actual+'"')+'<line x1="'+t+'" y1="'+(y-12)+'" x2="'+t+'" y2="'+(y+12)+'" stroke="'+M+'" stroke-width="2" data-target="'+r.target+'"/>'+tx(pad,y+5,sg(gap),'end',(x.direction==='lower'?gap>0:gap<0)?N:G,750,15)+tx(left,y+24,'实际 '+labelValue(r.actual)+' ／ 目标 '+labelValue(r.target),'start',M,550,12);
  });
 }else rows.forEach((r,i)=>{const y=51+i*step,v=r.actual??r.delta,xv=X(v);s+=tx(16,y+5,r.label,'start',M,650)+rect(Math.min(zero,xv),y-6,Math.abs(zero-xv),12,v<0?N:B,'data-value="'+v+'"')+tx(pad,y+5,q.id==='signed-bar'?sg(v):f(v),'end',v<0?N:M,700);});
 const label=base+'。'+rows.map(r=>r.label+'：'+(paired?f(r.before)+' → '+f(r.after):target?'实际 '+f(r.actual)+'，目标 '+f(r.target)+'，缺口 '+sg(r.actual-r.target):f(r.actual??r.delta))).join('；');
 return {route:q,html:'<svg data-chart-template="'+q.id+'" role="img" aria-label="'+h(label)+'" viewBox="0 0 '+W+' '+H+'">'+s+'</svg>'};
}
function responsive(x){
 const one=draw(x);if(one.route.id.startsWith('c25-')||['target-gap','target-pair','period-overview','contribution-structure'].includes(one.route.id))return one.html;
 return '<div class="chart-fit"><div class="chart-roomy">'+draw(x).html+'</div><div class="chart-narrow">'+draw({...x,plotWidth:360}).html+'</div></div>';
}
const responsiveCss=".jp-target-pair{font:500 13px/1.35 system-ui,'Microsoft YaHei',sans-serif;color:#233d39}.jp-target-pair header,.jpt-key,.jpt-track{display:grid;align-items:center;grid-template-columns:1fr auto;gap:9px}.jp-target-pair header{padding:8px 0;border-block:1px solid #d9e2dc;color:#466059}.jpt-row{padding:10px 0;border-bottom:1px solid #d9e2dc;break-inside:avoid}.jpt-key{margin-bottom:6px}.jpt-key span,.jpt-track span{color:#506561}.jpt-key .jpt-risk{color:#925340}.jpt-track{grid-template-columns:2em minmax(1px,1fr) minmax(3em,max-content);margin-top:5px}.jpt-track>div{height:8px;border-left:1px solid #889c95}.jpt-track i{display:block;height:8px;background:#225b51}.jpt-track i.target{background:#9eb5af}.jpt-track b{text-align:right;font-variant-numeric:tabular-nums}"+".target-gap{color:#233b3d;font:500 13px/1.45 system-ui,'Microsoft YaHei',sans-serif;container-type:inline-size;--good:#235e54;--bad:#965038;--rule:#d9e1dc;--muted:#52615f}.target-gap header{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.2em 1em;border-block:1px solid var(--rule);padding:8px 0;font-weight:650}.target-gap header span+span{color:var(--muted);font-weight:500}.tg-axis,.tg-row{display:grid;grid-template-columns:minmax(5.3em,.95fr) minmax(5em,3fr) minmax(4.7em,.55fr);column-gap:10px}.tg-axis{padding-top:10px;color:var(--muted);font-size:12px}.tg-axis>div{grid-column:2;display:grid;grid-template-columns:1fr auto 1fr;align-items:center}.tg-axis span:first-child{text-align:left}.tg-axis b{font-weight:600}.tg-axis span:last-child{white-space:nowrap;text-align:right}.tg-row{padding:9px 0 8px;border-bottom:1px solid var(--rule);align-items:center}.tg-row strong{overflow-wrap:anywhere}.tg-plot{position:relative;height:22px;background:linear-gradient(90deg,transparent calc(50% - .5px),#869591 calc(50% - .5px),#869591 calc(50% + .5px),transparent calc(50% + .5px))}.tg-plot i{position:absolute;top:6px;height:10px;border-radius:1px;background:var(--good)}.tg-value{font-size:16px;font-variant-numeric:tabular-nums;text-align:right;overflow-wrap:anywhere;color:var(--good)}.miss .tg-plot i{background:var(--bad)}.miss .tg-value{color:var(--bad)}.even .tg-value{color:var(--muted)}.tg-detail{grid-column:1/-1;display:flex;gap:4px 13px;flex-wrap:wrap;color:var(--muted);font-size:12px;font-variant-numeric:tabular-nums}.tg-detail b{color:#263c3e}.tg-note{margin-left:auto}@container(max-width:300px){.tg-axis,.tg-row{column-gap:6px;grid-template-columns:minmax(4em,.8fr) minmax(3em,2fr) minmax(3.5em,.7fr)}.tg-axis{font-size:10px}}"+'.chart-fit{container-type:inline-size}.chart-narrow{display:none}.chart-fit svg{width:100%;height:auto}.chart-fit table{width:100%}@media screen{@container (max-width:510px){.chart-roomy{display:none}.chart-narrow{display:block}}}';
module.exports={draw,responsive,responsiveCss};
