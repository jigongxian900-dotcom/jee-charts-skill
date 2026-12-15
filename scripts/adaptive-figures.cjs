'use strict';
const {h,draw:editorial}=require('./editorial-charts.cjs');
const ink='#173a41',accent='#237269',light='#c0d3d2',gray='#587178',rule='#d8e4e3',warn='#a65133';
const txt=(x,y,v,{align='middle',size=13,color=ink,weight=550}={})=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'">'+h(String(v))+'</text>';
const l=(x,y,a,b,style='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" '+style+'/>';
const r=(x,y,w,d,attrs)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+d+'" '+attrs+'/>';
const n=new Intl.NumberFormat('zh-CN',{maximumSignificantDigits:15});
const f=v=>n.format(v), d=v=>(v>0?'+':v<0?'−':'')+f(Math.abs(v));
const screen=(x,q,W,H,body)=>'<svg viewBox="0 0 '+W+' '+H+'" data-chart-template="'+q.id+'" role="img" aria-label="'+h(q.title+(x.unit?' · '+x.unit:''))+'">'+body+'</svg>';
const plotLine='stroke="'+rule+'"';
function overlap(x,q){
 const W=Math.round(x.plotWidth??600),H=307,base=207,top=63,left=52,right=W-15,step=(right-left)/x.rows.length,max=Math.max(...x.rows.flatMap(z=>[z.actual,z.target]))||1,Y=v=>base-(v/max)*(base-top),w=Math.min(56,step*.61);
 const num=(x,y,v)=>txt(x,y,v,{size:step<86?10:12,weight:650});
 let out=txt(16,20,(x.unit||'原量')+'  /  浅框目标 · 实柱实际',{align:'start',size:12,color:gray});
 for(const t of [0,.5,1])out+=l(left,Y(max*t),right,Y(max*t),plotLine)+txt(left-6,Y(max*t)+4,f(max*t),{align:'end',size:10,color:gray});
 x.rows.forEach((z,i)=>{
  const cx=left+(i+.5)*step,a=Y(z.actual),b=Y(z.target),delta=z.actual-z.target,weak=x.direction==='lower'?delta>0:delta<0;
  out+='<g data-row="'+h(z.label)+'"><title>'+h(z.label+'：实际 '+f(z.actual)+'，目标 '+f(z.target)+'，差额 '+d(delta))+'</title>'+
   r(cx-w/2,b,w,base-b,'data-part="target" fill="#eff5f4" stroke="'+light+'"')+
   r(cx-w*.26,a,w*.52,base-a,'data-part="actual" fill="'+accent+'"')+
   l(cx-w/2,b,cx+w/2,b,'stroke="'+gray+'" stroke-width="1.3"')+
   (a===b?'':l(cx+w*.62,a,cx+w*.62,b,'data-part="gap" stroke="'+(weak?warn:accent)+'" stroke-width="2.5"'))+
   txt(cx,229,z.label,{size:step<70?10:13,weight:650})+num(cx,251,f(z.actual)+' / '+f(z.target))+
   txt(cx,274,d(delta),{size:12,color:weak?warn:accent,weight:700})+'</g>';
 });
 return screen(x,q,W,H,out);
}
function trend(x,q){
 const W=Math.round(x.plotWidth??600),H=265,base=196,top=52,left=54,right=W-24,step=(right-left)/(x.rows.length-1);
 const vs=x.rows.filter(z=>Number.isFinite(z.actual)).map(z=>z.actual),lo=Math.min(0,...vs),hi=Math.max(0,...vs),span=hi-lo||1;
 const Y=v=>base-(v-lo)/span*(base-top),X=i=>left+i*step;
 let out=txt(15,22,(x.unit||'原量')+' / 缺报保留期位',{align:'start',color:gray,size:12});
 for(const v of [...new Set([lo,0,hi])])out+=l(left,Y(v),right,Y(v),plotLine)+txt(left-5,Y(v)+4,f(v),{align:'end',size:10,color:gray});
 x.rows.forEach((z,i)=>{
   const xx=X(i),v=z.actual,yy=Y(v),p=x.rows[i-1]?.actual,ok=Number.isFinite(v);
   if(ok&&Number.isFinite(p))out+=l(X(i-1),Y(p),xx,yy,'stroke="'+accent+'" stroke-width="2.5" data-segment="'+(i-1)+':'+i+'"');
   out+=ok?'<circle data-value="'+v+'" cx="'+xx+'" cy="'+yy+'" r="4.3" fill="'+accent+'"><title>'+h(z.label+' '+f(v))+'</title></circle>'+((step>=54||i===0||i===x.rows.length-1)?txt(xx,yy-9,f(v),{size:11}):''):l(xx,top,xx,base,'stroke="'+light+'" stroke-dasharray="3 4" data-missing="'+i+'"')+txt(xx,base+14,'未报',{color:gray,size:10});
   if(i===0||i===x.rows.length-1||i%Math.ceil(60/step)===0)out+=txt(xx,base+35,z.label,{size:11,color:gray});
 });
 return screen(x,q,W,H,out);
}
function box(x,q){
 const W=Math.round(x.plotWidth??600),H=72+54*x.rows.length,left=W<400?86:126,right=W-54;
 const vals=x.rows.flatMap(z=>z.values),mn=Math.min(...vals),mx=Math.max(...vals),span=mx-mn||1,X=v=>left+(v-mn)/span*(right-left);
 const quant=(a,p)=>{const i=(a.length-1)*p,j=Math.floor(i);return a[j]+(a[Math.ceil(i)]-a[j])*(i-j);};
 let out=txt(9,20,x.unit+' · 最小值 / 四分位 / 中位数 / 最大值',{align:'start',color:gray,size:11});
 x.rows.forEach((z,i)=>{const a=z.values.slice().sort((a,b)=>a-b),[q1,med,q3]=[.25,.5,.75].map(p=>quant(a,p)),low=a[0],hi=a.at(-1),y=53+i*54;
 out+='<g data-median="'+med+'"><title>'+h(z.label+'：'+[low,q1,med,q3,hi].map(f).join(' / ')+'，'+a.length+' 条')+'</title>'+
 txt(left-8,y,z.label,{align:'end',size:12})+txt(left-8,y+15,a.length+' 条',{align:'end',size:10,color:gray})+
 l(X(low),y,X(hi),y,'stroke="'+gray+'"')+l(X(low),y-6,X(low),y+6,'stroke="'+gray+'"')+l(X(hi),y-6,X(hi),y+6,'stroke="'+gray+'"')+
 r(X(q1),y-9,X(q3)-X(q1),18,'fill="#d6e9e5" stroke="'+accent+'"')+
 l(X(med),y-10,X(med),y+10,'stroke="'+accent+'" stroke-width="2"')+txt(right+8,y+4,f(med),{align:'start',size:11})+'</g>';});
 out+=l(left,H-24,right,H-24,plotLine)+txt(left,H-8,f(mn),{size:10,color:gray})+(mn===mx?'':txt(right,H-8,f(mx),{size:10,color:gray}));
 return screen(x,q,W,H,out);
}
function matrix(x,q){
 const W=Math.round(x.plotWidth??600),rows=x.rows,m=rows[0].cells.length,step=(W-100)/m,H=79+48*rows.length,max=Math.max(...rows.flatMap(z=>z.cells.filter(Number.isFinite)))||1,bubble=q.id==='bubble-matrix';
 let out=txt(8,18,bubble?'圆面积＝'+(x.unit||'件数')+' · 空心＝0':'色阶＝'+(x.unit||'件数')+' · 低  →  高',{align:'start',color:gray,size:12});
 for(let i=0;i<m;i++)out+=txt(94+(i+.5)*step,45,x.columns?.[i]??('第'+(i+1)+'列'),{size:11,color:gray});
 rows.forEach((z,j)=>{const y=69+j*48;out+=txt(88,y+4,z.label,{align:'end',size:12});z.cells.forEach((v,i)=>{const cx=94+(i+.5)*step,rad=v===null||v===0?0:15*Math.sqrt(v/max),col=v===null?'#eef0ee':v===0?'#f5f8f7':v/max>.75?'#26675f':v/max>.5?'#76aa9f':v/max>.25?'#b0d2c8':'#dfede9';out+='<g data-cell="'+j+':'+i+'" data-value="'+(v??'')+'">';
 if(bubble){if(v!==null)out+='<circle cx="'+cx+'" cy="'+y+'" r="'+(rad||3.5)+'" data-area-radius="'+rad+'" fill="'+(v===0?'none':accent)+'" stroke="'+accent+'"/>';out+=txt(cx,y+(v===null?3:rad>=10?4:rad+13),v===null?'未报':f(v),{size:10,color:rad>=10?'#fff':gray});}else{out+=r(cx-step*.45,y-16,step*.9,32,'fill="'+col+'"')+txt(cx,y+4,v===null?'未报':f(v),{color:v!==null&&v/max>.75?'#fff':ink});}out+='</g>';});});
 return screen(x,q,W,H,out);
}
function draw(x,q){
 let html;
 if(q.id==='target-overlap')html=overlap(x,q);
 if(q.id==='time-line')html=trend(x,q);
 if(q.id==='box-summary')html=box(x,q);
 if(['bubble-matrix','heat-count'].includes(q.id))html=matrix(x,q);
 if(q.id==='beeswarm'){
  try{
   html='<div data-chart-template="beeswarm" style="--ink:#173a41;--accent:#237269;--line:#b8ccca;--paper:white;color:#173a41"><style>.swarm-point{fill:#65a397}.core{fill:#237269}.swarm-summary{fill:#587178}.tick{fill:#587178}</style>'+
    editorial({id:'auto-swarm',kind:'beeswarm',title:x.title||q.title,unit:x.unit,showMedian:true,data:x.rows.flatMap((z,i)=>z.values.map((v,j)=>[z.label,i+'-'+j,z.label+' / '+(j+1),v]))})+'</div>';
  }catch(e){if(!/cannot separate/.test(e.message))throw e;return require('./pair-viz.cjs').draw({...x,distributionFocus:'summary'});}
 }
 return {route:q,html};
}
module.exports={draw};
