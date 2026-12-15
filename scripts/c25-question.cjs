'use strict';
const a=require('node:assert/strict');
const H=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=n=>n===null?'未报':new Intl.NumberFormat('zh-CN',{maximumSignificantDigits:15}).format(n);
const S=n=>n===null?'—':n>0?'+'+N(n):n<0?'−'+N(-n):'0';
function classify(s){
 a.ok(typeof s==='string'&&s.trim()&&s.length<=350,'请提供一个自然语言问题');
 const q=s.normalize('NFKC').replace(/\s/g,'');
 const leading=/(谁|哪个|哪[一两]?组|哪[个些国区]|哪些|是否同一|是否一致|不同|排名|冠军|领跑|最高|最大|最多|largest|which)/i.test(q);
 const whole=/(全区|区域整体|整体|合计|总量|总体|全盘|汇总|公司|overall|total)/i.test(q);
 const net=/(抵消|对冲|冲抵|对账|相抵|几乎没|变化不大|没怎么|变化很小|近乎持平|看起来很平|净额|净增|净减|净变化|offset|reconcil|net change)/i.test(q);
 const explain=/(为什么|为何|怎么|拆解|拆开|解释|如何|构成|从哪|归因|核对|撑住|相抵|对冲|持平|抵消|why|explain)/i.test(q);
 const compare=/(规模|体量|存量|金额|原量|水平|增长|增量|涨|跌|增加|拖累|贡献|增幅|增速|size|grow|gain)/i.test(q);
 if((whole&&net)||(whole&&explain&&!leading)||(net&&explain&&!leading))return 'net';
 if(leading&&compare)return 'leaders';
 return null;
}
const labels=s=>typeof s==='string'&&s.trim()&&[...s].length<=42;
function scalar(v){const [n,e='0']=String(v).split('e');return [BigInt(n.replace('.','')),(n.split('.')[1]??'').length-Number(e)];}
function route(x){
 const kind=classify(x.question);a.ok(kind,'暂未识别问题：是找分组领先者，还是解释整体净变化？');
 const {metric,unit,periods,rows,reported}=x;
 a.ok(labels(metric)&&labels(unit)&&Array.isArray(periods)&&periods.length===2&&periods.every(labels)&&periods[0]!==periods[1],'缺少指标、单位或可比期间');
 a.ok(x.sameUnit!==false&&Array.isArray(rows)&&rows.length>=2&&rows.length<=18,'需要 2–18 个同口径分组');
 const amount=v=>v===null||Number.isFinite(v),seen=new Set();
 for(const r of rows){a.ok(r&&labels(r.label)&&!seen.has(r.label)&&amount(r.before)&&amount(r.after),'需要唯一标签及两期原值（缺报须显式 null）');seen.add(r.label);a.ok([r.unit,r.beforeUnit,r.afterUnit].every(u=>u==null||u===unit),'分组单位冲突');}
 a.ok(reported==null||amount(reported.before)&&amount(reported.after)&&(reported.unit==null||reported.unit===unit),'总体单位或数值冲突');
 const values=rows.flatMap(r=>[r.before,r.after]).concat(reported?[reported.before,reported.after]:[]).filter(Number.isFinite);
 a.ok(values.length&&values.every(n=>Math.abs(n)<1e14),'超出可显示范围，或没有已报值');
 const places=Math.max(0,...values.map(v=>scalar(v)[1]));a.ok(places<=15,'原始小数精度超范围');
 const I=v=>{const [n,d]=scalar(v);return n*10n**BigInt(places-d);},F=v=>Number(v.toString()+'e-'+places);
 const ratioMetric=/^(%|％|百分点|pp|bps)$/iu.test(unit);
 const stats=rows.map(r=>{const gap=r.before===null||r.after===null?null:I(r.after)-I(r.before);return {...r,gap,delta:gap===null?null:F(gap),rate:gap===null||r.before<=0||ratioMetric?null:F(gap)/r.before};});
 const sum=fn=>stats.reduce((s,r)=>s+fn(r),0n);
 const gp=sum(r=>r.gap>0n?r.gap:0n),gm=sum(r=>r.gap<0n?r.gap:0n),gn=gp+gm;
 const has=reported&&reported.before!==null&&reported.after!==null, complete=stats.every(r=>r.gap!==null);
 const can=x.additive===true&&!ratioMetric&&x.partition==='exclusive-and-complete';
 const rb=has&&can&&complete?I(reported.before)-sum(r=>I(r.before)):null;
 const ra=has&&can&&complete?I(reported.after)-sum(r=>I(r.after)):null;
 const fair=rb===0n&&ra===0n, why=!can?'未确认分组可加、互斥且完整':!complete?'有分组缺报':!has?'缺少两期独立总体':!fair?'分组与独立总体未对账':null;
 const mode=kind==='leaders'?'leaders':fair&&rows.length<=6&&rows.every(r=>[...r.label].length<=8)?'bridge':fair?'totals':'unreconciled';
 let running=0n;
 const steps=stats.filter(r=>r.gap!==null).map(r=>{const start=running;running+=r.gap;return {label:r.label,from:F(start),to:F(running),delta:r.delta};});
 return {id:'c25-'+mode,catalog:mode==='bridge'?['C12']:mode==='leaders'?['C05','C04']:['C04','C24'],mode,model:{metric,unit,periods,rows:stats.map(({gap,...r})=>r),reported,has,fair,why,can,ratioMetric,ga:F(gp),lo:F(gm),net:F(gn),netReported:has?F(I(reported.after)-I(reported.before)):null,
 residual:rb===null?null:{before:F(rb),after:F(ra),net:F(ra-rb)},steps,source:x.source||'所给两期数据'}};
}
const cls=n=>n<0?'loss':n>0?'gain':'flat';
const label=(k,caption,num,c='')=>'<div class="focus '+c+'"><b>'+k+'</b><span>'+caption+'</span><strong>'+num+'</strong></div>';
function top(rs,key,fn=N,positive=false){
 const ok=rs.filter(r=>r[key]!==null&&(!positive||r[key]>0));if(!ok.length)return ['无可比项',''];
 const best=Math.max(...ok.map(r=>r[key])),tie=ok.filter(r=>r[key]===best);
 return [tie.slice(0,3).map(r=>H(r.label)).join('、')+(tie.length>3?' 等 '+tie.length+' 组':tie.length>1?' 并列':''),fn(best)];
}
const P=n=>n===null?'—':n!==0&&Math.abs(n*100)<.005?(n>0?'↑':'↓')+' <0.01%':S(Number((n*100).toFixed(2)))+'%';
function band(v,l,h,c){
 if(v===null)return '<div class="rail absent" aria-hidden="true"></div>';
 const zero=-l/(h-l)*100, t=(v-l)/(h-l)*100;
 return '<div class="rail '+c+'" aria-hidden="true" style="--zero:'+zero+'%"><i style="left:'+Math.min(zero,t)+'%;width:'+Math.abs(zero-t)+'%"></i></div>';
}
function rails(m,wide){
 const rs=[...m.rows].sort((a,b)=>wide?(b.after??-Infinity)-(a.after??-Infinity):(b.delta??-Infinity)-(a.delta??-Infinity)),lo=Math.min(0,...rs.map(r=>r.after??0)),hi=Math.max(0,...rs.map(r=>r.after??0)),d=Math.max(...rs.map(r=>Math.abs(r.delta??0)))||1;
 return '<div class="rails '+(wide?'scale':'solo')+'"><div class="row guide"><span>分组</span>'+(wide?'<span>两期原值 · 条长为本期</span>':'')+'<span>本期减基期'+(m.ratioMetric?'（百分点）':'')+'</span>'+(wide&&!m.ratioMetric?'<span>相对增速</span>':'')+'</div>'+rs.map(r=>'<div class="row" data-row="'+H(r.label)+'" data-delta="'+(r.delta??'')+'"><b>'+H(r.label)+'</b>'+(wide?'<div><small class="mobile">两期原值</small><span>'+N(r.before)+' → <strong>'+N(r.after)+'</strong></span>'+band(r.after,lo,hi===lo?hi+1:hi,'amount')+'</div>':'')+'<div class="'+cls(r.delta)+'"><small class="mobile">分组变动</small><strong>'+S(r.delta)+'</strong>'+(!wide?'<small class="raw">'+N(r.before)+' → '+N(r.after)+'</small>':'')+band(r.delta,-d,d,'signed')+'</div>'+(wide&&!m.ratioMetric?'<div class="rate"><small class="mobile">相对增速</small>'+P(r.rate)+'</div>':'')+'</div>').join('')+'</div>';
}

function leaderLines(m){
 const rs=[...m.rows].sort((a,b)=>(b.after??-Infinity)-(a.after??-Infinity));
 if(rs.some(r=>r.before===null||r.after===null||Math.min(r.before,r.after)<0||[...r.label].length>10||[N(r.before),N(r.after)].some(x=>x.length>8))||rs.length>10)return '<div class="focuses">'+label('本期规模最大',...top(rs,'after'))+label('绝对增量最大',...top(rs,'delta',S,true),'gain')+(m.ratioMetric?'':label('相对增速最高',...top(rs,'rate',P)))+'</div>'+rails(m,true);
 const max=Math.max(1,...rs.flatMap(r=>[r.before,r.after])), best=Math.max(...rs.map(r=>r.after)), fastest=Math.max(0,...rs.map(r=>r.rate??0)), most=Math.max(0,...rs.map(r=>r.delta));
 const T=(val,cls)=>'<i class="'+cls+'" style="--len:'+(val/max*100)+'%"><span>'+N(val)+'</span></i>';
 return '<div class="leader-key"><span><i></i>'+H(m.periods[0])+'</span><span><i></i>'+H(m.periods[1])+'</span><small>同一量尺，从零起</small></div><div class="leader-lines" data-coldread="paired">'+rs.map(r=>{
  const key=[r.after===best?'规模最大':'',most>0&&r.delta===most?'增量最大':'',fastest>0&&r.rate===fastest?'增速最高':''].filter(Boolean).join(' · ');
  return '<div class="leader-row" data-row="'+H(r.label)+'" data-delta="'+r.delta+'"><b>'+H(r.label)+'</b><div class="leader-pair">'+T(r.before,'old')+T(r.after,'now')+'</div><div class="leader-reading '+cls(r.delta)+'"><strong>'+S(r.delta)+(m.ratioMetric?' pp':'')+'</strong> '+(m.ratioMetric?'':P(r.rate))+(key?'<small>'+key+'</small>':'')+'</div></div>';
 }).join('')+'</div>';
}

function water(m,narrow){
 const W=narrow?396:990,pad=narrow?12:26,points=[...m.steps,{label:'合计净变化',from:0,to:m.net,delta:m.net,total:true}],dx=(W-2*pad)/points.length,bw=dx*.52, X=i=>pad+(i+.5)*dx;
 const all=points.flatMap(o=>[o.from,o.to]),lo=Math.min(0,...all),hi=Math.max(0,...all),span=hi-lo||1, Y=n=>163-(n-lo)/span*112;
 const l=(x,y,x2,y2,c)=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" class="'+c+'"/>';
 const t=(x,y,s,c,z)=>'<text x="'+x+'" y="'+y+'" class="'+c+'" style="font-size:'+z+'px" text-anchor="middle">'+H(s)+'</text>';
 let g=l(pad,Y(0),W-pad,Y(0),'zero');
 points.forEach((r,i)=>{
  const x=X(i),y=Y(r.from),end=Y(r.to),min=Math.min(y,end),h=Math.abs(y-end),c=r.total?'total':cls(r.delta);
  if(i<points.length-2)g+=l(x+bw/2,end,X(i+1)-bw/2,end,'handoff');
  g+='<g data-step="'+H(r.label)+'" data-amount="'+r.delta+'" data-from="'+r.from+'" data-to="'+r.to+'">'+(h>0?'<rect x="'+(x-bw/2)+'" y="'+min+'" width="'+bw+'" height="'+h+'" class="'+c+'"/>':l(x-bw/2,min,x+bw/2,min,'zero'))+
   t(x,min-9,S(r.delta),'number '+c,narrow?12:21)+
   (narrow?[...r.label.matchAll(/.{1,4}/gu)].map((v,j)=>t(x,189+j*16,v[0],'axis',11)).join(''):t(x,190,r.label,'axis',16))+'</g>';
 });
 return '<svg class="wf '+(narrow?'narrow':'wide')+'" viewBox="0 0 '+W+' 231" role="img" aria-label="各分组从零累计净变化。合计 '+H(S(m.net))+' '+H(m.unit)+'">'+g+'</svg>';
}
function draw(x){
 const q=route(x),m=q.model,r=m.reported;
 const context='<p class="context">'+H(m.periods.join(' → '))+'　／　单位：'+H(m.unit)+'</p>';
 const isLeader=q.mode==='leaders',headline=isLeader?'规模、增量与增速':q.mode==='bridge'||q.mode==='totals'?'总量变化与分组增减':'独立总体与分组变动';
 const netguard=m.why&&(!isLeader||m.has)?'<div class="guard" data-residual="'+(m.residual?.net??'')+'"><strong>'+H(m.why)+'。</strong> '+(m.residual?'独立净变动 '+S(m.netReported)+'，分组净变动 '+S(m.net)+'。未对账：期初 '+S(m.residual.before)+'／期末 '+S(m.residual.after)+'／净变动差 '+S(m.residual.net)+'。':'只显示可核对的分组变化，不推断总量归因。')+'</div>':'';
 let body;
 if(isLeader)body=(m.ratioMetric?null:require('./editorial-evidence-r2.cjs').leaders(m)||null)||leaderLines(m);
 if(isLeader)body+=netguard;
 else body='<div class="focuses">'+label('独立总体',m.has?N(r.before)+' → '+N(r.after):'两期未齐',S(m.netReported))+label(m.fair?'已对账增量':'可比分组增量',m.can?'正向合计':'不可加总',m.can?S(m.ga):'','gain')+label(m.fair?'已对账减量':'可比分组减量',m.can?'负向合计':'不可加总',m.can?S(m.lo):'','loss')+'</div>'+netguard+(q.mode==='bridge'?'<p class="scale-note">累计变化从 0 起算　·　末柱是净变化，不是本期总量</p>'+water(m,false)+water(m,true):rails(m,false));
 return {route:{id:q.id,catalog:q.catalog,why:q.why},model:m,html:'<figure class="c25" data-c25="'+q.mode+'" data-catalog="'+q.catalog.join(',')+'"><div class="fig-top"><div class="kicker">'+H(m.metric)+'</div><strong>'+headline+'</strong>'+context+'</div>'+body+'<figcaption>来源：'+H(m.source)+(isLeader&&!m.ratioMetric?'　·　基期≤0或缺报不计增速':'')+'</figcaption></figure>'};
}
module.exports={classify,route,draw};
