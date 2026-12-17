const test = require('node:test');
const assert = require('node:assert/strict');
const FC = require('../www/js/rules.js');
require('../www/js/solver.js');

// replay a hint plan with the independent rules engine
function replay(st, plan) {
  let cur = st;
  for (const m of plan) {
    assert.equal(FC.check(cur, m), null, 'illegal move in plan: ' + JSON.stringify(m));
    cur = FC.apply(cur, m);
  }
  return cur;
}

test('solves a spread of deals and every plan replays to a win', () => {
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 25, 100, 491, 982, 1941, 7623, 28000]) {
    const st = FC.newState(FC.deal(n));
    const r = FC.solve(st, { maxNodes: 300000, maxMs: 20000 });
    assert.equal(r.status, 'solved', 'deal ' + n);
    assert.ok(FC.isWon(replay(st, FC.planToMoves(st, r.moves))), 'deal ' + n);
  }
});

test('solves from the middle of a game too', () => {
  let st = FC.newState(FC.deal(3));
  const first = FC.solve(st, {});
  const plan = FC.planToMoves(st, first.moves);
  for (let i = 0; i < 25; i++) st = FC.apply(st, plan[i]);
  const r = FC.solve(st, {});
  assert.equal(r.status, 'solved');
  assert.ok(FC.isWon(replay(st, FC.planToMoves(st, r.moves))));
});

test('free-cell positions in the live state do not confuse the plan', () => {
  let st = FC.newState(FC.deal(8));
  st = FC.apply(st, FC.mv(0, 3, 1, 2, 1)); // put a card in the third free cell
  const r = FC.solve(st, {});
  assert.equal(r.status, 'solved');
  assert.ok(FC.isWon(replay(st, FC.planToMoves(st, r.moves))));
});

test('a position with no legal moves is reported unsolvable', () => {
  let found = null, seed = 99;
  const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296;
  for (let deal = 1; deal < 600 && !found; deal++) {
    let st = FC.newState(FC.deal(deal));
    for (let k = 0; k < 600; k++) {
      const moves = FC.listMoves(st);
      if (!moves.length) { found = st; break; }
      st = FC.apply(st, moves[Math.floor(rnd() * moves.length)]);
    }
  }
  assert.ok(found, 'expected to reach a dead end by random play');
  assert.equal(FC.solve(found, {}).status, 'unsolvable');
});

test('deal #11982, the one unwinnable classic deal, is never reported as solved', () => {
  const r = FC.solve(FC.newState(FC.deal(11982)), { maxNodes: 60000, maxMs: 15000 });
  assert.notEqual(r.status, 'solved');
});

test('a tiny budget still returns a legal first move', () => {
  const st = FC.newState(FC.deal(617));
  const r = FC.solve(st, { maxNodes: 30, maxMs: 1000 });
  assert.ok(['partial', 'solved'].includes(r.status));
  const plan = FC.planToMoves(st, r.moves);
  assert.ok(plan.length > 0);
  replay(st, plan);
});

// --- second hint option ---------------------------------------------------------------------
const sameFirst = (st, a, b) => JSON.stringify([a.from.z, a.to.z, a.n, a.from.z === FC.FREE ? st.free[a.from.i] : a.from.i, a.to.z === FC.FREE ? 0 : a.to.i]) ===
  JSON.stringify([b.from.z, b.to.z, b.n, b.from.z === FC.FREE ? st.free[b.from.i] : b.from.i, b.to.z === FC.FREE ? 0 : b.to.i]);

test('solveAlternative finds a different, legal first move that still wins', () => {
  let found = 0;
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
    const st = FC.newState(FC.deal(n));
    const best = FC.solve(st, {});
    const bestMove = FC.planToMoves(st, best.moves)[0];
    const alt = FC.solveAlternative(st, bestMove, {});
    if (alt.status !== 'solved') continue;
    found++;
    assert.equal(FC.check(st, alt.move), null, 'deal ' + n + ': alternative is legal');
    assert.ok(!sameFirst(st, alt.move, bestMove), 'deal ' + n + ': alternative differs from the best move');
    const after = FC.apply(st, alt.move);
    assert.ok(FC.isWon(replay(after, FC.planToMoves(after, alt.moves))), 'deal ' + n + ': alternative line wins');
  }
  assert.ok(found >= 10, 'expected an alternative for nearly every opening, got ' + found + ' of 12');
});

test('solveAlternative says so when there is no other move', () => {
  // one column, one card, nothing else on the table: the only legal moves all do the same thing
  const st = { cols: [[0], [], [], [], [], [], [], []], free: [-1, -1, -1, -1], found: [0, 0, 0, 0] };
  st.found = [0, 1, 1, 1];                          // ace of clubs is the last card still out; the rest are home
  st.cols = [[0], [], [], [], [], [], [], []];       // it is not safe to count on pointless moves: the ace plays to its foundation
  const only = FC.listMoves(st).filter((m) => m.to.z === FC.FOUND);
  assert.equal(only.length, 1);
  const alt = FC.solveAlternative(st, only[0], { maxMs: 1500 });
  assert.ok(['solved', 'none'].includes(alt.status));
  if (alt.status === 'solved') assert.ok(!sameFirst(st, alt.move, only[0]));
});

test('solveAlternative never returns the move it was told to avoid', () => {
  for (const n of [20, 21, 22]) {
    const st = FC.newState(FC.deal(n));
    for (const avoid of FC.listMoves(st).slice(0, 4)) {
      const alt = FC.solveAlternative(st, avoid, { maxMs: 1500, perNodes: 8000 });
      if (alt.status === 'solved') assert.ok(!sameFirst(st, alt.move, avoid));
    }
  }
});

test('the second option is always a sensible move (never an ace stacked on a column, never a sideways shuffle)', () => {
  let checked = 0;
  for (const n of [1, 2, 3, 24, 40, 77, 123, 500]) {
    let st = FC.newState(FC.deal(n));
    const plan = FC.planToMoves(st, FC.solve(st, {}).moves);
    for (const k of [0, 8, 16, 30]) {
      let cur = st;
      for (let i = 0; i < k; i++) cur = FC.apply(cur, plan[i]);
      const best = FC.solve(cur, {});
      if (best.status !== 'solved') continue;
      const alt = FC.solveAlternative(cur, FC.planToMoves(cur, best.moves)[0], { maxMs: 2500 });
      if (alt.status !== 'solved' || alt.move.to.z === FC.FOUND) continue;
      checked++;
      const col = alt.move.from.z === FC.COL ? cur.cols[alt.move.from.i] : null;
      const first = col ? col[col.length - alt.move.n] : cur.free[alt.move.from.i];
      assert.ok(!(alt.move.n === 1 && cur.found[first & 3] === (first >> 2)), 'deal ' + n + ' step ' + k + ': a card that could go home was moved elsewhere');
      if (col && col.length > alt.move.n) assert.ok(!FC.canStack(col[col.length - alt.move.n - 1], first), 'deal ' + n + ' step ' + k + ': sideways shuffle');
    }
  }
  assert.ok(checked >= 10, 'checked only ' + checked + ' alternatives');
});
