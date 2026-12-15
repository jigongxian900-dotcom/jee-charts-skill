'use strict';
const {h}=require('./editorial-charts.cjs');
const {cls}=require('./chart-cues.cjs');
const f=new Intl.NumberFormat('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
const amount=v=>f.format(v/1e4), signed=v=>(v<0?'−':v>0?'+':'')+amount(Math.abs(v));
const monthN=s=>Number(s.slice(0,4))*12+Number(s.slice(5));
const showMonth=(s,multi)=>multi?s.slice(2,4)+'/'+s.slice(5):Number(s.slice(5))+'月';
const chunks=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,i*n+n));
function monthly(ms,cue) {
 const raw=Math.max(1,...ms.flatMap(m=>[m.A,m.P]));
 const step=10**Math.floor(Math.log10(raw/3));
 const ceiling=Math.ceil(raw/step)*step, bound=Math.max(1,...ms.map(m=>Math.abs(m.d)));
 const pos=x=>(100*x/ceiling).toFixed(7)+'%', multi=new Set(ms.map(m=>m.label.slice(0,4))).size>1;
 return '<div class="jr-month"><div class="jr-key"><span class="actual">实际</span><span class="target">同期目标</span><span class="under">缺口</span><span class="over">超额</span><span class="jr-unit">万元</span></div>'+
 chunks(ms,6).map(set=>{
   const N=set.length, X=i=>(i+.5)*600/N, Y=v=>30-24*v/bound;
   const paths=set.map((m,i)=>i>0&&monthN(m.label)-monthN(set[i-1].label)===1?'<line x1="'+X(i-1)+'" y1="'+Y(set[i-1].d)+'" x2="'+X(i)+'" y2="'+Y(m.d)+'" class="jr-line"/>':'').join('');
   const dots=set.map((m,i)=>'<ellipse cx="'+X(i)+'" cy="'+Y(m.d)+'" rx="3.8" ry="2.8" class="jr-dot '+(m.d<0?'under':m.d>0?'over':'equal')+cls(cue,m.label)+'"/>').join('');
   return '<div class="jr-month-panel"><div class="jr-axis" aria-hidden="true"><span>'+amount(ceiling)+'</span><span>0</span></div><div class="jr-grid" style="--n:'+N+'">'+set.map((m,i)=>{
    const a=m.A,p=m.P,d=m.d;
    return '<div class="jr-point'+cls(cue,m.label)+'" data-month="'+m.label+'" data-actual="'+a+'" data-target="'+p+'" data-gap="'+d+'"><div class="jr-plot" aria-hidden="true" style="--a:'+pos(a)+';--p:'+pos(p)+';--low:'+pos(Math.min(a,p))+';--gap:'+pos(Math.abs(d))+'"><i class="jr-target"></i><i class="jr-actual"></i>'+(d?'<i class="jr-gap '+(d<0?'under':'over')+'"></i>':'<i class="jr-equal"></i>')+'</div><b class="jr-date"'+(i>0&&monthN(m.label)-monthN(set[i-1].label)>1?' title="与上个已知月份不连续"':'')+'>'+showMonth(m.label,multi)+'</b><span class="jr-amount" aria-label="实际 '+amount(a)+'，目标 '+amount(p)+'"><b>'+amount(a)+'</b><small>'+amount(p)+'</small></span></div>';
   }).join('')+'</div><div class="jr-line-label">差额<br><span>零线</span></div><div class="jr-trend"><svg viewBox="0 0 600 60" preserveAspectRatio="none" role="img" aria-label="各月偏离目标趋势；零线上方为超额，下方为缺口；间断不连线"><line x1="0" x2="600" y1="30" y2="30" class="jr-zero"/>'+paths+dots+'</svg><div class="jr-grid" style="--n:'+N+'">'+set.map(m=>'<b class="jr-diff '+(m.d<0?'under':m.d>0?'over':'equal')+cls(cue,m.label)+'">'+signed(m.d)+'</b>').join('')+'</div></div></div>';
 }).join('')+'</div>';
}
function cross(s,z,cue){
 if(z.months.length<2||z.regions.length<2||!s.rows.some(r=>r.actualRevenue!==r.planRevenue))return '';
 const grid=new Map(s.rows.map(r=>[JSON.stringify([r.region,r.month]),r]));
 const cap=Math.max(1,...s.rows.map(r=>Math.abs(r.actualRevenue-r.planRevenue)));
 const multi=new Set(z.months.map(m=>m.label.slice(0,4))).size>1;
 const rs=[...z.regions].sort((a,b)=>a.d-b.d||a.label.localeCompare(b.label,'zh-CN'));
 return '<div class="jr-cross"><div class="jr-key"><span class="under">低于计划</span><span class="over">超过计划</span><span class="jr-unit">同一色尺 · 万元</span></div>'+
 chunks(z.months,6).map(ms=>'<table class="jr-matrix"><caption class="jr-sr">区域×月份营业额差额，万元</caption><thead><tr><th scope="col">区域</th>'+ms.map(m=>'<th scope="col">'+showMonth(m.label,multi)+'</th>').join('')+'</tr></thead><tbody>'+rs.map(q=>'<tr><th scope="row">'+h(q.label)+'</th>'+ms.map(m=>{
   const r=grid.get(JSON.stringify([q.label,m.label]));
   const d=r.actualRevenue-r.planRevenue;
   const paint=d<0?'under':d>0?'over':'equal';
   return '<td class="'+paint+cls(cue,JSON.stringify([q.label,m.label]))+'" style="--density:'+(d===0?0:.07+.22*Math.abs(d)/cap).toFixed(5)+'" data-month="'+m.label+'" data-gap="'+d+'" title="实际 '+amount(r.actualRevenue)+' · 计划 '+amount(r.planRevenue)+'">'+signed(d)+'</td>';
 }).join('')+'</tr>').join('')+'</tbody></table>').join('')+'</div>';
}
const templates={
 'monthly-close':{id:'monthly-review', mode:'decision', label:'月度复盘'},
 'driver-diagnosis':{id:'driver-diagnosis', mode:'diagnosis', label:'经营诊断'},
 'evidence-research':{id:'evidence-research',mode:'evidence',label:'证据研究'},
 'reconciliation':{id:'reconciliation',mode:'audit',label:'口径与对账'}
};
function selectTemplate(m,z){
 if(!m.reportQuestion || !Object.hasOwn(templates,m.reportQuestion))return null;
 const q=templates[m.reportQuestion];
 if(q.mode==='diagnosis'&&(z.regions.length<2||z.months.length<2||!z.regions.some(r=>r.d!==0)) )return templates['evidence-research'];
 return q;
}
function coverage(sections,z,s){
 const next=sections.map(q=>({...q,charts:q.chart?[q.chart]:[]}));
 function ensure(k,prefer){ if(!next.some(q=>q.charts.includes(k))) {const target=prefer.map(id=>next.find(q=>q.id===id)).find(Boolean)||next.find(q=>!q.charts.some(c=>c==='actions'||c==='append')); if(!target)throw Error('正文缺少可承载经营证据的章节');target.charts.push(k);}}
 if(z.months.length>=2)ensure('trend',['overview']);
 if(z.regions.length>=2&&z.months.length>=2&&s.rows.some(r=>r.actualRevenue!==r.planRevenue))ensure('regions',['regions','overview']);
 return next;
}
module.exports={monthly,cross,selectTemplate,coverage};
