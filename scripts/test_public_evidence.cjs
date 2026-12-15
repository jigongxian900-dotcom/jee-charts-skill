'use strict';

// Cross-check period semantics without any source screenshots or imported records.
const assert = require('node:assert/strict');
const { render } = require('./first-draft-entry.cjs');
const { model, render: figure } = require('./whole-period-figure.cjs');
const example = require('../examples/first-draft/quality.json');
const approved = render(example);
assert.equal(approved.route.status, 'ready');
assert.equal(approved.route.outcome, 'local');
assert.equal(approved.route.action, '本班复核甲机');
const inclusive = structuredClone(example);
inclusive.chart.rule.operator = 'atLeast';
assert.equal(render(inclusive).route.outcome, 'shared');

function testSeries(values) {
  return {
    intent: 'target', direction: 'higher', orderedTime: true, unit: '件',
    viewLabel: '模拟质检量', interval: 1,
    rows: values.map(([actual, target, status = 'reported'], i) => ({
      label: 'W' + (i + 1), x: i, actual, target, status
    }))
  };
}
const left = testSeries([[64, 80], [42, 70], [null, 90, 'plan-only']]);
const right = testSeries([[64, 80], [72, 120], [null, 90, 'plan-only']]);
assert.deepEqual(model(left).rows.map(x => x.ratio), model(right).rows.map(x => x.ratio));
assert.notEqual(figure(left, 'wide'), figure(right, 'wide'));
const mixed = testSeries([[0, 18], [null, 21, 'missing'], [8, 0], [null, 14, 'plan-only']]);
assert.equal(model(mixed).rows[0].ratio, 0);
assert.equal(model(mixed).rows[2].ratio, null);
for (const width of ['wide', 'narrow']) {
  const html = figure(mixed, width);
  assert.match(html, /data-period="W1" data-observation="reported" data-actual="0"/);
  assert.match(html, /data-period="W2" data-observation="missing" data-actual=""/);
  assert.match(html, /data-period="W4" data-observation="plan-only" data-actual=""/);
  assert.doesNotMatch(html, /NaN|Infinity|data-part="rate-segment"/);
}
const conflict = structuredClone(mixed);
conflict.rows[0].status = 'plan-only';
assert.throws(() => model(conflict));
const comparison = structuredClone(left);
comparison.rows[1].actualUnit = 'kg';
assert.notEqual(render({delivery:'figure', chart:comparison}).route.status, 'ready');
console.log('OK: exact threshold, different volumes, zero, missing, zero target, future and unit mismatch.');
