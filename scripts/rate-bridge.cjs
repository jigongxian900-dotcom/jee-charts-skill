'use strict';

function totals(rows) {
  const groups = new Map(), names = new Set();
  let eligible = 0, successes = 0;
  for (const [name, n, x] of rows) {
    if (!name || groups.has(name) || !Number.isSafeInteger(n) || !Number.isSafeInteger(x) ||
        n <= 0 || x < 0 || x > n) throw new RangeError('Each comparable group needs unique identity and valid counts.');
    const key=String(name).normalize('NFC').trim();
    if(!key || key!==String(name) || names.has(key))throw new RangeError('Verify ambiguous group ID '+JSON.stringify(name));
    names.add(key);
    groups.set(name, {eligible:n, successes:x, rate:x/n});
    eligible += n;
    successes += x;
  }
  if (!eligible || !Number.isSafeInteger(eligible)) throw new RangeError('A comparable period needs eligible records.');
  return {groups, eligible, successes, rate:successes/eligible};
}

// The common weight total is positive. Keep integer numerators until sign is known.
// Reduce after each addition to avoid multiplying repeated denominators.
function direction(groups, base) {
  let n=0n, d=1n;
  for (const {previous:a,current:b} of groups) {
    const den=BigInt(base ? b.eligible : a.eligible);
    const delta=BigInt(b.successes)*BigInt(a.eligible)-BigInt(a.successes)*BigInt(b.eligible);
    n=n*den+delta*d; d*=den;
    let u=n<0n?-n:n, v=d;
    while(v) [u,v]=[v,u%v];
    n/=u; d/=u;
  }
  return n<0n?-1:n>0n?1:0;
}

// The caller must first confirm identical eligibility, outcome and cohort windows.
// The bridge is descriptive and uses the earlier composition as its reference.
function rateBridge(previousRows, currentRows) {
  const previous = totals(previousRows);
  const current = totals(currentRows);
  if (previous.groups.size !== current.groups.size) throw new RangeError('Group coverage has changed.');
  const groups = [...current.groups].map(([name, now]) => {
    const then = previous.groups.get(name);
    if (!then) throw new RangeError('Group coverage has changed.');
    return {
      name, previous:then, current:now,
      beforeShare:then.eligible/previous.eligible,
      afterShare:now.eligible/current.eligible,
      recoverableAtPreviousRate:Math.max(0,(then.rate-now.rate)*now.eligible)
    };
  });
  const fixedComposition = groups.reduce((result,group)=>result+group.beforeShare*group.current.rate,0);
  const withinDirections={previous:direction(groups,true),current:direction(groups,false)};
  const withinChangeAtCurrentMix = withinDirections.current===0 ? 0 : groups.reduce((sum,g) =>
    sum + g.afterShare * (g.current.rate - g.previous.rate), 0);
  return {previous, current, groups, fixedComposition, withinChangeAtCurrentMix, withinDirections,
    change:current.rate-previous.rate,
    withinChange:withinDirections.previous===0 ? 0 : fixedComposition-previous.rate,
    compositionDifference:current.rate-fixedComposition};
}

module.exports = {rateBridge};
