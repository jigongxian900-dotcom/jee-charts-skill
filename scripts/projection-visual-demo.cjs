'use strict';
const fs=require('node:fs'),a=require('node:assert/strict'),path=require('node:path');
function plan(prepare){
const periods=['第 1 周','第 2 周','第 3 周','第 4 周'];
const cells=[['东仓',10,400,11,380,12,420,14,510],['西仓',9,350,9,330,8,319,14,380],['南仓',7,250,7,250,10,260,10,290]];
const f=prepare({capPercent:'3',periods,rows:cells.flatMap(([object,...v])=>periods.map((period,i)=>({object,period,numerator:v[2*i],denominator:v[2*i+1]})))});
a.deepEqual(f.months.map(m=>[m.region.numerator,m.region.denominator,m.region.allowed,m.region.status]),[[26,1000,30,'under'],[27,960,28,'under'],[30,999,29,'over'],[38,1180,35,'over']]);
a.deepEqual(f.ranked.map(m=>[m.object,m.delta]),[['西仓',3],['南仓',2]]);
const result={kicker:'仓配质量 · 区域全量',eyebrow:'结果',title:'第 3 周首次越线，第 4 周扩大。',lead:'第 3 周显示为 3.00%，但原数是 30 / 999，已超过 3%。',rateTitle:'区域错分率',axisNote:'截取 2.4%—3.4% 的率带',legend:'错分件数 ÷ 同周已分拣件数',limit:.03,limitLabel:'3% 上限',domain:[.024,.034],records:f.months.map(m=>({period:m.period,...m.region})),denominatorLabel:'已分拣件数',numeratorLabel:'错分件数',footer:'第 3 周 30 件、允许 29 件，超 1 件；第 4 周 38 件、允许 35 件，超 3 件。允许量按汇总分母向下取整。'};
const decision={kicker:'仓配质量 · 第 4 周',eyebrow:'处置',title:'先复核西仓，再看南仓。',lead:'西仓超 3 件、南仓超 2 件。先核口径，再决定是否抽查。',evidenceTitle:'错分 / 已分拣及超量',rank:f.months.at(-1).cells.slice().sort((a,b)=>b.delta-a.delta),rankNote:'按超过允许件数排序。',rules:{
verify:{title:'区域质检：先核周次和原始件数',detail:'核对去重和分子分母的纳入范围。'},
different:{tag:'口径有差异',title:'退回仓点更正',detail:'更正原始记录，再重算并判线。'},
same:{tag:'口径无差异',title:'按原数判 3% 上限',detail:'错分件数 × 100，与已分拣件数 × 3 比较。'},
within:{tag:'等于或低于',title:'仅登记复核结果',detail:'恰好达线也归这一支。'},
over:{conditionLine:'复算后仍高于 3%，才抽查',tag:'仍高于上限',title:'仓点负责人抽查错分明细',detail:'按原始记录抽查并登记原因，供下期复核。'}},footer:'不能凭合计数定位具体包裹。数据为三仓同周、互斥且去重的模拟汇总。'};
return {title:'仓配质量复核｜投影',result,decision};
}
module.exports={plan};

if(require.main===module){
 const output=process.argv[2];
 a(output,'Usage: node projection-focus-demo.cjs <new-output.html>');
 const p=plan(require('./prepare_rate_evidence.cjs').prepare);
 p.visual='refined'; p.decision.composition='decision-map'; p.result.rateLabels=['2.60%','2.81%','3.0030%','3.22%']; p.result.title='第 3 周首次越线，第 4 周超量扩大'; p.result.lead='第 3 周超过上限 1 件，第 4 周超过 3 件。用原始件数判定，不用四舍五入后的比率。'; p.decision.title='西仓优先复核，南仓其次'; p.decision.lead='按超量排序：西仓超 3 件，南仓超 2 件，东仓未越线。'; p.decision.rules.verify.question='周次与件数口径一致吗？'; p.decision.rules.verify.detail='查原始分子、分母的纳入范围及去重。'; p.decision.rules.same.question='原数是否高于 3%？'; if(!process.argv.includes('--unlinked'))p.result.footer=p.result.footer.replace('允许量按汇总分母向下取整。','允许件数＝已分拣件数 × 3%，向下取整。');
 fs.writeFileSync(output,require('./projection-composition.cjs').build(p),{encoding:'utf8',flag:'wx'});
}
