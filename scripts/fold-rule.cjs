'use strict';
// Native projection edition. A point encodes position; no truncated-length bars for rates.
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const check=(x,m)=>{if(!x)throw Error('折尺: '+m)};
const fmt=(v,n=2)=>Number(v.toFixed(n)).toString(), sign=(v,n=1)=>(v>0?'+':v<0?'−':'')+fmt(Math.abs(v),n), rate=p=>100*p[0]/p[1], add=xs=>xs.reduce(([n,d],[a,b])=>[n+a,d+b],[0,0]), fixed=(v,n=1)=>v.toFixed(n);
const ink='#142e45',soft='#52697a',blue='#206689',accent='#b4442c',rule='#bac9ca',wash='#eaf1ed',paper='#fbfaf5';
const t=(x,y,s,size=18,color=ink,weight=400,anchor='start',attr='')=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'" '+attr+'>'+E(s)+'</text>';
const l=(x1,y1,x2,y2,c=rule,w=1,extra='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
const rect=(x,y,w,h,c,e='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" '+e+'/>';
const circ=(x,y,r,f,s='none',sw=0,e='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'" '+e+'/>';
const path=(d,s,w,extra='')=>'<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
function choose(p){
 const c=p.claim;if(!c){check(['crossing','locate'].includes(p.question),'unsupported question: use the existing chart catalog');return p.question}
 const selected={'network:time':'crossing','entities:threshold':'locate'}[c.scope+':'+c.compare];
 check(selected&&(!p.question||selected===p.question),'claim conflicts with chart or is not supported: use another route');return selected;
}
function validate(spec){
 const d=spec.dataset, short=(v,l)=>typeof v==='string'&&v.trim().length>0&&v.length<=l;
 check(spec.projection===true&&spec.style==='fold-rule','explicit style and projection required');
 check(d&&Array.isArray(d.periods)&&d.periods.length>=3&&d.periods.length<=5&&d.periods.every(v=>short(v,5))&&new Set(d.periods).size===d.periods.length,'3–5 distinct periods');
 check(Array.isArray(d.entities)&&d.entities.length>=2&&d.entities.length<=4&&d.entities.every(v=>short(v,5))&&new Set(d.entities).size===d.entities.length,'2–4 distinct entities');
 check(Array.isArray(d.counts)&&d.counts.length===d.periods.length&&d.counts.every(row=>Array.isArray(row)&&row.length===d.entities.length&&row.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(Number.isSafeInteger)&&pair[1]>0&&pair[0]>=0&&pair[0]<=pair[1]&&pair[1]<=999999)),'comparable raw numerator / positive denominator required; do not silently impute');
 check(Number.isFinite(d.target)&&d.target>0&&d.target<=100,'explicit single common target');
 check(['metric','yes','base','no','unit'].every(k=>short(d[k],k==='unit'?2:7)),'short measure labels required');
 check(short(spec.source,50)&&short(spec.title,30)&&Array.isArray(spec.pages)&&spec.pages.length>=1&&spec.pages.length<=12,'short title, source and pages required');
 for(const p of spec.pages){check(choose(p)&&short(p.title,21)&&short(p.topic,13)&&short(p.action,17),'supported claim and compact headline/action required');check(!p.layout||['editorial','wide'].includes(p.layout),'choose editorial or wide composition');}
 return spec;
}
function facts(d){
 const weeks=d.counts.map(add), a=d.counts[0],b=d.counts.at(-1);
 const rows=d.entities.map((nm,i)=>({nm,i,a:a[i],b:b[i],r1:rate(a[i]),r4:rate(b[i]),miss:b[i][1]-b[i][0]}));
 const focus=[...rows].sort((u,v)=>u.r4-v.r4||v.miss-u.miss||u.i-v.i)[0];
 return {weeks,rows,focus,total:add(weeks),last:weeks.at(-1)};
}
function span(vals,stepCount=5){
 const lo=Math.min(...vals),hi=Math.max(...vals), rough=Math.max(.5,(hi-lo)/stepCount);
 const steps=[.5,1,2,2.5,5,10,20,25,50,100],step=steps.find(n=>n>=rough)||100;
 let low=Math.max(0,(Math.floor(lo/step)-1)*step),high=Math.min(100,(Math.ceil(hi/step)+1)*step);
 if(low===high){low=Math.max(0,low-1);high=Math.min(100,high+1)}
 return [low,high];
}
function ruler(x,y,id,name){
 return path('M'+x+' '+(y-12)+'h10v10h8',blue,2.6)+t(x+31,y,id,14,blue,650)+t(x+68,y,name,23,ink,650);
}
function header(spec,p,i){
 return rect(0,0,1280,720,paper)+l(52,47,1228,47,ink,1.6)+rect(52,44,44,5,ink)+t(52,81,'见数   /   经营图志',17,blue,650)+t(1228,81,p.topic,17,soft,500,'end')+
 t(51,154,p.title,49,ink,640)+l(52,207,1228,207,rule,1.1);
}
function footer(spec,i,n){
 return l(52,657,1228,657,rule)+t(52,689,spec.source,15,soft,400)+t(1228,689,'图志   /   '+String(i+1).padStart(2,'0')+'   ·   '+String(n).padStart(2,'0'),15,soft,550,'end');
}
function railTop(x,w,label){return rect(x,235,w,384,wash)+path('M'+x+' 260v-25h24',blue,2.5)+t(x+24,280,label,17,blue,650)}
function lineView(d,f,x0,x1){
 const x=d.periods.map((s,i)=>x0+(x1-x0)*i/(d.periods.length-1)), rv=f.weeks.map(rate),[lo,hi]=span([...rv,d.target]), y=v=>480-(v-lo)/(hi-lo)*158;
 let out=l(x0-12,y(d.target),x1+14,y(d.target),blue,1.35,'stroke-dasharray="5 5" data-target="'+d.target+'"')+
 t(x0,309,d.metric+'（显示范围 '+fmt(lo)+'%–'+fmt(hi)+'%）',17,soft)+t(x1+7,309,'达标线 '+fmt(d.target)+'%',17,blue,640,'end')+
 path(rv.map((v,i)=>(i?'L':'M')+x[i]+' '+y(v)).join(' '),blue,3.8);
 rv.forEach((v,i)=>{const c=v<d.target?accent:blue;out+=circ(x[i],y(v),i===rv.length-1?7:5,c,paper,2,'data-week="'+i+'" data-rate="'+v+'"')+t(x[i],y(v)-17,fmt(v)+'%',22,c,650,'middle')});
 out+=l(x0-18,500,x1+17,500)+t(x0-18,592,d.yes+' / '+d.base+'（'+d.unit+'），按'+d.base+'加权',16,soft);
 d.periods.forEach((s,i)=>{out+=t(x[i],531,s,18,ink,600,'middle')+t(x[i],561,f.weeks[i].join('/'),18,soft,400,'middle')});
 return out;
}
function comparison(d,f,x0,x1){
 const [lo,hi]=span([...f.rows.flatMap(z=>[z.r1,z.r4]),d.target]), X=v=>x0+(v-lo)/(hi-lo)*(x1-x0),tx=X(d.target);
 const N=f.rows.length,pitch=N===4?66:N===3?81:100,top=N===4?354:366,base=top+(N-1)*pitch;
 let out=t(55,307,d.metric+'（%）',16,soft)+t(tx,310,'达标线 '+fmt(d.target)+'%',17,blue,650,'middle')+
 l(tx,321,tx,base+37,blue,1.4,'stroke-dasharray="5 5" data-benchmark="'+d.target+'"');
 // Both periods use the exact same y and horizontal rate scale. Only labels use separate lanes.
 f.rows.forEach((r,i)=>{let y=top+i*pitch,xa=X(r.r1),xb=X(r.r4),c=r.r4<d.target?accent:blue;
 out+=t(53,y+7,r.nm,21,i===f.focus.i?ink:soft,650)+l(xa,y,xb,y,c,2.7)+
 circ(xa,y,Math.abs(xa-xb)<13?8.5:5.5,paper,c,2,'data-first="'+r.r1+'"')+circ(xb,y,Math.abs(xa-xb)<13?4:6,c,paper,1,'data-last="'+r.r4+'"')+
 t(xa,y-19,fmt(r.r1)+'%',17,soft,450,'middle')+t(xb,y+30,fmt(r.r4)+'%',19,c,650,'middle');});
 return out;
}
function draw(spec,p,i){p={...p,question:choose(p)};const d=spec.dataset,f=facts(d),{focus:z,last}=f,wk=f.weeks.length, wide=p.layout==='wide', split=wide?906:768, rx=split+22,rw=1228-rx,rx0=rx+24,rr=rx+rw-24, ww=rr-rx0,idx=z.i, gap=rate(last)-d.target;
 let out=header(spec,p,i), end=split-67;
 if(p.question==='crossing'){
 out+=t(52,192,'全期 '+fmt(rate(f.total))+'%    /    末期 '+fmt(rate(last))+'%    /    距达标线 '+sign(gap)+' 个百分点',20,soft)+
 ruler(53,262,'01','全网逐期'+d.metric)+lineView(d,f,110,end)+railTop(rx,rw,(z.r4<d.target?'低于目标   /   ':'全站过线   /   ')+z.nm)+
 t(rx0,332,(last[1]>last[0]?z.nm+' / 全网'+d.no+'件数':'全网无'+d.no),22,ink,640)+t(rx0,390,(last[1]>last[0]?z.miss+' / '+(last[1]-last[0])+' '+d.unit:'0 '+d.unit),wide?38:46,ink,680)+
 rect(rx0,413,ww,9,'#cbd9d3')+rect(rx0,413,(last[1]-last[0]?z.miss/(last[1]-last[0]):0)*ww,9,accent,'data-share="'+(last[1]-last[0]?z.miss/(last[1]-last[0]):0)+'"')+
 t(rx0,458,'末期'+d.metric+' '+fmt(z.r4)+'%',21,ink,600)+t(rx0,492,d.yes+' / '+d.base+'   '+z.b.join(' / '),18,soft)+l(rx0,524,rr,524,'#abbdb8')+
 t(rx0,567,p.action,wide?15:19,ink,550);
 }else{
 const labelRight=split-21;
 out+=t(52,192,'对照同一条 '+fmt(d.target)+'% 达标线；先辨末期位置，再读首末变化。',20,soft)+
 ruler(53,262,'02','各站首末期'+d.metric)+circ(390,255,5.3,paper,soft,1.8)+t(405,262,d.periods[0],16,soft)+circ(473,255,5.3,blue)+t(487,262,d.periods.at(-1),16,soft)+
 comparison(d,f,146,split-215)+t(labelRight,310,'末期距线 / 原值',15,soft,500,'end')+railTop(rx,rw,(z.r4<d.target?'末期比率最低   /   ':'全站过线   /   ')+z.nm)+
 t(rx0,331,z.nm+'逐期'+d.yes+'件数',24,ink,650)+t(rr,363,d.yes+' / '+d.base+'（'+d.unit+'）',16,soft,400,'end');
 const pitch=f.rows.length===4?66:f.rows.length===3?81:100,top=f.rows.length===4?354:366;
 f.rows.forEach((r,j)=>{out+=t(labelRight,top+j*pitch,sign(r.r4-d.target)+' 个百分点',17,r.r4<d.target?accent:ink,650,'end')+t(labelRight,top+j*pitch+24,r.b.join(' / '),17,soft,450,'end')});
 const lineH=Math.min(40,157/(wk-1));
 d.periods.forEach((s,j)=>{let y=394+j*lineH;out+=t(rx0,y,s,18,soft)+t(rr,y,d.counts[j][idx].join(' / '),21,ink,600,'end')});
 out+=l(rx0,573,rr,573,'#abbdb8')+t(rx0,603,p.action,wide?15:19,ink,550);
 }
 out+=footer(spec,i,spec.pages.length);
 return '<section class="scene" data-page="'+(i+1)+'" data-question="'+p.question+'" data-composition="'+(wide?'wide':'editorial')+'" '+(i?'hidden':'')+'><svg viewBox="0 0 1280 720" role="img" aria-label="'+E(p.title)+'"><title>'+E(p.title)+'</title>'+out+'</svg></section>';
}
function assemble(spec){
 validate(spec);const json=JSON.stringify(spec).replaceAll('<','\\u003c');return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+E(spec.title)+'</title><style>*{box-sizing:border-box}body{margin:0;background:#fbfaf5;font-family:"Microsoft YaHei UI","Microsoft YaHei","PingFang SC",sans-serif}main{height:100dvh;display:grid;place-items:center}.scene{width:min(100vw,177.77778vh);aspect-ratio:16/9}.scene[hidden]{display:none}svg{display:block;width:100%;height:100%;font-variant-numeric:tabular-nums}nav{position:fixed;right:1rem;bottom:.4rem;opacity:0}nav:hover,nav:focus-within{opacity:1}button{cursor:pointer;padding:5px 11px;color:#142e45;border:1px solid #bac9ca;background:#fbfaf5}@media print{main{display:block;height:auto}.scene,.scene[hidden]{display:block;width:100%;break-after:page}nav{display:none}@page{size:1280px 720px;margin:0}}</style><main>'+spec.pages.map((p,i)=>draw(spec,p,i)).join('')+'</main><nav aria-label="翻页"><button aria-label="上一页" onclick="go(-1)">←</button><button aria-label="下一页" onclick="go(1)">→</button></nav><script type="application/json" id="source">'+json+'</script><script>let p=0;const ss=[...document.querySelectorAll(".scene")];function go(n){p=Math.max(0,Math.min(ss.length-1,p+n));ss.forEach((v,i)=>v.hidden=i!==p)}document.addEventListener("keydown",e=>{if(["ArrowRight","PageDown"," "].includes(e.key)){e.preventDefault();go(1)}if(["ArrowLeft","PageUp"].includes(e.key)){e.preventDefault();go(-1)}})</script></html>';
}
module.exports={assemble,validate,facts,span,choose};
