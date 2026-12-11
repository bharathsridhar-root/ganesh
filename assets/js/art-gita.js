/* Hand-drawn emblem for the Bhagavad Gītā: Kṛṣṇa's flute laid across a peacock
 * feather, above a chariot wheel. Drawn rather than figural, as the Vaiṣṇava
 * emblem is, so it keeps its dignity at any size. No external images. */
(function (root) {
  'use strict';

  function petalRing(count, cx, cy, rIn, rOut, width, cls) {
    var out = '';
    for (var i = 0; i < count; i++) {
      var a = (i / count) * Math.PI * 2 - Math.PI / 2;
      var ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
      var x1 = cx + ca * rIn,  y1 = cy + sa * rIn;
      var x2 = cx + ca * rOut, y2 = cy + sa * rOut;
      var mx = ca * (rOut - rIn) * 0.5, my = sa * (rOut - rIn) * 0.5, h = width / 2;
      out += '<path class="' + cls + '" d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        ' Q' + (x1 + px * h + mx).toFixed(1) + ' ' + (y1 + py * h + my).toFixed(1) +
        ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
        ' Q' + (x1 - px * h + mx).toFixed(1) + ' ' + (y1 - py * h + my).toFixed(1) +
        ' ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'Z"/>';
    }
    return out;
  }

  function beadRing(count, cx, cy, r, size, cls) {
    var out = '';
    for (var i = 0; i < count; i++) {
      var a = (i / count) * Math.PI * 2;
      out += '<circle class="' + cls + '" cx="' + (cx + Math.cos(a) * r).toFixed(1) +
        '" cy="' + (cy + Math.sin(a) * r).toFixed(1) + '" r="' + size + '"/>';
    }
    return out;
  }

  function defs(id) {
    return '<defs>' +
      '<radialGradient id="' + id + '-halo" cx="50%" cy="44%" r="62%">' +
        '<stop offset="0%" stop-color="#FFF8E6" stop-opacity=".95"/>' +
        '<stop offset="58%" stop-color="#FFF1D2" stop-opacity=".45"/>' +
        '<stop offset="100%" stop-color="#FFF1D2" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="' + id + '-gold" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#F9DF96"/>' +
        '<stop offset="46%" stop-color="#D9A93F"/>' +
        '<stop offset="100%" stop-color="#9A6E19"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + id + '-gold2" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#FFEFBE"/>' +
        '<stop offset="50%" stop-color="#E0B550"/>' +
        '<stop offset="100%" stop-color="#8E6316"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + id + '-bamboo" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#F3DFB4"/>' +
        '<stop offset="40%" stop-color="#DCBF84"/>' +
        '<stop offset="100%" stop-color="#A98047"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + id + '-barb" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0%" stop-color="#2E7D74"/>' +
        '<stop offset="55%" stop-color="#3E9C86"/>' +
        '<stop offset="100%" stop-color="#7FBE7A"/>' +
      '</linearGradient>' +
      '<radialGradient id="' + id + '-eye" cx="50%" cy="44%" r="62%">' +
        '<stop offset="0%" stop-color="#2B3A77"/>' +
        '<stop offset="42%" stop-color="#2F5FA0"/>' +
        '<stop offset="72%" stop-color="#C98A2E"/>' +
        '<stop offset="100%" stop-color="#3C7F5E"/>' +
      '</radialGradient>' +
      '</defs>';
  }

  /* The chariot wheel: a felloe, a ring of spokes, and the hub. */
  function wheel(id, cx, cy, r) {
    var spokes = '';
    for (var i = 0; i < 20; i++) {
      var a = (i / 20) * Math.PI * 2;
      spokes += '<path stroke="url(#' + id + '-gold2)" stroke-width="' + (r * 0.055).toFixed(2) +
        '" stroke-linecap="round" d="M' + (cx + Math.cos(a) * r * 0.17).toFixed(1) + ' ' +
        (cy + Math.sin(a) * r * 0.17).toFixed(1) + ' L' +
        (cx + Math.cos(a) * r * 0.82).toFixed(1) + ' ' +
        (cy + Math.sin(a) * r * 0.82).toFixed(1) + '"/>';
    }
    return '<g class="gi-wheel">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.93).toFixed(1) +
        '" fill="none" stroke="url(#' + id + '-gold)" stroke-width="' + (r * 0.13).toFixed(2) + '"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.80).toFixed(1) +
        '" fill="none" stroke="url(#' + id + '-gold2)" stroke-width="' + (r * 0.035).toFixed(2) + '"/>' +
      spokes +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.19).toFixed(1) + '" fill="url(#' + id + '-gold)"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.08).toFixed(1) + '" fill="#8E6316"/>' +
      '</g>';
  }

  /* The peacock feather: a quill, barbs combed out along it, and the eye. */
  function feather(id, cx, cy, k, tilt) {
    var barbs = '', i;
    for (i = 0; i < 46; i++) {
      var f = i / 45;
      var y = -86 + f * 104;                     /* down the quill */
      var len = (7 + Math.sin(f * Math.PI) * 25) * (0.45 + f * 0.75);
      var droop = 5 + f * 9;
      for (var sgn = -1; sgn <= 1; sgn += 2) {
        barbs += '<path stroke="url(#' + id + '-barb)" stroke-width="' + (1.25 * k).toFixed(2) +
          '" stroke-linecap="round" fill="none" opacity="' + (0.55 + f * 0.4).toFixed(2) + '" d="M' +
          (cx).toFixed(1) + ' ' + (cy + y * k).toFixed(1) +
          ' Q' + (cx + sgn * len * 0.55 * k).toFixed(1) + ' ' + (cy + (y + droop * 0.3) * k).toFixed(1) +
          ' ' + (cx + sgn * len * k).toFixed(1) + ' ' + (cy + (y + droop) * k).toFixed(1) + '"/>';
      }
    }
    return '<g class="gi-feather" transform="rotate(' + (tilt || 0) + ' ' + cx + ' ' + cy + ')">' +
      barbs +
      /* the quill */
      '<path stroke="#C8B48A" stroke-width="' + (1.6 * k).toFixed(2) + '" stroke-linecap="round" fill="none" d="M' +
        cx + ' ' + (cy - 88 * k).toFixed(1) + ' L' + cx + ' ' + (cy + 42 * k).toFixed(1) + '"/>' +
      /* the eye */
      '<ellipse cx="' + cx + '" cy="' + (cy + 20 * k).toFixed(1) + '" rx="' + (21 * k).toFixed(1) +
        '" ry="' + (25 * k).toFixed(1) + '" fill="url(#' + id + '-eye)"/>' +
      '<ellipse cx="' + cx + '" cy="' + (cy + 22 * k).toFixed(1) + '" rx="' + (13 * k).toFixed(1) +
        '" ry="' + (16 * k).toFixed(1) + '" fill="#2F5FA0" opacity=".9"/>' +
      '<ellipse cx="' + cx + '" cy="' + (cy + 23 * k).toFixed(1) + '" rx="' + (7 * k).toFixed(1) +
        '" ry="' + (9.5 * k).toFixed(1) + '" fill="#23306B"/>' +
      '<ellipse cx="' + (cx - 2 * k).toFixed(1) + '" cy="' + (cy + 18 * k).toFixed(1) + '" rx="' + (2.4 * k).toFixed(1) +
        '" ry="' + (3.4 * k).toFixed(1) + '" fill="#8FB7E8" opacity=".75"/>' +
      '</g>';
  }

  /* The flute: a length of bamboo with finger holes and bound ends. */
  function flute(id, cx, cy, len, k, tilt) {
    var holes = '', i;
    for (i = 0; i < 7; i++) {
      holes += '<ellipse cx="' + (cx - len * 0.20 + i * len * 0.093).toFixed(1) + '" cy="' + cy +
        '" rx="' + (2.6 * k).toFixed(1) + '" ry="' + (2.1 * k).toFixed(1) + '" fill="#6E4F22"/>';
    }
    return '<g class="gi-flute" transform="rotate(' + (tilt || 0) + ' ' + cx + ' ' + cy + ')">' +
      '<rect x="' + (cx - len / 2).toFixed(1) + '" y="' + (cy - 5.2 * k).toFixed(1) +
        '" width="' + len.toFixed(1) + '" height="' + (10.4 * k).toFixed(1) +
        '" rx="' + (5.2 * k).toFixed(1) + '" fill="url(#' + id + '-bamboo)" stroke="#9C7338" stroke-width="' +
        (0.9 * k).toFixed(2) + '"/>' +
      '<rect x="' + (cx - len / 2).toFixed(1) + '" y="' + (cy - 5.2 * k).toFixed(1) +
        '" width="' + len.toFixed(1) + '" height="' + (3.4 * k).toFixed(1) +
        '" rx="' + (1.7 * k).toFixed(1) + '" fill="#FFFFFF" opacity=".28"/>' +
      holes +
      '<rect x="' + (cx - len / 2 + len * 0.045).toFixed(1) + '" y="' + (cy - 6 * k).toFixed(1) +
        '" width="' + (3 * k).toFixed(1) + '" height="' + (12 * k).toFixed(1) + '" fill="url(#' + id + '-gold)"/>' +
      '<rect x="' + (cx + len / 2 - len * 0.06).toFixed(1) + '" y="' + (cy - 6 * k).toFixed(1) +
        '" width="' + (3 * k).toFixed(1) + '" height="' + (12 * k).toFixed(1) + '" fill="url(#' + id + '-gold)"/>' +
      '</g>';
  }

  function heroEmblem() {
    var id = 'gi';
    return '<svg class="art art-hero" viewBox="0 0 300 390" role="img" ' +
      'aria-label="Kṛṣṇa’s flute and a peacock feather, above a chariot wheel">' +
      defs(id) +
      '<circle cx="150" cy="172" r="140" fill="url(#gi-halo)"/>' +
      '<g class="ring-outer">' + petalRing(24, 150, 172, 132, 154, 11, 'p-outer') + '</g>' +
      '<g class="ring-mid">' + petalRing(16, 150, 172, 108, 132, 13, 'p-mid') + '</g>' +
      '<g class="ring-beads">' + beadRing(30, 150, 172, 102, 2.1, 'bead') + '</g>' +
      wheel(id, 150, 286, 62) +
      feather(id, 150, 150, 1.0, -9) +
      flute(id, 150, 214, 190, 1.05, -7) +
      '</svg>';
  }

  function mark() {
    var id = 'gm';
    return '<svg class="art art-mark" viewBox="0 0 200 200" role="img" aria-label="Bhagavad Gītā">' +
      defs(id) +
      '<circle cx="100" cy="100" r="96" fill="url(#gm-halo)"/>' +
      '<g class="ring-mid">' + petalRing(12, 100, 100, 74, 96, 12, 'p-mid') + '</g>' +
      wheel(id, 100, 100, 72) +
      '</svg>';
  }

  root.GI_ART = { heroEmblem: heroEmblem, mark: mark };
})(typeof window !== 'undefined' ? window : globalThis);
