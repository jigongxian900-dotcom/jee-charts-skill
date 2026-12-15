'use strict';
const A=require('node:assert/strict');
const {contribution}=require('./projection-contribution-bridge.cjs');
const num=Number.isFinite, allowed=['reported','missing','plan-only'];
const badUnit=(x,r)=>[r.unit,r.actualUnit,r.targetUnit].some(u=>u!==undefined&&u!==x.unit);
const registry=Object.freeze({
 'target.period':Object.freeze({question:'实际、目标和缺口在何时怎样变动？',marks:Object.freeze(['actual','target','gap','ratio-or-state']),encoding:'共时序；原量与达成率分尺',base:'同一指标、同一同期口径'}),
 'contribution.structure':Object.freeze({question:'谁本期规模最大，谁对净变化贡献最大？',marks:Object.freeze(['before','after','delta','net','complete-partition']),encoding:'本期规模共尺；正负贡献共零线；直标首末值',base:'同口径可加总的完整互斥分组'})
});
function structure(x){
 const {unit,rows,before,after,periods,partition}=x;
 A.ok(typeof unit==='string'&&unit.trim(),'必须给出单位');
 A.equal(partition,'exclusive-and-complete','必须声明分组完整互斥');
 A.ok(Array.isArray(periods)&&periods.length===2&&periods.every(z=>typeof z==='string'&&z.trim()&&Array.from(z).length<=24)&&periods[0]!==periods[1],'须明确两个不同可比期间');
 A.ok(Array.isArray(rows)&&rows.every(r=>r&&[r.unit,r.beforeUnit,r.afterUnit].every(u=>u===undefined||u===unit)),'分项单位冲突');
 A.ok(rows.every(r=>[r.first,r.last].every(v=>num(v)&&v>=0))&&[before,after].every(v=>num(v)&&v>=0),'规模结构图只支持两期非负原量');
 A.ok([x.beforeUnit,x.afterUnit].every(u=>u===undefined||u===unit),'总体与分项单位冲突');
 const m=contribution(rows,{before,after});
 return {...m,unit,periods:[...periods]};
}
const models={'target.period':period,'contribution.structure':structure};
function prepare(id,input){
 A.ok(Object.hasOwn(registry,id),'Unknown evidence kind: '+id);
 return {id,contract:registry[id],data:models[id](input)};
}
function eligible(id,input){try{prepare(id,input);return true}catch{return false}}
function period(x){
 const {rows,unit}=x,direction=x.direction??'higher';
 A.ok(typeof unit==='string'&&unit.trim()&&['higher','lower'].includes(direction),'需要统一单位和有效的达标方向');
 A.ok(x.sameUnit!==false&&Array.isArray(rows)&&rows.length>=2&&rows.length<=24,'需要 2–24 个独立可比的时期');
 A.ok(x.orderedTime===true,'全貌图需要已核对的有序时间窗');
 const hasX=rows.some(r=>r.x!==undefined);
 A.ok(!hasX||rows.every((r,i)=>num(r.x)&&(!i||r.x>rows[i-1].x)),'时期坐标必须严格递增');
 A.ok(!hasX||num(x.interval)&&x.interval>0,'跨期坐标须提供周期步长');
 const known=new Set();
 const values=rows.map((r,i)=>{
  A.ok(r&&typeof r.label==='string'&&r.label.trim()&&!known.has(r.label),'时期标签必须非空且不重复');known.add(r.label);
  A.ok(!badUnit(x,r)&&num(r.target)&&r.target>=0&&(r.actual==null||num(r.actual)&&r.actual>=0),'目标及实际须同单位、非负；未知实际保留空值');
  const actual=r.actual??null, target=r.target, state=r.status??(actual===null?'missing':'reported');
  A.ok(allowed.includes(state)&&(state==='reported')===(actual!==null),'时期状态与实际观测矛盾');
  const ratio=direction==='higher'&&actual!==null&&target>0?actual/target*100:null;
  A.ok(ratio===null||num(ratio),'达成率超出数值范围');
  return {label:r.label,x:r.x??i,actual,target,state,ratio, gap:actual===null?null:actual-target};
 });
 const maxAmount=Math.max(...values.flatMap(r=>[r.actual??0,r.target]));
 A.ok(x.scaleMax===undefined||num(x.scaleMax)&&x.scaleMax>0&&x.scaleMax>=maxAmount,'共用金额尺不能截断任何原值');
 A.ok(x.focusGapDigits===undefined||Number.isInteger(x.focusGapDigits)&&x.focusGapDigits>=0&&x.focusGapDigits<=6,'缺口显示精度必须为 0–6 位');
 const focus=x.focusPeriod??[...values].reverse().find(r=>r.state==='reported')?.label;
 A.ok(values.some(r=>r.label===focus&&r.state==='reported'),'需至少一个已报周期，且焦点必须有实绩');
 return {rows:values,unit,direction,focus,interval:x.interval??1,scope:x.scope??'',scaleMax:x.scaleMax,focusGapDigits:x.focusGapDigits,metric:x.viewLabel??'实绩与目标',neutral:x.neutral===true};
}

module.exports={registry,prepare,eligible};
