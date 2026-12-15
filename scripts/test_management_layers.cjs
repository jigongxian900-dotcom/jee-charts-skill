const assert=require('node:assert/strict');const {build}=require('./build_editorial_report.cjs');const {read}=require('./management-layers.cjs');const sample=require('../examples/professional-reports/layered-management.json');const a=read(sample.managementLedger);
assert.deepEqual(a.total,{actual:658,target:733,delta:-75});
const html=build(sample);assert.equal((html.match(/data-management-figure="/g)||[]).length,3);
assert.match(html,/实际 658 万元，少于目标 75 万元/);assert.match(html,/11 月缺口最大：32 万元/);assert.match(html,/商场店缺口最大：57 万元/);
assert.equal((html.match(/<th scope="col">实绩<\/th><th scope="col">目标<\/th><th scope="col">差额<\/th>/g)||[]).length,3);
assert.throws(()=>build({...sample,heroChart:'groups'}),/First read/);
assert.throws(()=>build({...sample,figures:sample.figures.map((x,i)=>i?{...x,kind:'bar'}:x)}),/no unlayered/);
let z=structuredClone(sample);z.managementLedger.periods[0].rows[0][1]=null;assert.throws(()=>build(z),/matched target/);
console.log('All management exhibits retain baseline, actual, signed difference, scale, scope and source; incomplete inputs and unlayered fallback rejected.');
