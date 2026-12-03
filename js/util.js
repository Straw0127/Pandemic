'use strict';
/* Shared helpers + UI strings */
const U = {
  clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
  lerp(a, b, t) { return a + (b - a) * t; },
  ease: {
    linear: t => t,
    inOut: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
    out: t => 1 - Math.pow(1 - t, 3),
    in: t => t * t * t,
    sine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  },
  rng(seed) {
    let s = seed | 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  $(id) { return document.getElementById(id); },
  el(tag, cls, parent, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  },
  esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); },
};

/* language: 'fil' | 'en' */
const LANG = { cur: 'fil' };
function L(x) {
  if (x == null) return '';
  if (Array.isArray(x)) return LANG.cur === 'fil' ? x[0] : (x[1] != null ? x[1] : x[0]);
  if (typeof x === 'object') return x[LANG.cur] || x.en || '';
  return String(x);
}

/* fullscreen: entered from New Game / Continue / Chapter (a click or key press, so browsers allow it);
   if the page is embedded somewhere that forbids it, say how to get there instead of failing silently */
const FS = {
  on() { return !!(document.fullscreenElement || document.webkitFullscreenElement); },
  can() { return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled); },
  enter() {
    if (FS.on()) return Promise.resolve(true);
    const el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!f || !FS.can()) { FS.fail(); return Promise.resolve(false); }
    try { return Promise.resolve(f.call(el, { navigationUI: 'hide' })).then(() => true, () => { FS.fail(); return false; }); }
    catch (e) { FS.fail(); return Promise.resolve(false); }
  },
  exit() { if (!FS.on()) return; try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { } },
  toggle() { return FS.on() ? (FS.exit(), Promise.resolve(false)) : FS.enter(); },
  fail() {
    if (FS._warned) return; FS._warned = true;
    const host = document.getElementById('game') || document.body, n = U.el('div', 'fsnote', host, U.esc(L(STR.fsFail)));
    setTimeout(() => n.classList.add('on'), 30); setTimeout(() => n.classList.remove('on'), 5200); setTimeout(() => n.remove(), 6200);
  },
};

const STR = {
  newGame: ['Bagong Laro', 'New Game'],
  cont: ['Ituloy', 'Continue'],
  settings: ['Mga Setting', 'Settings'],
  language: ['Wika: Filipino', 'Language: English'],
  credits: ['Credits', 'Credits'],
  chapters: ['Mga Chapter', 'Chapters'],
  chapLocked: ['Locked pa', 'Locked'],
  chapHint: ["Pumili ng chapter. Mag-uumpisa ito sa simula ng chapter.", 'Pick a chapter. It starts from the beginning of that chapter.'],
  chapPlay: ['Laruin', 'Play'],
  menuSub: ["Isang kwento ng pagbibinata noong pandemic", "A coming-of-age story from the years the world hit pause"],
  menuFoot: ["ENTER / CLICK para pumili · ↑ ↓ para lumipat", 'ENTER / CLICK to select · ↑ ↓ to move'],
  resume: ['Ituloy ang Laro', 'Resume'],
  log: ["Dialogue History", 'Dialogue History'],
  saveQuit: ["I-save at Balik sa Menu", 'Save & Return to Title'],
  back: ["Balik", 'Back'],
  paused: ['NAKAHINTO', 'PAUSED'],
  textSpeed: ["Text Speed", 'Text Speed'],
  autoSpeed: ["Auto Speed", 'Auto Speed'],
  music: ["Music", 'Music'],
  sfx: ['Sound Effects', 'Sound Effects'],
  ambVol: ['Tunog ng Paligid', 'Ambient Sound'],
  subSize: ['Laki ng Subtitle', 'Subtitle Size'],
  small: ['Maliit', 'Small'], large: ['Malaki', 'Large'],
  mute: ['I-mute Lahat', 'Mute All'],
  fullscreen: ['Fullscreen', 'Fullscreen'],
  fsFail: ["Bawal ang fullscreen dito — gamitin ang ⛶ button sa ilalim ng laro o F11.", "Fullscreen isn't allowed here — use the ⛶ button under the game, or F11."],
  lang: ['Wika', 'Language'],
  slow: ['Mabagal', 'Slow'], normal: ['Normal', 'Normal'], fast: ['Mabilis', 'Fast'], instant: ['Agad', 'Instant'],
  on: ['On', 'On'], off: ['Off', 'Off'],
  objective: ["OBJECTIVE", 'OBJECTIVE'],
  interact: ["Tingnan", 'Interact'],
  saved: ["NA-SAVE NA", 'PROGRESS SAVED'],
  tapHint: ["Pindutin para ituloy", 'Press to continue'],
  narrHint: ['SPACE / CLICK', 'SPACE / CLICK'],
  holdSkip: ['ESC — laktawan ang intro', 'ESC — skip intro'],
  noSave: ["Wala pang save.", 'No saved game yet.'],
  confirmNew: ["Mabubura 'yung current progress mo. Sure ka?", "This will erase your current progress. You sure?"],
  yes: ['Oo', 'Yes'], no: ['Hindi', 'No'],
  returnMenu: ["Balik sa Main Menu", 'Return to Main Menu'],
  restart: ["Laro Ulit", 'Play Again'],
  skipCredits: ['ESC / CLICK — laktawan', 'ESC / CLICK — skip'],
  bootHint: ["Mas okay 'pag naka-headphones.<br>Pili ng language para mag-start.", "Best with headphones.<br>Pick a language to start."],
  bootNote: ['Mouse · Keyboard (Space / Enter / E / Esc)', 'Mouse · Keyboard (Space / Enter / E / Esc)'],
  logEmpty: ['Wala pang usapan.', 'No dialogue yet.'],
  you: ['Ikaw', 'You'],
  typeHint: ["Type gamit ang keyboard…", 'Type with your keyboard…'],
  typeEnter: ['Pindutin ang ENTER para i-send', 'Press ENTER to send'],
  feedHint: ['Mag-scroll (mouse wheel / ↑ ↓)', 'Scroll (mouse wheel / ↑ ↓)'],
  openApp: ['I-tap ang app', 'Tap the app'],
  race: {
    title: ['BUHANGIN RUSH', 'SAND RUSH'],
    ctl: ["← → o A / D para lumiko · Iwasan ang harang · Kunin ang coins", '← → or A / D to steer · Dodge obstacles · Grab coins'],
    start: ["Pindutin ang SPACE o i-click para mag-start", 'Press SPACE or click to start'],
    lap: ['LAP', 'LAP'], pos: ['PUWESTO', 'POS'],
    win: ['PANALO!', 'YOU WIN!'], lose: ['TALO', 'YOU LOST'],
    place: ['Puwesto', 'Place'],
    ready: ['HANDA?', 'READY?'], go: ['TARA!', 'GO!'],
    help: ["← → / A D lumiko · ↑ gas · ↓ preno · iwasan ang harang, kunin ang coins", '← → / A D steer · ↑ gas · ↓ brake · dodge obstacles, grab coins'],
    cont: ["ENTER / CLICK — tuloy", 'ENTER / CLICK — continue'],
  },
};
