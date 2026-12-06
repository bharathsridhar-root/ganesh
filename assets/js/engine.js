/* Recite-along engine.
 *
 * Mounts one sacred text against one recording. A text supplies its sections,
 * lines and words, each word carrying its spelling in one or more scripts and,
 * where it is known, the moment it is chanted. The engine draws the page, keeps
 * the highlight on the voice, and lets the reader switch script, nudge the sync
 * and jump about. Nothing here knows anything about Rudram or Ganesha.
 *
 *   Engine.mount({ data: TEXT_RUDRAM })
 *
 * The data shape, in full:
 *   { id, title:{<script>:str}, subtitle, audio, note,
 *     scripts: [{id, name, en}],
 *     sections: [{ id, label:{<script>:str}, title:{<script>:str}, sub,
 *       en (a meaning panel after the heading),
 *       lines: [{ ..., en (a meaning panel after this line, which also
 *                 ends the verse card, so verse-level meanings work) }],
 *                  lines: [{ id, t:[start,end]|null,
 *                            w: [{ <script>:str, t:[start,end]|null }] }] }] }
 *
 * Only `w[].<script>` and `audio` are required. A line or word with no `t` is
 * shown but never highlighted, which is how punctuation and any unaligned
 * passage behave.
 *
 * Vedic svara marks are drawn, not typeset. Udatta (U+0951), anudatta (U+0952)
 * and the double svarita (U+1CDA) are Devanagari-block marks, so a Tamil or
 * Roman font has no glyph for them and the browser prints a blank box. The
 * engine strips each mark out of the text and puts its class on the grapheme it
 * belonged to, where CSS draws the stroke above or the line below. That renders
 * correctly in every script and every font.
 */
(function (root) {
  'use strict';

  var SVARA = { '॑': 'up', '॒': 'dn', '᳚': 'up2' };
  var SEG = (typeof Intl !== 'undefined' && Intl.Segmenter)
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

  function clusters(s) {
    if (SEG) return Array.from(SEG.segment(s), function (x) { return x.segment; });
    return Array.from(s);           // no Segmenter: marks simply stay inline
  }

  /* Text with its svara marks lifted onto wrapper spans. Only the graphemes
     that actually carry a mark become elements; the rest stays as text nodes,
     so shaping and selection are left alone. */
  function writeWord(node, text) {
    node.textContent = '';
    var plain = '';
    function flush() { if (plain) { node.appendChild(document.createTextNode(plain)); plain = ''; } }
    clusters(text).forEach(function (g) {
      var cls = null, bare = '';
      for (var i = 0; i < g.length; i++) {
        var m = SVARA[g[i]];
        if (m) cls = m; else bare += g[i];
      }
      if (!bare) return;
      if (!cls) { plain += bare; return; }
      flush();
      var s = document.createElement('span');
      s.className = 'g sv-' + cls;
      s.textContent = bare;
      node.appendChild(s);
    });
    flush();
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function fmt(s) {
    if (!isFinite(s) || s < 0) s = 0;
    var m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function mount(cfg) {
    var D = cfg.data;
    var $ = function (id) { return document.getElementById(id); };
    var audio = $('audio');
    var scripts = D.scripts || [{ id: 'ta', name: 'Text', en: 'Text' }];
    var KEY = 'rc.' + (D.id || 'text') + '.';

    var lines = [], words = [], cells = [];
    var active = -1, lit = -1, script = scripts[0].id;
    var follow = true, loopLine = false, userScrolled = false, autoUntil = 0, offset = 0, fs = 1;

    var AUDIO_ERA = 'cbr-2026-12';
    var PREF = {
      get: function (k, d) { try { var v = localStorage.getItem(KEY + k); return v === null ? d : v; } catch (e) { return d; } },
      set: function (k, v) { try { localStorage.setItem(KEY + k, v); } catch (e) {} }
    };

    /* ----------------------------------------------------------- building */

    function build() {
      var main = $('text'), rail = $('rail');
      D.sections.forEach(function (sec) {
        var head = el('div', 'sec-head');
        var h2 = el('h2', 'scripted');
        h2.dataset.key = 'title';
        h2._src = sec.title;
        head.appendChild(h2);
        head.appendChild(el('p', null, sec.sub || ''));
        head.appendChild(el('div', 'sec-rule'));
        main.appendChild(head);

        if (sec.en) {
          var mean = el('div', 'meaning');
          mean.appendChild(el('h4', null, 'Meaning'));
          mean.appendChild(el('p', null, sec.en));
          main.appendChild(mean);
        }

        var card = el('article', 'verse');
        sec.lines.forEach(function (line) {
          var row = el('div', 'line rline');
          row.dataset.id = line.id;
          var p = el('p', 'dev body');
          line.w.forEach(function (w, i) {
            if (i) p.appendChild(document.createTextNode(' '));
            var span = el('span', 'w');
            span._w = w;
            if (w.t) words.push({ t: w.t[0], e: w.t[1], node: span, line: lines.length });
            else span.classList.add('punct');
            cells.push(span);
            p.appendChild(span);
          });
          row.appendChild(p);
          card.appendChild(row);
          line.node = row; line.card = card; line.index = lines.length;
          lines.push(line);
          if (line.en) {
            var lm = el('div', 'meaning');
            lm.appendChild(el('p', null, line.en));
            card.appendChild(lm);
            main.appendChild(card);
            card = el('article', 'verse');
          }
        });
        if (card.childNodes.length) { main.appendChild(card); }

        var pill = el('button', 'pill scripted');
        pill._src = sec.label;
        pill.title = sec.sub || '';
        pill.addEventListener('click', function () {
          var f = sec.lines.filter(function (l) { return l.t; })[0];
          if (f) jump(f.index, !audio.paused);
        });
        sec.pill = pill;
        rail.appendChild(pill);
      });
      words.sort(function (a, b) { return a.t - b.t; });
    }

    function paintScript() {
      cells.forEach(function (c) { writeWord(c, c._w[script] || c._w[scripts[0].id] || ''); });
      document.querySelectorAll('.scripted').forEach(function (n) {
        n.textContent = (n._src && (n._src[script] || n._src[scripts[0].id])) || '';
      });
      document.body.dataset.script = script;
      var t = D.title || {};
      if ($('title')) $('title').textContent = t[script] || t[scripts[0].id] || '';
    }

    function setMeaning(on) {
      document.body.classList.toggle('no-meaning', !on);
      var b = $('btnMeaning');
      if (b) b.setAttribute('aria-pressed', String(on));
      PREF.set('meaning', on ? '1' : '0');
    }

    function setScript(id) {
      script = id;
      PREF.set('script', id);
      paintScript();
      document.querySelectorAll('#scriptPick .tool').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.s === id));
      });
      if (lines[active]) showNow(lines[active]);
    }

    /* ------------------------------------------------------------- timing */

    function lineAt(t) {
      var best = -1;
      for (var lo = 0, hi = lines.length - 1; lo <= hi;) {
        var mid = (lo + hi) >> 1;
        if (lines[mid].t && lines[mid].t[0] + offset <= t) { best = mid; lo = mid + 1; }
        else if (!lines[mid].t) {                       // untimed: look at the nearest timed line before it
          var k = mid; while (k >= 0 && !lines[k].t) k--;
          if (k >= 0 && lines[k].t[0] + offset <= t) { best = Math.max(best, k); lo = mid + 1; } else hi = mid - 1;
        } else hi = mid - 1;
      }
      return best;
    }

    function wordAt(t) {
      var best = -1;
      for (var lo = 0, hi = words.length - 1; lo <= hi;) {
        var mid = (lo + hi) >> 1;
        if (words[mid].t + offset <= t) { best = mid; lo = mid + 1; } else hi = mid - 1;
      }
      return best;
    }

    function showNow(line) {
      var txt = line.w.map(function (w) { return w[script] || ''; }).join(' ');
      $('nowLine').textContent = txt;
    }

    function setActive(i, opts) {
      if (i === active) return;
      if (lines[active]) { lines[active].node.classList.remove('on'); lines[active].card.classList.remove('has-active'); }
      active = i;
      if (!lines[i]) { $('nowLine').textContent = ''; return; }
      lines[i].node.classList.add('on');
      lines[i].card.classList.add('has-active');
      showNow(lines[i]);
      var sec = D.sections.filter(function (s) { return s.lines.indexOf(lines[i]) >= 0; })[0];
      document.querySelectorAll('.pill.on').forEach(function (p) { p.classList.remove('on'); });
      if (sec && sec.pill) {
        sec.pill.classList.add('on');
        sec.pill.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      }
      if (follow && !userScrolled && !(opts && opts.noScroll)) scrollTo(lines[i]);
    }

    function setLit(k) {
      if (k === lit) return;
      if (words[lit]) words[lit].node.classList.remove('lit');
      lit = k;
      if (words[k]) words[k].node.classList.add('lit');
    }

    function scrollTo(line) {
      var r = line.node.getBoundingClientRect();
      autoUntil = Date.now() + 900;
      window.scrollTo({ top: Math.max(0, window.scrollY + r.top - window.innerHeight * 0.4), behavior: 'smooth' });
    }

    /* ------------------------------------------------------------- player */

    function play() { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
    function seek(t) { audio.currentTime = Math.max(0, Math.min(t, audio.duration || t)); tick(); }

    function jump(i, alsoPlay) {
      var L = lines[i];
      userScrolled = false; $('btnResume').hidden = true;
      if (L && L.t) { seek(L.t[0] + offset + 0.02); scrollTo(L); if (alsoPlay) play(); }
      else if (L) L.node.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }

    function tick() {
      var t = audio.currentTime;
      if (loopLine && lines[active] && lines[active].t) {
        if (t >= lines[active].t[1] + offset - 0.03) { seek(lines[active].t[0] + offset + 0.02); return; }
      }
      var i = lineAt(t);
      if (i !== active) setActive(i);
      var k = wordAt(t);
      setLit(k >= 0 && t <= words[k].e + offset + 0.4 ? k : -1);
      var d = audio.duration || 0, pct = d ? (t / d) * 100 : 0;
      $('seekFill').style.width = pct + '%';
      $('seekHead').style.left = pct + '%';
      $('tNow').textContent = fmt(t);
    }

    function marks() {
      var d = audio.duration; if (!d) return;
      var box = $('seekMarks'); box.innerHTML = '';
      D.sections.forEach(function (s) {
        var f = s.lines.filter(function (l) { return l.t; })[0]; if (!f) return;
        var m = document.createElement('i');
        m.style.left = ((f.t[0] + offset) / d * 100) + '%';
        box.appendChild(m);
      });
    }

    /* -------------------------------------------------------- preferences */

    function setFs(v) {
      fs = Math.max(0.8, Math.min(2, Math.round(v * 20) / 20));
      document.documentElement.style.setProperty('--fs', String(fs));
      if ($('sFs')) $('sFs').textContent = Math.round(fs * 100) + '%';
      PREF.set('fs', String(fs));
    }
    function setTheme(t) {
      document.documentElement.dataset.theme = t;
      PREF.set('theme', t);
      if ($('sTheme')) $('sTheme').textContent = t === 'night' ? 'Evening' : 'Daytime';
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', t === 'night' ? '#1E0614' : '#7B1341');
    }
    function setOffset(v) {
      offset = Math.max(-10, Math.min(10, Math.round(v * 10) / 10));
      var label = (offset > 0 ? '+' : '') + offset.toFixed(1) + 's';
      $('btnOffset').textContent = label;
      $('btnOffset').classList.toggle('set', offset !== 0);
      PREF.set('offset', String(offset));
      marks();
      setActive(lineAt(audio.currentTime), { noScroll: true });
    }

    /* ------------------------------------------------------------- wiring */

    function wire() {
      $('text').addEventListener('click', function (e) {
        var row = e.target.closest('.line'); if (!row) return;
        for (var i = 0; i < lines.length; i++) if (lines[i].id === row.dataset.id) return jump(i, !audio.paused);
      });
      $('btnPlay').addEventListener('click', function () { audio.paused ? play() : audio.pause(); });
      $('btnPrev').addEventListener('click', function () { jump(Math.max(0, active - 1), !audio.paused); });
      $('btnNext').addEventListener('click', function () { jump(Math.min(lines.length - 1, active + 1), !audio.paused); });
      $('btnBegin').addEventListener('click', function () {
        userScrolled = false;
        var f = lines.filter(function (l) { return l.t; })[0];
        if (f) { seek(f.t[0] + offset); scrollTo(f); }
        play();
      });
      $('btnRead').addEventListener('click', function () { $('text').scrollIntoView({ behavior: 'smooth' }); });
      $('btnLoop').addEventListener('click', function () { loopLine = !loopLine; this.setAttribute('aria-pressed', String(loopLine)); });
      $('btnFollow').addEventListener('click', function () {
        follow = !follow; this.setAttribute('aria-pressed', String(follow));
        if (follow) { userScrolled = false; $('btnResume').hidden = true; if (lines[active]) scrollTo(lines[active]); }
      });
      $('btnResume').addEventListener('click', function () {
        userScrolled = false; this.hidden = true; if (lines[active]) scrollTo(lines[active]);
      });
      $('rate').addEventListener('change', function () { audio.playbackRate = parseFloat(this.value); });

      var dragging = false;
      function at(e) {
        var r = $('seek').getBoundingClientRect();
        seek(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (audio.duration || 0));
      }
      $('seek').addEventListener('pointerdown', function (e) { dragging = true; this.setPointerCapture(e.pointerId); at(e); });
      $('seek').addEventListener('pointermove', function (e) { if (dragging) at(e); });
      $('seek').addEventListener('pointerup', function () { dragging = false; });

      audio.addEventListener('timeupdate', tick);
      audio.addEventListener('loadedmetadata', function () { $('tAll').textContent = fmt(audio.duration); marks(); });
      audio.addEventListener('play', function () { $('btnPlay').textContent = '❚❚'; });
      audio.addEventListener('pause', function () { $('btnPlay').textContent = '▶'; });
      audio.addEventListener('error', function () { $('nowLine').textContent = 'Recording not found: ' + D.audio; });

      ['wheel', 'touchmove'].forEach(function (ev) {
        window.addEventListener(ev, function () {
          if (Date.now() > autoUntil && !audio.paused && follow) { userScrolled = true; $('btnResume').hidden = false; }
        }, { passive: true });
      });

      $('btnHelp').addEventListener('click', function () { $('sheet').hidden = false; });
      $('btnCloseSheet').addEventListener('click', function () { $('sheet').hidden = true; });
      $('sheet').addEventListener('click', function (e) { if (e.target === this) this.hidden = true; });
      $('sBigger').addEventListener('click', function () { setFs(fs + 0.1); });
      $('sSmaller').addEventListener('click', function () { setFs(fs - 0.1); });
      $('sTheme').addEventListener('click', function () {
        setTheme(document.documentElement.dataset.theme === 'night' ? 'day' : 'night');
      });
      $('btnEarlier').addEventListener('click', function () { setOffset(offset - 0.1); });
      $('btnLater').addEventListener('click', function () { setOffset(offset + 0.1); });
      $('btnOffset').addEventListener('click', function () { setOffset(0); });
      if ($('btnMeaning')) $('btnMeaning').addEventListener('click', function () {
        setMeaning(this.getAttribute('aria-pressed') !== 'true');
      });

      document.addEventListener('keydown', function (e) {
        if (e.target.matches('input, select, textarea')) return;
        var k = e.key.toLowerCase();
        if (e.key === 'Escape') { $('sheet').hidden = true; return; }
        if (e.key === ' ') { e.preventDefault(); audio.paused ? play() : audio.pause(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); jump(Math.max(0, active - 1), !audio.paused); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); jump(Math.min(lines.length - 1, active + 1), !audio.paused); }
        else if (k === 'l') $('btnLoop').click();
        else if (k === 'f') $('btnFollow').click();
        else if (k === 't') $('sTheme').click();
        else if (k === 'm' && $('btnMeaning')) $('btnMeaning').click();
        else if (k === 's') {                            // cycle script
          var n = scripts.map(function (x) { return x.id; }).indexOf(script);
          setScript(scripts[(n + 1) % scripts.length].id);
        }
        else if (e.key === ',') setOffset(offset - 0.1);
        else if (e.key === '.') setOffset(offset + 0.1);
        else if (e.key === '+' || e.key === '=') setFs(fs + 0.1);
        else if (e.key === '-') setFs(fs - 0.1);
      });
    }

    function scriptPicker() {
      var box = $('scriptPick'); if (!box) return;
      scripts.forEach(function (s) {
        var b = el('button', 'tool', s.name);
        b.dataset.s = s.id; b.title = s.en;
        b.addEventListener('click', function () { setScript(s.id); });
        box.appendChild(b);
      });
    }

    build();
    scriptPicker();
    wire();
    setScript(PREF.get('script', scripts[0].id));
    setMeaning(PREF.get('meaning', '1') === '1');
    var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(PREF.get('theme', dark ? 'night' : 'day'));
    setFs(parseFloat(PREF.get('fs', '1')) || 1);
    /* The Rudram audio was once a VBR file, in which browsers place a seek by
       estimating from the byte position and land up to three seconds off. Anyone
       who compensated with the nudge has that value saved, and it would now push
       them the same distance the other way, so a saved offset from before the
       audio was re-encoded is dropped once. */
    if (PREF.get('offsetFor', '') !== AUDIO_ERA) {
      PREF.set('offset', '0');
      PREF.set('offsetFor', AUDIO_ERA);
    }
    setOffset(parseFloat(PREF.get('offset', '0')) || 0);
    audio.src = D.audio;
    $('player').hidden = false;

    return { jump: jump, setScript: setScript, setOffset: setOffset,
             lines: lines, words: words, data: D };
  }

  root.Engine = { mount: mount, writeWord: writeWord };
})(typeof window !== 'undefined' ? window : globalThis);
