/* Board: draws the 52 cards, lays them out for the current state, handles drag and tap. */
(function (root) {
  'use strict';
  const FC = root.FC;
  const COL = FC.COL, FREE = FC.FREE, FOUND = FC.FOUND;
  const FOUND_ORDER = [3, 2, 0, 1]; // foundation slots left to right: spades, hearts, clubs, diamonds
  const FOUND_SLOT = [2, 3, 1, 0];  // suit -> slot index

  // how much of each overlapped card stays visible, as a share of the card height
  const STRIP = { modern: 0.55, classic: 0.42, jumbo: 0.46 };

  const Board = { el: null, h: {}, cards: [], slots: { free: [], found: [], col: [] }, m: null, state: null, pos: [], off: [], locked: false, drag: null, hintEls: [], badges: [] };

  const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => {
    const w = Math.min(ax + aw, bx + bw) - Math.max(ax, bx), h = Math.min(ay + ah, by + bh) - Math.max(ay, by);
    return w > 0 && h > 0 ? w * h : 0;
  };
  const put = (el, x, y) => { el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; };

  Board.init = function (el, handlers) {
    this.el = el;
    this.h = handlers || {};
    const slot = (cls, suit) => {
      const d = document.createElement('div');
      d.className = 'slot ' + cls;
      if (suit != null) d.innerHTML = '<span class="ghost">' + FC.suitIcon(suit) + '</span>';
      el.appendChild(d);
      return d;
    };
    for (let i = 0; i < 4; i++) this.slots.free.push(slot('free'));
    for (let k = 0; k < 4; k++) this.slots.found[FOUND_ORDER[k]] = slot('found', FOUND_ORDER[k]);
    for (let i = 0; i < 8; i++) this.slots.col.push(slot('col'));
    for (let c = 0; c < 52; c++) {
      const d = document.createElement('div');
      d.className = 'card s' + (c & 3);
      d.dataset.id = c;
      d.innerHTML = FC.cardSVG(c);
      el.appendChild(d);
      this.cards[c] = d;
    }
    this.bind();
    if (window.ResizeObserver) new ResizeObserver(() => this.resize()).observe(el);
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 200));
    document.addEventListener('focusout', () => setTimeout(() => this.resize(), 250));
  };

  // Landscape/portrait follows the device, but not while the on-screen keyboard is up
  // (the keyboard shrinks the view and would otherwise flip a portrait phone into "landscape").
  const typing = () => { const a = document.activeElement; return !!a && a.tagName === 'INPUT' && (a.type === 'number' || a.type === 'text'); };
  Board.syncMode = function () {
    if (typing()) return;
    document.body.classList.toggle('landscape', window.innerWidth > window.innerHeight);
  };

  Board.setStyle = function (style) {
    FC.cardStyle = style;
    const cl = document.body.classList;
    cl.remove('cs-modern', 'cs-classic', 'cs-jumbo');
    cl.add('cs-' + FC.cardStyle);
    for (let c = 0; c < 52; c++) this.cards[c].innerHTML = FC.cardSVG(c, FC.cardStyle);
    if (this.state && this.m) this.layout(this.state, { instant: true });
  };

  Board.cancelDrag = function () {
    const d = this.drag;
    this.drag = null;
    if (d && d.on) this.snapBack(d.group);
  };

  Board.resize = function () {
    if (typing()) return;
    this.syncMode();
    const W = this.el.clientWidth, H = this.el.clientHeight;
    if (!W || !H) return;
    const mode = document.body.classList.contains('landscape') ? 'landscape' : 'portrait';
    if (this.m && this.m.W === W && this.m.H === H && this.m.mode === mode) return;
    this.cancelDrag();
    this.stopDemo();
    const m = (this.m = FC.computeLayout(mode, W, H));
    this.el.style.setProperty('--cw', m.cw + 'px');
    this.el.style.setProperty('--ch', m.ch + 'px');
    this.slots.free.forEach((s, i) => put(s, m.free[i].x, m.free[i].y));
    for (let s = 0; s < 4; s++) put(this.slots.found[s], m.found[FOUND_SLOT[s]].x, m.found[FOUND_SLOT[s]].y);
    this.slots.col.forEach((s, i) => put(s, m.col[i].x, m.col[i].y));
    if (this.state) this.layout(this.state, { instant: true });
  };

  Board.layout = function (st, opts) {
    opts = opts || {};
    this.state = st;
    const m = this.m;
    if (!m) return;
    const board = this.el, pos = this.pos, still = opts.instant;
    if (still) board.classList.add('noanim');
    const place = (card, x, y, z, delay) => {
      const el = this.cards[card], p = pos[card];
      el.style.transitionDelay = delay ? delay + 'ms' : '';
      if (p && p.x === x && p.y === y) { if (p.z !== z) { p.z = z; el.style.zIndex = z; } return; }
      pos[card] = { x: x, y: y, z: z };
      put(el, x, y);
      if (p && !still && !opts.deal) {
        el.style.zIndex = 300 + z; // keep a moving card above the piles it passes over
        clearTimeout(el._zt);
        el._zt = setTimeout(() => { el.style.zIndex = pos[card].z; }, 340);
      } else el.style.zIndex = z;
    };
    for (let i = 0; i < 4; i++) if (st.free[i] >= 0) place(st.free[i], m.free[i].x, m.free[i].y, 10, 0);
    for (let s = 0; s < 4; s++) {
      const f = m.found[FOUND_SLOT[s]];
      for (let r = 0; r < st.found[s]; r++) place((r << 2) | s, f.x, f.y, 10 + r, 0);
    }
    const maxOff = (this.maxOff = Math.round(m.ch * (STRIP[FC.cardStyle] || 0.55)));
    for (let i = 0; i < 8; i++) {
      const col = st.cols[i], n = col.length, c = m.col[i];
      const avail = m.tabBottom - c.y - m.ch;
      const off = (this.off[i] = n > 1 ? Math.max(8, Math.min(maxOff, Math.floor(avail / (n - 1)))) : maxOff);
      for (let j = 0; j < n; j++) place(col[j], c.x, c.y + j * off, 20 + j, opts.deal ? (j * 8 + i) * 16 : 0);
    }
    if (still) { void board.offsetWidth; board.classList.remove('noanim'); }
  };

  // Cards fly in from above the board, one by one, in dealing order.
  Board.deal = function (st) {
    const m = this.m;
    if (!m) { this.state = st; return; }
    this.el.classList.add('noanim');
    for (let c = 0; c < 52; c++) {
      const el = this.cards[c];
      el.style.transitionDelay = '';
      this.pos[c] = { x: Math.round(m.W / 2 - m.cw / 2), y: -m.ch - 10, z: 0 };
      put(el, this.pos[c].x, this.pos[c].y);
    }
    void this.el.offsetWidth;
    this.el.classList.remove('noanim');
    this.layout(st, { deal: true });
  };

  Board.locate = function (card) {
    const st = this.state;
    for (let i = 0; i < 8; i++) { const p = st.cols[i].indexOf(card); if (p >= 0) return { z: COL, i: i, p: p }; }
    const f = st.free.indexOf(card);
    if (f >= 0) return { z: FREE, i: f };
    return st.found[card & 3] > (card >> 2) ? { z: FOUND, i: card & 3 } : null;
  };

  Board.findDrop = function (group, dx, dy) {
    const m = this.m, st = this.state, n = group.length, loc = this.locate(group[0]);
    const p0 = this.pos[group[0]], rx = p0.x + dx, ry = p0.y + dy;
    const from = { z: loc.z, i: loc.i };
    let best = null, bestA = 0, fail = null, failA = 0;
    const consider = (to, x, y, w, h) => {
      const a = overlap(rx, ry, m.cw, m.ch, x, y, w, h);
      if (!a) return;
      const mv = { from: from, to: to, n: n }, why = FC.check(st, mv);
      if (!why) { if (a > bestA) { bestA = a; best = mv; } } else if (a > failA) { failA = a; fail = why; }
    };
    if (n === 1) {
      for (let i = 0; i < 4; i++) consider({ z: FREE, i: i }, m.free[i].x, m.free[i].y, m.cw, m.ch);
      for (let s = 0; s < 4; s++) consider({ z: FOUND, i: s }, m.found[FOUND_SLOT[s]].x, m.found[FOUND_SLOT[s]].y, m.cw, m.ch);
    }
    for (let j = 0; j < 8; j++) consider({ z: COL, i: j }, m.col[j].x, m.col[j].y, m.cw, m.H - m.col[j].y);
    const need = m.cw * m.ch * 0.2;
    if (best && bestA >= need) return { move: best };
    return failA >= need * 1.5 ? { fail: fail, n: n } : null;
  };

  Board.snapBack = function (group) {
    group.forEach((c) => {
      const el = this.cards[c], p = this.pos[c];
      el.classList.remove('dragging');
      put(el, p.x, p.y);
      el.style.zIndex = 300 + p.z;
      clearTimeout(el._zt);
      el._zt = setTimeout(() => { el.style.zIndex = p.z; }, 340);
    });
  };

  Board.bind = function () {
    const el = this.el;
    el.addEventListener('pointerdown', (e) => {
      if (this.locked || this.drag || e.button > 0) return;
      const t = e.target.closest ? e.target.closest('.card') : null;
      if (this.h.onBlank) this.h.onBlank();
      if (!t) return;
      const card = +t.dataset.id, loc = this.locate(card);
      if (!loc) return;
      let group = null;
      if (loc.z === COL) {
        const col = this.state.cols[loc.i];
        if (col.length - loc.p <= FC.runLength(col)) group = col.slice(loc.p);
      } else if (loc.z === FREE) group = [card];
      this.drag = { id: e.pointerId, card: card, loc: loc, group: group, sx: e.clientX, sy: e.clientY, on: false, dx: 0, dy: 0 };
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    el.addEventListener('pointermove', (e) => {
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
      if (!d.on) {
        if (!d.group || Math.hypot(dx, dy) < 8) return;
        d.on = true;
        d.group.forEach((c, k) => { const n = this.cards[c]; n.classList.add('dragging'); n.style.zIndex = 1000 + k; clearTimeout(n._zt); });
      }
      d.dx = dx; d.dy = dy;
      d.group.forEach((c) => { const p = this.pos[c]; put(this.cards[c], p.x + dx, p.y + dy); });
      e.preventDefault();
    });
    const end = (e, cancel) => {
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      this.drag = null;
      try { el.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      if (!d.on) { if (!cancel && this.h.onTap) this.h.onTap(d.loc, d.group, d.card); return; }
      const res = cancel ? null : this.findDrop(d.group, d.dx, d.dy);
      if (res && res.move) {
        d.group.forEach((c) => this.cards[c].classList.remove('dragging'));
        this.h.onMove(res.move);
      } else {
        this.snapBack(d.group);
        if (res && res.fail && this.h.onFail) this.h.onFail(res);
      }
    };
    el.addEventListener('pointerup', (e) => end(e, false));
    el.addEventListener('pointercancel', (e) => end(e, true));
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  };

  // ---- feedback -----------------------------------------------------------------------------
  Board.clearHint = function () {
    this.stopDemo();
    this.hintEls.forEach((n) => { n.classList.remove('hint-src', 'hint-dst'); n.removeAttribute('data-opt'); });
    this.hintEls = [];
    (this.badges || []).forEach((b) => b.remove());
    this.badges = [];
  };
  Board.showHint = function (st, mv, num) {
    this.clearHint();
    const mark = (n, cls) => { n.classList.add(cls); this.hintEls.push(n); };
    const src = mv.from.z === COL ? st.cols[mv.from.i].slice(st.cols[mv.from.i].length - mv.n) : [st.free[mv.from.i]];
    src.forEach((c) => mark(this.cards[c], 'hint-src'));
    if (num) {
      // numbered badge (option 1 / option 2) on the first card to move; its own element so neighbouring cards never cover it
      this.cards[src[0]].setAttribute('data-opt', num);
      const p = this.pos[src[0]], b = document.createElement('div');
      b.className = 'hint-badge';
      b.textContent = num;
      b.style.transform = 'translate3d(' + (p.x + this.m.cw - 13) + 'px,' + (p.y - 9) + 'px,0)';
      this.el.appendChild(b);
      this.badges.push(b);
    }
    if (mv.to.z === COL) {
      const d = st.cols[mv.to.i];
      mark(d.length ? this.cards[d[d.length - 1]] : this.slots.col[mv.to.i], 'hint-dst');
    } else if (mv.to.z === FREE) mark(this.slots.free[mv.to.i], 'hint-dst');
    else {
      const f = st.found[mv.to.i];
      mark(f ? this.cards[((f - 1) << 2) | mv.to.i] : this.slots.found[mv.to.i], 'hint-dst');
    }
  };

  // A ghost copy of the card(s) glides from where they are to where the hint says they go, then fades; repeats.
  Board.stopDemo = function () {
    clearTimeout(this._demoT);
    this._demoRun = (this._demoRun || 0) + 1;
    (this.ghosts || []).forEach((g) => g.remove());
    this.ghosts = [];
  };
  Board.demoMove = function (st, mv, loops) {
    this.stopDemo();
    const m = this.m;
    if (!m || !this.pos.length) return;
    const run = this._demoRun, ids = mv.from.z === COL ? st.cols[mv.from.i].slice(st.cols[mv.from.i].length - mv.n) : [st.free[mv.from.i]];
    let end, step = 0;
    if (mv.to.z === COL) {
      const c = m.col[mv.to.i], len = st.cols[mv.to.i].length;
      step = this.off[mv.to.i] || this.maxOff;
      end = { x: c.x, y: c.y + len * step };
    } else end = mv.to.z === FREE ? m.free[mv.to.i] : m.found[FOUND_SLOT[mv.to.i]];
    const ghosts = (this.ghosts = ids.map((c) => {
      const g = this.cards[c].cloneNode(true);
      g.className = 'card ghost s' + (c & 3);
      g.removeAttribute('data-id'); g.removeAttribute('data-opt');
      this.el.appendChild(g);
      return g;
    }));
    const at = (g, x, y) => { g.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; };
    const later = (ms, fn) => { this._demoT = setTimeout(() => { if (run === this._demoRun) fn(); }, ms); };
    const cycle = (k) => {
      ghosts.forEach((g, i) => { g.style.transition = 'none'; g.style.opacity = '0'; at(g, this.pos[ids[i]].x, this.pos[ids[i]].y); });
      void this.el.offsetWidth;
      later(40, () => {
        ghosts.forEach((g) => { g.style.transition = 'opacity .18s'; g.style.opacity = '.96'; });
        later(260, () => {
          ghosts.forEach((g, i) => { g.style.transition = 'transform .75s cubic-bezier(.45,.05,.2,1)'; at(g, end.x, end.y + i * step); });
          later(1000, () => {
            ghosts.forEach((g) => { g.style.transition = 'opacity .25s'; g.style.opacity = '0'; });
            if (k + 1 < (loops || 2)) later(480, () => cycle(k + 1));
          });
        });
      });
    };
    cycle(0);
  };
  Board.shake = function (ids) {
    ids.forEach((c) => {
      const el = this.cards[c];
      el.classList.remove('shake');
      void el.offsetWidth;
      el.classList.add('shake');
      setTimeout(() => el.classList.remove('shake'), 420);
    });
  };

  FC.Board = Board;
})(window);
