'use strict';
// Offline simulation: run with a new output path. Existing files are not overwritten.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {prepare}=require('./prepare_rate_evidence.cjs');
const {build}=require('./projection-composition.cjs');
function buildDemo(){
  const periods=['4 月','5 月','6 月'], data=[['海桥',20,400,21,410,26,510],['青台',15,300,22,400,24,480],['松岬',10,250,12,240,16,240]];
  const facts=prepare({capPercent:'5',periods,rows:data.flatMap(([object,...v])=>periods.map((period,i)=>({object,period,numerator:v[2*i],denominator:v[2*i+1]})))});
  const result={kicker:'维修质检 · 区域全量',eyebrow:'结果',title:'区域逾期率 5 月越线，6 月再升。',lead:'4—6 月完结量增 29%，逾期量增 47%；逾期件数涨得更快。',rateTitle:'区域逾期率',axisNote:'截取 4.5%—5.5% 的率带',legend:'逾期件数 ÷ 同月完结件数',limit:.05,limitLabel:'5% 上限',domain:[.045,.055],records:facts.months.map(m=>({period:m.period,...m.region})),denominatorLabel:'完结件数',numeratorLabel:'逾期件数',footer:'5 月 55 件、允许 52 件，超 3 件；6 月 66 件、允许 61 件，超 5 件。允许量按汇总分母向下取整。'};
  const decision={kicker:'维修质检 · 6 月执行',eyebrow:'处置',title:'先查松岬，再查海桥。',lead:'松岬只报 16 件逾期，但超出自身上限最多。先按超量核数，再按核查结果分流。',evidenceTitle:'6 月逾期 / 完结与超量',rank:facts.months.at(-1).cells.slice().sort((a,b)=>b.delta-a.delta),rankNote:'按超出允许件数从高到低。',rules:{
  verify:{title:'区域质检：核对原始分子分母',detail:'核对同月范围和完结件去重。'},
  different:{tag:'口径有差异',title:'退回网点更正',detail:'补齐或更正原始记录，按同一口径重算后再判断。'},
  same:{tag:'口径无差异',title:'用原始件数判 5% 上限',detail:'逾期件数 × 20 与完结件数比较，不按舍入后的百分比判。'},
  within:{tag:'等于或低于',title:'仅登记',detail:'未超上限，留存复核结果。'},
  over:{tag:'仍高于上限',title:'网点负责人抽查',detail:'按原始记录抽查逾期明细，登记原因供下期复核。'}},footer:'仅可通过原始记录定位明细。来源：4—6 月三网点同口径汇总（模拟数据）。'};
  assert.deepEqual(result.records.map(r=>[r.numerator,r.denominator,r.delta]),[[45,950,-2],[55,1050,3],[66,1230,5]]);
  assert.deepEqual(decision.rank.map(r=>r.delta),[4,1,0]);
  const html=build({title:'维修网点逾期复核｜投影',result,decision});
  assert.equal((html.match(/class="slide"/g)||[]).length,2);
  return html;
}
module.exports={buildDemo};
if(require.main===module){
  const out=process.argv[2];
  assert(out,'Usage: node scripts/projection-composition-demo.cjs <new-output.html>');
  fs.writeFileSync(out,buildDemo(),{encoding:'utf8',flag:'wx'});
}
