'use strict';
const assert=require('node:assert/strict');
const H=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(v,d=0)=>new Intl.NumberFormat('zh-CN',{maximumFractionDigits:d,minimumFractionDigits:d}).format(v);
function alignedCost({rows,amountLabel='平台营业额',amountUnit='万元',costLabel='商家券费',source='同期间渠道台账',caption=true,title='平台营业额和商家券费率'}){
 assert.ok(Array.isArray(rows)&&rows.length>=3&&rows.length<=8,'需要 3–8 个等间隔观察期；缺报保留空行');
 const seen=new Set();
 const v=rows.map(([period,amount,cost])=>{
  assert.ok(typeof period==='string'&&/^[\p{L}\p{N}\-]{1,8}$/u.test(period)&&!seen.has(period)&&[amount,cost].every(x=>x===null||(Number.isFinite(x)&&x>=0&&x<1e10)),'期间重复或金额不可比');
  seen.add(period);return {period,amount,cost,rate:amount>0&&cost!==null?100*cost/amount:null};
 });
 const money=Math.max(1,...v.map(d=>d.amount??0))*1.15, percent=Math.max(1,...v.map(d=>d.rate??0))*1.2;
 const cols=v.map(d=>'<div class="ac-mob-row"><strong>'+H(d.period)+'</strong><span>'+H(amountLabel)+' '+(d.amount===null?'未报':fmt(d.amount,Number.isInteger(d.amount)?0:2)+' '+H(amountUnit))+'</span><span>券费率 '+(d.rate===null?'不可算':fmt(d.rate,2)+'%')+'<small>原券费 '+(d.cost===null?'未报':fmt(d.cost,Number.isInteger(d.cost)?0:2)+' '+H(amountUnit))+'</small></span></div>').join('');
 const W=700,Ht=294;
 const t=(x,y,s,style='',anchor='start')=>'<text x="'+x+'" y="'+y+'" class="'+style+'" text-anchor="'+anchor+'">'+H(s)+'</text>';
 const l=(y)=>'<line x1="11" x2="681" y1="'+y+'" y2="'+y+'" stroke="#cbd5ce"/>';
 const x=i=>84+i*(540/(v.length-1)), y=n=>221-56*n/percent;
 let g=t(12,15,amountLabel+' · '+amountUnit+'（零起点）','sub')+l(114)+t(12,150,costLabel+'率 · %（零起点）','sub')+l(221)+l(242);
 let prev=null;
 for(let i=0;i<v.length;i++){
  const d=v[i],xx=x(i),date=t(xx,265,d.period,'sub','middle'),isLast=i===v.length-1;
  g+='<g data-period="'+H(d.period)+'" data-amount="'+(d.amount??'')+'" data-rate="'+(d.rate??'')+'">';
  if(d.amount===null)g+=t(xx,93,'未报','sub','middle');
  else{
   const h=64*d.amount/money;
   g+='<rect x="'+(xx-14)+'" width="28" y="'+(114-h)+'" height="'+h+'" fill="'+(isLast?'#1f5b50':'#84aba0')+'"/>'+t(xx,104-h,fmt(d.amount,Number.isInteger(d.amount)?0:2),'value','middle');
  }
  if(d.rate===null){g+=t(xx,205,d.amount===0?'分母为零':'未齐','sub','middle');prev=null;}
  else{
   const yy=y(d.rate), color='#8e4e29';
   if(prev)g+='<path d="M'+prev[0]+' '+prev[1]+' L'+xx+' '+yy+'" stroke="'+color+'" stroke-width="2" fill="none"/>';
   g+='<circle cx="'+xx+'" cy="'+yy+'" r="4" fill="'+color+'"/>'+t(xx,yy-10,fmt(d.rate,2)+'%','value warm','middle');
   prev=[xx,yy];
  }
  g+=date+t(xx,287,d.cost===null?'未报':fmt(d.cost,Number.isInteger(d.cost)?0:2),'sub','middle')+'</g>';
 }
 g+=t(12,287,'原券费','sub');
 const svg='<svg role="img" aria-label="'+H(title)+'" viewBox="0 0 '+W+' '+Ht+'">'+g+'</svg>';
 const fallback='<div class="ac-mob" aria-label="'+H(title)+'">'+cols+'</div>';
 return '<style>.ac{margin:18px 0 26px;padding:15px 0 4px;border-top:1px solid #a8beb0}.ac h3{margin:0 0 13px;font-size:1.36em}.ac svg{display:block;width:100%;height:auto;font-family:inherit;overflow:visible}.ac text{font-size:13px;fill:#46625b}.ac text.value{font-size:15px;fill:#173f35;font-weight:700}.ac text.warm{fill:#833f20}.ac figcaption{font-size:12px;color:#52675c;margin-top:7px}.ac-mob{display:none}.ac-mob-row{display:grid;grid-template-columns:38px 1fr 1fr;gap:7px;padding:9px 0;border-bottom:1px solid #dfe6df;font-size:13px}.ac-mob-row small{display:block;font-size:11px;color:#536a60}@media screen and (max-width:550px){.ac svg{display:none}.ac-mob{display:block}}@media print{.ac{break-inside:avoid}.ac svg{display:block}.ac-mob{display:none}}</style><figure class="ac" data-geometry="aligned-cost">'+(caption?'<h3>'+H(title)+'</h3>':'')+svg+fallback+'<figcaption>'+H(costLabel)+'率 = '+H(costLabel)+' ÷ 同期'+H(amountLabel)+'，不是利润率。来源：'+H(source)+'。</figcaption></figure>';
}
module.exports={alignedCost};
