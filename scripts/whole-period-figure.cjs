'use strict';
const {h}=require('./editorial-charts.cjs');
const num=Number.isFinite, fmt=new Intl.NumberFormat('zh-CN',{maximumSignificantDigits:15});
const f=n=>fmt.format(n), pct=n=>new Intl.NumberFormat('zh-CN',{maximumFractionDigits:1,minimumFractionDigits:1}).format(n)+'%';
const signed=n=>(n<0?'−':n>0?'+':'')+f(Math.abs(n));
const C={ink:'#263644',base:'#274f75',plan:'#a1afbb',pale:'#e9eff3',grid:'#dbe2e6',cold:'#586a79',risk:'#963d2a',riskBg:'#f8efeb',paper:'#fffefb'};
const contracts=require('./evidence-contracts.cjs');
const model=x=>contracts.prepare('target.period',x).data;
function canRender(x){try{model(x);return true}catch{return false}}
const n=a=>Math.round(a*100)/100;
const t=(x,y,s,opt={})=>'<text x="'+n(x)+'" y="'+n(y)+'" text-anchor="'+(opt.a??'start')+'" fill="'+(opt.c??C.ink)+'" font-family="inherit" font-size="'+(opt.size??22)+'" font-weight="'+(opt.w??500)+'">'+h(s)+'</text>';
const line=(x,y,X,Y,stroke,width=1,extra='')=>'<line x1="'+n(x)+'" y1="'+n(y)+'" x2="'+n(X)+'" y2="'+n(Y)+'" stroke="'+stroke+'" stroke-width="'+width+'" '+extra+'/>';
const box=(x,y,w,z,fill,stroke='none',extra='')=>'<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(z)+'" fill="'+fill+'" stroke="'+stroke+'" '+extra+'/>';
const dot=(x,y,r,fill,stroke='none',extra='')=>'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" '+extra+'/>';
const stateText=r=>r.state==='plan-only'?'仅有计划':r.state==='missing'?'实绩未报':'';
const whyRatio=r=>r.actual===null?'—':r.target===0?'无达成率（目标为 0）':'—';
const pctSafe=r=>r.ratio===null?whyRatio(r):pct(r.ratio);
const wrap=(m,W,H,body,mode)=>'<svg class="plot whole-evidence-plot whole-'+mode+'" data-chart-template="period-overview" data-v6-evidence="target.period" data-variant="'+mode+'" style="width:100%;height:auto;display:block;font-family:inherit" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+h(m.rows.map(r=>r.label+' '+(r.actual===null?stateText(r):f(r.actual))+'、目标 '+f(r.target)).join('；')+'。单位 '+m.unit)+'">'+body+'</svg>';
const rowOpen=r=>'<g data-period="'+h(r.label)+'" data-observation="'+r.state+'" data-actual="'+(r.actual??'')+'" data-target="'+r.target+'" data-rate="'+(r.ratio??'')+'" data-gap="'+(r.gap??'')+'">';
function wide(m,w=1180){
 const H=385,W=w,L=120,R=W-28,base=219, ceiling=78, zero=315;
 const ms=m.rows,max=(m.scaleMax??Math.max(...ms.flatMap(r=>[r.actual??0,r.target])))||1;
 const maxR=Math.max(115,...ms.map(r=>r.ratio??0));
 const gapMax=Math.max(1,...ms.map(r=>Math.abs(r.gap??0)));
 const span=ms.at(-1).x-ms[0].x;
 const step=(R-L)/Math.max(ms.length,span/m.interval+1);
 const xx=r=>L+step/2+(R-L-step)*(r.x-ms[0].x)/span;
 const y=v=>base-(v/max)*(base-ceiling);
 const mode=m.direction==='higher'?'rate':'margin';
 const yr=v=>mode==='rate'?351-68*v/maxR:zero-26*v/gapMax;
 const markV=r=>mode==='rate'?r.ratio:r.gap===null?null:-r.gap;
 const baseV=mode==='rate'?100:0;
 const B=Math.min(38,step*.49);
 let z=box(0,0,W,H,C.paper)+t(12,30,m.metric+'／'+m.unit,{size:23,w:700})+
 box(L+206,15,16,15,C.base)+t(L+231,29,'实际',{size:19,c:C.cold})+
 box(L+295,15,16,15,'none',C.plan)+t(L+320,29,'目标',{size:19,c:C.cold});
 if(!m.neutral){
  const focal=ms.find(r=>r.label===m.focus);
  const read=m.focusGapDigits===undefined?signed(focal.gap):'约 '+(focal.gap<0?'−':focal.gap>0?'+':'')+new Intl.NumberFormat('zh-CN',{maximumFractionDigits:m.focusGapDigits}).format(Math.abs(focal.gap));
  z+=t(R,29,m.focus+' · 实际减目标 '+read+' '+m.unit,{a:'end',size:20,w:700,c:focal.gap<0&&m.direction==='higher'||focal.gap>0&&m.direction==='lower'?C.risk:C.base});
 }
 z+=ms.filter(r=>!m.neutral&&r.label===m.focus).map(r=>box(xx(r)-step*.46,47,step*.92,325,C.riskBg)).join('');
 z+=line(L,base,R,base,C.plan)+t(L-14,base+7,'0',{a:'end',size:16,c:C.cold})+
 line(L,y(max),R,y(max),C.grid,1,'stroke-dasharray="3 5"')+t(L-14,y(max)+6,f(max),{a:'end',size:16,c:C.cold})+
 line(12,270,R,270,C.grid)+
 t(12,299,mode==='rate'?'达成率':'有利偏差',{size:19,w:700,c:C.ink})+
 t(12,327,mode==='rate'?'100% 目标':'目标减实际',{size:16,c:C.cold})+
 line(L,yr(baseV),R,yr(baseV),C.plan,1.2,'stroke-dasharray="4 5"');
 const at=(x,y,s,opts)=>t(x,y,s,{a:'middle',...opts});
 const fs=ms.length>=11?15:ms.length>=7?19:23;
 ms.forEach((r,i)=>{
   const x=xx(r),pri=!m.neutral&&r.label===m.focus, status=stateText(r),v=markV(r),prior=ms[i-1],leg=prior&&markV(prior);
   const up=Math.max(r.target,r.actual??0);const ya=y(r.actual??0),yp=y(r.target),top=y(up);
   const risk=r.gap!==null&&(m.direction==='higher'?r.gap<0:r.gap>0);
   z+=rowOpen(r);
   if(r.target>0)z+=box(x-B/2,yp,B,base-yp,C.pale,C.plan,'data-part="target"');
   else z+=line(x-B/2,base,x+B/2,base,C.plan,2,'data-part="target"');
   if(r.actual!==null)
    z+=r.actual>0?box(x-B*.29,ya,B*.58,base-ya,pri?C.ink:C.base,'none','data-part="actual"'):line(x-B*.29,base,x+B*.29,base,C.base,2,'data-part="actual"');
   if(pri&&ya!==yp)z+=line(x+B*.71,ya,x+B*.71,yp,risk?C.risk:C.base,2,'data-part="gap"');
   if(r.actual===null) z+=at(x,top-8,f(r.target),{size:fs,c:C.cold})+at(x,262,status,{size:Math.min(fs-1,17),c:C.cold});
   else if(ms.length>=10)z+=at(x,top-17,f(r.actual),{size:fs,w:pri?750:630,c:C.base})+at(x,top-3,f(r.target),{size:fs-1,c:C.cold});
   else z+=at(x,top-8,f(r.actual)+' / '+f(r.target),{size:fs,w:pri?750:600});
   z+=at(x,240,r.label,{size:fs,w:pri?750:550});
   if(v!==null){
    if(mode==='rate'&&i&&leg!==null&&r.x-prior.x<=m.interval)
      z+=line(xx(prior),yr(leg),x,yr(v),C.base,2,'data-part="rate-segment"');
    z+=dot(x,yr(v),pri?5.2:3.8,pri&&risk?C.risk:C.base,'none','data-part="'+(mode==='rate'?'attainment':'margin')+'"');
    z+=at(x,365,mode==='rate'?pct(v):signed(v),{size:pri?Math.min(28,fs+5):fs,w:pri?760:600,c:risk&&pri?C.risk:C.base});
   }else z+=at(x,365,r.actual===null?'—':r.target===0?'目标为 0':'—',{size:fs-1,c:C.cold});
   z+='</g>';
 });
 return wrap(m,W,H,z,'wide');
}
function narrow(m){
 const W=390,L=18,R=367,step=123,H=68+step*m.rows.length;
 const max=(m.scaleMax??Math.max(...m.rows.flatMap(r=>[r.actual??0,r.target])))||1;
 const maxR=Math.max(112,...m.rows.map(r=>r.ratio??0));
 const x=v=>L+v/max*(R-L), xr=v=>L+v/maxR*(R-L);
 let z=box(0,0,W,H,C.paper)+t(L,21,'实际／目标　　单位：'+m.unit,{size:15,w:710})+
 t(R,43,'金额同尺，从 0 起',{a:'end',size:11,c:C.cold});
 m.rows.forEach((r,i)=>{
 const y=61+i*step,pri=!m.neutral&&r.label===m.focus;
 const bad=r.gap!==null&&(m.direction==='higher'?r.gap<0:r.gap>0);
 z+=rowOpen(r)+(pri?box(2,y-11,386,113,C.riskBg):'')+line(L,y-10,R,y-10,C.grid);
 z+=t(L,y+12,r.label,{size:17,w:730})+t(R,y+12,(r.actual===null?stateText(r):f(r.actual))+' / '+f(r.target),{a:'end',size:16,w:680});
 z+=r.target>0?box(L,y+24,x(r.target)-L,12,C.pale,C.plan,'data-part="target"'):line(L,y+24,L,y+36,C.plan,2,'data-part="target"');
 if(r.actual!==null)z+=r.actual>0?box(L,y+27,x(r.actual)-L,6,C.base,'none','data-part="actual"'):line(L,y+26,L,y+34,C.base,2,'data-part="actual"');
 if(m.direction==='higher'){
 z+=t(L,y+61,'达成 '+pctSafe(r),{size:13,w:690,c:pri&&bad?C.risk:C.ink})+t(R,y+61,'100% 刻线',{a:'end',size:11,c:C.cold});
 z+=line(L,y+79,R,y+79,C.grid,3)+line(xr(100),y+73,xr(100),y+85,C.plan,1.5);
 if(r.ratio!==null)z+=line(L,y+79,xr(r.ratio),y+79,C.base,3)+dot(xr(r.ratio),y+79,3.7,pri&&bad?C.risk:C.base,'none','data-part="attainment"');
 }else z+=t(L,y+65,'目标减实际 '+(r.gap===null?'—':signed(-r.gap)),{size:13,w:690,c:pri&&bad?C.risk:C.ink});
 z+='</g>';
 });
 return wrap(m,W,H,z,'narrow');
}
const style='<style>.whole-evidence{container-type:inline-size}.whole-evidence .whole-narrow{display:none!important}@container (max-width:555px){.whole-evidence .whole-narrow{display:block!important}.whole-evidence .whole-wide{display:none!important}}@media print{.whole-evidence .whole-narrow{display:none!important}.whole-evidence .whole-wide{display:block!important}}</style>';
function render(x,variant){
 const m=model(x);
 if(variant==='wide')return wide(m,Math.max(960,x.plotWidth??1180));
 if(variant==='narrow')return narrow(m);
 return style+'<div class="whole-evidence">'+wide(m) + narrow(m)+'</div>';
}
module.exports={model,canRender,render};
