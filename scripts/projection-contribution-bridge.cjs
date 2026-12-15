'use strict';
const assert=require('node:assert/strict');
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const f=x=>x;
const label=x=>Number(x.toPrecision(13)).toLocaleString("en-US",{maximumFractionDigits:15});
function contribution(items,{before,after}={}){
 if(!Array.isArray(items)||items.length<2||items.length>5||![before,after].every(Number.isFinite))throw new Error('Bridge requires 2–5 exhaustive groups, a finite opening total and a finite closing total');
 const ids=new Set();let a=0,b=0,run=0;
 const steps=items.map(({label,first,last})=>{
  if(typeof label!=='string'||!label.trim()||Array.from(label).length>12||ids.has(label)||![first,last].every(Number.isFinite))throw new Error('Groups must have unique short labels and finite values');
  ids.add(label);a+=first;b+=last;
  const start=run,delta=last-first;run+=delta;return {label,first,last,start:f(start),end:f(run),delta:f(delta)};
 });
 const approx=(x,y)=>Math.abs(x-y)<=Number.EPSILON*32*Math.max(1,Math.abs(x),Math.abs(y));
 if(!approx(a,before)||!approx(b,after)||!approx(run,after-before))throw new Error('Grouped values do not reconcile to both totals');
 return {steps,net:f(run),before,after};
}
const signed=x=>x<0?'−'+label(Math.abs(x)):x>0?'+'+label(x):'0';
function renderContributionBridge(items,totals,options={}){
 const {steps,net}=contribution(items,totals);
 const {title='净变化从哪里来？',unit='万元',netLabel='净变化',width=610,styled=false,lowerIsBetter=false}=options;
 if(!Number.isFinite(width)||width<540||width>950)throw new Error('Bridge width must be 540–950');
 const list=[...steps,{label:netLabel,start:0,end:net,delta:net,total:true}];
 const X=list.map((_,i)=>width*(i+.5)/list.length);
 const pool=[0,...list.flatMap(o=>[o.start,o.end])];let min=Math.min(...pool),max=Math.max(...pool);
 if(min===max){min=-1;max=1}
 const y=v=>230-(v-min)/(max-min)*134;
 const [ink,muted,teal,loss,rule]=styled?['var(--ink) /','var(--muted) /','var(--base) /','var(--accent) /','var(--rule) /'].map(x=>x.slice(0,-2)):['#153439','#516b6a','#007477','#a04430','#cfddda'];
 const t=(x,y1,txt,sz=16,col=ink,w=500,anchor='middle')=>'<text x="'+x+'" y="'+y1+'" text-anchor="'+anchor+'" font-size="'+sz+'" fill="'+col+'" font-weight="'+w+'">'+esc(txt)+'</text>';
 let h=t(0,28,title,24,ink,650,'start')+t(width,28,unit,15,muted,450,'end')+'<line x1="0" x2="'+width+'" y1="'+y(0)+'" y2="'+y(0)+'" stroke="'+rule+'"/>'+t(0,y(0)-6,'0',14,muted,500,'start');
 const hw=Math.min(27,width/list.length*.23);
 list.forEach((o,i)=>{
   const x=X[i],top=Math.min(y(o.start),y(o.end)),height=Math.abs(y(o.end)-y(o.start)),col=o.total?ink:o.delta===0?muted:(lowerIsBetter?o.delta>0:o.delta<0)?loss:teal;
   if(i+1<list.length)h+='<line x1="'+(x+hw)+'" x2="'+(X[i+1]-hw)+'" y1="'+y(o.end)+'" y2="'+y(o.end)+'" stroke="#718985" stroke-dasharray="4 3"/>';
   h+=height>0?'<rect '+(styled?'class="jr-bridge-step'+(o.delta<0?' jr-down':'')+'" style="--jr-step:'+i+'" ':'')+'data-delta="'+o.delta+'" x="'+(x-hw)+'" y="'+top+'" width="'+(2*hw)+'" height="'+height+'" fill="'+col+'"/>':'<line data-delta="0" x1="'+(x-hw)+'" x2="'+(x+hw)+'" y1="'+top+'" y2="'+top+'" stroke="'+col+'"/>';
   h+='<g '+(styled?'class="jr-bridge-label" style="--jr-step:'+i+'"':'')+'>'+t(x,top-11,signed(o.delta),23,col,700)+'</g>'+t(x,269,o.label,18,ink,600)+t(x,292,o.total?label(totals.before)+' → '+label(totals.after):label(o.first)+' → '+label(o.last),16,muted);
 });
 return '<g class="contribution-bridge" aria-label="'+esc(title)+'">'+h+'</g>';
}
module.exports={contribution,renderContributionBridge};
