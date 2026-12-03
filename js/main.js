'use strict';
/* ==========================================================================
   MAIN — boot (language + audio unlock + loading), opening narration,
   main menu (dark bedroom lit by a phone), story runner, credits.
   ========================================================================== */
const Game = (() => {
  // progress is stored by chapter id (the chapters were re-ordered: PRESENT → PAST → PRESENT → FUTURE)
  const PROG_KEY = 'pandemic.chapters.v2', OLD_KEY = 'pandemic.chapters.v1', OLD_ORDER = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6'];
  function reached() {
    let n = 0;
    try {
      let id = localStorage.getItem(PROG_KEY);
      if (!id) { const o = localStorage.getItem(OLD_KEY); if (o != null) { const k = Math.max(0, Math.min(5, +o || 0)); id = OLD_ORDER[k]; localStorage.setItem(PROG_KEY, id); } }
      if (id) n = Math.max(0, STORY.findIndex(x => x.id === id));
    } catch (e) { }
    const s = E.getSave(); if (s) n = Math.max(n, STORY.findIndex(x => x.id === s.scene));
    return Math.max(0, Math.min(STORY.length - 1, n));
  }
  function reach(i) { if (i <= reached() || !STORY[i]) return; try { localStorage.setItem(PROG_KEY, STORY[i].id); } catch (e) { } }
  async function play(startId, fresh) {
    E.abortAll(); const r = G.run;
    Menu.hide(); Credits.hide();
    G.mode = 'game'; G.paused = false; G.intro = false;
    if (fresh) { G.choices = {}; G.flags = {}; G.history = []; }
    E.updateHud();
    let i = STORY.findIndex(s => s.id === startId); if (i < 0) i = 0;
    try {
      for (; i < STORY.length; i++) {
        const st = STORY[i];
        E.writeSave(st.id); reach(i); G.sceneId = st.id;
        E.fadeNow(1, '#000'); E.objective(null); E.bars(false); G.follow = null;
        await st.run(); E.chk(r);
        E.clearText(); E.objective(null);
      }
      try { localStorage.removeItem(SAVE_KEY); } catch (e) { }
      reach(STORY.length - 1);
      await Credits.roll(true);
    } catch (e) { if (e !== ABORT) { console.error(e); E.toast('Error: ' + e.message); } }
  }
  function toMenu() { E.abortAll(); Credits.hide(); Menu.show(); }
  return { play, toMenu, reached };
})();

/* ---------------- boot ---------------- */
const Boot = (() => {
  let sel = 0, busy = false;
  function show() {
    G.mode = 'boot';
    const b = U.$('boot');
    b.innerHTML = `<div class="b-t">PANDEMIC</div><div class="b-h">${STR.bootHint[0]}<br>${STR.bootHint[1]}</div>
      <div class="b-langs"><button data-l="fil">FILIPINO</button><button data-l="en">ENGLISH</button></div>
      <div class="b-load" style="width:320px;height:2px;background:rgba(255,255,255,.12);margin-top:26px"><i style="display:block;height:100%;width:0;background:#fff;transition:width .3s"></i></div>
      <div class="b-note">${L(STR.bootNote)}</div>`;
    sel = LANG.cur === 'en' ? 1 : 0; mark();
    b.querySelectorAll('[data-l]').forEach((btn, i) => { btn.onmouseenter = () => { sel = i; mark(); }; btn.onclick = e => { e.stopPropagation(); choose(btn.dataset.l); }; });
  }
  function mark() { U.$('boot').querySelectorAll('[data-l]').forEach((b, i) => b.classList.toggle('sel', i === sel)); }
  async function choose(lang) {
    if (busy) return; busy = true;
    LANG.cur = lang; E.saveSettings();
    Sound.init(); Sound.sfx('click');
    const bar = U.$('boot').querySelector('.b-load i');
    await Assets.load(p => { if (bar) bar.style.width = (p * 100) + '%'; });
    U.$('boot').classList.add('off');
    await Intro.play();
  }
  function key(e) {
    if (busy) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Tab') { sel = 1 - sel; mark(); e.preventDefault(); }
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); choose(sel ? 'en' : 'fil'); }
  }
  return { show, key };
})();

/* ---------------- opening narration ---------------- */
const Intro = (() => {
  let done = null;
  async function play() {
    E.abortAll(); const r = G.run;
    G.mode = 'game'; G.intro = true; E.updateHud();
    const skip = U.$('toast'); skip.textContent = L(STR.holdSkip); skip.classList.add('on'); setTimeout(() => skip.classList.remove('on'), 4000);
    try { await OPENING(); E.chk(r); } catch (e) { if (e !== ABORT) console.error(e); if (r !== G.run) return; }
    finish();
  }
  function finish() { if (!G.intro) return; G.intro = false; E.abortAll(); Menu.show(true); }
  return { play, skip: finish };
})();

/* ---------------- main menu ---------------- */
const Menu = (() => {
  let sel = 0, items = [], readyAt = 0;
  // keys/clicks meant for the opening narration must not fall through and start a game
  const ready = () => performance.now() >= readyAt;
  function setStage() {
    E.setScene('house', { time: 'night', state: {} });
    Object.assign(G.cam, { cx: 1150, cy: 470, z: 1.3 });
    E.place('migs', 'migs20', 1250, { pose: 'liePhone', seat: 150, facing: -1, expr: 'tired' });
    E.grade('night', 0); E.fadeNow(1, '#000');
    Sound.music('theme', 2.5); Sound.amb(['fan', 'crickets'], 2);
    E.fade(0, 2400).catch(() => { });
  }
  function show(first) {
    G.mode = 'menu'; G.paused = false; E.updateHud();
    readyAt = performance.now() + (first ? 1600 : 700);
    setStage();
    render();
  }
  function hide() { U.$('menu').classList.remove('on'); }
  function render() {
    const m = U.$('menu'), save = E.getSave();
    items = [
      { k: 'cont', label: STR.cont, dis: !save },
      { k: 'new', label: STR.newGame },
      { k: 'chapters', label: STR.chapters, dis: !save && Game.reached() < 1 },
      { k: 'settings', label: STR.settings },
      { k: 'lang', label: STR.language },
      { k: 'credits', label: STR.credits },
    ];
    if (!save) items.push(items.shift()); // put New Game first when there is nothing to continue
    sel = items.findIndex(i => !i.dis);
    m.innerHTML = `<div class="m-title">PANDEMIC</div><div class="m-sub">${U.esc(L(STR.menuSub))}</div>
      <div class="m-list">${items.map((it, i) => `<button class="m-item" data-i="${i}" ${it.dis ? 'disabled' : ''}>${U.esc(L(it.label))}${it.k === 'cont' && save && save.title ? `<span style="display:block;font-size:13px;letter-spacing:.15em;opacity:.5;text-transform:none">${U.esc(L(save.title))}</span>` : ''}</button>`).join('')}</div>
      <div class="m-foot">${U.esc(L(STR.menuFoot))}</div>`;
    m.classList.add('on');
    m.querySelectorAll('.m-item').forEach(b => {
      const i = +b.dataset.i;
      b.onmouseenter = () => { if (items[i].dis) return; sel = i; mark(); Sound.sfx('hover'); };
      b.onmousedown = e => e.stopPropagation();
      b.onclick = e => { e.stopPropagation(); if (!items[i].dis && ready()) activate(i); };
    });
    mark();
  }
  function mark() { U.$('menu').querySelectorAll('.m-item').forEach((b, i) => b.classList.toggle('sel', i === sel)); }
  function activate(i) {
    Sound.init(); Sound.sfx('click');
    const k = items[i].k;
    if ((k === 'cont' || k === 'new') && G.settings.autoFs !== false) FS.enter(); // still inside the click / key press
    if (k === 'cont') { const s = E.getSave(); if (!s) return; G.choices = s.choices || {}; G.flags = s.flags || {}; G.history = []; hide(); fadeOutThen(() => Game.play(s.scene)); }
    if (k === 'new') {
      if (E.getSave()) {
        const p = Panel.show(`<h2>${U.esc(L(STR.newGame).toUpperCase())}</h2><p style="font-size:20px;line-height:1.5">${U.esc(L(STR.confirmNew))}</p><div class="btns"><button class="btn" data-y="1">${L(STR.yes)}</button><button class="btn" data-n="1">${L(STR.no)}</button></div>`);
        p.querySelector('[data-y]').onclick = () => { Panel.close(); hide(); fadeOutThen(() => Game.play('ch1', true)); };
        p.querySelector('[data-n]').onclick = () => Panel.close();
      } else { hide(); fadeOutThen(() => Game.play('ch1', true)); }
    }
    if (k === 'chapters') chapters();
    if (k === 'settings') Panel.settings(() => render());
    if (k === 'lang') { LANG.cur = LANG.cur === 'fil' ? 'en' : 'fil'; E.saveSettings(); render(); }
    if (k === 'credits') { hide(); Credits.roll(false); }
  }
  // Chapter select, like the title screen of Until Then: one card per chapter,
  // a still from where it begins, and a lock on the ones not reached yet.
  const THUMB = { ch1: 'house_night', ch2: 'corridor_2018', ch3: 'plaza_2018', ch4: 'house_night', ch5: 'house_xmas', ch6: 'gate' };
  const YEAR = { ch1: '2020', ch2: '2018 – 2020', ch3: '2020', ch4: '2020', ch5: '2020 – 2022', ch6: '2022' };
  function chapters() {
    const top = Game.reached();
    const cards = STORY.map((st, i) => {
      const open = i <= top, t = L(st.title).split(' · '), k = THUMB[st.id];
      const img = k && Assets.LIST[k] ? `<img src="assets/bg/${k}.${Assets.LIST[k]}" alt="">` : '';
      return `<button class="btn ch-card ${open ? '' : 'locked'}" data-c="${st.id}" ${open ? '' : 'disabled'}>
        <span class="ch-img">${img}</span>
        <span class="ch-n">${U.esc(t[0] || '')}</span>
        <span class="ch-t">${open ? U.esc(t[1] || '') : '· · ·'}</span>
        <span class="ch-y">${open ? U.esc(st.era ? L(st.era) : (YEAR[st.id] || '')) : U.esc(L(STR.chapLocked))}</span></button>`;
    }).join('');
    const p = Panel.show(`<h2>${U.esc(L(STR.chapters).toUpperCase())}</h2><p class="ch-hint">${U.esc(L(STR.chapHint))}</p>
      <div class="ch-grid">${cards}</div><div class="btns"><button class="btn" data-back="1">${L(STR.back)}</button></div>`, () => render());
    p.querySelector('.pn').classList.add('wide');
    p.querySelectorAll('[data-c]').forEach(b => b.onclick = e => {
      e.stopPropagation(); if (b.disabled) return; Sound.sfx('click');
      const id = b.dataset.c; if (G.settings.autoFs !== false) FS.enter(); Panel.close(); hide(); fadeOutThen(() => Game.play(id, true));
    });
    p.querySelector('[data-back]').onclick = () => { Sound.sfx('click'); Panel.close(); };
  }
  function fadeOutThen(fn) {
    const f = U.$('fade'); f.style.transition = 'opacity 1.2s'; f.style.background = '#000'; f.style.opacity = 1;
    Sound.music(null, 1.2); Sound.amb([], 1.2);
    setTimeout(fn, 1250);
  }
  function key(e) {
    if (!U.$('menu').classList.contains('on')) return;
    if (!ready()) { e.preventDefault(); return; }
    const n = items.length;
    const step = d => { let j = sel; for (let k = 0; k < n; k++) { j = (j + d + n) % n; if (!items[j].dis) break; } sel = j; mark(); Sound.sfx('hover'); };
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { step(1); e.preventDefault(); }
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { step(-1); e.preventDefault(); }
    if ((e.key === 'Enter' || e.key === ' ' || e.key === 'e' || e.key === 'E') && !e.repeat) { e.preventDefault(); activate(sel); }
  }
  return { show, hide, key, refresh: () => { if (G.mode === 'menu') render(); } };
})();

/* ---------------- credits ---------------- */
const Credits = (() => {
  let el = null, raf = 0, res = null, endBtns = [], sel = 0, showEnd = null;
  function hide() { cancelAnimationFrame(raf); if (el) el.remove(); el = null; }
  function roll(fromEnd) {
    hide();
    G.mode = 'credits'; E.updateHud();
    Sound.music(fromEnd ? 'credits' : 'credits', 2); Sound.amb([], 1);
    el = U.el('div', 'credits-roll', U.$('game'));
    el.id = 'credits';
    const T = (a) => U.esc(L(a));
    const tool = (name, what) => `<p>${name}</p><p class="small" style="margin-bottom:22px">${T(what)}</p>`;
    el.innerHTML = `<div class="cr-inner">
      <div class="big">PANDEMIC</div>
      <p class="small">${T(["Isang kwento ng pagbibinata noong pandemic", "A coming-of-age story from the years the world hit pause"])}</p>
      <h3 style="margin-top:140px">${T(['ISANG LARO NI', 'A GAME BY'])}</h3>
      <p class="maker">Straw0127</p>
      <p class="small">${T(['Konsepto, direksyon at lahat ng creative na desisyon', 'Concept, direction and every creative decision'])}</p>
      <h3>${T(['GINAWA KASAMA ANG', 'MADE WITH'])}</h3><p>Claude Code (Anthropic)</p>
      <p class="small">${T(["Ang pagsulat ng kwento, programming, characters, animation, mga background at ang musika ay ginawa gamit ang Claude Code, isang AI coding assistant, sa direksyon ng creator.", "The story writing, programming, characters, animation, backgrounds and music were produced with Claude Code, an AI coding assistant, under the creator's direction."])}</p>
      <h3>${T(['ANG LUGAR', 'THE SETTING'])}</h3>
      <p class="small">${T(["Inspired sa vibe ng isang bayan sa Nueva Ecija — palayan, highway, plaza, brick na simbahan, at ang Sierra Madre.", 'Inspired by the feel of a Nueva Ecija town — rice fields, the highway, the plaza, a red-brick church, and the Sierra Madre.'])}</p>
      <h3>${T(['MGA TAUHAN', 'CAST'])}</h3>
      <p>Migs</p><p>Caloy</p><p>Bogs</p><p>Lance</p><p>Trixie</p><p>Bea</p><p>Mama</p><p>Ma'am Dizon</p><p>Ate Weng</p>
      <h3>${T(['MGA APP SA LARO', 'IN-GAME APPS'])}</h3><p>Kabarkada · Usap · Buhangin Rush</p>
      <h3 style="margin-top:120px">${T(['MGA GINAMIT SA PAGGAWA', 'MADE WITH'])}</h3>
      ${tool('Blender', ['3D na mga lugar — ginawa gamit ang Python (bpy) at ni-render sa Cycles', '3D locations — built with Python (bpy) and rendered in Cycles'])}
      ${tool('HTML5 · CSS · JavaScript', ['Ang buong game engine, walang framework', 'The whole game engine, no framework'])}
      ${tool('Canvas 2D', ['Mga character, animation, ilaw, ulan at phone screen', 'Characters, animation, lighting, rain and the phone screen'])}
      ${tool('Web Audio API', ['Music at sound effects na ginagawa live habang naglalaro', 'Music and sound effects made live while you play'])}
      ${tool('Playwright · Node.js', ['Automated playtesting mula Chapter 1 hanggang credits', 'Automated playtesting from Chapter 1 to the credits'])}
      ${tool('Git · GitHub', ['Source code at version control', 'Source code and version control'])}
      ${tool('itch.io', ['Kung saan pwedeng laruin ang game', 'Where the game is published'])}
      <h3>${T(['PAALALA', 'NOTE'])}</h3>
      <p class="small">${T(["Gawa-gawa lang lahat ng characters, school, negosyo, app at pangalan ng lugar sa game na 'to. Kung may kahawig man sa totoong tao o lugar, di 'yon sinasadya.", "All characters, schools, businesses, apps and place names in this game are made up. Any match with real people or places is just a coincidence."])}</p>
      <p class="small">${T(["'Yung mga petsa at quarantine rules ay base sa naranasan ng maraming Pinoy nung 2020–2022.", 'Dates and quarantine rules reflect what many Filipinos lived through in 2020–2022.'])}</p>
      <h3>${T(['PARA SA', 'DEDICATED TO'])}</h3>
      <p class="small">${T(["Sa lahat ng nag-aral sa harap ng module at screen. Sa mga frontliner. Sa mga di na nakauwi. At sa mga barkadang naghintay.", 'To everyone who studied in front of modules and screens. To the frontliners. To those who never made it home. And to every group of friends who waited.'])}</p>
      <div class="big" style="font-size:40px;margin-top:120px">${T(['Salamat sa paglalaro.', 'Thank you for playing.'])}</div>
      <p class="small" style="margin-top:30px">PANDEMIC · 2026</p>
      </div>
      <div class="cr-end"><button data-a="again">${T(STR.restart)}</button><button data-a="menu">${T(STR.returnMenu)}</button></div>
      <div class="cr-skip">${T(STR.skipCredits)}</div>`;
    const inner = el.querySelector('.cr-inner'), end = el.querySelector('.cr-end');
    endBtns = [...end.querySelectorAll('button')]; sel = 0;
    const markE = () => endBtns.forEach((b, i) => b.classList.toggle('sel', i === sel));
    endBtns.forEach((b, i) => { b.onmouseenter = () => { sel = i; markE(); }; b.onmousedown = e => e.stopPropagation(); b.onclick = e => { e.stopPropagation(); pick(b.dataset.a); }; });
    let y = 900, ended = false;
    showEnd = () => { if (ended) return; ended = true; end.classList.add('on'); markE(); el.querySelector('.cr-skip').style.display = 'none'; inner.style.transition = 'opacity 1s'; if (y > -inner.offsetHeight + 300) inner.style.opacity = '.15'; };
    let last = performance.now();
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!ended) { y -= dt * 62; inner.style.transform = `translateY(${y - 900}px)`; if (y < -inner.offsetHeight + 420) showEnd(); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    el.addEventListener('mousedown', e => { e.stopPropagation(); if (!ended) showEnd(); });
    return new Promise(r => { res = r; });
  }
  function pick(a) {
    Sound.sfx('click');
    const r = res; res = null; hide();
    if (a === 'again') { Game.play('ch1', true); }
    else { Menu.show(); }
    if (r) r();
  }
  function key(e) {
    if (!el) return;
    const end = el.querySelector('.cr-end');
    if (!end.classList.contains('on')) { if ((e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); showEnd(); } return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Tab') { sel = 1 - sel; endBtns.forEach((b, i) => b.classList.toggle('sel', i === sel)); e.preventDefault(); }
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); pick(endBtns[sel].dataset.a); }
    if (e.key === 'Escape') pick('menu');
  }
  return { roll, hide, key };
})();

/* ---------------- start ---------------- */
window.addEventListener('load', () => {
  if (typeof Props !== 'undefined') Props.load(); // reusable sprite files from assets/ (falls back to the drawn versions)
  Wardrobe.load(); // the clothes Migs picked last time
  E.init();
  Boot.show();
  // first interaction anywhere unlocks audio
  const unlock = () => { Sound.init(); window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); };
  window.addEventListener('pointerdown', unlock); window.addEventListener('keydown', unlock);
  U.$('boot').addEventListener('click', e => { if (e.target === U.$('boot')) { /* nothing: choose a language */ } });
});
