'use strict';
const {h}=require('./editorial-charts.cjs');
const {cls}=require('./chart-cues.cjs');
const f=new Intl.NumberFormat('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
const n=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:1});
const amt=x=>f.format(Math.abs(x)/1e4);
const mark=(v,fn=amt)=>(v<0?'−':v>0?'+':'')+fn(Math.abs(v));
const mo=(v,b=false)=> b?v.slice(2,4)+'/'+v.slice(5):Number(v.slice(5))+'月';
const kind=v=>v<0?'loss':v>0?'gain':'flat';
const pc=v=>(v*100).toFixed(8)+'%';
const contract={
 structure:{...require('./evidence-contracts.cjs').registry['contribution.structure'],unit:'万元'},
 monthly:{question:'何时最偏离计划？',encoding:'同零基准的金额柱、差额趋势',base:'同期计划',unit:'万元'},
 regions:{question:'优先查哪个区域？',encoding:'金额排序与差额条分尺',base:'同一期间和目标',unit:'万元'},
 pattern:{question:'是连续偏离，还是单月异常？',encoding:'区域×月份气泡矩阵，数字明示正负',base:'同范围共用色尺',unit:'万元'},
 turn:{question:'最近两个月的变化从何而来？',encoding:'保留首末双端点的瀑布',base:'两个月各自的计划',unit:'万元'},
 drivers:{question:'累计和当月的两项影响有何不同？',encoding:'共尺并列双分项',base:'按区月分解再汇总',unit:'万元'},
 focus:{question:'最大缺口区先查营业日期还是日均？',encoding:'双轨同月对位，每轨独立零线',base:'区内每月目标',unit:'个 / 元'},
 attainment:{question:'各区相对各自目标的完成度？',encoding:'达成率与金额原值分轨',base:'同期目标，零目标不作分母',unit:'% / 万元'}
};
function verifyCharts(html){
 const get=x=>[...html.matchAll(/<figure class="ev" data-evidence="([^"]+)"([^>]*)>([\s\S]*?)<\/figure>/g)];
 return get(html).map(([,id,attrs,body])=>{
  let c=contract[id];if(id==="attainment"&&body.includes('data-attainment-route="target-pair"'))c={...c,question:"两组原值与差额各是多少？",encoding:"零基准并列实际与目标",base:"同期目标；双组共尺",unit:"万元"};if(id==="attainment"&&body.includes('data-attainment-route="target-gap"'))c={...c,question:"哪个区域的目标偏差应优先处理？",encoding:"实际与目标同行，共尺发散偏差",base:"同期目标；实际减目标",unit:"万元"};if(id==="attainment"&&body.includes('data-attainment-route="actual-plan"'))c={...c,question:"各区实际量级与同期目标分别是多少？",encoding:"共尺金额与目标刻线",base:"同期目标",unit:"万元"};if(!c||!attrs.includes('data-chart-question=')||!body.includes('figcaption')||!body.includes('ev-label'))throw Error('图表缺少用途、读数口径或图注：'+id);
  return {id,...c,...(id==='pattern'&&body.includes('data-encoding="series"')?{encoding:'同月对位的区域趋势小多图，缺月不连',base:'共用月份位置、零线与金额尺'}:{})};
 });
}
function waterfall(ms,cue){
 const [p,q]=ms.slice(-2), dE=q.ex-p.ex,dF=q.ef-p.ef;
 const crossYear=q.label.slice(0,4)!==p.label.slice(0,4), items=[
 [mo(p.label,crossYear)+'净差',0,p.d,p.d],
 ['店日项变化',p.d,p.d+dE,dE],
 ['日店均项变化',p.d+dE,q.d,dF],
 [mo(q.label,crossYear)+'净差',0,q.d,q.d]];
 const ends=items.flatMap(x=>[x[1],x[2]]), flo=Math.min(...ends,0),high=Math.max(...ends,0),cap=Math.max(1,high-flo);
 const X=v=>pc((v-flo)/cap);
 return '<div class="jp-water"><div class="jp-key"><b>净差变化 '+mark(q.d-p.d)+' 万元</b><span>首末是净差，中段是分项贡献</span></div><div class="jp-water-grid">'+items.map(([k,l,r,v],i)=>{
  const cl=i===0||i===3?'total':kind(v);
  return '<div class="jp-step'+cls(cue,String(i))+'" data-from="'+l+'" data-to="'+r+'" data-value="'+v+'"><div class="jp-lift" aria-hidden="true" style="--zero:'+X(0)+';--low:'+X(Math.min(l,r))+';--span:'+pc(Math.abs(r-l)/cap)+';--edge:'+X(r)+'"><i class="'+cl+(l===r?' is-zero':'')+'"></i>'+(i<3?'<em></em>':'')+'</div><strong class="'+kind(v)+'">'+mark(v)+'</strong><small>'+h(k)+'</small></div>';
 }).join('')+'</div></div>';
}
function focusTrend(rows,region,cue){
 const rs=rows.filter(q=>q.region===region).sort((a,b)=>a.month.localeCompare(b.month)), D=rs.map(q=>q.actualDays-q.planDays), Y=rs.map(q=>q.actualDays?q.actualRevenue/q.actualDays-q.planRevenue/q.planDays:null), frac=r=>r*12+Number(r);
 const mx=series=>Math.max(1,...series.map(v=>v===null?0:Math.abs(v))), capD=mx(D),capY=mx(Y);
 const b=new Set(rs.map(r=>r.month.slice(0,4))).size>1;
 const chrono=x=>Number(x.slice(0,4))*12+Number(x.slice(5));
 const panel=(data,unit,cap,group,track,block)=>'<div class="jp-track"><div class="jp-key"><b>'+group+'</b><span>'+unit+'｜零线以上高于计划</span></div><div class="jp-grid" style="--n:'+data.length+'">'+data.map((v,i)=>'<div class="jp-point '+(v===null?'flat':kind(v))+cls(cue,track+':'+block[i].month)+'"><div class="jp-mini" aria-hidden="true">'+(v===null?'':'<i style="--size:'+pc(Math.abs(v)/cap/2)+'"></i>')+'</div><b>'+(v===null?'—':mark(v,x=>n.format(x)))+'</b></div>').join('')+'</div></div>';
 return '<div class="jp-dual">'+Array.from({length:Math.ceil(rs.length/6)},(_,i)=>{const a=i*6,block=rs.slice(a,a+6);return '<div class="jp-dual-block">'+panel(D.slice(a,a+6),'个',capD,'营业店日偏差',0,block)+panel(Y.slice(a,a+6),'元',capY,'日店均偏差',1,block)+'<div class="jp-grid jp-date" style="--n:'+block.length+'">'+block.map(x=>'<span>'+mo(x.month,b)+'</span>').join('')+'</div></div>';}).join('')+'</div>';
}
module.exports={contract,verifyCharts,waterfall,focusTrend};
