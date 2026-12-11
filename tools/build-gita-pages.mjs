/* Generate the eighteen chapter pages and the Gita index from one template,
 * so a change to the chrome is made once rather than eighteen times. */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

const chapters = readdirSync('assets/data/gita').filter(f => /^\d\d\.js$/.test(f)).sort()
  .map(f => {
    const T = require('../assets/data/gita/' + f);
    const lines = T.sections.reduce((a, s) => a + s.lines.length, 0);
    const words = T.sections.reduce((a, s) => a + s.lines.reduce((b, l) => b + l.w.length, 0), 0);
    const timed = T.sections.reduce((a, s) => a + s.lines.reduce((b, l) =>
      b + l.w.filter(w => w.t).length, 0), 0);
    const verses = new Set();
    T.sections.forEach(s => s.lines.forEach(l => verses.add(l.id.split('.')[1])));
    return { n: +f.slice(0, 2), T, lines, words, timed, verses: verses.size };
  });

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pad = n => String(n).padStart(2, '0');

const page = ({ n, T, verses }) => {
  const prev = n > 1 ? `<a class="tool wide-only" href="${pad(n - 1)}.html">← ${pad(n - 1)}</a>` : '';
  const next = n < 18 ? `<a class="tool wide-only" href="${pad(n + 1)}.html">${pad(n + 1)} →</a>` : '';
  return `<!doctype html>
<html lang="ta" data-theme="day">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(T.title.ia)} · Bhagavad Gītā ${n}</title>
<meta name="description" content="Chapter ${n} of the Bhagavad Gītā, ${esc(T.title.ia)}, in Tamil, Devanāgarī or Roman, every word lighting up as it is chanted.">
<meta name="theme-color" content="#7B1341">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='78' x='50' font-size='78' text-anchor='middle'%3E%F0%9F%AA%B6%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Tamil:wght@400;500&family=Tiro+Devanagari+Sanskrit&family=Gentium+Book+Plus:ital@0;1&family=Marcellus&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/css/style.css">
<style>
  body[data-script="ta"] .body { font-family: "Noto Serif Tamil", "Tiro Devanagari Sanskrit", serif; line-height: 2.15; }
  body[data-script="dv"] .body { font-family: "Tiro Devanagari Sanskrit", "Noto Serif Devanagari", serif; line-height: 2.1; }
  body[data-script="ia"] .body { font-family: "Gentium Book Plus", Georgia, serif; line-height: 1.95; }
  body[data-script="ta"] .now-line { font-family: "Noto Serif Tamil", "Tiro Devanagari Sanskrit", serif; }
  body[data-script="dv"] .now-line { font-family: "Tiro Devanagari Sanskrit", serif; }
  .chapter-no { font-family: "Marcellus", serif; letter-spacing: .14em; text-transform: uppercase;
                font-size: .78rem; color: var(--magenta-d); }
  [data-theme="night"] .chapter-no { color: var(--gold); }
</style>
</head>
<body data-script="ta">

<a class="skip" href="#text">Skip to the text</a>
<div class="torana" id="torana" aria-hidden="true"></div>

<header class="topbar">
  <div class="brand">
    <span class="brand-mark" id="brandMark" aria-hidden="true"></span>
    <span class="brand-text">
      <b id="title">${esc(T.title.dv)}</b>
      <i>Gītā ${n} · ${esc(T.title.ia)}</i>
    </span>
  </div>
  <div class="tools">
    <span id="scriptPick" role="group" aria-label="Script"></span>
    <button class="tool wide-only" id="btnMeaning" aria-pressed="true" title="Show the English meaning (m)">EN</button>
    ${prev}${next}
    <a class="tool wide-only" href="index.html">All 18</a>
    <button class="tool" id="btnHelp" title="Settings and shortcuts" aria-label="Settings">
      <span aria-hidden="true">⚙</span><span class="lbl">Settings</span>
    </button>
  </div>
</header>

<section class="hero" id="hero">
  <div class="hero-art" id="heroArt" aria-hidden="true"></div>
  <div class="hero-copy">
    <p class="chapter-no">Chapter ${n} of 18</p>
    <p class="hero-eyebrow">${esc(T.title.dv)}</p>
    <h1>${esc(T.title.ia.replace(/\s+\S+$/, ''))}<br><span>${esc(T.title.ia.split(/\s+/).slice(-1)[0])}</span></h1>
    <p class="hero-sub">${esc(T.subtitle)}. ${verses} verses, in Tamil, Devanāgarī or
       Roman, with every word lighting up at the moment it is chanted.</p>
    <div class="hero-actions">
      <button class="cta" id="btnBegin"><span class="cta-icon" aria-hidden="true">▶</span> Begin the recitation</button>
      <button class="ghost" id="btnRead">Just read the text</button>
    </div>
    <p class="hero-meta" id="heroMeta"></p>
  </div>
</section>

<nav class="rail" id="rail" aria-label="Jump to a group of verses"></nav>
<main id="text" class="text"></main>

<footer class="foot">
  <p class="foot-om">ॐ शान्तिः शान्तिः शान्तिः</p>
  <p class="note" id="footNote"></p>
  <p class="note">
    The Tamil is the same Sanskrit in Tamil letters, transliterated from the Devanāgarī
    so that every word still lines up with the voice. A raised digit marks the second,
    third and fourth consonant of a series, as Tamil-script Sanskrit always has.
  </p>
  <p class="foot-small">
    <a class="backlink" href="index.html">← All 18 chapters</a> ·
    <a class="backlink" href="../index.html">All texts</a>
  </p>
</footer>

<div class="player" id="player" hidden>PLAYER</div>

<button class="resume" id="btnResume" hidden>↓ Back to the voice</button>

<div class="sheet" id="sheet" hidden>SHEET</div>

<script src="../assets/data/gita/${pad(n)}.js"></script>
<script src="../assets/js/art.js"></script>
<script src="../assets/js/art-gita.js"></script>
<script src="../assets/js/engine.js"></script>
<script>
  document.getElementById('heroArt').innerHTML = window.GI_ART.heroEmblem();
  document.getElementById('brandMark').innerHTML = window.GI_ART.mark();
  document.getElementById('torana').innerHTML = window.GA_ART.torana(window.innerWidth < 620 ? 9 : 17);
  var app = window.Engine.mount({ data: window.TEXT_GITA_${pad(n)} });
  document.getElementById('footNote').textContent = window.TEXT_GITA_${pad(n)}.note || '';
  document.getElementById('heroMeta').textContent =
    '${verses} verses · ' + app.lines.length + ' lines · ' +
    (app.words.length ? app.words.length + ' words timed to the voice' : 'timings to come');
</script>
</body>
</html>
`;
};

/* The player and the help sheet are long and identical on every page, so they
   are lifted from the Vishnu page rather than copied into this template. */
const src = readFileSync('vishnu.html', 'utf8');
const grab = (startTag, id) => {
  const i = src.indexOf(`<div class="${startTag}" id="${id}"`);
  if (i < 0) throw new Error('cannot find ' + id + ' in vishnu.html');
  let depth = 0, j = i;
  for (;;) {
    const open = src.indexOf('<div', j + 1), close = src.indexOf('</div>', j + 1);
    if (close < 0) throw new Error('unbalanced ' + id);
    if (open >= 0 && open < close) { depth++; j = open; }
    else { if (depth === 0) return src.slice(i, close + 6); depth--; j = close; }
  }
};
const PLAYER = grab('player', 'player'), SHEET = grab('sheet', 'sheet');

let total = { lines: 0, words: 0, timed: 0, verses: 0 };
for (const c of chapters) {
  writeFileSync(`gita/${pad(c.n)}.html`,
    page(c).replace('<div class="player" id="player" hidden>PLAYER</div>', PLAYER)
           .replace('<div class="sheet" id="sheet" hidden>SHEET</div>', SHEET));
  total.lines += c.lines; total.words += c.words; total.timed += c.timed; total.verses += c.verses;
}
console.log(`${chapters.length} chapter pages, ${total.verses} verses, ${total.lines} lines, ` +
            `${total.words} words (${total.timed} timed)`);

/* The chapter index. */
const card = c => `    <a class="card" href="${pad(c.n)}.html">
      <span class="card-art" id="art${pad(c.n)}" aria-hidden="true"></span>
      <span class="en">Chapter ${c.n} · ${esc(c.T.title.ia)}</span>
      <h2 class="ta">${esc(c.T.title.ta)}</h2>
      <p>${esc(c.T.subtitle.replace(/^Chapter \d+ of the Bhagavad Gītā: /, ''))}</p>
      <span class="facts">${c.verses} verses · ${c.lines} lines${c.timed ? ' · ' + c.timed + ' words timed' : ''}</span>
      <span class="go">Open →</span>
    </a>`;

const index = `<!doctype html>
<html lang="ta" data-theme="day">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Bhagavad Gītā</title>
<meta name="description" content="All eighteen chapters of the Bhagavad Gītā, in Tamil, Devanāgarī or Roman, every word lighting up as it is chanted.">
<meta name="theme-color" content="#7B1341">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='78' x='50' font-size='78' text-anchor='middle'%3E%F0%9F%AA%B6%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Tamil:wght@400;500&family=Tiro+Devanagari+Sanskrit&family=Marcellus&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/css/style.css">
<style>
  .card h2.ta { font-family: "Noto Serif Tamil", serif; }
</style>
</head>
<body data-script="ta">

<div class="torana" id="torana" aria-hidden="true"></div>

<header class="topbar">
  <div class="brand">
    <span class="brand-mark" id="brandMark" aria-hidden="true"></span>
    <span class="brand-text"><b>भगवद्गीता</b><i>Bhagavad Gītā</i></span>
  </div>
  <div class="tools"><a class="tool" href="../index.html">← All texts</a></div>
</header>

<main class="chooser">
  <section class="chooser-head">
    <div class="chooser-art" id="chooserArt" aria-hidden="true"></div>
    <h1>Bhagavad Gītā</h1>
    <p>The eighteen chapters, ${chapters.reduce((a, c) => a + c.verses, 0)} verses, recited
       in Sanskrit, with the text in Tamil, Devanāgarī or Roman and the English of
       Swami Sivananda under every verse.</p>
  </section>

  <div class="cards cards-18">
${chapters.map(card).join('\n\n')}
  </div>
</main>

<footer class="foot">
  <p class="foot-om">ॐ शान्तिः शान्तिः शान्तिः</p>
  <p class="note">
    Recited by Shri Kisan Sakhare Maharaj for Sadhakashram, from the Internet Archive
    under a Public Domain Mark. Text, chapter names and the Swami Sivananda translation
    come from the gita/gita dataset, released into the public domain.
  </p>
  <p class="foot-small"><a class="backlink" href="../index.html">← All texts</a></p>
</footer>

<script src="../assets/js/art.js"></script>
<script src="../assets/js/art-gita.js"></script>
<script>
  document.getElementById('brandMark').innerHTML = window.GI_ART.mark();
  document.getElementById('chooserArt').innerHTML = window.GI_ART.heroEmblem();
  document.getElementById('torana').innerHTML = window.GA_ART.torana(window.innerWidth < 620 ? 9 : 17);
  ${chapters.map(c => `document.getElementById('art${pad(c.n)}').innerHTML = window.GI_ART.mark();`).join('\n  ')}
</script>
</body>
</html>
`;
writeFileSync('gita/index.html', index);
console.log('gita/index.html written');
