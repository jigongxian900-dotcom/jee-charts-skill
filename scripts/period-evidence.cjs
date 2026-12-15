'use strict';
const assert = require('node:assert/strict');
function periodAxis(periods, first, last) {
  assert(Array.isArray(periods) && periods.length >= 2 && periods.length <= 8, 'use 2–8 period keys');
  assert(periods.every(k => typeof k === 'string' && k.trim() === k && k.length) && new Set(periods).size === periods.length,'period keys must be unique and nonempty');
  assert(Number.isFinite(first) && Number.isFinite(last) && last > first,'invalid chart coordinates');
  return Object.fromEntries(periods.map((key,i)=>[key,first+(last-first)*i/(periods.length-1)]));
}
function upperLimit(bad,total,limitBp) {
  assert(Number.isInteger(limitBp) && limitBp >= 0 && limitBp <= 10000,'invalid limit (basis points)');
  if (bad == null || total == null) return null;
  assert(Number.isSafeInteger(total)&&Number.isSafeInteger(bad)&&total>=0&&bad>=0&&bad<=total,'invalid event counts');
  if (total === 0) return null;
  const n=BigInt(bad)*10000n, d=BigInt(total)*BigInt(limitBp);
  return {status:n>d?'over':n===d?'at':'within',allowed:Number(d/10000n), excess:Math.max(0,bad-Number(d/10000n)),pct:bad/total*100};
}
module.exports={periodAxis,upperLimit};
if(require.main===module) {
  if(process.argv[2]==='--test') {
    assert.deepEqual(periodAxis(['W1','W2','W3'],68,472),{W1:68,W2:270,W3:472});
    assert.deepEqual(Object.values(periodAxis(['a','b','c','d','e'],0,100)),[0,25,50,75,100]);
    assert.throws(()=>periodAxis(['W1','W1'],0,2)); assert.throws(()=>periodAxis(['W1','W2'],2,1));
    assert.deepEqual(['at','over','within'],[upperLimit(40,1000,400),upperLimit(40,999,400),upperLimit(39,999,400)].map(d=>d.status));
    assert.equal(upperLimit(40,999,400).excess,1); assert.equal(upperLimit(67,1000,400).excess,27);
    assert.equal(upperLimit(0,0,400),null); assert.equal(upperLimit(null,1000,400),null);
    assert.throws(()=>upperLimit(3,2,400)); assert.throws(()=>upperLimit(1,2,4.5));
    for(let n=1;n<=500;n++) for(let b=0;b<=n;b++) {
      const d=upperLimit(b,n,400);
      assert.equal(d.status==='over',25*b>n); assert.equal(d.excess,Math.max(0,b-Math.floor(n/25)));
    }
    console.log('period axis / exact count threshold: edge cases and 125750 count pairs pass');
  } else {
    const q=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
    console.log(JSON.stringify({anchors:periodAxis(q.periods,q.first,q.last),status:q.rows.map(({bad,total})=>upperLimit(bad,total,q.limitBp))}));
  }
}
