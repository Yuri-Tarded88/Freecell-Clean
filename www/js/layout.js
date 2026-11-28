/* Board geometry: where every slot goes, and how big the cards can be.
   Pure maths (no DOM) so it can be tested. Portrait keeps free cells and foundations in a row on top;
   landscape puts free cells on the left, foundations on the right and the 8 columns in the middle,
   so the cards can use the full (short) height of a phone held sideways. */
(function (root) {
  'use strict';
  const FC = (root.FC = root.FC || {});
  const RATIO = 1.42; // card height / width
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function portrait(W, H) {
    const gap = clamp(Math.round(W * 0.013), 3, 12);
    let cw = Math.min(Math.floor((W - gap * 9) / 8), 132);
    // 13 stacked cards (a full K..A run) must still fit under the top row
    const fits = (w) => { const h = Math.round(w * RATIO); return gap + h + gap * 2.2 + h + 12 * Math.max(15, h * 0.2) <= H; };
    while (cw > 26 && !fits(cw)) cw--;
    const ch = Math.round(cw * RATIO), x0 = Math.round((W - (8 * cw + 7 * gap)) / 2), topY = gap, tabY = Math.round(gap + ch + gap * 2.2);
    const m = { mode: 'portrait', W: W, H: H, gap: gap, cw: cw, ch: ch, free: [], found: [], col: [], tabBottom: H - 4 };
    for (let i = 0; i < 8; i++) m.col.push({ x: x0 + i * (cw + gap), y: tabY });
    for (let i = 0; i < 4; i++) {
      m.free.push({ x: x0 + i * (cw + gap), y: topY });
      m.found.push({ x: x0 + (4 + i) * (cw + gap), y: topY });
    }
    return m;
  }

  function landscape(W, H) {
    const g = clamp(Math.round(Math.min(W, H) * 0.016), 3, 10), G = Math.round(g * 2.4), pad = g;
    const fits = (w) => {
      const h = Math.round(w * RATIO);
      return 10 * w + 7 * g + 2 * G + 2 * pad <= W && // 4 + 8 + 4 stacks side by side... (10 card widths)
        4 * h + 3 * g + 2 * pad <= H &&                // four free cells / foundations stacked
        h + 12 * Math.max(14, h * 0.24) + 2 * pad <= H; // a 13-card column
    };
    let cw = Math.min(Math.floor((W - 2 * pad - 2 * G - 7 * g) / 10), 132);
    while (cw > 24 && !fits(cw)) cw--;
    const ch = Math.round(cw * RATIO), x0 = Math.round((W - (10 * cw + 7 * g + 2 * G)) / 2);
    const tabX = x0 + cw + G, foundX = tabX + 8 * cw + 7 * g + G;
    const m = { mode: 'landscape', W: W, H: H, gap: g, cw: cw, ch: ch, free: [], found: [], col: [], tabBottom: H - pad };
    for (let i = 0; i < 8; i++) m.col.push({ x: tabX + i * (cw + g), y: pad });
    for (let i = 0; i < 4; i++) {
      m.free.push({ x: x0, y: pad + i * (ch + g) });
      m.found.push({ x: foundX, y: pad + i * (ch + g) });
    }
    return m;
  }

  FC.computeLayout = (mode, W, H) => (mode === 'landscape' ? landscape(W, H) : portrait(W, H));
  if (typeof module !== 'undefined' && module.exports) module.exports = FC;
})(typeof self !== 'undefined' ? self : globalThis);
