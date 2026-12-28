{
/* A trial: 2 to 4 pictures and a spoken request. The FIRST touch is what counts, unless a hint came before it.
   Five trials make a set, so 4 of 5 is the target. Everything is kept in this browser only. */
const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SET = 5, GOAL = 4;

/* ---------- saved on this device ---------- */
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('showme.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('showme.' + k, JSON.stringify(v)); } catch {} } };
const opt = { field: 3, mode: 'practice', foils: 'easy', voice: 'app', phrase: 'same', reward: 'short', ...store.get('opt', {}) };
let groups = store.get('groups', GROUPS.map(g => g.id));
let hist = store.get('words', {});   // { 'es:ball': [1, 0, 1, 1] }, the latest first touches
let sets = store.get('sets', []);
const seen = (id, l = lang) => hist[`${l}:${id}`] || [];
const known = (id, l = lang) => { const h = seen(id, l).slice(-4); return h.length >= 3 && h.reduce((a, b) => a + b, 0) >= 3; };

/* ---------- language ---------- */
let lang = 'en';
const TXT = {
  en: { ask: ['Show me', 'Find', 'Touch'], obj: w => `the ${w.en}`, act: w => `who is ${w.en}`, yes: ['Yes!', 'You got it!', 'Great job!', 'Way to go!'], look: 'Look!', prize: 'Pick your prize!', next: 'More!', done: 'All done!', again: 'Play again', car: 'Cars', drop: 'Falling balls', run: 'Marble run', bubble: 'Bubbles' },
  es: { ask: ['Enséñame', 'Busca', 'Toca'], obj: w => w.es, act: w => `quién está ${w.es}`, yes: ['¡Sí!', '¡Muy bien!', '¡Eso es!', '¡Excelente!'], look: '¡Mira!', prize: '¡Escoge tu premio!', next: '¡Más!', done: '¡Terminamos!', again: 'Otra vez', car: 'Carros', drop: 'Pelotas', run: 'Canicas', bubble: 'Burbujas' },
};
const tx = () => TXT[lang];
const label = w => w.action ? w[lang] : tx().obj(w);
const cap = s => s[0].toUpperCase() + s.slice(1);

/* ---------- speech ---------- */
const synth = window.speechSynthesis;
let voices = []; const loadVoices = () => voices = synth?.getVoices() || [];
loadVoices(); synth?.addEventListener?.('voiceschanged', loadVoices);
function say(text, force) {
  synth?.cancel();
  if (!synth || (opt.voice === 'me' && !force)) return Promise.resolve();
  return new Promise(res => {
    const u = say.now = new SpeechSynthesisUtterance(text), mine = voices.filter(v => v.lang.toLowerCase().startsWith(lang));
    const v = mine.find(v => /(MX|US|419)$/i.test(v.lang)) || mine[0]; if (v) u.voice = v;
    u.lang = v?.lang || (lang === 'es' ? 'es-MX' : 'en-US'); u.rate = .82; u.pitch = 1.08;
    u.onend = u.onerror = res; setTimeout(res, 900 + text.length * 95);
    synth.speak(u);
  });
}

/* ---------- pictures ---------- */
const images = {}; const image = w => images[w.id] ||= Object.assign(new Image(), { src: w.src });
let moving = [], movingRaf = 0;
function picture(w) {
  if (!w.action) { const i = image(w).cloneNode(); i.alt = ''; i.draggable = false; return i; }
  const c = el('canvas', { width: 420, height: 420 }); moving.push([c, w.id, Math.random()]); drawAction(c, w.id, .5); return c;
}
function animate(now) { moving = moving.filter(([c]) => c.isConnected); for (const [c, id, o] of moving) if (c.offsetParent) drawAction(c, id, now / 1000 + o); movingRaf = moving.length ? requestAnimationFrame(animate) : 0; }
const startMoving = () => { if (!movingRaf) movingRaf = requestAnimationFrame(animate); };
const spriteOf = w => w.action ? picture(w) : image(w);

/* ---------- screens ---------- */
const hero = new Stage($('#hero'), { mute: true }), show = new Stage($('#show'));
let previews = [], run = 0;   // run changes whenever the screen changes, so late timers can tell they are stale
function go(id) {
  run++; synth?.cancel(); show.stop(); previews.forEach(p => p.stop()); clearTimeout(idle); clearTimeout(auto);
  for (const m of document.querySelectorAll('main')) m.hidden = m.id !== id;
  if (id === 'home') { document.documentElement.lang = 'en'; drawHome(); heroOn(); } else { hero.pause(); document.documentElement.lang = lang; }
  scrollTo(0, 0);
}
function heroOn() { hero.play('car', image(BY_ID.ball)); if (calm) { setTimeout(() => hero.pause(), 1200); } }

/* ---------- home ---------- */
const OPTS = [
  ['mode', 'Mode', [['practice', 'Practice'], ['check', 'Check']], { practice: 'A miss brings a hint and another try. Only first touches count.', check: 'No hints and no right or wrong. The prize comes after five.' }],
  ['field', 'Pictures on the screen', [[2, '2'], [3, '3'], [4, '4']], { 2: 'A warm-up. The goal needs 3 or 4 pictures.' }],
  ['foils', 'The other pictures', [['easy', 'Different kinds'], ['hard', 'Same kind']], { easy: 'For example: ball, dog, shoe.', hard: 'For example: dog, cat, cow. This is harder.' }],
  ['voice', 'Who asks', [['app', 'The app'], ['me', 'I ask']], { me: 'Read the request at the bottom of the screen aloud.' }],
  ['phrase', 'Wording', [['same', 'Show me'], ['mix', 'Show me, find, touch']], {}],
  ['reward', 'Prize time', [['short', '6 seconds'], ['long', '12 seconds']], {}],
];
function drawHome() {
  $('#groups').replaceChildren(...GROUPS.map(g => {
    const b = el('button', { onclick() { groups = groups.includes(g.id) ? groups.filter(x => x !== g.id) : [...groups, g.id]; store.set('groups', groups); drawHome(); $(`#g-${g.id}`).focus({ preventScroll: true }); }, id: 'g-' + g.id }, picture(g.words[0]), el('b', { textContent: g.en }), el('small', { textContent: `${g.words.length} words` }));
    b.setAttribute('aria-pressed', groups.includes(g.id)); return b;
  }));
  $('#opts').replaceChildren(...OPTS.map(([k, name, vals, help]) => {
    const seg = el('div', { className: 'seg' }, ...vals.map(([v, t]) => { const b = el('button', { textContent: t, id: `o-${k}-${v}`, onclick() { opt[k] = v; store.set('opt', opt); drawHome(); $(`#o-${k}-${v}`).focus({ preventScroll: true }); } }); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', opt[k] === v); return b; }));
    seg.setAttribute('role', 'radiogroup'); seg.setAttribute('aria-label', name);
    return el('fieldset', {}, el('legend', { textContent: name }), seg, ...(help[opt[k]] ? [el('p', { textContent: help[opt[k]] })] : []));
  }));
  const off = !groups.length; for (const b of ['#go-es', '#go-en', '#look-es', '#look-en']) { $(b).disabled = off; $(b).style.opacity = off ? .5 : ''; }
  drawReport(); if (!calm) startMoving();
}
const LN = { es: 'Spanish', en: 'English' };
const setInfo = s => `${LN[s.lang]}, ${s.mode}, ${s.field} pictures${s.foils === 'hard' ? ', same kind' : ''}`;
const day = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const met = s => s.score >= GOAL && s.field >= 3;
const wordLists = l => ({ known: WORDS.filter(w => known(w.id, l)), work: WORDS.filter(w => seen(w.id, l).length && !known(w.id, l)) });
function drawReport() {
  const r = $('#report'); const used = ['es', 'en'].filter(l => WORDS.some(w => seen(w.id, l).length));
  $('#copy').hidden = $('#clear').hidden = !used.length;
  if (!used.length) return r.replaceChildren(el('p', { textContent: 'Each set of five shows up here with its first-touch score, then the words known and the words to keep working on.' }));
  r.replaceChildren(
    el('div', { className: 'sets' }, ...sets.slice(-10).reverse().map(s => el('div', { className: 'set' }, el('strong', { textContent: day(s.t) }), el('div', { className: 'pips' }, ...s.trials.map(x => el('i', { className: x.ok ? 'y' : '' }))), el('span', { textContent: setInfo(s) }), el('b', { className: met(s) ? 'met' : '', textContent: `${s.score} of ${SET}` })))),
    el('div', { className: 'cols' }, ...used.flatMap(l => { const w = wordLists(l), list = a => a.map(x => l === 'es' ? x.es : x.en).join(', ') || 'None yet';
      return [el('div', {}, el('h3', { textContent: `Knows in ${LN[l]}: ${w.known.length}` }), el('p', { textContent: list(w.known), lang: l })), el('div', {}, el('h3', { textContent: `Working on in ${LN[l]}: ${w.work.length}` }), el('p', { textContent: list(w.work), lang: l }))]; })));
}
const summary = () => [`Show me: receptive vocabulary summary, ${new Date().toLocaleDateString('en-US')}`, `Score = correct first touches without a hint, out of ${SET}. Known = at least 3 of the last 4 first touches correct.`, '',
  ...sets.map(s => `${new Date(s.t).toLocaleDateString('en-US')}: ${s.score} of ${SET} (${setInfo(s)}). ${s.trials.map(x => `${BY_ID[x.id]?.[s.lang] ?? x.id} ${x.ok ? '+' : '-'}`).join('; ')}`), '',
  ...['es', 'en'].flatMap(l => { const w = wordLists(l); return w.known.length + w.work.length ? [`${LN[l]} known (${w.known.length}): ${w.known.map(x => x[l]).join(', ') || 'none yet'}`, `${LN[l]} working on (${w.work.length}): ${w.work.map(x => x[l]).join(', ') || 'none'}`] : []; })].join('\n');
const msg = t => { $('#msg').textContent = t; clearTimeout(msg.t); msg.t = setTimeout(() => $('#msg').textContent = '', 5000); };

/* ---------- prize picker: four live previews ---------- */
let prize = 'car';
function openPrizes(l) {
  lang = l; Sound.on(); go('prizes'); $('#prize-q').textContent = tx().prize; say(tx().prize);
  const list = $('#prize-list'); list.replaceChildren();
  previews = ['car', 'drop', 'run', 'bubble'].map(k => {
    const cv = el('canvas'), b = el('button', { id: 'p-' + k, onclick() { prize = k; Sound.on(); startSet(); } }, cv, el('span', { textContent: tx()[k] })); list.append(b);
    const s = new Stage(cv, { mute: true }); s.play(k, image(BY_ID[k === 'car' ? 'teddy' : 'ball'])); if (calm) setTimeout(() => s.pause(), 1500); return s;
  });
}

/* ---------- choosing words ---------- */
// Everyday words come first: the first word of each group, then the second of each, and so on.
const pool = () => { const gs = GROUPS.filter(g => groups.includes(g.id)), out = []; for (let i = 0; i < 30; i++) for (const g of gs) if (g.words[i]) out.push(g.words[i]); return out; };
function chooseTargets() {
  const all = pool();
  if (opt.mode === 'check') return shuffle(all).sort((a, b) => seen(a.id).length - seen(b.id).length).slice(0, SET);
  const learning = all.filter(w => !known(w.id)), active = [...learning.filter(w => seen(w.id).length), ...learning.filter(w => !seen(w.id).length)].slice(0, 8);
  const missed = w => seen(w.id).at(-1) === 0 ? 1 : 0;   // a word just missed comes back in the next set
  const old = shuffle(all.filter(w => known(w.id))), review = old.slice(0, active.length ? 1 : SET);
  const picked = shuffle(active).sort((a, b) => missed(b) - missed(a)).slice(0, SET - review.length);
  return shuffle([...picked, ...review, ...old.slice(review.length)].slice(0, SET));
}
function chooseField(target) {
  const out = [target], fits = w => out.every(o => o.id !== w.id && !clash(o.id, w.id));
  const same = shuffle(WORDS.filter(w => w.group === target.group)), other = shuffle(WORDS.filter(w => !!w.action === !!target.action && w.group !== target.group));
  const take = (list, spread) => { for (const w of list) if (out.length < opt.field && fits(w) && (!spread || out.every(o => o.group !== w.group))) out.push(w); };
  if (opt.foils === 'hard' || target.action) take(same); else take(other, true);
  take(other); take(same); return out;
}

/* ---------- a set of five ---------- */
let set, trial, idle, auto, places = [];
function startSet() {
  let t = chooseTargets(); if (t.length < SET) t = Array.from({ length: SET }, (_, i) => t[i % t.length]);
  set = { targets: t, trials: [], i: 0 }; dots(); next();
}
const dots = () => document.querySelectorAll('#road i').forEach((d, i) => d.classList.toggle('on', i < set.trials.length));   // counts turns, not right answers
function next() {
  go('play'); const w = set.targets[set.i], me = run, others = chooseField(w).slice(1);
  if (places.length < 1 || places.n !== opt.field) { places = shuffle([...Array(opt.field).keys()]); places.n = opt.field; }   // every position gets used equally often
  const at = places.pop(), cards = shuffle(others); cards.splice(at, 0, w);
  const verb = opt.phrase === 'mix' ? pick(w.action ? tx().ask.slice(0, 2) : tx().ask) : tx().ask[0];
  trial = { w, cards, ask: `${verb} ${w.action ? tx().act(w) : tx().obj(w)}`, first: null, hinted: false, open: false, over: false };
  $('#ask').textContent = trial.ask; $('#assist').textContent = opt.mode === 'check' ? 'No response' : 'Give a hint';
  $('#field').replaceChildren(...cards.map((c, i) => { const b = el('button', { className: 'card', id: 'card-' + i, onclick: () => touch(i) }, picture(c)); b.setAttribute('aria-label', `Picture ${i + 1}`); return b; }));
  layout(); startMoving();
  setTimeout(() => me === run && request(), 450);
}
// Largest square cards that fit the space, whichever way the screen is turned.
function layout() {
  const f = $('#field'), n = f.children.length, gap = 16; f.style.maxWidth = ''; const W = f.clientWidth - 24, H = f.clientHeight - 48; let best = 0, cols = 1;
  for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c); s = Math.min((W - gap * (c - 1)) / c, (H - gap * (r - 1)) / r); if (s > best) { best = s; cols = c; } }
  best = Math.min(best, 420); f.style.maxWidth = cols * best + (cols - 1) * gap + 12 + 'px';
  for (const b of f.children) b.style.width = b.style.height = Math.floor(best) + 'px';
}
addEventListener('resize', () => { if (!$('#play').hidden) layout(); });
async function request() {
  const me = run, t = trial; clearTimeout(idle);
  await say(t.ask);                                    // touches count only once the whole request is over
  if (me !== run || t.over) return; t.open = true;
  idle = setTimeout(() => { if (me === run && !t.over) { t.asks = (t.asks || 0) + 1; if (t.asks >= 2 && opt.mode === 'practice') hint(); request(); } }, opt.voice === 'me' ? 15000 : 9000);
}
const card = i => $('#card-' + i), spot = () => trial.cards.indexOf(trial.w);
function hint() { trial.hinted = true; card(spot()).classList.add('glow'); }
function record(ok, picked) {
  const k = `${lang}:${trial.w.id}`; hist[k] = [...(hist[k] || []), ok ? 1 : 0].slice(-12); store.set('words', hist);
  set.trials.push({ id: trial.w.id, ok, picked });
}
async function touch(i) {
  const t = trial, me = run; if (!t.open || t.over || card(i).classList.contains('gone')) return;
  Sound.on(); const right = t.cards[i] === t.w, isFirst = t.first === null;
  if (isFirst) { t.first = right; record(right && !t.hinted, t.cards[i].id); }
  clearTimeout(idle);
  if (opt.mode === 'check') { t.over = true; Sound.note(.5); card(i).style.transform = 'scale(1.06)'; synth?.cancel(); await wait(700); return me === run && advance(); }
  if (right) {
    t.over = true; Sound.chime(); $('#field').querySelectorAll('.card').forEach((c, j) => { c.classList.remove('glow'); c.classList.add(j === i ? 'win' : 'gone'); });
    const alone = isFirst && !t.hinted; dots();
    await Promise.all([say(`${alone ? pick(tx().yes) : ''} ${cap(label(t.w))}.`.trim(), true), wait(1500)]);
    if (me === run) alone ? reward(t.w) : advance();     // the full prize is for answering without help
  } else {
    t.open = false; Sound.soft(); card(i).classList.add('gone'); hint();
    await say(`${tx().look} ${cap(label(t.w))}.`, true); await wait(350); if (me === run) request();
  }
}
function advance() {
  set.i++; dots();
  if (set.i < SET) return next();
  const s = { t: Date.now(), lang, mode: opt.mode, field: opt.field, foils: opt.foils, score: set.trials.filter(x => x.ok).length, trials: set.trials };
  sets = [...sets, s].slice(-200); store.set('sets', sets);
  // Every set ends with a prize, so a hard set still pays off.
  if (opt.mode === 'check') reward(BY_ID.ball, () => finish(s)); else if (!set.trials.at(-1).ok) reward(trial.w, () => finish(s)); else finish(s);
}
function reward(w, then = advance) {
  go('reward'); const me = run; let left = false; const leave = () => { if (!left && me === run) { left = true; then(); } };
  $('#cheer').textContent = opt.mode === 'check' ? pick(tx().yes) : cap(label(w)); $('#next').textContent = tx().next; $('#next').hidden = true; $('#next').onclick = leave;
  const sp = spriteOf(w); show.play(prize, sp); Sound.chime();
  if (w.action) { const spin = now => { if (me !== run) return; drawAction(sp, w.id, now / 1000); requestAnimationFrame(spin); }; requestAnimationFrame(spin); }
  setTimeout(() => { if (me === run) $('#next').hidden = false; }, 2500); auto = setTimeout(leave, opt.reward === 'long' ? 12000 : 6000);
}
function finish(s) {
  go('done'); $('#done-t').textContent = tx().done; $('#more').textContent = tx().again; say(tx().done, true);
  $('#dots').replaceChildren(...s.trials.map(x => el('div', { className: 'card' }, picture(BY_ID[x.id])))); startMoving();
  const miss = s.trials.filter(x => !x.ok).map(x => BY_ID[x.id][lang]);
  $('#note').replaceChildren(el('b', { textContent: `${s.score} of ${SET} on the first touch${met(s) ? ': goal met in this set' : ''}` }), miss.length ? `Practice again: ${miss.join(', ')}` : 'No misses.');
}

/* ---------- look and listen: no questions, just names ---------- */
function openLook(l, id = groups[0]) {
  lang = l; Sound.on(); go('look'); const list = GROUPS.filter(g => groups.includes(g.id));
  $('#tabs').replaceChildren(...list.map(g => { const b = el('button', { textContent: g[l], onclick: () => openLook(l, g.id) }); b.setAttribute('aria-pressed', g.id === id); return b; }));
  $('#look-grid').replaceChildren(...GROUPS.find(g => g.id === id).words.map(w => { const b = el('button', { className: 'card', onclick() { document.querySelectorAll('#look-grid .win').forEach(x => x.classList.remove('win')); b.classList.add('win'); Sound.pop(); say(cap(label(w)), true); } }, picture(w)); b.setAttribute('aria-label', label(w)); return b; }));
  startMoving();
}

/* ---------- wiring ---------- */
$('#go-es').onclick = () => openPrizes('es'); $('#go-en').onclick = () => openPrizes('en');
$('#look-es').onclick = () => openLook('es'); $('#look-en').onclick = () => openLook('en');
$('#all').onclick = () => { groups = GROUPS.map(g => g.id); store.set('groups', groups); drawHome(); };
$('#none').onclick = () => { groups = []; store.set('groups', groups); drawHome(); };
document.querySelectorAll('.back, #home-btn').forEach(b => b.onclick = () => go('home'));
$('#more').onclick = () => openPrizes(lang);
$('#again').onclick = () => { if (!trial.over) { Sound.on(); say(trial.ask, true); } };
$('#assist').onclick = () => { if (trial.over || !trial.open) return; if (opt.mode === 'check') { trial.over = true; record(false, null); advance(); } else hint(); };
$('#copy').onclick = async () => { try { await navigator.clipboard.writeText(summary()); msg('Copied. Paste it into your notes.'); } catch { msg('Copying is blocked in this browser.'); } };
$('#clear').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { hist = {}; sets = []; store.set('words', hist); store.set('sets', sets); delete b.dataset.sure; b.textContent = 'Erase progress'; drawReport(); } else { b.dataset.sure = 1; b.textContent = 'Tap again to erase everything'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Erase progress'; }, 4000); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) synth?.cancel(); });
go('home');
}
