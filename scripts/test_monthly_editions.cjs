const assert=require('node:assert/strict');const {model,page}=require('./render_monthly_editions.cjs'); const d=require('../examples/monthly-editions.json'); const copy=()=>JSON.parse(JSON.stringify(d));let a=model(d); assert.equal(a.recovery.month,'2026-03');assert.deepEqual(a.rows.map(r=>r.cumulative),[-16,-29,-27,-23,null]);assert.match(page(d),/本期首次回到月目标/);assert.match(page(d),/月差 \+4/);
let k=copy();k.rows[1].status='missing';k.rows[1].actual=null;a=model(k);assert.equal(a.recovery,null);assert.deepEqual(a.rows.map(r=>r.cumulative),[-16,null,null,null,null]);assert.doesNotMatch(page(k),/本期首次回到月目标/);
k=copy();k.rows[0].status='missing';k.rows[0].actual=null;assert.equal(model(k).recovery,null);assert.equal(model(k).rows[3].cumulative,null);
k=copy();k.rows[2].actual=90;assert.equal(model(k).recovery.month,'2026-03');
k=copy();k.rows[4].actual=98;assert.throws(()=>model(k));console.log('monthly evidence: crossing, equality, signed cumulative gap, unknown after missing, future guard');
const decimal={...d,rows:[{month:'2026-11',status:'observed',actual:0.1,target:0.3},{month:'2026-12',status:'observed',actual:0.2,target:0},{month:'2027-01',status:'observed',actual:0,target:0}]};
assert.deepEqual(model(decimal).rows.map(r=>r.cumulative),[-0.2,0,0]);assert.equal(model(decimal).windowDelta,0);assert.doesNotMatch(page(decimal),/累计 \+0/);
assert.match(require('./render_monthly_trend.cjs').page([decimal]),/2027 年 1 月/);
decimal.rows[0].actual=0.10001;assert.throws(()=>model(decimal));console.log('exact decimal sums, fourth decimal guard and year boundary pass');
