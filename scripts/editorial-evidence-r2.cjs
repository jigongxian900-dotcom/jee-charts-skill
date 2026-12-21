
'use strict';
const a=require('node:assert/strict');
const H=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=(v,d=0)=>v===null?'未报':v.toLocaleString('zh-CN',{maximumFractionDigits:d,minimumFractionDigits:d});
const T=(x,y,s,c='',anchor='start')=>'<text x="'+x+'" y="'+y+'" class="'+c+'" text-anchor="'+anchor+'">'+H(s)+'</text>';
const line=(x,y,q,z,c='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+q+'" y2="'+z+'" class="'+c+'"/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+c+'"/>';
const svg=(W,ht,title,cl,g)=>'<svg class="'+cl+'" viewBox="0 0 '+W+' '+ht+'" role="img" aria-label="'+H(title)+'">'+g+'</svg>';
const maxVal=x=>Math.max(...x.filter(v=>v!==null));
function leaders(m){
 const rs=[...m.rows].sort((a,b)=>b.after-a.after);
 if(rs.length>8||rs.some(r=>r.before===null||r.after===null||Math.min(r.before,r.after)<0||[...r.label].length>7||String(Math.max(r.after,r.before)).length>8))return null;
 const max=Math.max(1,...rs.flatMap(r=>[r.before,r.after])), unit=Math.pow(10,Math.floor(Math.log10(max/4))), step=Math.ceil(max/4/unit)*unit, hi=Math.ceil(max/step)*step, high=rs[0].after,gain=maxVal(rs.map(x=>x.delta)),rate=maxVal(rs.map(x=>x.rate));
 function chart(w,compact){
  // Give the change, growth rate and any co-leaders their own lines on phones.
  const chars=Math.max(...rs.map(r=>[...r.label].length));
  const left=Math.max(compact?61:103,chars*(compact?13:20)+24);
  const right=compact?w-127:w-304,h=102+rs.length*(compact?78:66), ys=i=>72+i*(compact?78:66), x=v=>left+(right-left)*v/hi;
  let s=T(left,17,'同一金额尺度 · '+m.unit,'axis')+(compact?T(w-1,17,'增量 ／ 增速','axis','end'):T(w-247,17,'绝对变化','axis')+T(w-148,17,'相对增速','axis'));
  for(let k=0;k<=Math.round(hi/step);k++){const v=k*step,z=x(v);s+=line(z,40,z,k?44:ys(rs.length-1)+29,k?'rail':'grid')+T(z,36,N(v,Number.isInteger(v)?0:2),'axis','middle');}
  for(let i=0;i<rs.length;i++){
   const r=rs[i],y=ys(i),A=x(r.before),B=x(r.after),c=r.delta<0?'down':'up',delta=(r.delta>0?'+':r.delta<0?'−':'')+N(Math.abs(r.delta),Number.isInteger(r.delta)?0:2),pr=r.rate===null?'增速不可比':(r.rate>0?'+':r.rate<0?'−':'')+N(Math.abs(r.rate*100),Number.isInteger(r.rate*100)?0:2)+'%',key=[r.after===high?'规模最大':'',gain>0&&r.delta===gain?'增量最大':'',rate>0&&r.rate===rate?'增速最高':''].filter(Boolean).join(' · ');
   const d='data-group="'+H(r.label)+'" data-first="'+r.before+'" data-last="'+r.after+'" data-delta="'+r.delta+'"';
   s+='<g '+d+'>'+T(0,y+5,r.label,'group')+line(left,y,right,y,'rail')+line(A,y,B,y,'delta '+c)+dot(A,y,5,'old '+c)+dot(B,y,6,'now '+c)
     +T(A,y-11,N(r.before,Number.isInteger(r.before)?0:2),'raw','middle')+T(B,y+23,N(r.after,Number.isInteger(r.after)?0:2),'raw current','middle')
     +(compact?T(w-1,y-7,delta,'metric '+c,'end')+T(w-1,y+11,pr,'metric '+c,'end')+T(w-1,y+39,key,'annotation','end'):T(w-247,y,delta,'metric '+c)+(m.ratioMetric?'':T(w-148,y,pr,'metric '+c))+T(w-1,y+23,key,'annotation','end'))+'</g>';
  }
  return svg(w,h,'空心是基期、实心是本期；线段表现同尺增减，标数是原值，右侧给变化与领先项。',compact?'compact':'desktop',s);
 }
 return '<div class="jx-motionless"><div class="jx-leader-key"><span>○ '+H(m.periods[0])+'　● '+H(m.periods[1])+'</span><span>同尺移动量 = 本期 − 基期</span></div>'+chart(1000,false)+chart(390,true)+'</div>';
}
function channelFigure(q){
 const rows=q.rows;
 a.ok(Array.isArray(rows)&&rows.length>=3&&rows.length<=8&&q.series?.length>=2&&q.series.length<=4,'2–4 个同单位渠道，3–8 个同期月份');
 const ids=new Set();a.ok(Number.isInteger(q.focus)&&q.focus>=0&&q.focus<q.series.length);
 const amount=v=>v===null||Number.isFinite(v)&&v>=0;
 cells:for(const [label,vs,cost] of rows){a.ok(typeof label==='string'&&label.length<=8&&!ids.has(label)&&Array.isArray(vs)&&vs.length===q.series.length&&vs.every(amount)&&amount(cost));ids.add(label);}
 const v=rows.map(([label,vs,cost])=>({label,vs,cost,rate:vs[q.focus]>0&&cost!==null?100*cost/vs[q.focus]:null}));
 const upper=x=>Math.max(1,x)*1.2,ha=upper(Math.max(...v.flatMap(r=>r.vs.map(x=>x??0)))),hr=upper(Math.max(...v.map(r=>r.rate??0)));
 function chart(compact){
  const W=compact?390:930,left=compact?43:72,right=compact?326:807,x=i=>left+(right-left)*i/(v.length-1),top=188,lo=350,ax=n=>top-(top-50)*n/ha,rx=n=>lo-(lo-250)*n/hr;
  let g=T(2,24,'渠道营业额 · '+q.unit,'label')+T(2,228,q.costLabel+'率 · %','label')+line(0,top,W,top,'grid')+line(0,lo,W,lo,'grid')+T(0,top+5,'0','axis')+T(0,lo+5,'0%','axis');
  const last=v.length-1;
  for(let j=0;j<q.series.length;j++){
   const cl=j===q.focus?'focus':'secondary s'+j;let path='';
   v.forEach((r,i)=>{const n=r.vs[j];if(n===null)return;if(i&&v[i-1].vs[j]!==null)path+=line(x(i-1),ax(v[i-1].vs[j]),x(i),ax(n),'trace '+cl);});
   g+=path;
   v.forEach((r,i)=>{
    if(r.vs[j]===null)return;
    const n=r.vs[j],yy=ax(n),primary=j===q.focus;
    g+=dot(x(i),yy,primary?4.6:3,cl);
    if(primary||i===0||i===last)g+=T(x(i),yy+(j===1?19:-10),N(n,Number.isInteger(n)?0:2),'value '+cl,'middle');
    if(i===last){const prior=v[last].vs.map((n,k)=>({k,n})).filter(d=>d.n!==null).sort((a,b)=>b.n-a.n);const sy=[];prior.forEach((d,i)=>sy.push(Math.max(ax(d.n),i?sy[i-1]+(compact?14:20):-Infinity)));const idx=prior.findIndex(d=>d.k===j),end=sy[idx];g+=line(x(i)+5,yy,x(i)+(compact?10:18),end,'grid')+T(x(i)+(compact?13:23),end+4,q.series[j],'direct '+cl);}
   });
  }
  v.forEach((r,i)=>{
   if(r.rate!==null){
    if(i&&v[i-1].rate!==null)g+=line(x(i-1),rx(v[i-1].rate),x(i),rx(r.rate),'trace cost');
    g+=dot(x(i),rx(r.rate),4,'cost')+T(x(i),rx(r.rate)-11,N(r.rate,2)+'%','value cost','middle');
   }else g+=T(x(i),lo-10,r.vs[q.focus]===0?'分母为零':'未齐','axis','middle');
   g+=line(x(i),lo,x(i),lo+5,'grid')+T(x(i),lo+25,r.label,'axis','middle')+T(x(i),lo+53,N(r.cost,Number.isInteger(r.cost)?0:2),'value','middle');
  });g+=T(0,lo+53,'原券费','axis');
  return svg(W,416,q.title,compact?'compact':'desktop',g);
 }
 return '<figure class="jx-channels"><figcaption><span>渠道与预算</span><strong>'+H(q.title)+'</strong></figcaption>'+chart(false)+chart(true)+'<p>'+H(q.costLabel)+'率＝当月'+H(q.costLabel)+' ÷ 当月'+H(q.series[q.focus])+'营业额。原券费单位：'+H(q.unit)+'。来源：'+H(q.source)+'。</p></figure>';
}
module.exports={leaders,channelFigure};
