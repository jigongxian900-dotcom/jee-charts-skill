'use strict';
const assert=require('node:assert/strict');
const {assemble}=require('./build_evidence_deck.cjs');
const fixture=require('../examples/briefing/rate-ledger-native.json');
const good=assemble(fixture);
assert.match(good,/data-rl-i="1" data-rl-rate="4" data-rl-status="at"/);
assert.match(good,/data-rl-i="2" data-rl-rate="4\.004\d*" data-rl-status="over"/);
assert.match(good,/data-rl-lane="status" data-rl-i="2"[^>]*>超 1</);
assert.match(good,/data-rl-lane="status" data-rl-i="3"[^>]*>超 8</);
const old=structuredClone(fixture);delete old.charts.trend.rateContext.display;delete old.charts.trend.rateContext.direction;
assert.doesNotMatch(assemble(old),/data-rl-status/);
for(const invalidate of [
 s=>s.charts.trend.rateContext.direction='lower',
 s=>s.facts.r3.value=4,
 s=>s.facts.d3.value=0,
 s=>delete s.charts.trend.rows[2].denominator,
 s=>s.charts.trend.rows[2].label=s.charts.trend.rows[1].label,
 s=>s.facts.limit.value=4.001,
]){const spec=structuredClone(fixture);invalidate(spec);assert.throws(()=>assemble(spec));}
console.log('native rate-ledger fixture and rejected inputs passed');
