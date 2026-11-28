const test = require('node:test');
const assert = require('node:assert/strict');
const FC = require('../www/js/layout.js');

// board areas (after the HUD / toolbar / rails are taken off the screen)
const BOARDS = {
  portrait: [[360, 560], [412, 730], [430, 800], [600, 900], [820, 1050]],
  landscape: [[480, 334], [640, 300], [753, 388], [772, 404], [1020, 794]]
};
const rects = (m) => [...m.free, ...m.found, ...m.col].map((p) => ({ x: p.x, y: p.y, w: m.cw, h: m.ch }));
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

for (const mode of ['portrait', 'landscape']) {
  test(mode + ': every slot is on screen, none overlap, and a 13-card run fits', () => {
    for (const [W, H] of BOARDS[mode]) {
      const m = FC.computeLayout(mode, W, H), all = rects(m);
      assert.equal(m.mode, mode);
      assert.equal(all.length, 16);
      assert.equal(m.ch, Math.round(m.cw * 1.42));
      assert.ok(m.cw >= 24, `${mode} ${W}x${H}: card width ${m.cw}`);
      for (const r of all) assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= W && r.y + r.h <= H, `${mode} ${W}x${H}: slot off screen`);
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) assert.ok(!hit(all[i], all[j]), `${mode} ${W}x${H}: slots ${i} and ${j} overlap`);
      for (const c of m.col) assert.ok(c.y + m.ch + 12 * 14 <= m.tabBottom, `${mode} ${W}x${H}: 13 cards do not fit`);
    }
  });
}

test('landscape puts free cells on the left, foundations on the right, columns between', () => {
  const m = FC.computeLayout('landscape', 753, 388);
  const leftEdge = Math.min(...m.col.map((c) => c.x)), rightEdge = Math.max(...m.col.map((c) => c.x)) + m.cw;
  for (const f of m.free) assert.ok(f.x + m.cw < leftEdge);
  for (const f of m.found) assert.ok(f.x > rightEdge);
  assert.deepEqual(m.free.map((f) => f.x), [m.free[0].x, m.free[0].x, m.free[0].x, m.free[0].x]); // one column of four
  assert.ok(m.free[1].y > m.free[0].y && m.found[3].y > m.found[2].y);                              // stacked top to bottom
});

test('portrait keeps free cells and foundations in one row above the columns', () => {
  const m = FC.computeLayout('portrait', 412, 730);
  const topY = m.free[0].y;
  for (const p of [...m.free, ...m.found]) assert.equal(p.y, topY);
  for (const c of m.col) assert.ok(c.y >= topY + m.ch);
  assert.ok(m.free[3].x < m.found[0].x);
});

test('a phone held sideways gets bigger cards than the same phone upright', () => {
  const upright = FC.computeLayout('portrait', 412, 730), sideways = FC.computeLayout('landscape', 753, 388);
  assert.ok(sideways.cw > upright.cw * 1.25, `${sideways.cw} vs ${upright.cw}`);
});
