'use strict';
const fs=require('node:fs');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:8});
const f=x=>n.format(x), sign=x=>(x>0?'+':x<0?'−':'')+f(Math.abs(x));
const ink='#18342F',grey='#536761',pale='#CCDBD5',accent='#9C461F',fill='#356B5D',soft='#E7BCA7';
function validate(d,mode){
 if(!d||!d.unit||!d.scope||!['higher','lower'].includes(d.direction)||!Array.isArray(d.rows)||!d.rows.length||d.rows.length>12) throw Error('需要同窗范围、单位、指标方向和1–12行');
 if(!['amount','gap','rate'].includes(mode)) throw Error('未知视图');
 const seen=new Set();
 for(const r of d.rows){
  if(!r||typeof r.label!=='string'||!r.label.trim()||seen.has(r.label)||r.label.length>24||!Number.isFinite(r.target)||!(r.actual===null||Number.isFinite(r.actual))) throw Error('期名重复或数值无效'); seen.add(r.label);
  if(!Number.isFinite(r.actual===null?0:r.actual-r.target)) throw Error('差额超出范围');
  if(r.target<0||r.actual<0) throw Error('负目标或负实际用带符号同尺对照');
  if(mode==='rate'&&(r.target<=0||d.direction!=='higher'||(r.actual!==null&&!Number.isFinite(r.actual/r.target)))) throw Error('相对进度需要正目标和越高越好');
 }
}
function render(d,mode){
 validate(d,mode);
 const rows=d.rows.map(r=>({...r,delta:r.actual===null?null:(r.actual-r.target)*(d.direction==='higher'?1:-1)}));
 if(mode==='gap')rows.sort((a,b)=>(a.delta??Infinity)-(b.delta??Infinity));
 const a=rows.filter(r=>r.actual!==null), low=Math.min(...a.map(r=>r.delta)), unique=a.filter(r=>r.delta===low&&low<0).length===1;
 const text=(x,y,t,cls='',align='start')=>'<text class="'+cls+'" x="'+x+'" y="'+y+'" text-anchor="'+align+'">'+esc(t)+'</text>';
 const rect=(x,y,w,h,fill,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+extra+'/>';
 const line=(x,y,x2,y2,c,w=1,extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
 const W=760, H=61+rows.length*61, X=192,P=332;
 const max=Math.max(1,...rows.flatMap(r=>[r.target,r.actual??0])), bound=Math.max(1,Math.abs(Math.min(0,...a.map(r=>r.delta))),Math.max(0,...a.map(r=>r.delta))), top=Math.max(1.1,...a.map(r=>r.actual/r.target).filter(Number.isFinite));
 const x=v=>mode==='gap'?X+P/2+(v/bound)*(P/2-5):X+P*(mode==='rate'?v/top:v/max);
 let out=text(0,20,'对象','muted')+text(545,20,'实际 / 目标','muted')+text(756,20,mode==='gap'?'有利偏差':'差额','muted','end');
 if(mode==='rate'||mode==='gap'){const at=x(mode==='rate'?1:0);out+=line(at,41,at,H-9,grey,1,'stroke-dasharray="3 4"')+text(at,34,mode==='rate'?'100%':'0','muted','middle');}
 for(let i=0;i<rows.length;i++){
  const r=rows[i], y=67+i*61, hilite=unique&&r.delta===low, color=hilite?accent:fill;
  out+='<g data-row="'+esc(r.label)+'">'+line(0,y+24,756,y+24,'#DFE6E0')+(r.label.length>11?text(0,y-3,r.label.slice(0,11),'muted')+text(0,y+12,r.label.slice(11),'muted'):text(0,y+5,r.label,'label'))+text(545,y+5,(r.actual===null?'未报':f(r.actual))+' / '+f(r.target),'read')+text(756,y+5,r.delta===null?'—':sign(mode==='gap'?r.delta:r.actual-r.target),hilite?'priority':'read','end');
  if(mode==='amount'){
   const ax=r.actual===null?null:x(r.actual), tx=x(r.target);
   out+=rect(X,y-12,tx-X,24,pale,'data-part="target"')+line(tx,y-13,tx,y+13,grey,1.5,'data-part="target-mark"');
   if(ax!==null){
    out+=rect(X,y-5,ax-X,10,fill,'data-part="actual"');
    if(ax!==tx)out+=rect(Math.min(ax,tx),y-2,Math.abs(ax-tx),4,hilite?accent:(r.delta<0?soft:ink),'data-part="gap"');
   }else out+=text(X+5,y+4,'仅有目标','muted');
  }else if(mode==='rate'){
   const tx=x(1);
   out+=rect(X,y-6,tx-X,12,pale,'data-part="target"')+line(tx,y-10,tx,y+10,grey,1.5,'data-part="target-mark"');
   if(r.actual!==null){const v=r.actual/r.target;out+=rect(X,y-4,x(v)-X,8,color,'data-part="actual"')+text(Math.max(X+14,x(v)),y-11,f(Math.round(v*1000)/10)+'%','small','middle');}
   else out+=text(X+5,y+3,'仅有目标','muted');
  }else if(r.delta!==null){
   const z=x(0), ex=x(r.delta);
   out+=(ex===z?'<circle cx="'+z+'" cy="'+y+'" r="3" fill="'+fill+'"/>':rect(Math.min(z,ex),y-6,Math.abs(ex-z),12,color,'data-part="gap"'));
  }else out+=text(X+3,y+4,'缺实绩，不计偏差','muted');
  out+='</g>';
 }
 return '<div class="chart" tabindex="0" aria-label="图表可横向滚动"><svg role="img" aria-label="'+esc(d.scope+'，'+d.unit)+'" viewBox="0 0 '+W+' '+H+'">'+out+'</svg></div>';
}
const titles={amount:'01 / 同尺叠条',rate:'02 / 达成轨道',gap:'03 / 零线缺口'};
const brief={amount:'看体量与缺口。浅轨是目标，深条是实际，端点之间的细条是同尺差值。',rate:'比完成程度，不比规模。100% 是共同目标；超额继续画，原值仍在同行。',gap:'找处理顺序。零线左侧是不利偏差，右侧是有利偏差；大小和方向不替代原值。'};
function page(d,modes=['amount','rate','gap']){
 const panels=modes.map(m=>'<section><h2>'+titles[m]+'</h2><p>'+brief[m]+'</p>'+render(d,m)+'</section>').join('');
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(d.title)+'</title><style>*{box-sizing:border-box}body{margin:0;background:#f7f7f0;color:#18342f;font:16px/1.58 "Microsoft YaHei",sans-serif}main{max-width:880px;margin:auto;padding:48px clamp(16px,5vw,50px) 34px}header{border-top:5px solid #245c4c;padding:16px 0 22px}.tag{font-size:12px;letter-spacing:2px;font-weight:bold;color:#536761}h1{font-size:clamp(28px,5vw,46px);line-height:1.16;margin:14px 0}p{margin:4px 0;color:#526761}section{border-top:1px solid #aabbb3;padding:18px 0 28px}h2{font-size:20px;margin:0}.chart{overflow-x:auto;margin-top:14px}.chart svg{width:100%;display:block;min-width:665px}.chart text{fill:#18342f;font-size:15px}.chart .muted,.chart .small{font-size:12px;fill:#536761}.chart .priority{fill:#9c461f;font-weight:bold}.chart .read,.chart .priority{font-variant-numeric:tabular-nums}footer{font-size:13px;color:#536761}.chart:focus-visible{outline:2px solid #356b5d}@media print{body{background:white}main{padding:0}section{break-inside:avoid}.chart svg{min-width:0}}</style><main><header><div class="tag">见数 · 经营图表样本</div><h1>'+esc(d.title)+'</h1><p>'+esc(d.scope+' · '+d.unit)+'</p></header>'+panels+'<footer>同一组模拟数据。三种读法用于选型比较，不意味着正式报告应放三张重复的图。金额差额为实际减目标；有利偏差按指标方向算。</footer></main></html>';
}
module.exports={render,page,validate};
if(require.main===module){const [input,output,mode]=process.argv.slice(2);if(!input||!output)throw Error('需要输入 JSON 和输出 HTML');const d=JSON.parse(fs.readFileSync(input,'utf8').replace(/^\uFEFF/,''));fs.writeFileSync(output,page(d,mode?[mode]:undefined),'utf8');}
