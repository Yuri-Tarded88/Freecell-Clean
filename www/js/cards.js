/* Card artwork. Three face styles, all drawn as inline SVG on a 100 x 142 card:
   modern  - ivory cards, index beside the suit
   classic - white standard deck: big index, big pips, court figures
   jumbo   - classic's index made as big as it can be, suit shown large next to it */
(function (root) {
  'use strict';
  const FC = (root.FC = root.FC || {});

  // Suit order: 0 clubs, 1 diamonds, 2 hearts, 3 spades. Each shape fits a 100 x 100 box.
  const SUIT_PATHS = [
    '<circle cx="50" cy="28" r="22"/><circle cx="25" cy="62" r="22"/><circle cx="75" cy="62" r="22"/><circle cx="50" cy="55" r="14"/>' +
      '<path d="M50 52 C50 74 47 88 35 97 L65 97 C53 88 50 74 50 52Z"/>',
    '<path d="M50 2 C56 22 72 40 91 50 C72 60 56 78 50 98 C44 78 28 60 9 50 C28 40 44 22 50 2Z"/>',
    '<path d="M50 95 C50 95 4 63 4 33 C4 17 16 6 30 6 C40 6 47 11 50 20 C53 11 60 6 70 6 C84 6 96 17 96 33 C96 63 50 95 50 95Z"/>',
    '<path d="M50 3 C50 3 5 38 5 63 C5 78 16 87 29 87 C37 87 44 83 48 77 C47 87 43 93 33 97 L67 97 C57 93 53 87 52 77 C56 83 63 87 71 87 C84 87 95 78 95 63 C95 38 50 3 50 3Z"/>'
  ];
  const SUIT_IDS = ['clubs', 'diamonds', 'hearts', 'spades'];

  // Court figures: the upper half of a face card, 62 x 61 units, drawn so the card's centre line is the bottom edge.
  // The lower half is the same drawing turned upside down. Colours are fixed except `currentColor` (the suit's colour).
  const GOLD = '#f4c11d', GOLDD = '#c98f17', RED = '#d2232a', BLUE = '#233f94', NAVY = '#1c2a63', SKIN = '#fff1de', INK = '#161616';
  const ol = ' stroke="' + NAVY + '" stroke-width=".55" stroke-linejoin="round"';
  const eyes = (y) => '<circle cx="36.6" cy="' + y + '" r="1" fill="' + NAVY + '"/><circle cx="43.4" cy="' + y + '" r="1" fill="' + NAVY + '"/>';
  const COURT = {
    K:
      // sword on the left, orb on the right
      '<rect x="5.6" y="24" width="3.4" height="37" fill="#eef1f8"' + ol + '/><rect x="2.6" y="44" width="9.4" height="2.6" fill="' + GOLD + '"' + ol + '/>' +
      '<path d="M10 61 L13 46 Q22 37 40 36 Q58 37 60 47 L61 61Z" fill="' + BLUE + '"' + ol + '/>' +
      '<path d="M10 61 L13 46 Q22 37 40 36 L53 61Z" fill="currentColor"/>' +
      '<path d="M31 61 L36 38 L44 38 L49 61Z" fill="' + GOLD + '"' + ol + '/>' +
      '<path d="M22 41 Q40 31 58 41 L56 46 Q40 38 24 46Z" fill="#fff"' + ol + '/>' +
      '<circle cx="29" cy="42" r=".9" fill="' + INK + '"/><circle cx="35" cy="39.4" r=".9" fill="' + INK + '"/><circle cx="41" cy="38.8" r=".9" fill="' + INK + '"/><circle cx="47" cy="39.6" r=".9" fill="' + INK + '"/><circle cx="52.6" cy="42.4" r=".9" fill="' + INK + '"/>' +
      '<circle cx="7.4" cy="40" r="2.8" fill="' + SKIN + '"' + ol + '/><circle cx="57.4" cy="46" r="3" fill="' + SKIN + '"' + ol + '/><circle cx="57.4" cy="39" r="2.6" fill="' + GOLD + '"' + ol + '/>' +
      '<path d="M31 17 Q27.6 28 31.6 35 L33.2 20Z M49 17 Q52.4 28 48.4 35 L46.8 20Z" fill="#e8e9ef"' + ol + '/>' +
      '<ellipse cx="40" cy="27" rx="8.2" ry="9.6" fill="' + SKIN + '"' + ol + '/>' + eyes(25.4) +
      '<path d="M32.6 28 Q33 43 40 45.4 Q47 43 47.4 28 Q44 36.4 40 36.8 Q36 36.4 32.6 28Z" fill="#f6f6f8"' + ol + '/>' +
      '<path d="M34.4 31.6 Q40 28.2 45.6 31.6 Q40 34.2 34.4 31.6Z" fill="#e6e7ee"' + ol + '/><path d="M40 26 L39 30 L41 30" fill="none" stroke="' + NAVY + '" stroke-width=".45"/>' +
      '<path d="M30 17.6 L29 6.6 L34.6 11.6 L40 4 L45.4 11.6 L51 6.6 L50 17.6Z" fill="' + GOLD + '"' + ol + '/><rect x="30" y="15" width="20" height="3.6" fill="' + GOLDD + '"' + ol + '/>' +
      '<circle cx="34.6" cy="16.8" r="1.2" fill="' + RED + '"/><circle cx="40" cy="16.8" r="1.2" fill="' + RED + '"/><circle cx="45.4" cy="16.8" r="1.2" fill="' + RED + '"/>' +
      '<circle cx="29" cy="6.4" r="1.3" fill="#fff"' + ol + '/><circle cx="40" cy="3.8" r="1.3" fill="#fff"' + ol + '/><circle cx="51" cy="6.4" r="1.3" fill="#fff"' + ol + '/>',
    Q:
      '<path d="M29.4 18 Q22 36 27 52 L36 45 L35.4 23Z M50.6 18 Q58 36 53 52 L44 45 L44.6 23Z" fill="#d9a21b"' + ol + '/>' +
      '<path d="M12 61 L15 47 Q24 38 40 37 Q56 38 60 48 L59 61Z" fill="' + INK + '"' + ol + '/>' +
      '<path d="M15 47 L40 59 L36 61 L12.6 52Z" fill="' + RED + '"/><path d="M33 40 L40 56 L47 40Z" fill="' + GOLD + '"' + ol + '/>' +
      '<path d="M26 43 Q40 35 54 43" fill="none" stroke="' + GOLD + '" stroke-width="3.2" stroke-dasharray="2.1 1.5"/>' +
      '<path d="M44 52 Q52 50 56 46" fill="none" stroke="' + GOLD + '" stroke-width="2.2" stroke-dasharray="1.6 1.4"/>' +
      '<path d="M10.4 46 Q8 40 11 33" fill="none" stroke="#2f8f4e" stroke-width="1.1"/><circle cx="11.4" cy="30.4" r="3.2" fill="' + RED + '"' + ol + '/><circle cx="11.4" cy="30.4" r="1.1" fill="' + GOLD + '"/>' +
      '<circle cx="12.6" cy="47" r="2.8" fill="' + SKIN + '"' + ol + '/>' +
      '<ellipse cx="40" cy="28" rx="7.6" ry="9.6" fill="' + SKIN + '"' + ol + '/>' + eyes(26.4) +
      '<path d="M37.6 33.4 Q40 35.2 42.4 33.4" fill="none" stroke="' + RED + '" stroke-width=".9" stroke-linecap="round"/><path d="M40 27 L39.2 31 L40.8 31" fill="none" stroke="' + NAVY + '" stroke-width=".45"/>' +
      '<path d="M31.4 20 Q40 12 48.6 20 Q46 17 40 16.4 Q34 17 31.4 20Z" fill="#d9a21b"' + ol + '/>' +
      '<path d="M31.4 17.4 L30.8 9.2 L35.4 13 L40 6.6 L44.6 13 L49.2 9.2 L48.6 17.4Z" fill="' + GOLD + '"' + ol + '/><rect x="31.4" y="15.2" width="17.2" height="3.2" fill="' + GOLDD + '"' + ol + '/>' +
      '<circle cx="35.4" cy="16.8" r="1.1" fill="' + RED + '"/><circle cx="40" cy="16.8" r="1.1" fill="' + BLUE + '"/><circle cx="44.6" cy="16.8" r="1.1" fill="' + RED + '"/>' +
      '<circle cx="30.8" cy="8.8" r="1.2" fill="#fff"' + ol + '/><circle cx="40" cy="6" r="1.2" fill="#fff"' + ol + '/><circle cx="49.2" cy="8.8" r="1.2" fill="#fff"' + ol + '/>',
    J:
      '<path d="M26 61 L24 24" stroke="#58606e" stroke-width="1.4"/><path d="M24 24 L19 16 L24 18 L29 12 L25 26Z" fill="#d7dbe6"' + ol + '/>' +
      '<path d="M11 61 L14 47 Q23 38 40 37 Q57 38 60 47 L61 61Z" fill="#cfa22a"' + ol + '/>' +
      '<path d="M11 61 L14 47 Q23 38 40 37 L48 61Z" fill="' + RED + '"/><path d="M40 40 L48 52 L40 61 L32 52Z" fill="' + BLUE + '"' + ol + '/><path d="M34 55 L40 49 L46 55" fill="none" stroke="' + GOLD + '" stroke-width="1.2"/>' +
      '<path d="M16 57 L38 40 M44 40 L58 56" stroke="' + INK + '" stroke-width="2" fill="none"/>' +
      '<path d="M26 38 Q40 33 54 38 L53 42 Q40 38 27 42Z" fill="' + GOLD + '"' + ol + '/>' +
      '<circle cx="25.4" cy="46" r="2.7" fill="' + SKIN + '"' + ol + '/>' +
      '<path d="M30.6 19 Q25 30 30 41 L33.6 30Z M49.4 19 Q55 30 50 41 L46.4 30Z" fill="#e0aa1e"' + ol + '/>' +
      '<ellipse cx="40" cy="28" rx="7.6" ry="9.2" fill="' + SKIN + '"' + ol + '/>' + eyes(26.6) +
      '<path d="M37.8 33.2 Q40 34.8 42.2 33.2" fill="none" stroke="' + RED + '" stroke-width=".9" stroke-linecap="round"/><path d="M40 27.4 L39.2 31 L40.8 31" fill="none" stroke="' + NAVY + '" stroke-width=".45"/>' +
      '<path d="M30 20.4 Q30.4 5.4 40 4.6 Q50 5.4 50 20.4 Q46 15.6 40 15.6 Q34 15.6 30 20.4Z" fill="' + RED + '"' + ol + '/><rect x="29.8" y="14.6" width="20.4" height="3.4" fill="' + GOLD + '"' + ol + '/>' +
      '<path d="M46 7.6 Q56 1.4 61 9.6 Q55 6.6 50.6 11.6Z" fill="' + GOLD + '"' + ol + '/>'
  };

  FC.SPRITE =
    '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    SUIT_PATHS.map((p, i) => '<symbol id="s-' + SUIT_IDS[i] + '" viewBox="0 0 100 100" fill="currentColor">' + p + '</symbol>').join('') +
    '<symbol id="crown" viewBox="0 0 40 26" fill="currentColor"><path d="M2 24 L0 6 L10 14 L20 1 L30 14 L40 6 L38 24Z"/></symbol>' +
    ['K', 'Q', 'J'].map((k) => '<symbol id="court-' + k + '" viewBox="0 0 62 61">' + COURT[k] + '</symbol>').join('') +
    '</defs></svg>';

  const use = (suit, x, y, s, flip) =>
    '<use href="#s-' + SUIT_IDS[suit] + '" x="' + (x - s / 2) + '" y="' + (y - s / 2) + '" width="' + s + '" height="' + s + '"' +
    (flip ? ' transform="rotate(180 ' + x + ' ' + y + ')"' : '') + '/>';
  const wrap = (inner) => '<svg viewBox="0 0 100 142" aria-hidden="true">' + inner + '</svg>';
  const turn = (inner) => '<g transform="rotate(180 50 71)">' + inner + '</g>';

  // ---- modern: the original ivory design ----
  const L = 30, C = 50, R = 70;
  const MPIPS = {
    1: [[C, 92]], 2: [[C, 62], [C, 122]], 3: [[C, 62], [C, 92], [C, 122]], 4: [[L, 62], [R, 62], [L, 122], [R, 122]],
    5: [[L, 62], [R, 62], [C, 92], [L, 122], [R, 122]], 6: [[L, 62], [R, 62], [L, 92], [R, 92], [L, 122], [R, 122]],
    7: [[L, 62], [R, 62], [C, 77], [L, 92], [R, 92], [L, 122], [R, 122]],
    8: [[L, 62], [R, 62], [C, 77], [L, 92], [R, 92], [C, 107], [L, 122], [R, 122]],
    9: [[L, 62], [R, 62], [L, 82], [R, 82], [C, 92], [L, 102], [R, 102], [L, 122], [R, 122]],
    10: [[L, 62], [R, 62], [C, 72], [L, 82], [R, 82], [L, 102], [R, 102], [C, 112], [L, 122], [R, 122]]
  };
  const MSIZE = [0, 54, 26, 26, 26, 26, 26, 21, 21, 18, 18];
  function modern(card) {
    const r = card >> 2, s = card & 3, label = FC.RANKS[r];
    let g = '<text class="rk" x="25" y="35">' + label + '</text>' + use(s, 63, 24, 27);
    if (r <= 9) {
      const n = r + 1;
      for (const p of MPIPS[n]) g += use(s, p[0], p[1], MSIZE[n], p[1] > 92);
    } else {
      g += '<rect class="frame" x="19" y="52" width="62" height="82" rx="6"/>';
      if (r === 12 || r === 11) g += '<use class="crown" href="#crown" x="36" y="62" width="28" height="18"/>';
      g += '<text class="fl" x="50" y="122">' + label + '</text>' + use(s, 31, 67, 12) + use(s, 69, 119, 12, true);
    }
    return wrap(g);
  }

  // ---- classic: the standard deck ----
  const T = 31, B = 111, M = 71;                        // top row, bottom row, middle (y)
  const row = (k) => T + ((B - T) * k) / 3;               // four evenly spaced rows
  const CP = {
    2: [[C, T], [C, B]], 3: [[C, T], [C, M], [C, B]], 4: [[31, T], [69, T], [31, B], [69, B]],
    5: [[31, T], [69, T], [C, M], [31, B], [69, B]], 6: [[31, T], [69, T], [31, M], [69, M], [31, B], [69, B]],
    7: [[31, T], [69, T], [C, 51], [31, M], [69, M], [31, B], [69, B]],
    8: [[31, T], [69, T], [C, 51], [31, M], [69, M], [C, 91], [31, B], [69, B]],
    9: [[31, T], [69, T], [31, row(1)], [69, row(1)], [C, M], [31, row(2)], [69, row(2)], [31, B], [69, B]],
    10: [[31, T], [69, T], [C, (T + row(1)) / 2], [31, row(1)], [69, row(1)], [31, row(2)], [69, row(2)], [C, (row(2) + B) / 2], [31, B], [69, B]]
  };
  const CSIZE = [0, 54, 25, 25, 25, 25, 25, 23, 23, 20, 20];
  const cIndex = (card, cls, size, base, suitSize, suitY, wide) => {
    const label = FC.RANKS[card >> 2], tl = label === '10' ? ' textLength="' + wide + '" lengthAdjust="spacingAndGlyphs"' : '';
    return '<text class="' + cls + '" x="3.5" y="' + base + '" style="font-size:' + size + 'px"' + tl + '>' + label + '</text>' + use(card & 3, 3.5 + suitSize / 2, suitY, suitSize);
  };
  function classicBody(card) {
    const r = card >> 2, s = card & 3;
    if (r === 0) return use(s, C, M, CSIZE[1]);
    if (r <= 9) { let g = ''; for (const p of CP[r + 1]) g += use(s, p[0], p[1], CSIZE[r + 1], p[1] > M); return g; }
    const k = ['J', 'Q', 'K'][r - 10];
    const half = '<use href="#court-' + k + '" x="19" y="10" width="62" height="61"/>' + use(s, 29.5, 21, 18);
    return '<rect class="cframe" x="19" y="10" width="62" height="122" rx="1.5"/><g>' + half + '</g>' + turn(half);
  }
  const classic = (card) => wrap(cIndex(card, 'ci', 29, 27, 17, 40, 24) + turn(cIndex(card, 'ci', 29, 27, 17, 40, 24)) + classicBody(card));

  // ---- jumbo: the biggest index; a small copy of the classic face underneath ----
  function jumbo(card) {
    const s = card & 3;
    return wrap(cIndex(card, 'cj', 42, 38, 27, 56, 34) + use(s, 71, 31, 50) +
      '<g transform="translate(34 56) scale(.62)">' + classicBody(card) + '</g>');
  }

  const BUILD = { modern: modern, classic: classic, jumbo: jumbo };
  const cache = { modern: [], classic: [], jumbo: [] };
  FC.CARD_STYLES = ['modern', 'classic', 'jumbo'];
  FC.cardStyle = 'classic';
  FC.cardSVG = function (card, style) {
    style = style || FC.cardStyle;
    const c = cache[style] || (style = 'classic', cache.classic);
    return c[card] || (c[card] = BUILD[style](card));
  };

  // small inline suit icon for text (hints, stats)
  const suitIcon = (suit) => '<svg class="si s' + suit + '" viewBox="0 0 100 100" aria-hidden="true"><use href="#s-' + SUIT_IDS[suit] + '"/></svg>';
  const cardLabel = (card) => '<span class="cl s' + (card & 3) + '">' + FC.RANKS[card >> 2] + suitIcon(card & 3) + '</span>';

  FC.SUIT_IDS = SUIT_IDS;
  FC.suitIcon = suitIcon;
  FC.cardLabel = cardLabel;
  if (typeof module !== 'undefined' && module.exports) module.exports = FC;
})(typeof self !== 'undefined' ? self : globalThis);
