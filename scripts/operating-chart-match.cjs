'use strict';
const a=require('node:assert/strict');
const T=Object.freeze({
 'paired-bar':{title:'成对条形',reads:'同组前后原值及方向',drawing:'pair-viz.cjs'},
 'single-bar':{title:'排序条形',reads:'各对象的绝对量',drawing:'pair-viz.cjs'},
 'dumbbell':{title:'哑铃',reads:'多个对象的两端和移动方向',drawing:'pair-viz.cjs'},
 'signed-bar':{title:'发散条形',reads:'相对基准或各项带符号贡献',drawing:'pair-viz.cjs'},
 'contribution-structure':{title:'规模与增量贡献',reads:'同组比较本期规模和带符号贡献',drawing:'structure-evidence.cjs'},
 'period-overview':{title:'同期实绩与目标全貌',reads:'同一时期先读原量与目标，再读达成变化和未报状态',drawing:'whole-period-figure.cjs'},
 'time-line':{title:'真实时间趋势线',reads:'连续时间轨迹与转折',drawing:'long-report-evidence.cjs'},
 'target-overlap':{title:'同尺重叠柱',reads:'同零点看原量、目标和真实端点差',drawing:'pair-viz.cjs'},
 'beeswarm':{title:'蜂群图',reads:'逐条看集中、重叠和异常',drawing:'editorial-charts.cjs'},
 'box-summary':{title:'分组箱线图',reads:'对比中位数、四分位与范围',drawing:'pair-viz.cjs'},
 'progress-track':{title:'达成率进度条',reads:'相对同窗目标完成到哪里、金额差多少',drawing:'pair-viz.cjs'},
 'target-gap':{title:'目标偏差排名',reads:'哪些对象未达、偏差多大、值不值得优先处理',drawing:'pair-viz.cjs'},
 'target-pair':{title:'两组原量共尺并列',reads:'先比实际和目标的绝对量，再读差额',drawing:'pair-viz.cjs'},
 'actual-plan':{title:'实际／目标＋差额',reads:'实际、同期目标和差额在同一视野',drawing:'build_editorial_report.cjs / managementComparison'},
 'waterfall':{title:'贡献瀑布',reads:'通过可加总分项回到净变化',drawing:'long-report-evidence.cjs'},
 'bubble-matrix':{title:'面积气泡矩阵',reads:'交叉比较每格件数',drawing:'adaptive-figures.cjs'},
 'heat-count':{title:'件数热力矩阵',reads:'快速扫出集中区域',drawing:'adaptive-figures.cjs'},
 'matrix':{title:'发散热力矩阵',reads:'类别×时间／场景的带符号偏差',drawing:'render_editorial_matrix.cjs'},
 'value-table':{title:'精确对照表',reads:'应读原值、分母与空状态',drawing:'pair-viz.cjs'}
});
const num=x=>typeof x==='number'&&Number.isFinite(x);
const unitClash=x=>x.sameUnit===false||new Set([x.unit,...x.rows.flatMap(r=>[r.unit,r.actualUnit,r.targetUnit,r.beforeUnit,r.afterUnit])].filter(u=>typeof u==='string'&&u.trim()).map(u=>u.trim())).size>1;
function validate(x){a.ok(x&&Array.isArray(x.rows)&&x.rows.length,'需要对象和可核对数据');a.ok(x.rows.every(r=>r&&typeof r.label==='string'&&r.label.trim()),'对象标签不可空');a.equal(new Set(x.rows.map(r=>r.label)).size,x.rows.length,'对象标签重复');}
function recommend(x){
 if(x.question&&x.metric&&x.periods&&x.rows?.some(r=>Object.hasOwn(r,'before')||Object.hasOwn(r,'after'))){const res=require('./c25-question.cjs').route(x);return {id:res.id,catalog:res.catalog,why:res.model.why};}
 validate(x);const rows=x.rows,n=rows.length,width=x.plotWidth??600;
 const choose=(id,why,excluded=[],alternatives=[])=>({id,...T[id],why,excluded,alternatives});
 if(x.intent==='contribution'&&x.readingTask==='scale-and-change'){
  require('./evidence-contracts.cjs').prepare('contribution.structure',x);
  return choose('contribution-structure','分组两期与合计对账通过；把规模与贡献分尺对齐');
 }
 if(['trend','target'].includes(x.intent)&&x.orderedTime===true&&!x.targetFocus&&rows.some(r=>num(r.target))){
  if(!unitClash(x)&&require('./whole-period-figure.cjs').canRender(x))return choose('period-overview','当前判断需要把原量、目标和相对达成放在同一读区；未报状态保留');
  return choose('value-table','不能证明同期原量和目标可比较，先保留原值与状态，不做比例');
 }
 if(x.intent==='target'){
  const focus=x.targetFocus??(x.direction==='lower'?'gap':'amount');
  if(!['rate','amount','gap','pair'].includes(focus))throw Error('未知目标比较任务');
  if(x.direction!==undefined&&!['higher','lower'].includes(x.direction))throw Error('未知指标达标方向');
  if(unitClash(x)||!rows.every(r=>num(r.actual)&&num(r.target)&&num(r.actual-r.target)))return choose('value-table','目标、实际或同口径比较条件不完整；仅展示已有原值',['actual-plan','target-gap']);
  if(focus==='pair'&&rows.length<=6&&rows.every(r=>r.actual>=0&&r.target>=0))return choose('target-pair','两组原值同等重要，以同一零基准并列读数',['progress-track'],['actual-plan','target-gap']);
  if(focus==='pair')return choose('target-gap','有负量或组数过多，改为排序偏差并保留两组原值',['target-pair'],['actual-plan']);
  if(focus==='gap')return choose('target-gap','以是否达标及偏差量确定优先级；实际与目标直接可读',['progress-track'],['actual-plan']);
  if(focus==='rate'&&x.direction!=='lower'&&rows.every(r=>r.target>0&&r.actual>=0&&Number.isFinite(r.actual/r.target*100)))return choose('progress-track','按同一百分比尺比较完成率，原值与缺口仍保留',['dumbbell'],['actual-plan']);
  if(focus==='rate')return choose('target-gap','不能用进度率表示零目标、负量或越低越好；改用实际与目标的偏差',['progress-track'],['actual-plan']);
  if(n>=2&&n<=8&&width>=Math.max(520,65*n+70)&&rows.every(r=>r.actual>=0&&r.target>=0&&[...r.label].length<=Math.floor(((width-67)/n-6)/13)))return choose('target-overlap','少量短标签对象，共零起点对齐重叠柱，差额与原值同位',[],['actual-plan','target-gap']);
  return plot(x).usable<105?choose('value-table','量级刻线在成品宽度上不可读，保留实际和目标',['actual-plan'],['target-gap']):choose('actual-plan','重点是原始规模和同期目标；原量共尺',['dumbbell'],['target-gap']);
 }
 if(x.intent==='contribution'){
  if(!x.additive||unitClash(x)||x.complete===false||x.exclusive===false||!num(x.totalDelta)||!rows.every(r=>num(r.delta)))return choose('value-table','不能证明分项可加总，保留原始指标并解释口径',['waterfall']);
  if(Math.abs(rows.reduce((s,r)=>s+r.delta,0)-x.totalDelta)>1e-8)return choose('value-table','分项不回到净变动，先对账再画桥',['waterfall']);
  return x.sequential?choose('waterfall','有可复算的逐步过程和终点',['dumbbell'],['signed-bar']):choose('signed-bar','有正负抵消，但分项没有业务先后顺序',['waterfall'],['value-table']);
 }
 if(x.intent==='matrix'){
  if(x.matrixFocus&&x.sameUnit===true&&!unitClash(x)&&x.signed!==true&&rows.every(r=>Array.isArray(r.cells)&&r.cells.length>=2&&r.cells.length===rows[0].cells.length&&r.cells.every(z=>z===null||num(z)&&z>=0))&&n<=12&&rows[0].cells.length<=12&&rows.some(r=>r.cells.some(num))){
   const m=rows[0].cells.length;
   if(width<Math.max(340,51*m+92))return choose('value-table','列太密，保留精确交叉表');
   if(x.matrixFocus==='count'&&n*m<=48&&width>=530)return choose('bubble-matrix','圆面积与件数成正比，零空心，未报不补零',[],['heat-count']);
   return choose('heat-count','颜色只表同单位件数分档，原数同格可读',[],['value-table']);
  }
  if(unitClash(x)||x.sameUnit!==true||x.signed!==true||!rows.every(r=>Array.isArray(r.cells)&&r.cells.length>=2&&r.cells.length===rows[0].cells.length&&r.cells.every(z=>z===null||num(z))))return choose('value-table','同单位、有方向的矩阵才可用共色标；不可用颜色掩盖跨口径',['matrix']);
  return choose('matrix','对象×期间的异常需定位；0 为中性、缺失另标',['dumbbell'],['value-table']);
 }
 if(x.intent==='distribution'){
  if(unitClash(x)||!x.unit||!rows.every(r=>Array.isArray(r.values)&&r.values.length&&r.values.every(num)))return choose('value-table','分布需同单位逐条观测，不从汇总数伪造样本');
  const count=rows.reduce((s,r)=>s+r.values.length,0);
  if(x.distributionFocus!=='summary'&&width>=510&&n<=6&&count<=64)return choose('beeswarm','保留真实逐条观测；横向避让不改变数值轴',[],['box-summary']);
  if(n<=12&&rows.every(r=>r.values.length>=5))return choose('box-summary','样本密集，保留中位数与四分位；极值不冒充置信区间',[],['value-table']);
  return choose('value-table','逐点画幅不足且样本太少，保留观测原值');
 }
 if(x.intent==='trend'&&unitClash(x))return choose('value-table','时期量纲不同，不共轴');
 if(x.intent==='trend'&&x.orderedTime===true&&n>=3&&rows.filter(r=>num(r.actual)).length>=2&&rows.every(r=>r.actual==null||num(r.actual)))return choose('time-line','真实顺序保留所有期位，缺报处断线',['dumbbell'],['value-table']);
 if(x.intent==='precision')return choose('value-table','重点是核对精确值、单位或分母',['dumbbell'],['paired-bar']);
 if(x.intent==='rank'||x.intent==='trend'){
  if(rows.every(r=>num(r.actual)))return choose(rows.some(r=>r.actual<0)?'signed-bar':'single-bar','单指标比较先比较量级；两期不能冒充趋势',['dumbbell'],['value-table']);
  return choose('value-table','保留缺失，不当零',['single-bar']);
 }
 if(!rows.every(r=>num(r.before)&&num(r.after)))return choose('value-table','两期原值有缺失；不得画伪端点',['dumbbell','paired-bar']);
 if(unitClash(x))return choose('value-table','两期单位不同，不共用数轴',['dumbbell','paired-bar']);
 const bars=(why)=>plot(x,true).usable<108?choose('value-table','成品画幅不足，保留两期准确值与变化',['dumbbell','paired-bar']):choose('paired-bar',why,['dumbbell'],['value-table']);
 if(x.intent==='delta'){
  if(plot(x).usable<108)return choose('value-table','改用精确表保留差额',['signed-bar']);
  return choose('signed-bar','重点是增减排名，按带符号差额排序',['dumbbell'],['value-table']);
 }
 if(x.intent!=='movement')return bars('先比两期原值与规模；组数不决定图型');
 const values=rows.flatMap(r=>[r.before,r.after]),span=(Math.max(0,...values)-Math.min(0,...values))||1, usable=plot(x,true).usable;
 const clear=rows.filter(r=>Math.abs(r.after-r.before)/span*usable>=20).length;
 if(usable<160||clear/n<2/3)return bars('端点在成品上过近，保留原值，不拉伸');
 return choose('dumbbell','重点是两期位置移动，共尺且端点可辨',['waterfall'],['paired-bar','value-table']);
}
const rough=s=>[...String(s)].reduce((n,c)=>n+(/^[\x00-\x7F]$/.test(c)?8:15),0);
function plot(x,paired=false){
 const W=Math.round(x.plotWidth??600); a.ok(Number.isFinite(W)&&W>=160,'成品宽度至少160px');
 const longest=Math.max(...x.rows.map(r=>rough(r.label)));
 const vals=x.rows.flatMap(r=>[r.before,r.after,r.actual,r.target,r.delta]).filter(num);
 const digits=Math.max(28,...vals.map(v=>rough(v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}))));
 const left=25+longest+(paired&&vals.some(v=>v<0)?digits+5:0), right=W-16-Math.max(64,digits+10)-(paired?digits+11:0);
 return {W,left,right,usable:right-left};
}
module.exports={T,recommend,plot,unitClash};
