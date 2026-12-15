'use strict';
const {contribution,renderContributionBridge}=require('./projection-contribution-bridge.cjs');
const H=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const F=n=>Number(n.toPrecision(13)).toLocaleString('en-US',{maximumFractionDigits:15});
const S=n=>(n>0?'+':n<0?'−':'')+F(Math.abs(n));
const requireThat=(p,m)=>{if(!p)throw new Error(m)};
function targetData(c,f){
 const unit=f[c.rows[0].target]?.unit;
 requireThat(['higher','lower'].includes(c.direction) && Number.isFinite(c.interval)&&c.interval>0 && [undefined,'spread','rulers','overview'].includes(c.view),'target-track needs direction, interval and a supported view');
 requireThat(c.rows.every((r,i)=>Number.isFinite(r.x)&&(!i||r.x>c.rows[i-1].x))&&new Set(c.rows.map(r=>r.label)).size===c.rows.length,'target-track needs distinct ordered periods');
 const rows=c.rows.map(r=>{
  const target=f[r.target],actual=r.fact==null?null:f[r.fact];
  requireThat(unit&&target&&target.unit===unit&&target.value>=0&&(r.fact==null||actual&&actual.unit===unit&&actual.value>=0),'target and actual must use one nonnegative metric; use null only for unreported actual');
  return {...r,t:target.value,a:actual?.value??null,d:actual?actual.value-target.value:null};
 });
 requireThat(rows.some(r=>r.a!==null)&&Math.max(...rows.flatMap(r=>[r.t,r.a??0]))>0,'target-track needs reported actual and a nonzero scale');
 if(c.view===undefined||c.view==='overview')require('./evidence-contracts.cjs').prepare('target.period',periodSpec(c,rows,unit));
 return {rows,unit};
}
const periodSpec=(c,rows,unit)=>({rows:rows.map(r=>({label:r.label,x:r.x,actual:r.a,target:r.t,status:r.status})),unit,orderedTime:true,interval:c.interval,direction:c.direction,plotWidth:1180,focusPeriod:c.focusPeriod,neutral:c.neutral});
const structureSpec=(c,rows,total)=>({...total,rows,partition:c.partition,periods:c.periods,neutral:c.neutral});
function signedData(c,f){
 const before=f[c.open],after=f[c.close];
 requireThat(before&&after&&before.unit===after.unit&&c.partition==='exclusive-and-complete','signed bridge needs both totals and a declared exclusive, complete partition');
 const rows=c.rows.map(r=>{const a=f[r.before],b=f[r.fact];requireThat(a&&b&&a.unit===before.unit&&b.unit===before.unit,'signed bridge units must agree');return {label:r.label,first:a.value,last:b.value};});
 const total={before:before.value,after:after.value,unit:before.unit};
 if(c.view==='structure')require('./evidence-contracts.cjs').prepare('contribution.structure',structureSpec(c,rows,total)); else contribution(rows,total);
 return {rows,total};
}
const refs=c=>!c?[]:c.kind==='target-track'?c.rows.map(r=>r.target):c.kind==='signed-bridge'?[c.open,c.close,...c.rows.map(r=>r.before)]:[];
const T=(x,y,s,cls='',anchor='start')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'" text-anchor="'+anchor+'">'+H(s)+'</text>';
const L=(x,y,x2,y2,cls)=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" class="'+cls+'"/>';
const wrap=(alt,body,cls)=>'<svg class="plot jr-plot '+cls+'" viewBox="0 0 1440 430" role="img" aria-label="'+H(alt)+'">'+body+'</svg>';
function targetPlot(c,f){
 const {rows,unit}=targetData(c,f);if(c.view===undefined||c.view==='overview'){
  const adapter=require('./whole-period-figure.cjs');
  return adapter.render(periodSpec(c,rows,unit),'wide');
 }
 const first=rows[0].x,last=rows.at(-1).x;const x=r=>183+1120*(r.x-first)/(last-first);
 const all=rows.flatMap(r=>[r.t,r.a??0]), max=Math.max(...all);
 const y=v=>227-v/max*162;
 const actualSegments=[];let cur=[];
 for(const r of rows){if(r.a===null){if(cur.length)actualSegments.push(cur);cur=[];continue;}if(cur.length&&r.x-cur.at(-1).x>c.interval){actualSegments.push(cur);cur=[];}cur.push(r);}if(cur.length)actualSegments.push(cur);
 const path=(arr,key)=>arr.map((r,i)=>(i?'L':'M')+x(r)+' '+y(r[key])).join(' ');
 const end=rows.filter(r=>r.a!==null).at(-1);
 const width=rows.length>7?88:108;
 const negative=r=>c.direction==='higher'?r.d<0:r.d>0;
 const split=(a,b)=>{if(a.d*b.d>=0)return [[a,b,negative(a.d===0?b:a)]]; const ratio=a.d/(a.d-b.d), cross={x:a.x+(b.x-a.x)*ratio,t:a.t+(b.t-a.t)*ratio,a:a.t+(b.t-a.t)*ratio};return [[a,cross,negative(a)],[cross,b,negative(b)]];};
 let h=T(0,22,unit+' / 共尺・零起点','jr-note')+T(1440,22,'实线 实际  ／  虚线 目标','jr-note','end')+L(76,227,1368,227,'jr-rule')+T(52,233,'0','jr-note','end');
 const targetSegments=[];let ts=[];for(const r of rows){if(ts.length&&r.x-ts.at(-1).x>c.interval){targetSegments.push(ts);ts=[];}ts.push(r);}if(ts.length)targetSegments.push(ts);
 h+=targetSegments.map(a=>'<path d="'+path(a,'t')+'" class="jr-target"/>').join('');
 h+=actualSegments.map(points=>'<path d="'+path(points,'a')+'" pathLength="1" class="jr-actual jr-inkdraw"/>').join('');
 if(c.view!=='rulers')h+=actualSegments.flatMap(points=>points.slice(1).flatMap((b,i)=>split(points[i],b))).map(([a,b,bad])=>'<path class="jr-area jr-reveal '+(bad?'jr-bad':'jr-good')+'" d="M'+x(a)+' '+y(a.t)+' L'+x(b)+' '+y(b.t)+' L'+x(b)+' '+y(b.a)+' L'+x(a)+' '+y(a.a)+' Z"/>').join('');
 h+=rows.map(r=>{
  const xx=x(r),chosen=r===end;
  const mark=r.a===null?'':('<circle cx="'+xx+'" cy="'+y(r.a)+'" r="'+(chosen?6:4)+'" class="jr-dot"/>');
  const ruler=r.a!==null&&(chosen||c.view==='rulers')?L(xx+10,y(r.t),xx+10,y(r.a),'jr-gap-line'+(negative(r)?' jr-bad':' jr-good')):'';
  return '<g data-period="'+H(r.label)+'" data-actual="'+(r.a??'')+'" data-target="'+r.t+'" data-gap="'+(r.d??'')+'">'+(chosen?'<rect x="'+(xx-width/2)+'" y="251" width="'+width+'" height="158" rx="2" class="jr-focus"/>':'')+mark+ruler+ T(xx,276,r.label,'jr-note','middle')+T(xx,315,r.a===null?'未报':F(r.a),'jr-value','middle')+T(xx,352,F(r.t),'jr-row','middle')+T(xx,390,r.d===null?'—':S(r.d),'jr-result jr-reveal '+(r.d===null||r.d===0?'jr-neutral':negative(r)?'jr-bad':'jr-good'),'middle')+'</g>';
 }).join('');
 h+=L(0,291,1440,291,'jr-rule')+L(0,366,1440,366,'jr-rule')+T(0,315,'实际','jr-note')+T(0,352,'目标','jr-note')+T(0,390,'实际减目标','jr-note');
 return wrap(rows.map(r=>r.label+' 实际 '+(r.a===null?'未报':F(r.a))+' 目标 '+F(r.t)+(r.d===null?'':' 差额 '+S(r.d))).join('；')+'。单位 '+unit,h,'jr-track');
}
function signedPlot(c,f){
 const {rows,total}=signedData(c,f);
 if(c.view==='structure')return require('./structure-evidence.cjs').render(structureSpec(c,rows,total));
 return wrap(rows.map(r=>r.label+' '+S(r.last-r.first)).join('；')+'；净变化 '+S(total.after-total.before),
 '<g class="jr-bridge" transform="translate(28,18) scale(1.46 1.26)">'+renderContributionBridge(rows,total,{width:950,styled:true,title:'各分项如何加总',unit:total.unit,lowerIsBetter:c.direction==='lower'})+'</g>','jr-bridge-plot');
}
module.exports={targetData,signedData,targetPlot,signedPlot,refs};
