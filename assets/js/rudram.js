/* Sri Rudram Namakam, recite-along page.
 * Unlike the Ganesha page, every word carries its own start and end from CTC
 * forced alignment, so the highlight moves word by word rather than line by line. */
(function () {
  'use strict';

  var T = window.RUDRAM;
  var $ = function (id) { return document.getElementById(id); };
  var audio = $('audio');

  var lines = [];      // flat, in recitation order
  var words = [];      // {t, line, i, node} for every timed word, sorted by time
  var active = -1, activeWord = -1;
  var follow = true, loopLine = false, userScrolled = false, autoScrollUntil = 0, offset = 0;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ------------------------------------------------------------------ build */

  function build() {
    var main = $('text'), rail = $('rail');
    T.sections.forEach(function (sec) {
      var head = el('div', 'sec-head');
      head.appendChild(el('h2', null, sec.closing ? 'ஸமாப்தி' : 'அனுவாகம் ' + sec.n));
      head.appendChild(el('p', null, sec.closing ? 'The closing' : 'Anuvāka ' + sec.n));
      head.appendChild(el('div', 'sec-rule'));
      main.appendChild(head);

      var card = el('article', 'verse');
      card.id = 'sec-' + sec.n;

      sec.lines.forEach(function (line) {
        var row = el('div', 'line rline');
        row.dataset.id = line.id;
        var p = el('p', 'dev ta');

        line.words.forEach(function (w, i) {
          if (i) p.appendChild(document.createTextNode(' '));
          var span = el('span', 'w', w);
          var wt = line.wt && line.wt[i];
          if (wt && wt[1] > wt[0]) {
            span.dataset.s = wt[0];
            words.push({ t: wt[0], e: wt[1], line: lines.length, node: span });
          } else {
            span.classList.add('punct');
          }
          p.appendChild(span);
        });

        row.appendChild(p);
        card.appendChild(row);
        line.node = row;
        line.card = card;
        line.index = lines.length;
        lines.push(line);
      });

      main.appendChild(card);

      var pill = el('button', 'pill', sec.closing ? '॥' : String(sec.n));
      pill.title = sec.closing ? 'The closing' : 'Anuvāka ' + sec.n;
      pill.dataset.sec = sec.n;
      pill.addEventListener('click', function () {
        var first = sec.lines.find(function (l) { return l.t; });
        if (first) jumpTo(first.index, !audio.paused);
      });
      sec.pill = pill;
      rail.appendChild(pill);
    });
    words.sort(function (a, b) { return a.t - b.t; });
  }

  /* ---------------------------------------------------------------- timing */

  function at(list, t, key) {
    var lo = 0, hi = list.length - 1, ans = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (list[mid][key] + offset <= t) { ans = mid; lo = mid + 1; } else { hi = mid - 1; }
    }
    return ans;
  }

  function lineAt(t) {
    var lo = 0, hi = lines.length - 1, ans = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      var L = lines[mid];
      if (!L.t) { // untimed line belongs with the one before it
        var k = mid; while (k >= 0 && !lines[k].t) k--;
        L = lines[Math.max(0, k)];
      }
      if (L.t && L.t[0] + offset <= t) { ans = mid; lo = mid + 1; } else { hi = mid - 1; }
    }
    return ans;
  }

  function setActive(i, opts) {
    if (i === active) return;
    if (lines[active]) { lines[active].node.classList.remove('on'); lines[active].card.classList.remove('has-active'); }
    active = i;
    if (!lines[i]) { $('nowTa').textContent = ''; return; }
    lines[i].node.classList.add('on');
    lines[i].card.classList.add('has-active');
    $('nowTa').textContent = lines[i].ta;

    var sec = lines[i].id.split('.')[0].slice(1);
    document.querySelectorAll('.pill.on').forEach(function (p) { p.classList.remove('on'); });
    var pill = document.querySelector('.pill[data-sec="' + sec + '"]');
    if (pill) { pill.classList.add('on'); pill.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }

    if (follow && !userScrolled && !(opts && opts.noScroll)) scrollToLine(lines[i]);
  }

  function setWord(k) {
    if (k === activeWord) return;
    if (words[activeWord]) words[activeWord].node.classList.remove('lit');
    activeWord = k;
    if (words[k]) words[k].node.classList.add('lit');
  }

  function scrollToLine(line) {
    var r = line.node.getBoundingClientRect();
    autoScrollUntil = Date.now() + 900;
    window.scrollTo({ top: Math.max(0, window.scrollY + r.top - window.innerHeight * 0.4), behavior: 'smooth' });
  }

  /* ---------------------------------------------------------------- player */

  function fmt(s) {
    if (!isFinite(s) || s < 0) s = 0;
    var m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function play() { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
  function seek(t) { audio.currentTime = Math.max(0, Math.min(t, audio.duration || t)); tick(); }

  function jumpTo(i, alsoPlay) {
    var L = lines[i];
    userScrolled = false; $('btnResume').hidden = true;
    if (L && L.t) { seek(L.t[0] + offset + 0.02); scrollToLine(L); if (alsoPlay) play(); }
    else if (L) L.node.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  function tick() {
    var t = audio.currentTime;
    if (loopLine && lines[active] && lines[active].t) {
      var end = lines[active].t[1] + offset;
      if (t >= end - 0.03) { seek(lines[active].t[0] + offset + 0.02); return; }
    }
    var i = lineAt(t);
    if (i !== active) setActive(i);
    var k = at(words, t, 't');
    setWord(k >= 0 && t <= words[k].e + offset + 0.35 ? k : -1);

    var d = audio.duration || 0, pct = d ? (t / d) * 100 : 0;
    $('seekFill').style.width = pct + '%';
    $('seekHead').style.left = pct + '%';
    $('tNow').textContent = fmt(t);
  }

  function marks() {
    var d = audio.duration; if (!d) return;
    var box = $('seekMarks'); box.innerHTML = '';
    T.sections.forEach(function (s) {
      var f = s.lines.find(function (l) { return l.t; }); if (!f) return;
      var m = document.createElement('i');
      m.style.left = ((f.t[0] + offset) / d * 100) + '%';
      box.appendChild(m);
    });
  }

  /* ----------------------------------------------------------- preferences */

  var PREF = {
    get: function (k, d) { try { var v = localStorage.getItem('ru.' + k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('ru.' + k, v); } catch (e) {} }
  };
  var fs = 1;
  function setFs(v) {
    fs = Math.max(0.85, Math.min(1.8, Math.round(v * 20) / 20));
    document.documentElement.style.setProperty('--fs', String(fs));
    $('sFs').textContent = Math.round(fs * 100) + '%';
    PREF.set('fs', String(fs));
  }
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    PREF.set('theme', t);
    $('sTheme').textContent = t === 'night' ? 'Evening' : 'Daytime';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'night' ? '#1E0614' : '#7B1341');
  }
  function setOffset(v) {
    offset = Math.max(-3, Math.min(3, Math.round(v * 10) / 10));
    var label = (offset > 0 ? '+' : '') + offset.toFixed(1) + 's';
    $('btnOffset').textContent = label;
    $('btnOffset').classList.toggle('set', offset !== 0);
    PREF.set('offset', String(offset));
    marks();
    setActive(lineAt(audio.currentTime), { noScroll: true });
  }

  /* ----------------------------------------------------------------- wiring */

  function wire() {
    $('text').addEventListener('click', function (e) {
      var row = e.target.closest('.line');
      if (!row) return;
      var L = lines.find(function (x) { return x.id === row.dataset.id; });
      if (L) jumpTo(L.index, !audio.paused);
    });
    $('btnPlay').addEventListener('click', function () { audio.paused ? play() : audio.pause(); });
    $('btnPrev').addEventListener('click', function () { jumpTo(Math.max(0, active - 1), !audio.paused); });
    $('btnNext').addEventListener('click', function () { jumpTo(Math.min(lines.length - 1, active + 1), !audio.paused); });
    $('btnBegin').addEventListener('click', function () {
      userScrolled = false;
      if (lines[0] && lines[0].t) seek(lines[0].t[0] + offset);
      play(); scrollToLine(lines[0]);
    });
    $('btnRead').addEventListener('click', function () { $('text').scrollIntoView({ behavior: 'smooth' }); });
    $('btnLoop').addEventListener('click', function () { loopLine = !loopLine; this.setAttribute('aria-pressed', String(loopLine)); });
    $('btnFollow').addEventListener('click', function () {
      follow = !follow; this.setAttribute('aria-pressed', String(follow));
      if (follow) { userScrolled = false; $('btnResume').hidden = true; if (lines[active]) scrollToLine(lines[active]); }
    });
    $('btnResume').addEventListener('click', function () {
      userScrolled = false; this.hidden = true; if (lines[active]) scrollToLine(lines[active]);
    });
    $('rate').addEventListener('change', function () { audio.playbackRate = parseFloat(this.value); });

    var dragging = false;
    function fromEvent(e) {
      var r = $('seek').getBoundingClientRect();
      seek(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (audio.duration || 0));
    }
    $('seek').addEventListener('pointerdown', function (e) { dragging = true; this.setPointerCapture(e.pointerId); fromEvent(e); });
    $('seek').addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    $('seek').addEventListener('pointerup', function () { dragging = false; });

    audio.addEventListener('timeupdate', tick);
    audio.addEventListener('loadedmetadata', function () { $('tAll').textContent = fmt(audio.duration); marks(); });
    audio.addEventListener('play', function () { $('btnPlay').textContent = '❚❚'; });
    audio.addEventListener('pause', function () { $('btnPlay').textContent = '▶'; });
    audio.addEventListener('error', function () { $('nowTa').textContent = 'Recording not found'; });

    ['wheel', 'touchmove'].forEach(function (ev) {
      window.addEventListener(ev, function () {
        if (Date.now() > autoScrollUntil && !audio.paused && follow) { userScrolled = true; $('btnResume').hidden = false; }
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

    document.addEventListener('keydown', function (e) {
      if (e.target.matches('input, select, textarea')) return;
      var k = e.key.toLowerCase();
      if (e.key === 'Escape') { $('sheet').hidden = true; return; }
      if (e.key === ' ') { e.preventDefault(); audio.paused ? play() : audio.pause(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); jumpTo(Math.max(0, active - 1), !audio.paused); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); jumpTo(Math.min(lines.length - 1, active + 1), !audio.paused); }
      else if (k === 'l') $('btnLoop').click();
      else if (k === 'f') $('btnFollow').click();
      else if (k === 't') $('sTheme').click();
      else if (e.key === ',') setOffset(offset - 0.1);
      else if (e.key === '.') setOffset(offset + 0.1);
      else if (e.key === '+' || e.key === '=') setFs(fs + 0.1);
      else if (e.key === '-') setFs(fs - 0.1);
    });
  }

  function init() {
    build();
    wire();
    $('heroArt').innerHTML = window.GA_ART.heroEmblem();
    $('brandMark').innerHTML = window.GA_ART.mark();
    $('torana').innerHTML = window.GA_ART.torana(window.innerWidth < 620 ? 9 : 17);
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(PREF.get('theme', prefersDark ? 'night' : 'day'));
    setFs(parseFloat(PREF.get('fs', '1')) || 1);
    setOffset(parseFloat(PREF.get('offset', '0')) || 0);
    audio.src = T.audio;
    var timed = lines.filter(function (l) { return l.t; }).length;
    $('heroMeta').textContent = '11 anuvākas · ' + lines.length + ' lines · ' + words.length + ' words timed to the voice';
    $('player').hidden = false;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
