'use strict';
const assert=require('node:assert/strict'),{periodAxis}=require('./period-evidence.cjs');
const p={ink:'#17343d',mut:'#526465',rule:'#c2c8bd',teal:'#28665f',blue:'#315d85',hot:'#a43f29',cream:'#fbfaf4',paper:'#efeee5',fog:'#e5eee7',pink:'#f5e3d9'};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=v=>v.toLocaleString('zh-CN'), pc=v=>(v*100).toFixed(2)+'%';
const t=(x,y,s,o={})=>'<text x="'+x+'" y="'+y+'" fill="'+(o.c||p.ink)+'" font-size="'+(o.sz||17)+'" font-weight="'+(o.w||520)+'" text-anchor="'+(o.a||'start')+'">'+esc(s)+'</text>';
const r=(x,y,w,h,c,e='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" '+e+'/>';
const l=(x,y,xx,yy,c=p.rule,w=1,d='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+xx+'" y2="'+yy+'" stroke="'+c+'" stroke-width="'+w+'" '+(d?'stroke-dasharray="'+d+'"':'')+'/>';
const circle=(x,y,d,c=p.blue,e='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+d+'" stroke="'+c+'" stroke-width="2.4" fill="'+p.cream+'" '+e+'/>';
const trace=(points,c=p.blue)=>'<polyline points="'+points.map(x=>x.join(',')).join(' ')+'" stroke="'+c+'" stroke-width="3" fill="none" stroke-linejoin="round"/>';
const svg=(w,h,content,desc)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(desc)+'">'+content+'</svg>';
const muted=(x,y,s)=>t(x,y,s,{c:p.mut,sz:14});
function regionBands(f,{first=283,last=771,left=167,right=866,thresholdLabel='上限',numLabel='事件件数',denLabel='基数件数'}={}){
 assert(f.months.every(m=>m.region),'complete regional series required');
 const a=periodAxis(f.periods,first,last), rate=f.months.map(m=>m.region.rate*100), cap=Number(f.capPercent);
 const lo=Math.max(0,Math.floor(Math.min(cap,...rate)-.4)), hi=Math.ceil(Math.max(cap,...rate)+.35);
 const by=v=>151-71*(v-lo)/(hi-lo), th=by(cap);
 let b=t(23,93,'区域比率',{sz:19,w:760})+muted(23,119,lo+'%–'+hi+'% 局部尺')+l(left,151,right,151)+l(left,th,right,th,p.hot,1.4,'6 5')+t(right-4,th+20,cap+'% '+thresholdLabel,{a:'end',c:p.hot,sz:14});
 b+=trace(f.months.map((m,i)=>[a[m.period],by(rate[i])]));
 f.months.forEach((m,i)=>{const x=a[m.period],v=rate[i],main=m.region.status==='over'?p.hot:p.blue;b+=circle(x,by(v),6,main,'data-rate="'+m.region.rate+'"')+t(x,by(v)-14,pc(m.region.rate),{sz:23,c:main,w:760,a:'middle'});});
 for(const [j,key,label] of [[0,'denominator',denLabel],[1,'numerator',numLabel]]){
   const y=181+j*57, max=Math.max(1,...f.months.map(m=>m.region[key])), w=Math.min(86,(last-first)/(f.periods.length-1)*.51);
   b+=l(23,y-15,right,y-15)+t(23,y+11,label,{sz:17,w:700})+muted(23,y+31,'条形从 0 件起');
   for(const m of f.months){const x=a[m.period],value=m.region[key],len=w*value/max;b+=t(x,y+9,n(value),{sz:18,w:730,a:'middle'})+r(x-w/2,y+19,w,6,p.paper)+r(x-w/2,y+19,len,6,j?p.blue:p.teal,'data-count="'+value+'" data-count-max="'+max+'" data-full-width="'+w+'"');}
 }
 return {content:b,axis:a,rate:{lo,hi,base:151,span:71}};
}
function siteBands(f,{first=283,last=771,left=167,right=866,start=348}={}){
 assert(f.months.every(m=>m.region),'complete matrix required');
 const a=periodAxis(f.periods,first,last), cap=Number(f.capPercent), all=f.months.flatMap(m=>m.cells), ymax=Math.max(1,Math.ceil(Math.max(cap,...all.map(c=>c.rate*100))/2)*2);
 const pick=f.months.at(-1).cells;
 let b=t(23,start-19,'网点比率',{sz:19,w:780})+t(right,start-19,'共用 0%–'+ymax+'% 纵尺　虚线为 '+cap+'% 上限　分数＝原始分子 / 分母',{sz:14,c:p.mut,a:'end'});
 pick.forEach((row,i)=>{
  const y=start+i*81, yy=v=>y+54-(v/ymax)*35, data=f.months.map(m=>m.cells.find(c=>c.object===row.object)), c=i%2?p.teal:p.blue;
  b+=l(23,y-2,right,y-2)+t(23,y+38,row.object,{sz:20,w:770})+l(left,yy(cap),right,yy(cap),p.rule,1,'5 6')+trace(data.map((d,j)=>[a[f.periods[j]],yy(d.rate*100)]),c);
  data.forEach((d,j)=>{const x=a[f.periods[j]], color=d.status==='over'?p.hot:c;b+=circle(x,yy(d.rate*100),4.3,color,'data-group-rate="'+d.rate+'"')+t(x,yy(d.rate*100)-9,pc(d.rate),{sz:16,w:760,a:'middle',c:color})+t(x,y+73,n(d.numerator)+' / '+n(d.denominator),{sz:14,c:p.mut,a:'middle'});})
 });
 return {content:b,height:start+pick.length*81+9};
}
function excessBars(rows,{seriesLabel='超过允许件数',actualLabel='实际',allowedLabel='允许',unit='件'}={}){
 assert(rows.length&&rows.every(a=>Number.isInteger(a.delta)),'derived exact excess required');
 const label={over:'越线',at:'贴线',under:'未越线'}, ymax=Math.max(1,...rows.map(x=>x.delta)), x=161, span=344, delta=s=>Math.max(0,s);
 let b=t(20,34,seriesLabel,{sz:20,w:780})+t(783,34,actualLabel+' / '+allowedLabel+' · '+unit,{sz:15,c:p.mut,a:'end'})+l(x,56,x,rows.length*58+54);
 rows.forEach((row,i)=>{const y=i*58+63,len=span*delta(row.delta)/ymax;b+=t(20,y+20,row.object,{sz:19,w:740})+r(x,y,span,24,p.paper)+ (len?r(x,y,len,24,p.hot,'data-excess="'+delta(row.delta)+'" data-excess-max="'+ymax+'"') :circle(x,y+12,4,p.mut))+t(x+len+13,y+19,(row.delta>0?'+':'')+delta(row.delta)+' '+unit,{sz:17,w:750,c:row.status==='over'?p.hot:p.mut})+t(783,y+19,n(row.numerator)+' / '+n(row.allowed)+'　'+label[row.status],{sz:16,a:'end',w:700})});
 return svg(805,69+rows.length*58,b,seriesLabel+'：'+rows.map(row=>row.object+' '+delta(row.delta)+unit).join('，'));
}
module.exports={p,n,pc,t,r,l,circle,trace,svg,esc,regionBands,siteBands,excessBars};
