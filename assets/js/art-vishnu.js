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
      '<linearGradient id="' + id + '-mouth" x1="10%" y1="0%" x2="90%" y2="100%">' +
        '<stop offset="0%" stop-color="#FDF6E9"/>' +
        '<stop offset="55%" stop-color="#EBD9BF"/>' +
        '<stop offset="100%" stop-color="#CBAE8A"/>' +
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

  /* The conch. What makes a shell read as a shell is the spire: a stack of
   * whorls, each wider than the one above and each with its own edge. So it is
   * built that way, four tiers down to the body, with the aperture opening at
   * the foot and the growth ridges wrapping the belly. */
  function shankha(id, cx, cy, k, tilt) {
    function P(d) {
      return d.replace(/(-?[\d.]+),(-?[\d.]+)/g, function (m, x, y) {
        return (parseFloat(x) * k).toFixed(1) + ' ' + (parseFloat(y) * k).toFixed(1);
      });
    }
    function line(w, col, d, op) {
      return '<path fill="none" stroke="' + col + '" stroke-width="' + (w * k).toFixed(2) +
             '" stroke-linecap="round"' + (op ? ' opacity="' + op + '"' : '') +
             ' d="' + P(d) + '"/>';
    }
    /* one whorl of the spire: a lobe that leans to the right, as a real
       dextral shell does, with a shaded underside where the next one meets it */
    function whorl(yTop, yBot, w, lean) {
      return '<path fill="url(#' + id + '-shell)" stroke="#A3835F" stroke-width="' + (1.15 * k).toFixed(2) +
        '" stroke-linejoin="round" d="' +
        P('M' + lean + ',' + yTop +
          ' C' + (lean + w * 0.75) + ',' + (yTop + (yBot - yTop) * 0.3) +
          ' ' + w + ',' + (yTop + (yBot - yTop) * 0.65) + ' ' + (w * 0.92) + ',' + yBot +
          ' C' + (w * 0.3) + ',' + (yBot + (yBot - yTop) * 0.22) +
          ' ' + (-w * 0.55) + ',' + (yBot + (yBot - yTop) * 0.18) + ' ' + (-w * 0.88) + ',' + yBot +
          ' C' + (-w * 0.95) + ',' + (yTop + (yBot - yTop) * 0.6) +
          ' ' + (lean - w * 0.7) + ',' + (yTop + (yBot - yTop) * 0.28) + ' ' + lean + ',' + yTop + 'Z') +
        '"/>';
    }
    return '<g class="vi-shankha" transform="translate(' + cx + ' ' + cy + ') rotate(' + (tilt || 0) + ')">' +
      '<ellipse cx="0" cy="' + (64 * k).toFixed(1) + '" rx="' + (26 * k).toFixed(1) +
        '" ry="' + (5.5 * k).toFixed(1) + '" fill="#B08E5E" opacity=".2"/>' +
      /* the body, from under the spire down to the canal at the foot */
      '<path fill="url(#' + id + '-shell)" stroke="#A3835F" stroke-width="' + (1.5 * k).toFixed(2) +
        '" stroke-linejoin="round" d="' +
        P('M-21,-20 C-26,-4 -29,14 -27,29 C-25,42 -18,52 -7,57 ' +
          'C1,61 10,60 16,54 C23,47 27,34 27,19 C27,5 24,-9 21,-20 ' +
          'C12,-15 -11,-15 -21,-20Z') + '"/>' +
      /* growth ridges across the belly */
      line(1.0, '#C7A782', 'M-23,-8 C-14,-3 8,-3 19,-9') +
      line(0.95, '#CFB18D', 'M-26,8 C-16,14 10,14 24,6') +
      line(0.9, '#D6BA98', 'M-21,24 C-12,31 12,30 26,21') +
      line(0.85, '#DCC3A4', 'M-8,45 C0,49 12,46 22,38') +
      /* the aperture: open at the foot, its interior in shadow, bright lip */
      '<path fill="url(#' + id + '-mouth)" stroke="#B09273" stroke-width="' + (0.9 * k).toFixed(2) +
        '" stroke-linejoin="round" d="' +
        P('M-21,24 C-26,33 -26,44 -20,51 C-14,57 -5,58 1,53 C-6,47 -12,38 -16,27 ' +
          'C-18,22 -20,21 -21,24Z') + '"/>' +
      '<path fill="#8E7050" opacity=".4" d="' +
        P('M-19,30 C-22,37 -21,45 -17,49 C-13,53 -7,53 -3,50 C-9,45 -14,38 -17,30 ' +
          'C-18,27 -19,27 -19,30Z') + '"/>' +
      line(1.5, '#FFFDF6', 'M-21,24 C-16,34 -9,45 1,53') +
      /* the spire: four whorls, each wider than the one above */
      whorl(-70, -60, 6, 1.5) +
      whorl(-62, -50, 10, 1.2) +
      whorl(-52, -37, 15, 0.8) +
      whorl(-40, -18, 22, 0.4) +
      /* the seams between whorls, which is what the eye reads as a spiral */
      line(1.0, '#B59168', 'M-5,-59 C-1,-57 4,-57 7,-59', '.9') +
      line(1.0, '#B59168', 'M-9,-49 C-3,-46 5,-46 11,-49', '.9') +
      line(1.0, '#B59168', 'M-14,-36 C-6,-32 7,-32 16,-37', '.9') +
      /* highlight down the lit shoulder */
      '<path fill="#FFFFFF" opacity=".45" d="' +
        P('M-17,-14 C-23,2 -26,20 -24,35 C-28,19 -25,-2 -20,-15Z') + '"/>' +
      '<path fill="#FFFFFF" opacity=".35" d="' +
        P('M-11,-44 C-15,-38 -16,-32 -15,-27 C-18,-33 -16,-40 -13,-45Z') + '"/>' +
      '</g>';
  }

  /* An open lotus: a back row of petals, a front row, and the seed cup. */
  function lotusSeat(id, cx, cy, w) {
    function petal(ang, len, wide, cls) {
      var a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
      var px = -sa * wide, py = ca * wide;
      return '<path class="' + cls + '" d="M' + cx.toFixed(1) + ' ' + cy.toFixed(1) +
        ' C' + (cx + ca * len * 0.35 + px).toFixed(1) + ' ' + (cy + sa * len * 0.35 + py).toFixed(1) +
        ' ' + (cx + ca * len * 0.8 + px * 0.55).toFixed(1) + ' ' + (cy + sa * len * 0.8 + py * 0.55).toFixed(1) +
        ' ' + (cx + ca * len).toFixed(1) + ' ' + (cy + sa * len).toFixed(1) +
        ' C' + (cx + ca * len * 0.8 - px * 0.55).toFixed(1) + ' ' + (cy + sa * len * 0.8 - py * 0.55).toFixed(1) +
        ' ' + (cx + ca * len * 0.35 - px).toFixed(1) + ' ' + (cy + sa * len * 0.35 - py).toFixed(1) +
        ' ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + 'Z"/>';
    }
    var back = '', front = '', i;
    for (i = 0; i < 9; i++) back  += petal(188 + i * 20.5, w * 0.50, w * 0.085, 'vi-pet-b');
    for (i = 0; i < 8; i++) front += petal(196 + i * 21,   w * 0.37, w * 0.075, 'vi-pet-f');
    return '<g class="vi-lotus">' + back + front +
      '<ellipse cx="' + cx + '" cy="' + (cy + w * 0.012).toFixed(1) + '" rx="' + (w * 0.085).toFixed(1) +
        '" ry="' + (w * 0.045).toFixed(1) + '" fill="url(#' + id + '-gold)"/>' +
      '</g>';
  }

  function heroEmblem() {
    var id = 'vi';
    return '<svg class="art art-hero" viewBox="0 0 300 390" role="img" ' +
      'aria-label="The conch and the discus of Viṣṇu, above an open lotus">' +
      defs(id) +
      '<circle cx="150" cy="172" r="140" fill="url(#vi-halo)"/>' +
      '<g class="ring-outer">' + petalRing(24, 150, 172, 132, 154, 11, 'p-outer') + '</g>' +
      '<g class="ring-mid">' + petalRing(16, 150, 172, 108, 132, 13, 'p-mid') + '</g>' +
      '<g class="ring-beads">' + beadRing(30, 150, 172, 102, 2.1, 'bead') + '</g>' +
      lotusSeat(id, 150, 302, 182) +
      shankha(id, 99, 176, 0.98, -8) +
      chakra(id, 202, 176, 49) +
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
