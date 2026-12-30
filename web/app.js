'use strict';
{
/* ---------- small helpers ---------- */
const app = document.getElementById('app');
const WORDS = {};
for (const t of TOPICS) for (const [id, es, en] of t.words) WORDS[id] = { id, es, en, topic: t.id };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pic = id => `<svg class="pic" viewBox="0 0 32 32" aria-hidden="true">${ART[id]}</svg>`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- saved progress: stays on this device ---------- */
const KEY = 'lolo-v1';
const fresh = () => ({ stars: {}, words: {}, stories: {}, days: [], opt: { en: true, slow: true, hints: true, fx: true }, heard: {} });
let S = fresh();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) S = { ...S, ...o, opt: { ...S.opt, ...o.opt } }; } catch (e) { /* start fresh */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* still playable */ } };
// Days played only ever go up. A missed day costs nothing and is never mentioned.
const dayKey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const playedToday = () => { const k = dayKey(new Date()); if (S.days.includes(k)) return false; S.days.push(k); save(); return true; };
const dayLine = first => first ? `<p class="day">${S.days.length === 1 ? 'Your first day with Lolo!' : `You have played on ${S.days.length} days!`}</p>` : '';
function week() { // this week from Monday, with a star on each day played
  const now = new Date(), day = (now.getDay() + 6) % 7;
  return `<div class="week"><b>${S.days.length ? `${S.days.length} ${S.days.length === 1 ? 'day' : 'days'} with Lolo` : 'Play a game to get your first day star'}</b><div>${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((n, i) => {
    const on = S.days.includes(dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - day + i)));
    return `<span class="${i === day ? 'today' : ''}">${on ? starSvg(1) : `<i>${n}</i>`}</span>`; }).join('')}</div></div>`;
}
const known = id => (S.words[id]?.r || 0) > 0;
const mark = (id, right) => { const w = S.words[id] ||= { r: 0, w: 0 }; right ? w.r++ : w.w++; save(); };

/* ---------- voice: the browser speaks with the device's own voices ---------- */
const synth = window.speechSynthesis;
function browserVoice(lang) {
  const vs = synth ? synth.getVoices() : [];
  const want = lang === 'es' ? ['es-MX', 'es-US', 'es-419', 'es'] : ['en-US', 'en'];
  for (const w of want) { const v = vs.find(v => v.lang.replace('_', '-').startsWith(w)); if (v) return v; }
}
if (synth) synth.getVoices();
let spoken = null; // settles when the newest line has been said
let saying;        // keeps that line in memory, because Chrome can forget to report its end otherwise
// Waits at least this long, and until Lolo has finished talking. Voices on phones can start a second late.
const said = ms => Promise.all([wait(ms), spoken]);
function speak(text, lang = 'es', { slow = false, queue = false } = {}) {
  const rate = lang === 'es' ? (slow ? 0.5 : S.opt.slow ? 0.75 : 0.95) : 0.95;
  try {
    if (!synth) return;
    if (!queue && (synth.speaking || synth.pending)) synth.cancel();
    const u = new SpeechSynthesisUtterance(text), v = browserVoice(lang);
    u.lang = lang === 'es' ? 'es-MX' : 'en-US'; if (v) u.voice = v; u.rate = rate;
    spoken = !synth.getVoices().length ? null : new Promise(done => { // some browsers never say when a line ends, so don't wait forever
      u.onend = u.onerror = done; setTimeout(done, (queue ? 6000 : 3500) + text.length * 130 / rate);
    });
    saying = u; synth.speak(u);
  } catch (e) { /* the word is always on screen too */ }
}
const hush = () => { try { synth?.cancel(); } catch (e) { /* nothing playing */ } };
const voiceState = () => !!browserVoice('es');
// Spoken English help, for children who cannot read. Each hint plays the first two times only.
function hint(id, text) {
  if (!S.opt.hints || (S.heard[id] || 0) >= 2) return false;
  S.heard[id] = (S.heard[id] || 0) + 1; save(); speak(text, 'en'); return true;
}

/* ---------- sound effects ---------- */
let ac;
function tone(f, at = 0, len = .16, type = 'sine', vol = .16, to) {
  if (!S.opt.fx) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  } catch (e) { /* silent */ }
}
const fx = {
  yes() { tone(660); tone(880, .1, .22); }, no() { tone(240, 0, .16, 'triangle', .1, 190); },
  pop() { tone(420, 0, .1, 'sine', .22, 1100); }, tap() { tone(520, 0, .06, 'sine', .08); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .13, .3, 'triangle')); },
};

/* ---------- drawings made for this app ---------- */
const lolo = (cls = '') => {
  const gill = (x, y, r, l) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0Q${l / 2} -7 ${l} 0" stroke="#d81e6a" stroke-width="11" stroke-linecap="round" fill="none"/>${[.3, .52, .74, .94].map(p => `<path d="M${l * p} -3l7 -13M${l * p} -2l8 11" stroke="#ff5c98" stroke-width="6" stroke-linecap="round"/>`).join('')}</g>`;
  const side = gill(58, 84, 208, 50) + gill(50, 104, 180, 52) + gill(58, 124, 154, 44);
  return `<svg class="lolo ${cls}" viewBox="0 0 240 230" role="img" aria-label="Lolo the axolotl"><g class="body">
  <path d="M150 196c44 14 66-8 58-44-20 4-18 22-50 20z" fill="#ff7fab"/>${side}<g transform="matrix(-1 0 0 1 240 0)">${side}</g>
  <ellipse cx="120" cy="184" rx="47" ry="44" fill="#ff9dbd"/><ellipse cx="120" cy="192" rx="29" ry="32" fill="#ffd3e0"/>
  <path d="M80 168q-22 8-26 26M160 168q22 8 26 26" stroke="#ff9dbd" stroke-width="17" stroke-linecap="round" fill="none"/>
  <ellipse cx="120" cy="103" rx="76" ry="57" fill="#ffb0cb"/><ellipse cx="100" cy="66" rx="26" ry="8" fill="#ffd3e0" transform="rotate(-10 100 66)"/>
  <circle cx="79" cy="102" r="12" fill="#2b1a2e"/><circle cx="161" cy="102" r="12" fill="#2b1a2e"/><circle cx="83" cy="97" r="4.500" fill="#fff"/><circle cx="165" cy="97" r="4.500" fill="#fff"/>
  <g class="lid"><ellipse cx="79" cy="102" rx="14" ry="14" fill="#ffb0cb"/><ellipse cx="161" cy="102" rx="14" ry="14" fill="#ffb0cb"/></g>
  <ellipse cx="62" cy="122" rx="11" ry="7" fill="#ff7fab"/><ellipse cx="178" cy="122" rx="11" ry="7" fill="#ff7fab"/>
  <path d="M97 118q23 26 46 0z" fill="#8c1447" stroke="#8c1447" stroke-width="5" stroke-linejoin="round"/><path d="M110 127q10 7 20 0q-10 -6 -20 0z" fill="#ff7fab"/>
  </g></svg>`;
};
const starSvg = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.400l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.9z" fill="${on ? '#ffd21f' : 'rgba(0,45,55,.28)'}" stroke="${on ? '#b86a00' : 'none'}" stroke-width="1.300" stroke-linejoin="round"/></svg>`;
const spk = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="#fff"/><path d="M16 8.500q3 3.500 0 7M18.500 6q5.500 6 0 12" stroke="#fff" stroke-width="2.200" fill="none" stroke-linecap="round"/></svg>`;
const arrow = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const flags = () => { // papel picado banner
  const c = ['#d81e6a', '#0b8a97', '#fff', '#e8432e', '#6b3fa0', '#fff'], n = 6, w = 400 / n;
  return `<svg class="flags" viewBox="0 0 400 74" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6Q200 22 400 6" stroke="#7a1140" stroke-width="2.500" fill="none"/>${c.map((f, i) => {
    const x = i * w + 5, y = 8 + 6 * Math.sin((i + .5) / n * Math.PI), h = w - 10, s = h / 6;
    const edge = Array.from({ length: 6 }, (_, k) => `q${-s / 2} 10 ${-s} 0`).join('');
    return `<path fill-rule="evenodd" fill="${f}" d="M${x} ${y}h${h}v42${edge}zM${x + h / 2} ${y + 9}l5 9 -5 9 -5 -9zM${x + 12} ${y + 15}l3.500 5 -3.500 5 -3.500 -5zM${x + h - 12} ${y + 15}l3.500 5 -3.500 5 -3.500 -5zM${x + h / 2 - 12} ${y + 34}a3 3 0 1 0 .1 0zM${x + h / 2 + 12} ${y + 34}a3 3 0 1 0 .1 0z"/>`; }).join('')}</svg>`;
};
const MIC = '<rect x="9" y="3" width="6" height="11" rx="3" fill="#fff"/><path d="M6 11.5a6 6 0 0 0 12 0M12 17.5V21M9 21h6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>';
const STEP_ART = {
  meet: t => pic(t.words[0][0]),
  listen: () => `<svg class="pic" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#d81e6a"/><svg x="6" y="6" width="20" height="20" viewBox="0 0 24 24">${spk.replace(/<\/?svg[^>]*>/g, '')}</svg></svg>`,
  match: t => `<svg class="pic" viewBox="0 0 32 32"><rect x="3" y="5" width="15" height="21" rx="4" fill="#d81e6a" transform="rotate(-10 10 15)"/><rect x="13" y="6" width="16" height="22" rx="4" fill="#ffe6a6" stroke="#ffb21a" stroke-width="1.500" transform="rotate(7 21 17)"/><svg x="15" y="11" width="12" height="12" viewBox="0 0 32 32">${ART[t.words[1][0]]}</svg></svg>`,
  pop: t => `<svg class="pic" viewBox="0 0 32 32"><circle cx="13" cy="19" r="11" fill="#bdeef7" stroke="#0b8a97" stroke-width="1.500"/><svg x="6.500" y="12.500" width="13" height="13" viewBox="0 0 32 32">${ART[t.words[2][0]]}</svg><circle cx="26" cy="9" r="4.500" fill="#bdeef7" stroke="#0b8a97" stroke-width="1.300"/><circle cx="19" cy="4" r="2.300" fill="#bdeef7" stroke="#0b8a97" stroke-width="1.100"/></svg>`,
};
STEP_ART.build = () => `<svg class="pic" viewBox="0 0 32 32"><rect x="2" y="5" width="13" height="9" rx="3" fill="#ffb21a"/><rect x="17" y="5" width="13" height="9" rx="3" fill="#0b8a97"/><rect x="2" y="18" width="18" height="9" rx="3" fill="#d81e6a"/><rect x="22" y="18" width="8" height="9" rx="3" fill="none" stroke="#7a8a8f" stroke-width="1.5" stroke-dasharray="2.5 2"/></svg>`;
STEP_ART.talk = () => `<svg class="pic" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#6b3fa0"/><svg x="6" y="6" width="20" height="20" viewBox="0 0 24 24">${MIC}</svg></svg>`;
// The speaking game needs a microphone, which browsers allow only on secure pages.
const canTalk = location.protocol.startsWith('http') && window.top === window && !!navigator.mediaDevices?.getUserMedia && !!window.WebAssembly;
const STEPS = [['meet', 'Meet'], ['listen', 'Listen'], ['match', 'Match'], ['pop', 'Pop'], ['build', 'Build'], ...(canTalk ? [['talk', 'Speak']] : [])];

/* ---------- screens ---------- */
let turn = 0;          // goes up on every screen change, so old timers know to stop
let stale = false;     // a newer version has arrived and is waiting for the home screen
let back = null;       // what the back button does here; null means there is nowhere to go back to
function show(html, onBack) {
  if (onBack && !history.state?.inside) try { history.pushState({ inside: true }, ''); } catch (e) { /* the on-screen button still works */ }
  turn++; back = onBack; hush(); document.getElementById('confetti').innerHTML = ''; app.innerHTML = html;
  const b = app.querySelector('[data-back]'); if (b) b.onclick = () => { fx.tap(); back(); };
  return turn;
}
addEventListener('popstate', () => { if (back) back(); }); // the phone's or browser's own back button
window.loloBack = () => { if (!back) return false; back(); return true; };
const $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const bar = inner => `<div class="bar"><button class="round" data-back aria-label="Back">${arrow}</button>${inner}</div>`;
const progress = () => bar(`<div class="progress"><i style="width:0"></i></div>`);
const setProgress = p => { $('.progress i').style.width = p * 100 + '%'; };
const sayBox = () => `<button class="say" id="say" aria-label="Hear it again"><span class="spk">${spk}</span><span><b></b></span></button>`;
let sayTaps = 0;
// The English is left out here on purpose: in the games the child should think in Spanish.
function setSay(w, talk = true) {
  const s = $('#say'); sayTaps = 0;
  s.querySelector('b').textContent = w.es;
  const go = slow => { speak(w.es, 'es', { slow }); s.classList.remove('talk'); void s.offsetWidth; s.classList.add('talk'); };
  s.onclick = () => go(++sayTaps % 2 === 0); // every second tap is extra slow
  if (talk) go(false);
}

function home() {
  if (stale) return location.reload();
  show(`<div class="screen home"><div class="sky">${flags()}<h1>Axolotalk</h1><p class="tag">¡Hola! Play with Lolo in Spanish</p>
    <button class="grown-btn" id="grown">Grown-ups</button>${lolo()}
    <svg class="wave" viewBox="0 0 400 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 18q25-18 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v28H0z" fill="#5fd0d6"/><path d="M-20 30q25-16 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0v20H-20z" fill="#0b8a97"/></svg></div>
    ${week()}<div class="topics">${Object.keys(LEVELS).map(l => `<h2>${LEVELS[l]}</h2>${TOPICS.map((t, i) => t.level != l ? '' : `<button class="topic" data-t="${i}" style="--c:${t.color}"><span class="pad">${pic(t.words[t.id === 'numbers' ? 2 : 0][0])}</span><b>${t.es}</b>${S.opt.en ? `<span>${t.en}</span>` : ''}<span class="stars" aria-label="${Object.keys(S.stars[t.id] || {}).length} of ${STEPS.length} stars">${STEPS.map(([k]) => starSvg(S.stars[t.id]?.[k])).join('')}</span></button>`).join('')}${STORIES.map((t, i) => t.level != l ? '' : `<button class="tale" data-s="${i}" style="--c:${t.color}"><span class="pad">${pic(t.cover)}</span><b>${t.es}</b>${S.opt.en ? `<span>${t.en}</span>` : ''}<span class="stars" aria-label="${S.stories[t.id] ? 'finished' : 'new'}">${starSvg(S.stories[t.id])}</span></button>`).join('')}`).join('')}</div></div>
    <div class="dock"><button class="big" id="mix">Mix it up</button>${canTalk ? `<button class="big speak-btn" id="speak"><svg viewBox="0 0 24 24" aria-hidden="true">${MIC}</svg>Speak</button>` : ''}<button class="big white" id="album">My words</button></div>`, null);
  $$('.topic').forEach(b => b.onclick = () => { fx.tap(); topic(TOPICS[b.dataset.t]); });
  $$('.tale').forEach(b => b.onclick = () => { fx.tap(); story(STORIES[b.dataset.s]); });
  $('#mix').onclick = mix; if (canTalk) $('#speak').onclick = () => { fx.tap(); talkMix(); }; $('#album').onclick = album; $('#grown').onclick = () => gate();
  $('.sky .lolo').onclick = e => { speak('¡Hola! Me llamo Lolo.'); cheer(e.currentTarget); };
}
function cheer(el) { if (!el) return; el.classList.remove('cheer'); void el.getBoundingClientRect(); el.classList.add('cheer'); }

function topic(t) {

  const got = S.stars[t.id] || {}, next = STEPS.find(([k]) => !got[k])?.[0];
  show(`<div class="screen menu" style="--c:${t.color}">${bar(`<h2>${t.es}</h2>`)}<div class="steps n${STEPS.length}">${STEPS.map(([k, n]) => `<button class="step ${k === next ? 'next' : ''}" data-k="${k}"><span class="art">${STEP_ART[k](t)}</span><b>${n}</b><span class="star">${starSvg(got[k])}</span></button>`).join('')}</div>${lolo()}</div>`, home);
  speak(t.es);
  $$('.step').forEach(b => b.onclick = () => { fx.tap(); play(b.dataset.k, t); });
}
const play = (k, t) => ({ meet, listen, match, pop, build, talk })[k](t);

function finish(t, k, again = mix) {
  const newDay = playedToday();
  if (t) { (S.stars[t.id] ||= {})[k] = 1; save(); }
  const nextStep = t && STEPS.find(([s]) => !S.stars[t.id][s])?.[0];
  const all = t && !nextStep;
  show(`<div class="screen done"><h2>¡Muy bien!</h2><p>${all ? 'You earned every star here!' : t ? 'You earned a star!' : 'Great remembering!'}</p>${dayLine(newDay)}${lolo('cheer')}
    <div class="stars">${t ? STEPS.map(([s]) => starSvg(S.stars[t.id][s])).join('') : starSvg(1).repeat(3)}</div>
    <div class="row"><button class="big white" id="again">Again</button><button class="big pink" id="on">${nextStep ? 'Next game' : 'More'}</button></div></div>`, () => t ? topic(t) : home());
  fx.win(); speak('¡Muy bien!'); confetti();
  $('#again').onclick = () => t ? play(k, t) : again();
  $('#on').onclick = () => nextStep ? play(nextStep, t) : home();
}
function confetti() {
  if (calm) return;
  const c = document.getElementById('confetti'), cols = ['#d81e6a', '#0b8a97', '#fff', '#6b3fa0', '#e8432e'];
  c.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-duration:${1.600 + Math.random() * 1.800}s;animation-delay:${Math.random() * .5}s"></i>`).join('');
  setTimeout(() => { c.innerHTML = ''; }, 4200);
}

/* 1. Meet: picture cards */
function meet(t) {
  let i = 0, taps = 0; const ws = t.words.map(w => WORDS[w[0]]);
  show(`<div class="screen play learn">${progress()}<button class="card" id="card"></button><div class="row"><button class="big white" id="prev">Back</button><button class="big" id="next">Next</button></div></div>`, () => topic(t));
  const say = (slow, queue) => { const c = $('#card'); speak(ws[i].es, 'es', { slow, queue }); c.classList.remove('talk'); void c.offsetWidth; c.classList.add('talk'); };
  const draw = () => {
    const w = ws[i]; taps = 0;
    $('#card').innerHTML = `<span class="art">${pic(w.id)}</span><b>${w.es}</b>${S.opt.en ? `<small>${w.en}</small>` : ''}<span class="spk">${spk}</span>`;
    $('#prev').style.visibility = i ? '' : 'hidden'; setProgress((i + 1) / ws.length);
    say(false, i === 0 && hint('meet', 'Listen, and say it out loud!'));
  };
  $('#card').onclick = () => say(++taps % 2 === 0);
  $('#prev').onclick = () => { if (i) { i--; draw(); } };
  $('#next').onclick = () => { fx.tap(); if (++i < ws.length) draw(); else finish(t, 'meet'); };
  draw();
}

/* 2. Listen: hear a word, tap its picture. Starts with 2 pictures and grows to 4. */
function listen(t) { quiz(shuffle(t.words.map(w => w[0])), t.words.map(w => w[0]), () => topic(t), () => finish(t, 'listen')); }
function mix() { // review: words the child has met, trickiest first
  fx.tap();
  let pool = Object.keys(S.words).filter(id => WORDS[id]);
  if (pool.length < 6) pool = [...new Set([...pool, ...TOPICS[0].words.map(w => w[0])])];
  const score = id => { const w = S.words[id] || { r: 0, w: 0 }; return w.r - 2 * w.w + Math.random() * 2; };
  quiz(shuffle([...pool].sort((a, b) => score(a) - score(b)).slice(0, 8)), pool, home, () => finish(null));
}
function quiz(order, pool, onBack, onEnd) {
  const me = show(`<div class="screen play">${progress()}${sayBox()}<div class="answers"></div>${lolo('helper')}</div>`, onBack);
  let q = 0;
  const ask = () => {
    const id = order[q], n = q < 2 ? 2 : q < 4 ? 3 : 4, box = $('.answers');
    const opts = shuffle([id, ...shuffle(pool.filter(x => x !== id)).slice(0, n - 1)]);
    box.className = 'answers n' + opts.length;
    box.innerHTML = opts.map(o => `<button class="ans" data-id="${o}" aria-label="picture">${pic(o)}</button>`).join('');
    const helped = q === 0 && hint('listen', 'Listen, then tap the picture!');
    setSay(WORDS[id], !helped); if (helped) speak(WORDS[id].es, 'es', { queue: true });
    let misses = 0, over = false;
    $$('.ans').forEach(b => b.onclick = async () => {
      if (over) return;
      if (b.dataset.id === id) {
        over = true; b.classList.add('yes'); fx.yes(); cheer($('.lolo')); mark(id, misses === 0);
        speak(WORDS[id].es, 'es', { queue: true }); setProgress((q + 1) / order.length);
        await said(1700); if (me !== turn) return;
        if (++q < order.length) ask(); else onEnd();
      } else { // gently name what was tapped, then repeat the question
        if (b.classList.contains('no')) return;
        misses++; b.classList.add('no'); fx.no(); speak(WORDS[b.dataset.id].es);
        await said(1500); if (me !== turn || over) return;
        speak(WORDS[id].es); $$('.ans').find(x => x.dataset.id === id).classList.add('hint');
      }
    });
  };
  ask();
}

/* 3. Match: turn over cards to pair each spoken word with its picture */
function match(t) {
  const ids = shuffle(t.words.map(w => w[0])), rounds = [ids.slice(0, 3), ids.slice(3)];
  const me = show(`<div class="screen play">${progress()}<div class="cards"></div></div>`, () => topic(t));
  let r = 0, found = 0;
  hint('match', 'Find the word and the picture that go together!');
  const deal = () => {
    const cards = shuffle(rounds[r].flatMap(id => [[id, 'p'], [id, 's']]));
    $('.cards').innerHTML = cards.map(([id, k]) => `<button class="mc" data-id="${id}" data-k="${k}" aria-label="card"><svg class="back" viewBox="0 0 60 60"><path fill="#ff7fab" d="M30 4l9 17 17 9-17 9-9 17-9-17-17-9 17-9z"/><circle cx="30" cy="30" r="7" fill="#ffd21f"/></svg><span class="face">${k === 'p' ? pic(id) : `<span class="ico">${spk}</span><b>${WORDS[id].es}</b>`}</span></button>`).join('');
    let first = null, busy = false;
    $$('.mc').forEach(c => c.onclick = async () => {
      if (c.dataset.k === 's' && c.classList.contains('open')) speak(WORDS[c.dataset.id].es);
      if (busy || c.classList.contains('open')) return;
      c.classList.add('open'); fx.tap(); if (c.dataset.k === 's') speak(WORDS[c.dataset.id].es);
      if (!first) { first = c; return; }
      const a = first; first = null;
      if (a.dataset.id === c.dataset.id) {
        [a, c].forEach(x => x.classList.add('done', 'now')); fx.yes(); found++; setProgress(found / 6); mark(c.dataset.id, true);
        speak(WORDS[c.dataset.id].es, 'es', { queue: c.dataset.k === 's' });
        if (found % 3) return;
        await said(1800); if (me !== turn) return;
        if (++r < 2) deal(); else finish(t, 'match');
      } else {
        busy = true; await said(1700); if (me !== turn) return;
        [a, c].forEach(x => x.classList.remove('open')); busy = false;
      }
    });
  };
  deal();
}

/* 4. Pop: find both bubbles that show the word */
function pop(t) {
  const ids = t.words.map(w => w[0]), order = shuffle(ids);
  const me = show(`<div class="screen play">${progress()}${sayBox()}<div class="sea"></div></div>`, () => topic(t));
  const sea = $('.sea'); let q = 0, bubs = [], last = 0;
  const ask = () => {
    const id = order[q], W = sea.clientWidth, H = sea.clientHeight, size = Math.min(142, W * .31, H * .29);
    const show6 = shuffle([id, id, ...shuffle(ids.filter(x => x !== id)).slice(0, 4)]);
    sea.innerHTML = show6.map(o => `<button class="bub" data-id="${o}" aria-label="bubble" style="width:${size}px;height:${size}px">${pic(o)}</button>`).join('');
    const cw = W / 2, ch = H / 3;
    bubs = $$('.bub').map((el, i) => { const a = Math.random() * 6.28, v = calm ? 0 : 22 + q * 3;
      return { el, size, x: (i % 2) * cw + (cw - size) * (.25 + Math.random() * .5), y: Math.floor(i / 2) * ch + (ch - size) * .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v }; });
    bubs.forEach(place);
    const helped = q === 0 && hint('pop', 'Pop the two bubbles that match the word!');
    setSay(WORDS[id], !helped); if (helped) speak(WORDS[id].es, 'es', { queue: true });
    let left = 2, misses = 0;
    bubs.forEach(b => b.el.onpointerdown = b.el.onclick = async () => {
      if (b.gone || !left) return;
      if (b.el.dataset.id === id) {
        b.gone = true; b.el.classList.add('pop'); fx.pop(); left--;
        if (left) return;
        fx.yes(); mark(id, misses === 0); speak(WORDS[id].es); setProgress((q + 1) / order.length);
        await said(1300); if (me !== turn) return;
        if (++q < order.length) ask(); else finish(t, 'pop');
      } else {
        if (b.el.classList.contains('dim')) return;
        misses++; b.el.classList.add('dim'); fx.no(); speak(WORDS[b.el.dataset.id].es);
        await said(1500); if (me !== turn || !left) return;
        speak(WORDS[id].es); if (misses > 1) bubs.forEach(x => x.el.dataset.id === id && x.el.classList.add('hint'));
      }
    });
  };
  const place = b => { b.el.style.transform = `translate(${b.x}px,${b.y}px)`; };
  const step = now => {
    if (me !== turn) return;
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    const W = sea.clientWidth, H = sea.clientHeight, live = bubs.filter(b => !b.gone);
    for (const b of live) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < 4) { b.x = 4; b.vx = Math.abs(b.vx); } if (b.x > W - b.size - 4) { b.x = W - b.size - 4; b.vx = -Math.abs(b.vx); }
      if (b.y < 4) { b.y = 4; b.vy = Math.abs(b.vy); } if (b.y > H - b.size - 4) { b.y = H - b.size - 4; b.vy = -Math.abs(b.vy); }
    }
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { // bubbles bounce off each other
      const a = live[i], b = live[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, over = a.size - d;
      if (over > 0) {
        const nx = dx / d, ny = dy / d, rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        a.x -= nx * over / 2; a.y -= ny * over / 2; b.x += nx * over / 2; b.y += ny * over / 2;
        if (rel < 0) { a.vx += rel * nx; a.vy += rel * ny; b.vx -= rel * nx; b.vy -= rel * ny; }
      }
    }
    live.forEach(place); requestAnimationFrame(step);
  };
  ask(); if (!calm) requestAnimationFrame(step);
}

/* 5. Build: put the words of a short sentence in order. Every tile says its word, so non-readers can play. */
function build(t) {
  const me = show(`<div class="screen play">${progress()}<div class="line"></div></div>`, () => topic(t));
  const bare = s => s.replace(/[.,¡!¿?]/g, '').toLowerCase().split(' ');
  let q = 0;
  const ask = () => {
    const [art, es, en] = t.say[q], want = bare(es);
    const extra = q < 2 ? [] : shuffle([...new Set(t.say.flatMap(x => bare(x[1])))].filter(w => !want.includes(w))).slice(0, 1);
    $('.line').innerHTML = `<button class="scene" aria-label="Hear the sentence"><span class="art">${pic(art)}</span><span class="spk">${spk}</span></button>
      <p class="en">${S.opt.en ? en : ''}</p><div class="slots">${want.map(() => '<button class="slot" aria-label="empty space"></button>').join('')}</div>
      <div class="tiles">${shuffle([...want, ...extra]).map(w => `<button class="tile">${w}</button>`).join('')}</div>`;
    let taps = 0, over = false; const placed = want.map(() => null), slots = $$('.slot');
    $('.scene').onclick = () => speak(es, 'es', { slow: ++taps % 2 === 0 });
    const draw = () => slots.forEach((s, i) => { s.textContent = placed[i]?.textContent || ''; s.classList.toggle('full', !!placed[i]); });
    const lift = i => { placed[i].classList.remove('used'); placed[i] = null; };
    slots.forEach((s, i) => s.onclick = () => { if (!over && placed[i]) { lift(i); fx.tap(); draw(); } });
    $$('.tile').forEach(b => b.onclick = async () => {
      const i = placed.indexOf(null); if (over || i < 0 || b.classList.contains('used')) return;
      placed[i] = b; b.classList.add('used'); fx.tap(); speak(b.textContent); draw();
      if (placed.includes(null)) return;
      over = true; await said(700); if (me !== turn) return;
      const wrong = want.map((w, k) => placed[k].textContent !== w);
      if (!wrong.includes(true)) {
        fx.yes(); slots.forEach(s => s.classList.add('yes')); $('.en').textContent = es; speak(es); setProgress((q + 1) / t.say.length);
        await said(2600); if (me !== turn) return;
        if (++q < t.say.length) ask(); else finish(t, 'build');
      } else { // keep the words that are right and hand back the rest
        fx.no(); slots.forEach((s, k) => s.classList.toggle('no', wrong[k]));
        await wait(700); if (me !== turn) return;
        wrong.forEach((w, k) => w && lift(k)); slots.forEach(s => s.classList.remove('no')); draw(); speak(es); over = false;
      }
    });
    const helped = q === 0 && hint('build', 'Listen, then tap the words in order!');
    speak(es, 'es', { queue: helped });
  };
  ask();
}

/* 6. Speak: the child says a word and the device checks it. The recognizer (Vosk) runs here on the device,
   so a child's voice is never sent or saved. */
let engine = null;
function startEngine() {
  return engine ||= (async () => {
    if (!window.Vosk) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'speech/vosk.js'; s.onload = ok; s.onerror = () => no(new Error('download')); document.head.append(s); });
    return await Promise.race([Vosk.createModel(new URL('speech/es-0.42.tar.gz', location.href).href, -1), wait(300000).then(() => { throw new Error('download'); })]);
  })().catch(e => { engine = null; throw e; });
}
let micCtx;
const AFTER_MIC = 1200; // in case a phone still goes quiet after listening, talk only once that has passed
async function hear(id, ids, onLevel, isOver) {
  micCtx ||= new (window.AudioContext || window.webkitAudioContext)(); // made during the tap, as iPhones require
  const resumed = micCtx.resume(), session = navigator.audioSession;
  if (session) session.type = 'play-and-record';
  let stream, node, src, rec;
  try {
    // All voice clean-up stays off. With any of it on, Android goes into phone call mode, and leaving that mode when
    // the microphone closes mutes the sound for about a second. Nothing plays while the app listens, so there is no echo to remove.
    stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const model = await startEngine();
    await Promise.race([resumed, wait(4000).then(() => { throw new Error('sound'); })]); // some browsers never answer
    const noun = x => WORDS[x].es.split(' ').pop();
    rec = new model.KaldiRecognizer(micCtx.sampleRate, JSON.stringify([...new Set(ids.flatMap(x => [WORDS[x].es, noun(x)])), '[unk]']));
    return await new Promise(done => {
      let seen = 0, loudest = .06, gain = 1; const has = s => (s || '').split(' ').includes(noun(id));
      // The first guesses can be wrong ("el agua" starts out as "helado"), so a guess counts once it has held for half a second.
      rec.on('partialresult', m => { seen = has(m.result.partial) ? seen + 4096 / micCtx.sampleRate : 0; if (seen >= .5) done(true); });
      rec.on('result', m => { if (has(m.result.text)) done(true); });
      node = micCtx.createScriptProcessor(4096, 1, 1); src = micCtx.createMediaStreamSource(stream);
      node.onaudioprocess = e => {
        if (isOver()) return done(false);
        // Make a quiet child louder, up to 8 times, since the browser's own volume boost is off.
        const d = e.inputBuffer.getChannelData(0); let peak = 0, sum = 0; for (const x of d) peak = Math.max(peak, Math.abs(x));
        loudest = Math.max(peak, loudest * .98, .06);
        const to = Math.max(1, .5 / loudest), from = Math.min(gain, to); gain = to;
        for (let i = 0; i < d.length; i++) { d[i] *= from + (to - from) * i / d.length; sum += d[i] * d[i]; }
        onLevel(Math.min(1, Math.sqrt(sum / d.length) * 5));
        try { rec.acceptWaveform(e.inputBuffer); } catch (err) { /* skip this slice */ }
      };
      src.connect(node); node.connect(micCtx.destination);
      setTimeout(() => { try { rec.retrieveFinalResult(); } catch (err) { /* already finished */ } }, 5000);
      setTimeout(() => done(false), 6200);
    });
  } finally { // let go of the microphone straight away
    if (node) { node.onaudioprocess = null; node.disconnect(); src.disconnect(); }
    stream?.getTracks().forEach(x => x.stop());
    try { rec?.remove(); } catch (e) { /* gone */ }
    if (session) session.type = 'auto';
  }
}
// From the home screen: six words the child has met, or the first topic for a new child.
function talkMix() {
  const met = shuffle(Object.keys(S.words).filter(id => WORDS[id])), first = TOPICS[0].words.map(w => w[0]);
  talk({ words: [...new Set([...met, ...first])].slice(0, 6).map(id => [id]) });
}
const leaveTalk = t => t.id ? topic(t) : home();
function talk(t) {
  if (!S.opt.talk) return talkSetup(t);
  const ids = t.words.map(w => w[0]), order = shuffle(ids);
  const me = show(`<div class="screen play">${progress()}${sayBox()}<div class="speak"><span class="art"></span><button class="mic" aria-label="Tap and say it"><svg viewBox="0 0 24 24">${MIC}</svg></button><p class="tip"></p></div>${lolo('helper')}</div>`, () => leaveTalk(t));
  const mic = $('.mic'), tip = $('.tip'); let q = 0, tries = 0, busy = false;
  const skip = () => { if (!$('#skip')) { $('.speak').insertAdjacentHTML('beforeend', '<button class="big white" id="skip">Next</button>'); $('#skip').onclick = () => { if (!busy) next(); }; } };
  const next = () => { setProgress((q + 1) / order.length); if (++q < order.length) ask(); else finish(t.id ? t : null, 'talk', talkMix); };
  const ask = () => {
    const w = WORDS[order[q]]; tries = 0; $('.speak .art').innerHTML = pic(w.id); tip.textContent = 'Tap, then say it'; $('#skip')?.remove(); mic.className = 'mic';
    const helped = q === 0 && hint('talk', 'Tap the microphone, then say the word!');
    setSay(w, !helped); if (helped) speak(w.es, 'es', { queue: true });
  };
  busy = true; mic.classList.add('wait'); // the recognizer takes a few seconds to wake up after the app is opened
  startEngine().then(() => { if (me === turn) { busy = false; mic.classList.remove('wait'); tip.textContent = 'Tap, then say it'; } },
    () => { if (me === turn) talkSetup(t, 'Speaking couldn’t start. Check the internet connection and try again.'); });
  mic.onclick = async () => {
    if (busy) return; busy = true; hush();
    const w = WORDS[order[q]]; let ok = false;
    mic.classList.add('on'); tip.textContent = 'Listening…';
    try { ok = await hear(w.id, ids, v => mic.style.setProperty('--v', v), () => me !== turn); }
    catch (e) {
      console.warn('Speaking stopped:', e.name, e.message); if (me !== turn) return;
      return talkSetup(t, e.name === 'NotAllowedError' ? 'The microphone is blocked. Allow it for this app in your device or browser settings, then try again.' : e.name === 'NotFoundError' ? 'No microphone was found on this device.' : e.message === 'sound' ? 'The sound didn’t start. Close the app, open it again and try once more.' : 'Speaking couldn’t start. Check the internet connection and try again.');
    }
    if (me !== turn) return;
    mic.classList.remove('on'); mic.style.removeProperty('--v');
    if (ok) {
      mic.classList.add('yes'); tip.textContent = '¡Muy bien!'; fx.yes(); cheer($('.lolo')); mark(w.id, true);
      await wait(AFTER_MIC); if (me !== turn) return; speak('¡Muy bien!');
      await said(1500); if (me !== turn) return; busy = false; next();
    } else { // recognizers mishear small children, so never call it wrong and never get stuck
      tries++; busy = false; tip.textContent = tries > 1 ? 'Good try! Say it again, or go on.' : 'Listen, then say it once more.'; if (tries > 1) skip();
      const at = q; await wait(AFTER_MIC); if (me === turn && !busy && q === at) speak(w.es, 'es', { slow: tries > 1 });
    }
  };
  ask(); if (busy) { tip.textContent = 'One moment…'; mic.classList.add('wait'); }
}
function talkSetup(t, problem) {
  const me = show(`<div class="screen gate"><h2>Ask a grown-up</h2><p>${problem || 'The speaking game uses the microphone and needs one download of about 45 MB, so Wi-Fi is best. The listening happens on this device. Your child’s voice isn’t sent or saved.'}</p>
    <button class="big" id="start" style="flex:none">${problem ? 'Try again' : 'Turn on speaking'}</button><button class="big white" data-back style="flex:none;color:var(--ink)">Go back</button></div>`, () => leaveTalk(t));
  $('#start').onclick = () => gate(async () => {
    const now = show(`<div class="screen gate">${lolo('wide')}<h2>Getting ready…</h2><p>This happens once and can take a few minutes. Keep the app open.</p></div>`, () => leaveTalk(t));
    try { await startEngine(); } catch (e) { if (now === turn) talkSetup(t, 'The download didn’t finish. Check the internet connection and try again.'); return; }
    S.opt.talk = true; save(); if (now === turn) talk(t);
  }, () => leaveTalk(t));
}

/* Stories: a page at a time, with a picture question now and then to check that the child is following */
const scenePic = id => id === 'lolo' ? lolo() : pic(id);
function story(st) {
  const me = show(`<div class="screen play">${progress()}<div class="page"></div></div>`, home);
  let i = 0;
  const go = step => {
    i += step; if (i >= st.pages.length) return end();
    const p = st.pages[i], [arts, es, en] = p.q ? [null, p.q, p.en] : p, english = S.opt.en ? `<small>${en}</small>` : '';
    setProgress(i / st.pages.length); let taps = 0;
    const text = `<button class="tell" aria-label="Hear it again"><span class="spk">${spk}</span><span><b>${es}</b>${english}</span></button>`;
    $('.page').innerHTML = p.q
      ? `${text}<div class="answers n3">${shuffle([p.a, ...p.not]).map(o => `<button class="ans" data-id="${o}" aria-label="${WORDS[o].es}">${pic(o)}</button>`).join('')}</div>`
      : `<div class="set-scene c${arts.length}" style="--c:${st.color}">${arts.map(a => `<span class="art ${['luna', 'estrella'].includes(a) ? 'up' : ''}">${scenePic(a)}</span>`).join('')}</div>${text}<div class="row"><button class="big white" id="prev">Back</button><button class="big" id="next">Next</button></div>`;
    $('.tell').onclick = () => speak(es, 'es', { slow: ++taps % 2 === 1 }); // it has just been read once, so the first tap is slow
    speak(es, 'es', { queue: p.q ? hint('storyq', 'Tap the picture that answers the question!') : hint('story', 'Listen to the story, then tap Next!') });
    if (!p.q) { $('#prev').style.visibility = i ? '' : 'hidden'; $('#prev').onclick = () => { fx.tap(); go(-1); }; $('#next').onclick = () => { fx.tap(); go(1); }; return; }
    let over = false, misses = 0;
    $$('.ans').forEach(b => b.onclick = async () => {
      if (over || b.classList.contains('no')) return;
      if (b.dataset.id === p.a) {
        over = true; b.classList.add('yes'); fx.yes(); mark(p.a, !misses); speak(WORDS[p.a].es);
        await said(1600); if (me === turn) go(1);
      } else {
        misses++; b.classList.add('no'); fx.no(); speak(WORDS[b.dataset.id].es);
        await said(1500); if (me === turn && !over) { speak(es); $$('.ans').find(x => x.dataset.id === p.a).classList.add('hint'); }
      }
    });
  };
  const end = () => {
    const newDay = playedToday(); S.stories[st.id] = 1; save(); const left = STORIES.find(x => !S.stories[x.id]);
    show(`<div class="screen done"><h2>¡Fin!</h2><p>You finished the story!</p>${dayLine(newDay)}${lolo('cheer')}<div class="stars">${STORIES.map(x => starSvg(S.stories[x.id])).join('')}</div>
      <div class="row"><button class="big white" id="again">Again</button><button class="big pink" id="on">${left ? 'Next story' : 'More'}</button></div></div>`, home);
    fx.win(); speak('¡Muy bien!'); confetti();
    $('#again').onclick = () => story(st); $('#on').onclick = () => left ? story(left) : home();
  };
  go(0);
}

/* My words: fills up as the child gets words right */
function album() {
  fx.tap();
  const n = Object.keys(WORDS).filter(known).length;
  show(`<div class="screen album">${bar(`<h2>My words: ${n} of ${Object.keys(WORDS).length}</h2>`)}<div class="list">${TOPICS.map(t => `<h3>${t.es}</h3><div class="grid" style="--c:${t.color}">${t.words.map(([id, es, en]) => `<button class="w ${known(id) ? '' : 'off'}" data-id="${id}">${pic(id)}${known(id) ? `${es}${S.opt.en ? `<small>${en}</small>` : ''}` : '?'}</button>`).join('')}</div>`).join('')}</div></div>`, home);
  $$('.w').forEach(b => b.onclick = () => known(b.dataset.id) ? speak(WORDS[b.dataset.id].es) : fx.no());
}

/* Grown-ups: behind a sum, so small children don't wander in */
function gate(pass = grown, leave = home) {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), right = a * b;
  const opts = shuffle([right, right + 6, right - 7, right + 11]);
  show(`<div class="screen gate"><h2>For grown-ups</h2><p>What is ${a} × ${b}?</p><div class="opts">${opts.map(o => `<button class="big white">${o}</button>`).join('')}</div><button class="big" data-back style="flex:none">Go back</button></div>`, leave);
  $$('.opts button').forEach(x => x.onclick = () => +x.textContent === right ? pass() : leave());
}
/* Adding the page to the device, so it opens like an app. */
let installPrompt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
function installHelp() {
  const web = location.protocol === 'https:' && window.top === window && !matchMedia('(display-mode: standalone)').matches && !navigator.standalone;
  if (!web) return '';
  const apple = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (apple) return '<h3>Install</h3><p>In Safari, tap Share, then “Add to Home Screen”. It then opens like any other app and works offline.</p>';
  return installPrompt ? '<h3>Install</h3><button class="big" id="install">Install Axolotalk on this device</button>' : '';
}
const OPTS = [['en', 'Show English on cards and lists'], ['slow', 'Speak Spanish slowly'], ['hints', 'Spoken English help in games'], ['fx', 'Sound effects']];
function grown() {
  show(`<div class="screen grown">${bar('<h2>Grown-ups</h2>')}<div class="list"><h3>Voice</h3><p id="vs"></p><button class="big" id="test">Test the Spanish voice</button>
    <h3>Settings</h3>${[...OPTS, ...(canTalk && S.opt.talk ? [['talk', 'Speaking game (uses the microphone)']] : [])].map(([k, n]) => `<button class="set" role="switch" data-k="${k}" aria-checked="${!!S.opt[k]}">${n}<i></i></button>`).join('')}
    <h3>How it teaches</h3><p>Each topic has six words and four short sentences, and the topics get harder as you go down. All of them are open, so your child can choose. Children meet them, then hear and find them in three games, build short sentences${canTalk ? ' and practise saying the words' : ''}. Each level ends with two picture stories that use the words, with questions to answer by tapping a picture. The home screen counts the days your child has played. The count never goes back to zero, and there are no reminders. “Mix it up” brings back words your child has missed. Tap any speaker twice to hear the word extra slowly.</p>
    ${installHelp()}<h3>Privacy</h3><p>No ads, purchases or accounts. Progress is saved only on this device.${canTalk ? ' The speaking game listens on this device, and doesn’t send or save your child’s voice.' : ''}</p>
    <h3>Progress</h3><button class="big white" id="reset">Erase progress and start over</button>
    <h3>Credits</h3><p>Word pictures: Fluent Emoji by Microsoft (MIT licence). Lettering: Fredoka (Open Font License).${canTalk ? ' Speech recognition: Vosk (Apache 2.0).' : ''}</p><p>Version ${VERSION}</p></div></div>`, home);
  const me = turn;
  const vs = () => { if (me !== turn) return; $('#vs').textContent = voiceState() ? 'A Spanish voice is ready on this device.' : 'No Spanish voice found on this device. You can add one in its language or speech settings. Until then, the games work by reading.'; setTimeout(vs, 1500); };
  vs();
  $('#test').onclick = () => speak('¡Hola! Me llamo Lolo. ¿Jugamos?');
  if ($('#install')) $('#install').onclick = e => { installPrompt.prompt(); installPrompt = null; e.currentTarget.remove(); };
  $$('.set').forEach(b => b.onclick = () => { const k = b.dataset.k; S.opt[k] = !S.opt[k]; b.setAttribute('aria-checked', S.opt[k]); save(); });
  let sure = false;
  $('#reset').onclick = e => { if (!sure) { sure = true; e.currentTarget.textContent = 'Tap again to erase everything'; return; } const opt = S.opt; S = fresh(); S.opt = opt; save(); home(); };
}
document.addEventListener('visibilitychange', () => document.hidden && hush());
if (location.protocol.startsWith('http') && window.top === window && navigator.serviceWorker) { // browsers offer this on secure pages only
  // The saved copy opens first, so when a new version arrives, switch to it on the home screen and never in the middle of a game.
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { stale = true; if (!back) location.reload(); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { /* works online only */ });
}
document.addEventListener('contextmenu', e => e.preventDefault());
home();
}
