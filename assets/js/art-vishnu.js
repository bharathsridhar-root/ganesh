/* Hand-drawn Vaiṣṇava emblem: the Pāñcajanya conch and the Sudarśana discus
 * flanking the ūrdhva puṇḍra, standing on a lotus. Drawn rather than figural,
 * so it stays dignified at any size. No external images. */
(function (root) {
  'use strict';

  function petalRing(count, cx, cy, rIn, rOut, width, cls) {
    var out = '';
    for (var i = 0; i < count; i++) {
      var a = (i / count) * Math.PI * 2 - Math.PI / 2;
      var ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
      var x1 = cx + ca * rIn,  y1 = cy + sa * rIn;
      var x2 = cx + ca * rOut, y2 = cy + sa * rOut;
      var h = width / 2;
      out += '<path class="' + cls + '" d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        ' Q' + (x1 + px * h + ca * (rOut - rIn) * 0.5).toFixed(1) + ' ' +
               (y1 + py * h + sa * (rOut - rIn) * 0.5).toFixed(1) + ' ' +
               x2.toFixed(1) + ' ' + y2.toFixed(1) +
        ' Q' + (x1 - px * h + ca * (rOut - rIn) * 0.5).toFixed(1) + ' ' +
               (y1 - py * h + sa * (rOut - rIn) * 0.5).toFixed(1) + ' ' +
               x1.toFixed(1) + ' ' + y1.toFixed(1) + 'Z"/>';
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
      '<linearGradient id="' + id + '-shell" x1="18%" y1="6%" x2="82%" y2="96%">' +
        '<stop offset="0%" stop-color="#FFFFFF"/>' +
        '<stop offset="40%" stop-color="#FBF3E4"/>' +
        '<stop offset="74%" stop-color="#EBD9C0"/>' +
        '<stop offset="100%" stop-color="#CDB596"/>' +
      '</linearGradient>' +
      '<radialGradient id="' + id + '-disc" cx="36%" cy="30%" r="76%">' +
        '<stop offset="0%" stop-color="#FFF4D4"/>' +
        '<stop offset="55%" stop-color="#E3B855"/>' +
        '<stop offset="100%" stop-color="#9C6D1C"/>' +
      '</radialGradient>' +
      '<radialGradient id="' + id + '-blue" cx="40%" cy="30%" r="78%">' +
        '<stop offset="0%" stop-color="#6E8FD6"/>' +
        '<stop offset="60%" stop-color="#3C5BA8"/>' +
        '<stop offset="100%" stop-color="#1E3270"/>' +
      '</radialGradient>' +
      '</defs>';
  }

  /* The discus: a hub, sixteen spokes, a rim, and a ring of flame points. */
  function chakra(id, cx, cy, r) {
    var spokes = '', flames = '', i, a;
    for (i = 0; i < 16; i++) {
      a = (i / 16) * Math.PI * 2;
      spokes += '<path stroke="url(#' + id + '-gold2)" stroke-width="' + (r * 0.075).toFixed(2) +
        '" stroke-linecap="round" d="M' + (cx + Math.cos(a) * r * 0.2).toFixed(1) + ' ' +
        (cy + Math.sin(a) * r * 0.2).toFixed(1) + ' L' +
        (cx + Math.cos(a) * r * 0.76).toFixed(1) + ' ' +
        (cy + Math.sin(a) * r * 0.76).toFixed(1) + '"/>';
    }
    for (i = 0; i < 24; i++) {
      a = (i / 24) * Math.PI * 2;
      var b = a + 0.07, c = a - 0.07;
      flames += '<path fill="url(#' + id + '-gold)" d="M' +
        (cx + Math.cos(c) * r * 0.93).toFixed(1) + ' ' + (cy + Math.sin(c) * r * 0.93).toFixed(1) +
        ' Q' + (cx + Math.cos(a + 0.12) * r * 1.05).toFixed(1) + ' ' +
               (cy + Math.sin(a + 0.12) * r * 1.05).toFixed(1) + ' ' +
               (cx + Math.cos(a + 0.03) * r * 1.16).toFixed(1) + ' ' +
               (cy + Math.sin(a + 0.03) * r * 1.16).toFixed(1) +
        ' Q' + (cx + Math.cos(a - 0.06) * r * 1.02).toFixed(1) + ' ' +
               (cy + Math.sin(a - 0.06) * r * 1.02).toFixed(1) + ' ' +
               (cx + Math.cos(b) * r * 0.93).toFixed(1) + ' ' +
               (cy + Math.sin(b) * r * 0.93).toFixed(1) + 'Z"/>';
    }
    return '<g class="vi-chakra">' + flames +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.93).toFixed(1) + '" fill="url(#' + id + '-disc)"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.78).toFixed(1) + '" fill="url(#' + id + '-blue)" opacity=".92"/>' +
      spokes +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.2).toFixed(1) + '" fill="url(#' + id + '-disc)"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.08).toFixed(1) + '" fill="#8E6316"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.86).toFixed(1) +
        '" fill="none" stroke="url(#' + id + '-gold2)" stroke-width="' + (r * 0.07).toFixed(2) + '"/>' +
      '</g>';
  }

  /* The conch: a curled apex, a swelling body, a flared lip. */
  function shankha(id, cx, cy, s) {
    function P(d) { return d.replace(/([-\d.]+) ([-\d.]+)/g, function (m, x, y) {
      return (cx + parseFloat(x) * s).toFixed(1) + ' ' + (cy + parseFloat(y) * s).toFixed(1); }); }
    return '<g class="vi-shankha">' +
      /* body */
      '<path fill="url(#' + id + '-shell)" stroke="#B89B78" stroke-width="' + (0.9 * s).toFixed(2) + '" d="' +
        P('M0 -42 C7 -34 10 -22 10 -8 C10 6 14 18 22 27 C28 34 30 40 26 44 ' +
          'C20 50 6 50 -6 44 C-18 38 -24 26 -24 10 C-24 -8 -16 -28 -4 -40 C-2 -42 -1 -43 0 -42Z') + '"/>' +
      /* the lip, flared open */
      '<path fill="#FFFDF6" stroke="#B89B78" stroke-width="' + (0.8 * s).toFixed(2) + '" d="' +
        P('M26 44 C30 40 28 33 22 27 C28 31 36 36 38 42 C39 47 34 50 26 50 C10 52 -6 49 -14 43 ' +
          'C-4 48 14 50 26 44Z') + '"/>' +
      /* the inner spiral */
      '<path fill="none" stroke="#C7AC8A" stroke-width="' + (0.75 * s).toFixed(2) + '" stroke-linecap="round" d="' +
        P('M-2 -36 C-12 -24 -17 -8 -16 8 C-15 24 -8 36 4 42') + '"/>' +
      '<path fill="none" stroke="#D8C2A5" stroke-width="' + (0.6 * s).toFixed(2) + '" stroke-linecap="round" d="' +
        P('M2 -30 C-5 -18 -9 -4 -8 10 C-7 24 -2 34 8 40') + '"/>' +
      /* the apex curl */
      '<path fill="url(#' + id + '-shell)" stroke="#B89B78" stroke-width="' + (0.8 * s).toFixed(2) + '" d="' +
        P('M0 -42 C-3 -48 -1 -53 4 -53 C9 -53 12 -48 10 -43 C8 -38 10 -36 10 -8 ' +
          'C8 -22 6 -34 0 -42Z') + '"/>' +
      /* highlight */
      '<path fill="#FFFFFF" opacity=".55" d="' +
        P('M-6 -30 C-13 -18 -17 -4 -16 8 C-19 -6 -15 -22 -8 -32Z') + '"/>' +
      '</g>';
  }

  /* The ūrdhva puṇḍra: two pale uprights joined at the foot, with the red centre. */
  function pundra(id, cx, cy, s) {
    function P(d) { return d.replace(/([-\d.]+) ([-\d.]+)/g, function (m, x, y) {
      return (cx + parseFloat(x) * s).toFixed(1) + ' ' + (cy + parseFloat(y) * s).toFixed(1); }); }
    return '<g class="vi-pundra">' +
      '<path fill="#FFFDF4" stroke="#E0CBA6" stroke-width="' + (0.7 * s).toFixed(2) + '" d="' +
        P('M-13 -46 C-19 -22 -20 2 -16 26 C-13 40 -7 46 0 46 C7 46 13 40 16 26 ' +
          'C20 2 19 -22 13 -46 C9 -40 7 -20 7 2 C7 16 5 26 0 30 C-5 26 -7 16 -7 2 ' +
          'C-7 -20 -9 -40 -13 -46Z') + '"/>' +
      '<path fill="#C62B3C" d="' + P('M-3.4 -22 C-5 -4 -5 14 -1.6 30 L1.6 30 C5 14 5 -4 3.4 -22Z') + '"/>' +
      '</g>';
  }

  function lotusSeat(id, cx, cy, w) {
    var out = '', i;
    for (i = -4; i <= 4; i++) {
      var dx = i * w * 0.095, lift = Math.abs(i) * w * 0.012, h = w * (0.20 - Math.abs(i) * 0.013);
      out += '<path fill="url(#' + id + '-gold)" opacity="' + (i % 2 ? '.9' : '1') + '" d="M' +
        (cx + dx).toFixed(1) + ' ' + (cy + lift).toFixed(1) +
        ' C' + (cx + dx - w * 0.075).toFixed(1) + ' ' + (cy + lift - h).toFixed(1) +
        ' ' + (cx + dx + w * 0.075).toFixed(1) + ' ' + (cy + lift - h).toFixed(1) +
        ' ' + (cx + dx).toFixed(1) + ' ' + (cy + lift).toFixed(1) + 'Z"/>';
    }
    return '<g class="vi-seat">' + out +
      '<ellipse cx="' + cx + '" cy="' + (cy + w * 0.03).toFixed(1) + '" rx="' + (w * 0.48).toFixed(1) +
        '" ry="' + (w * 0.055).toFixed(1) + '" fill="url(#' + id + '-gold2)"/>' +
      '</g>';
  }

  function heroEmblem() {
    var id = 'vi';
    return '<svg class="art art-hero" viewBox="0 0 300 390" role="img" ' +
      'aria-label="The conch, the discus and the ūrdhva puṇḍra of Viṣṇu, upon a lotus">' +
      defs(id) +
      '<circle cx="150" cy="172" r="140" fill="url(#vi-halo)"/>' +
      '<g class="ring-outer">' + petalRing(24, 150, 172, 132, 154, 11, 'p-outer') + '</g>' +
      '<g class="ring-mid">' + petalRing(16, 150, 172, 108, 132, 13, 'p-mid') + '</g>' +
      '<g class="ring-beads">' + beadRing(30, 150, 172, 102, 2.1, 'bead') + '</g>' +
      shankha(id, 86, 168, 1.18) +
      chakra(id, 214, 166, 50) +
      pundra(id, 150, 160, 1.22) +
      lotusSeat(id, 150, 268, 170) +
      '</svg>';
  }

  function mark() {
    var id = 'vm';
    return '<svg class="art art-mark" viewBox="0 0 200 200" role="img" aria-label="Viṣṇu">' +
      defs(id) +
      '<circle cx="100" cy="100" r="96" fill="url(#vm-halo)"/>' +
      '<g class="ring-mid">' + petalRing(12, 100, 100, 74, 96, 12, 'p-mid') + '</g>' +
      chakra(id, 100, 100, 62) +
      '</svg>';
  }

  root.VI_ART = { heroEmblem: heroEmblem, mark: mark };
})(typeof window !== 'undefined' ? window : globalThis);
