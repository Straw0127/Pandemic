'use strict';
/* ==========================================================================
   ENGINE — rendering, camera, actors, dialogue, choices, exploration,
   objectives, menus, settings, save/continue, pause, credits.
   ========================================================================== */
const ABORT = { abort: true };
const SAVE_KEY = 'pandemic.save.v1', SET_KEY = 'pandemic.settings.v1';

const G = {
  run: 0, mode: 'boot', paused: false, t: 0,
  scene: null, stat: null, actors: {}, cam: { cx: 800, cy: 450, z: 1 }, shake: 0, follow: null,
  timers: [], tweens: [], typing: null, adv: null, lastAdv: 0,
  skip: false, auto: false, ctrlSkip: false,
  settings: { textSpeed: 2, autoDelay: 2, music: .7, sfx: .8, amb: .8, muted: false, lang: 'fil', autoFs: true, subSize: 1 },
  history: [], choices: {}, flags: {},
  explore: null, choice: null, keys: {},
  sceneId: null, storyRunning: false, test: false,
};

const E = (() => {
  const $ = U.$;
  let game, view, ctx, lightC, lightX;
  let scale = 1;

  /* ---------------- setup ---------------- */
  function init() {
    game = $('game'); view = $('view'); ctx = view.getContext('2d');
    lightC = document.createElement('canvas'); lightC.width = 1600; lightC.height = 900; lightX = lightC.getContext('2d');
    $('grain').style.backgroundImage = `url(${A.noiseCanvas().toDataURL()})`;
    loadSettings();
    resize(); window.addEventListener('resize', resize);
    // immersive play: re-fit on fullscreen changes, hide the cursor while it rests during the story
    const fsSync = () => { resize(); const b = $('hud').querySelector('[data-act=fs]'); if (b) b.classList.toggle('act', FS.on()); };
    document.addEventListener('fullscreenchange', fsSync); document.addEventListener('webkitfullscreenchange', fsSync);
    let idleT = 0; const wake = () => { document.body.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => { if (G.mode === 'game' && !G.explore && !G.choice && !Panel.open) document.body.classList.add('idle'); }, 2600); };
    window.addEventListener('mousemove', wake); window.addEventListener('mousedown', wake);
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
    game.addEventListener('mousedown', onClick);
    game.addEventListener('contextmenu', e => e.preventDefault());
    $('hud').addEventListener('mousedown', e => e.stopPropagation());
    $('hud').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; Sound.sfx('click'); hudAct(b.dataset.act); });
    setScene('black');
    let last = performance.now();
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      try { update(dt); render(); } catch (e) { console.error(e); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  function resize() {
    scale = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
    game.style.transform = `translate(-50%, -50%) scale(${scale})`;
  }
  function toGame(e) { const r = game.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; }

  /* ---------------- settings & save ---------------- */
  function loadSettings() {
    try { const s = JSON.parse(localStorage.getItem(SET_KEY) || 'null'); if (s) Object.assign(G.settings, s); } catch (e) { }
    LANG.cur = G.settings.lang || 'fil';
    if (G.settings.amb == null) G.settings.amb = .8; if (G.settings.subSize == null) G.settings.subSize = 1;
    Object.assign(Sound.settings, { music: G.settings.music, sfx: G.settings.sfx, amb: G.settings.amb, muted: G.settings.muted });
    applySubSize();
  }
  function saveSettings() {
    G.settings.lang = LANG.cur;
    try { localStorage.setItem(SET_KEY, JSON.stringify(G.settings)); } catch (e) { }
    Object.assign(Sound.settings, { music: G.settings.music, sfx: G.settings.sfx, amb: G.settings.amb, muted: G.settings.muted }); Sound.applyVolumes();
    applySubSize();
  }
  function applySubSize() { const k = [.85, 1, 1.22][G.settings.subSize == null ? 1 : G.settings.subSize] || 1; document.documentElement.style.setProperty('--sub', k); }
  function getSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; } }
  function writeSave(id) {
    const st = STORY.find(s => s.id === id);
    const data = { scene: id, choices: G.choices, flags: G.flags, at: Date.now(), title: st ? st.title : null };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) { }
    toast(L(STR.saved));
  }
  function toast(txt, ms) { const t = $('toast'); t.textContent = txt; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), ms || 1800); }

  /* ---------------- run control ---------------- */
  function chk(r) { if (r !== G.run) throw ABORT; }
  function abortAll() {
    G.run++;
    G.timers.splice(0).forEach(t => t.res()); G.tweens.splice(0).forEach(t => t.res && t.res());
    if (G.adv) { const a = G.adv; G.adv = null; a.res(); }
    if (G.typing) { const ty = G.typing; G.typing = null; ty.res(); }
    if (G.choice) { const c = G.choice; G.choice = null; c.res(-1); }
    if (G.explore) { const x = G.explore; G.explore = null; x.res(); }
    clearExploreUI(); hideDialogue(); hideThought(); $('choices').classList.remove('on'); $('narration').classList.remove('on');
    $('objective').classList.remove('on'); $('loc').classList.remove('on'); $('card').classList.remove('on'); $('intro-tag').classList.remove('on');
    $('bars').classList.remove('on');
    Phone.reset();
    Race.stop();
    Cine.reset(); if (typeof TimeShift !== 'undefined') TimeShift.reset();
    G.skip = false; G.auto = false; G.follow = null; updateHud();
  }
  function wait(ms) {
    const r = G.run;
    return new Promise(res => G.timers.push({ left: ms / 1000, res })).then(() => chk(r));
  }
  function tween(obj, props, ms, ease) {
    const r = G.run; ease = U.ease[ease || 'inOut'];
    const from = {}; for (const k in props) from[k] = obj[k];
    return new Promise(res => G.tweens.push({ obj, props, from, dur: Math.max(.001, ms / 1000), t: 0, ease, res })).then(() => chk(r));
  }

  /* ---------------- scene & actors ---------------- */
  function setScene(name, opts) {
    const sc = BG[name](opts || {});
    const stat = document.createElement('canvas'); stat.width = sc.w; stat.height = 900;
    sc.build(stat.getContext('2d'));
    G.scene = sc; G.stat = stat; G.sceneName = name; G.sceneOpts = opts || {};
    if (typeof Weather !== 'undefined') Weather.clear();
    G.actors = {}; G.follow = null; G.furn = [];
    if (typeof Crowd !== 'undefined') Crowd.attach(sc, name, opts || {});
    G.cam = { cx: 800, cy: 450, z: 1 };
    return sc;
  }
  function place(id, look, x, o) {
    o = o || {};
    const a = { id, look, x, y: o.y != null ? o.y : G.scene.floor, s: o.s || 1, facing: o.facing || 1, pose: o.pose || 'stand', expr: o.expr || 'neutral', alpha: o.alpha == null ? 1 : o.alpha, z: o.z || 0, phase: Math.random() * 6, seat: o.seat, hidden: false };
    // anything else the scene asks for (blanket, bed height, table height, reach…) rides along
    for (const k in o) if (k !== 'extra' && !(k in a)) a[k] = o[k];
    Object.assign(a, o.extra || {});
    G.actors[id] = a; return a;
  }
  // set down a table (or other furniture) in the current scene: E.furn('dtable', x, { top, w, dishes })
  function furn(kind, x, o) { const f = Object.assign({ kind, x, y: G.scene.floor }, o || {}); (G.furn = G.furn || []).push(f); return f; }
  function actor(id) { return G.actors[id]; }
  function remove(id) { delete G.actors[id]; }

  /* ---------------- update ---------------- */
  function update(dt) {
    const paused = G.paused;
    if (!paused) G.t += dt;
    const sp = (G.skip || G.ctrlSkip) && G.mode === 'game' ? 6 : 1;
    if (!paused) {
      for (let i = G.timers.length - 1; i >= 0; i--) { const tm = G.timers[i]; tm.left -= dt * sp; if (tm.left <= 0) { G.timers.splice(i, 1); tm.res(); } }
      for (let i = G.tweens.length - 1; i >= 0; i--) {
        const tw = G.tweens[i]; tw.t += dt * sp; const k = Math.min(1, tw.t / tw.dur), e = tw.ease(k);
        for (const p in tw.props) tw.obj[p] = tw.from[p] + (tw.props[p] - tw.from[p]) * e;
        if (k >= 1) { G.tweens.splice(i, 1); tw.res(); }
      }
      // typewriter
      const ty = G.typing;
      if (ty) {
        const speeds = [0, 28, 48, 90, 99999];
        const cps = speeds[G.settings.textSpeed] * ((G.skip || G.ctrlSkip) ? 20 : 1) * (ty.slow || 1);
        if (ty.hold > 0) ty.hold -= dt;
        else {
          ty.acc += dt * cps;
          while (ty.acc >= 1 && ty.i < ty.text.length) {
            ty.acc -= 1; ty.i++;
            const ch = ty.text[ty.i - 1];
            if (cps < 1000) { if ('.!?…'.includes(ch) && ty.text[ty.i] !== '.' ) { ty.hold = .32; ty.acc = 0; break; } if (',;—'.includes(ch)) { ty.hold = .12; ty.acc = 0; break; } }
          }
          if (ty.i >= ty.text.length) ty.i = ty.text.length;
        }
        ty.el.textContent = ty.text.slice(0, ty.i);
        if (ty.i >= ty.text.length) { G.typing = null; ty.res(); }
      }
      // auto / skip advance
      if (G.adv && !G.typing) {
        const a = G.adv; a.age += dt;
        if ((G.skip || G.ctrlSkip) && a.age > .08) advance(true);
        else if (G.auto && a.age > G.settings.autoDelay * (.9 + a.len / 45)) advance(true);
      }
      for (const id in G.actors) Chars.update(G.actors[id], dt);
      if (G.explore) updateExplore(dt);
      if (G.scene && G.scene.name === 'court') G.scene.music = Sound.current === 'dance';
    }
    if (G.follow) { const a = G.actors[G.follow]; if (a) G.cam.cx += (a.x - G.cam.cx) * Math.min(1, dt * 3.2); }
    G.shake *= Math.pow(.02, dt);
  }

  /* ---------------- render ---------------- */
  function clampCam(cam, sc) {
    const z = cam.z, hw = 800 / z, hh = 450 / z;
    if (sc.w * z <= 1600) cam.cx = sc.w / 2; else cam.cx = U.clamp(cam.cx, hw, sc.w - hw);
    cam.cy = U.clamp(cam.cy, hh, 900 - hh);
  }
  let actC = null;
  function actorLayer(vw, vh) {
    if (!actC || actC.width !== vw || actC.height !== vh) { actC = document.createElement('canvas'); actC.width = vw; actC.height = vh; }
    return actC;
  }
  function depthList(sc, actors, t, furn) {
    const items = [];
    if (typeof Furn !== 'undefined') for (const f of Furn.items(sc, actors, t, furn)) items.push(f);
    for (const a of actors) if (!a.hidden) items.push({ z: a.z || 0, y: a.y, a });
    if (sc.sprites) for (const sp of sc.sprites(t)) items.push({ z: sp.z || 0, y: sp.y, sp });
    if (sc.occl) for (const o of sc.occl) items.push({ z: o.z || 0, y: o.y, o });
    return items.sort((p, q) => p.z - q.z || p.y - q.y);
  }
  function occPath(c, o) { c.beginPath(); const p = o.poly; c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); }
  function drawItem(c, it, t, stat, layer) {
    if (it.a) Chars.draw(c, it.a, t);
    else if (it.sp) it.sp.draw(c, t);
    else if (it.o) {
      if (layer) { c.save(); c.globalCompositeOperation = 'destination-out'; occPath(c, it.o); c.fillStyle = '#000'; c.fill(); c.restore(); }
      else { c.save(); occPath(c, it.o); c.clip(); c.drawImage(stat, 0, 0); c.restore(); }
    }
  }
  /* painted finish on the character layer (only touches pixels already drawn there):
     one key light for the whole scene, so everyone is lit from the same side; ambient
     occlusion toward the feet; a soft sheen on the head; fine brush grain */
  let _grain = null;
  function grainCanvas() {
    if (_grain) return _grain;
    const n = document.createElement('canvas'); n.width = n.height = 160; const x = n.getContext('2d');
    for (let i = 0; i < 3200; i++) {
      const v = Math.random(), px = Math.random() * 160, py = Math.random() * 160, r = .35 + Math.random() * .6;
      x.fillStyle = v < .5 ? `rgba(0,0,0,${.018 + Math.random() * .025})` : `rgba(255,250,240,${.015 + Math.random() * .02})`;
      x.beginPath(); x.ellipse(px, py, r * 1.6, r, Math.random() * 3, 0, Math.PI * 2); x.fill();
    }
    return (_grain = n);
  }
  function material(ax, actors, w2s, z, AL, vw, vh, cam) {
    const fromRight = AL.rim && AL.rim.from === 'right';
    ax.save(); ax.globalCompositeOperation = 'source-atop';
    for (const a of actors) {
      if (a.hidden || (a.alpha != null && a.alpha < .05)) continue;
      const s = (a.s || 1), lying = a.pose && /^(lie|sleep|pillow)/.test(a.pose);
      const [x0, y0] = w2s(a.x - 110 * s, a.y - (lying ? 260 : 420) * s), [x1, y1] = w2s(a.x + 110 * s, a.y + 6);
      const W = x1 - x0, H = y1 - y0; if (x1 < 0 || x0 > vw || y1 < 0 || y0 > vh) continue;
      // key light from one side, form shadow on the other
      const g = ax.createLinearGradient(fromRight ? x1 : x0, 0, fromRight ? x0 : x1, 0);
      g.addColorStop(0, 'rgba(255,246,228,0.12)'); g.addColorStop(.4, 'rgba(255,246,228,0)'); g.addColorStop(.58, 'rgba(10,14,30,0)'); g.addColorStop(1, 'rgba(10,14,30,0.17)');
      ax.fillStyle = g; ax.fillRect(x0, y0, W, H);
      if (!lying) { // ambient occlusion toward the floor
        const o = ax.createLinearGradient(0, y0 + H * .55, 0, y1); o.addColorStop(0, 'rgba(12,12,26,0)'); o.addColorStop(1, 'rgba(12,12,26,0.2)');
        ax.fillStyle = o; ax.fillRect(x0, y0 + H * .55, W, H * .45);
      }
      if (a.headX != null) { // soft sheen across the crown of the head
        const [hx, hy] = w2s(a.headX, a.headY - 40 * s), r = 70 * s * z;
        const h = ax.createRadialGradient(hx + (fromRight ? 12 : -12) * s * z, hy - 20 * s * z, 0, hx, hy, r);
        h.addColorStop(0, 'rgba(255,244,226,0.12)'); h.addColorStop(1, 'rgba(255,244,226,0)'); ax.fillStyle = h; ax.fillRect(hx - r, hy - r, r * 2, r * 2);
      }
    }
    // brush grain, anchored to the world so it doesn't swim when the camera moves
    const pat = ax.createPattern(grainCanvas(), 'repeat');
    if (pat.setTransform) pat.setTransform(new DOMMatrix().translateSelf((-cam.cx * z) % 160, (-cam.cy * z) % 160).scaleSelf(Math.max(.7, z * .6)));
    ax.fillStyle = pat; ax.fillRect(0, 0, vw, vh);
    ax.restore();
  }
  function drawWorld(c, sc, stat, actors, cam, t, vw, vh, lc, lx) {
    clampCam(cam, sc);
    const k = vw / 1600, z = cam.z * k;
    const L = sc.lights ? sc.lights(t, actors) : null;
    const w2s = (x, y) => [(x - cam.cx) * z + vw / 2, (y - cam.cy) * z + vh / 2];
    c.save();
    c.fillStyle = '#000'; c.fillRect(0, 0, vw, vh);
    c.translate(vw / 2, vh / 2); c.scale(z, z); c.translate(-cam.cx, -cam.cy);
    if (sc.back) sc.back(c, t, cam);
    // copy only the part of the plate the camera sees (plates are up to 4000px wide)
    { const hw = vw / 2 / z, hh = vh / 2 / z;
      const x0 = Math.max(0, Math.floor(cam.cx - hw) - 1), y0 = Math.max(0, Math.floor(cam.cy - hh) - 1);
      const x1 = Math.min(stat.width, Math.ceil(cam.cx + hw) + 1), y1 = Math.min(stat.height, Math.ceil(cam.cy + hh) + 1);
      if (x1 > x0 && y1 > y0) c.drawImage(stat, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); }
    sc.anim(c, t);
    // depth: characters, moving props (vehicles) and occluders cut from the plate are sorted together
    // by layer (z) then by ground line (y). An occluder hides everything sorted before it.
    const list = depthList(sc, actors, t, sc === G.scene ? G.furn : null);
    // every scene draws its people on their own layer so they can be lit and given a painted finish
    const AL = (L && L.actor) || {};
    {
      // characters get their own light: drawn on a layer, shaded there, then composited
      c.restore();
      const ac = actorLayer(vw, vh), ax = ac.getContext('2d');
      ax.setTransform(1, 0, 0, 1, 0, 0); ax.globalCompositeOperation = 'source-over'; ax.clearRect(0, 0, vw, vh);
      ax.translate(vw / 2, vh / 2); ax.scale(z, z); ax.translate(-cam.cx, -cam.cy);
      for (const it of list) drawItem(ax, it, t, stat, true);
      ax.setTransform(1, 0, 0, 1, 0, 0);
      material(ax, actors, w2s, z, AL, vw, vh, cam);
      if (AL.dark) {
        lx.save(); lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, lc.width, lc.height); lx.fillStyle = AL.dark; lx.fillRect(0, 0, vw, vh);
        lx.globalCompositeOperation = 'destination-out';
        for (const h of (AL.holes || [])) { const [x, y] = w2s(h.x, h.y), r = h.r * z; const g = lx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${h.a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); lx.fillStyle = g; lx.fillRect(x - r, y - r, r * 2, r * 2); }
        lx.restore();
        ax.globalCompositeOperation = 'source-atop'; ax.drawImage(lc, 0, 0, vw, vh, 0, 0, vw, vh);
      }
      ax.globalCompositeOperation = 'source-atop';
      if (AL.tint) { ax.fillStyle = AL.tint; ax.fillRect(0, 0, vw, vh); }
      for (const gl of (AL.glows || [])) { const [x, y] = w2s(gl.x, gl.y), r = gl.r * z; const g = ax.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${gl.col},${gl.a})`); g.addColorStop(1, `rgba(${gl.col},0)`); ax.fillStyle = g; ax.fillRect(x - r, y - r, r * 2, r * 2); }
      if (AL.rim) { // warm/cool light from one side
        const g = ax.createLinearGradient(0, 0, vw, 0); const r0 = AL.rim; g.addColorStop(r0.from === 'right' ? 1 : 0, `rgba(${r0.col},${r0.a})`); g.addColorStop(r0.from === 'right' ? 0.4 : 0.6, `rgba(${r0.col},0)`); ax.fillStyle = g; ax.fillRect(0, 0, vw, vh);
      }
      ax.globalCompositeOperation = 'source-over';
      c.drawImage(ac, 0, 0);
      c.save(); c.translate(vw / 2, vh / 2); c.scale(z, z); c.translate(-cam.cx, -cam.cy);
    }
    if (sc.fg) sc.fg(c, t, cam);
    c.restore();
    if (L) {
      if (L.tint) { c.fillStyle = L.tint; c.fillRect(0, 0, vw, vh); }
      if (L.dark) {
        lx.save(); lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, lc.width, lc.height); lx.fillStyle = L.dark; lx.fillRect(0, 0, vw, vh);
        lx.globalCompositeOperation = 'destination-out';
        for (const h of L.holes) { const [x, y] = w2s(h.x, h.y), r = h.r * z; const g = lx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${h.a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); lx.fillStyle = g; lx.fillRect(x - r, y - r, r * 2, r * 2); }
        lx.restore();
        c.drawImage(lc, 0, 0, vw, vh, 0, 0, vw, vh);
      }
      if (L.glows && L.glows.length) {
        c.save(); c.globalCompositeOperation = 'lighter';
        for (const gl of L.glows) { const [x, y] = w2s(gl.x, gl.y), r = gl.r * z; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${gl.col},${gl.a})`); g.addColorStop(1, `rgba(${gl.col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
        c.restore();
      }
    }
  }
  function render() {
    if (!G.scene) return;
    const cam = G.cam;
    const sh = G.shake > .5 ? { cx: cam.cx + (Math.random() - .5) * G.shake, cy: cam.cy + (Math.random() - .5) * G.shake, z: cam.z } : cam;
    drawWorld(ctx, G.scene, G.stat, Object.values(G.actors), sh, G.t, 1600, 900, lightC, lightX);
    if (sh !== cam) { cam.cx = U.clamp(cam.cx, 0, 99999); }
    if (typeof Weather !== 'undefined') Weather.draw(ctx, G.t, 1600, 900, G.dt);
    if (Cine.active) Cine.draw(G.t);
    if (G.explore) positionHotspots(); else padOn(false);
    if (G.tagFollow) positionTag();
  }
  /* render a still image for phone posts */
  function snapshot(bgName, opts, actors, cam, w, h, t) {
    const sc = BG[bgName](opts || {}); const stat = document.createElement('canvas'); stat.width = sc.w; stat.height = 900; sc.build(stat.getContext('2d'));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
    const lc = document.createElement('canvas'); lc.width = w; lc.height = h;
    const list = (actors || []).map(a => Object.assign({ y: sc.floor, s: 1, facing: 1, pose: 'stand', expr: 'neutral', phase: 0 }, a));
    const camC = Object.assign({ cx: 800, cy: 450, z: 1 }, cam || {});
    // non-16:9 sizes: fit height
    const vw = w, vh = h, k = vw / 1600; if (vh / k > 900) camC.z = Math.max(camC.z, (vh / k) / 900);
    drawWorld(c, sc, stat, list, camC, t || 2, vw, vh, lc, lc.getContext('2d'));
    return cv;
  }

  /* ---------------- grading ---------------- */
  const GRADES = {
    none: { f: 'none', leak: 0, vig: 1 },
    night: { f: 'saturate(0.9) contrast(1.05)', leak: 0, vig: 1 },
    y2018: { f: 'saturate(1.18) contrast(1.03) brightness(1.04) sepia(0.06)', leak: 1, vig: .7 },
    y2020: { f: 'saturate(0.55) contrast(0.96) brightness(0.95)', leak: 0, vig: 1 },
    silence: { f: 'saturate(0.18) contrast(0.92) brightness(0.72)', leak: 0, vig: 1.3 },
    y2022: { f: 'saturate(0.88) contrast(1.0) brightness(1.0)', leak: .3, vig: .9 },
    sunset: { f: 'saturate(1.05) contrast(1.02) sepia(0.08)', leak: .8, vig: .9 },
    flash: { f: 'brightness(1.8) saturate(0.4) blur(2px)', leak: 1, vig: .5 },
  };
  function grade(name, ms) {
    const g = GRADES[name] || GRADES.none;
    view.style.transition = `filter ${(ms == null ? 2400 : ms) / 1000}s ease`;
    view.style.filter = g.f; $('cine').style.filter = g.f; $('leak').style.opacity = g.leak; $('vignette').style.opacity = g.vig;
  }

  /* ---------------- overlays ---------------- */
  function fade(to, ms, color) {
    const f = $('fade'); if (color) f.style.background = color;
    const r = G.run;
    const sp = (G.skip || G.ctrlSkip) ? 4 : 1;
    f.style.transition = `opacity ${(ms / sp) / 1000}s ease`; void f.offsetWidth; f.style.opacity = to;
    return wait(ms).then(() => chk(r));
  }
  function fadeNow(to, color) { const f = $('fade'); if (color) f.style.background = color; f.style.transition = 'none'; f.style.opacity = to; void f.offsetWidth; }
  async function card(a, b, ms, o) {
    o = o || {}; const r = G.run;
    const c = $('card'); c.className = o.cls || ''; c.querySelector('.cd-a').textContent = L(a); c.querySelector('.cd-b').textContent = L(b);
    void c.offsetWidth; c.classList.add('on');
    await wait(ms || 3800); chk(r);
    c.classList.remove('on'); await wait(1400); chk(r);
  }
  function loc(a, b, ms) {
    const l = $('loc'); l.querySelector('.loc-a').textContent = L(a); l.querySelector('.loc-b').textContent = L(b || '');
    l.classList.add('on'); clearTimeout(loc._t); loc._t = setTimeout(() => l.classList.remove('on'), ms || 5200);
  }
  function tag(id, name, desc) {
    const t = $('intro-tag'); t.querySelector('.it-name').textContent = L(name); t.querySelector('.it-desc').textContent = L(desc);
    G.tagFollow = id; positionTag(); t.classList.add('on'); clearTimeout(tag._t);
    tag._t = setTimeout(() => { t.classList.remove('on'); G.tagFollow = null; }, 4200);
  }
  function w2s(x, y) { const c = G.cam; return [(x - c.cx) * c.z + 800, (y - c.cy) * c.z + 450]; }
  function positionTag() {
    const a = G.actors[G.tagFollow]; if (!a) return;
    const [x, y] = w2s(a.x, a.y - 500 * (a.s || 1));
    const t = $('intro-tag'); t.style.left = U.clamp(x - 40, 30, 1250) + 'px'; t.style.top = U.clamp(y, 60, 600) + 'px';
  }
  function bars(on) { $('bars').classList.toggle('on', !!on); }

  /* ---------------- dialogue ---------------- */
  function speakerName(who) { const c = Chars.CAST[who]; return c ? L(c.name) : (who || ''); }
  function hideDialogue() { $('dialogue').classList.remove('on'); $('dialogue').querySelector('.adv').classList.remove('on'); for (const id in G.actors) G.actors[id].talking = false; }
  function hideThought() { $('thought').classList.remove('on'); $('thought').querySelector('.adv').classList.remove('on'); }
  function typeInto(el, text, slow) {
    return new Promise(res => { G.typing = { el, text, i: 0, acc: 0, hold: 0, res, slow }; el.textContent = ''; });
  }
  function waitAdvance(len, advEl) {
    return new Promise(res => { G.adv = { res, age: 0, len: len || 20, el: advEl }; if (advEl) advEl.classList.add('on'); });
  }
  function advance(fromAuto) {
    const now = performance.now();
    if (!fromAuto && now - G.lastAdv < 150) return;
    if (G.typing) { G.typing.i = G.typing.text.length; G.typing.hold = 0; G.lastAdv = now; return; }
    if (G.adv) { const a = G.adv; G.adv = null; if (a.el) a.el.classList.remove('on'); G.lastAdv = now; Sound.sfx('click'); a.res(); }
  }
  /* say(who, expr|pose, fil, en) */
  async function say(who, ex, fil, en, o) {
    o = o || {}; const r = G.run; chk(r);
    hideThought();
    const text = LANG.cur === 'fil' ? fil : (en != null ? en : fil);
    const a = G.actors[who];
    if (a && ex) { const [e, p] = ex.split('|'); if (e) a.expr = e; if (p) a.pose = p; }
    const d = $('dialogue'), nm = d.querySelector('.dl-name');
    nm.textContent = o.name != null ? L(o.name) : speakerName(who);
    const col = (Chars.CAST[who] || {}).color || '#fff'; nm.style.background = col;
    d.classList.add('on');
    for (const id in G.actors) G.actors[id].talking = false;
    if (a && !o.silent) a.talking = true;
    await typeInto(d.querySelector('.dl-text'), text); chk(r);
    if (a) a.talking = false;
    G.history.push({ n: nm.textContent, t: text });
    await waitAdvance(text.length, d.querySelector('.adv')); chk(r);
  }
  async function think(fil, en, o) {
    o = o || {}; const r = G.run; chk(r);
    hideDialogue();
    const text = LANG.cur === 'fil' ? fil : (en != null ? en : fil);
    const th = $('thought'); clearTimeout(floatThought._t); th.classList.remove('float'); th.classList.toggle('side', !!o.side || phoneUp());
    th.classList.add('on');
    await typeInto(th.querySelector('.th-text'), text, o.slow); chk(r);
    G.history.push({ n: '', t: text, th: true });
    await waitAdvance(text.length, th.querySelector('.adv')); chk(r);
    if (o.keep !== true) { /* stays visible until next line replaces it */ }
  }
  function clearText() { hideDialogue(); hideThought(); }
  /* non-blocking floating thought (used while scrolling the phone) */
  // the phone held up on the right (portrait): thoughts go beside it, in the free space on the left.
  // With no phone, or the phone turned sideways filling the screen, they sit in the middle.
  function phoneUp() { const ph = $('phone'); return !!(ph && ph.classList.contains('on') && !ph.classList.contains('land')); }
  function floatThought(fil, en, ms) {
    const th = $('thought'); const text = LANG.cur === 'fil' ? fil : en;
    th.classList.remove('side'); th.classList.toggle('mid', !phoneUp()); th.querySelector('.th-text').textContent = text; th.classList.add('on', 'float');
    G.history.push({ n: '', t: text, th: true });
    clearTimeout(floatThought._t); floatThought._t = setTimeout(() => th.classList.remove('on', 'float'), ms || 4200);
  }
  /* black-screen narration */
  async function narr(fil, en, o) {
    o = o || {}; const r = G.run; chk(r);
    const n = $('narration'), tx = n.querySelector('.nr-text'), hint = n.querySelector('.nr-hint');
    n.classList.add('on'); tx.classList.remove('on'); await wait(o.gap == null ? 700 : o.gap); chk(r);
    tx.textContent = LANG.cur === 'fil' ? fil : en; tx.style.fontSize = o.size ? o.size + 'px' : '';
    void tx.offsetWidth; tx.classList.add('on');
    G.history.push({ n: '', t: tx.textContent, th: true });
    // the line can be advanced as soon as it starts to appear; a click that lands while it is
    // still fading in is kept (not swallowed) and honoured once it has been readable for a moment
    hint.textContent = L(STR.narrHint); const ht = setTimeout(() => hint.classList.add('on'), 3900);
    const t0 = performance.now();
    await waitAdvance(tx.textContent.length * (o.autoMul || 1), null); chk(r);
    const shown = performance.now() - t0; if (shown < 1100) { await wait(1100 - shown); chk(r); }
    clearTimeout(ht); hint.classList.remove('on'); tx.classList.remove('on');
  }
  async function narrEnd() { const r = G.run; await wait(900); chk(r); $('narration').classList.remove('on'); await wait(1000); chk(r); }

  /* ---------------- choices ---------------- */
  async function choice(q, opts) {
    const r = G.run; chk(r);
    hideDialogue();
    const box = $('choices'); box.innerHTML = '';
    if (q) U.el('div', 'ch-q', box, U.esc(L(q)));
    const els = opts.map((o, i) => { const b = U.el('div', 'ch', box, `<span class="k">${i + 1}</span>${U.esc(L(o))}`); b.style.animationDelay = (i * .08) + 's'; return b; });
    box.classList.add('on');
    const idx = await new Promise(res => {
      const st = { sel: 0, res, els, born: performance.now() };
      const upd = () => els.forEach((e, i) => e.classList.toggle('sel', i === st.sel));
      st.upd = upd; upd();
      els.forEach((e, i) => {
        e.addEventListener('mouseenter', () => { st.sel = i; upd(); Sound.sfx('hover'); });
        e.addEventListener('mousedown', ev => { ev.stopPropagation(); if (performance.now() - st.born < 350) return; pick(i); });
      });
      function pick(i) { if (G.choice !== st) return; G.choice = null; G.lastAdv = performance.now() + 250; Sound.sfx('pop'); res(i); }
      st.pick = pick; G.choice = st;
    });
    box.classList.remove('on'); chk(r);
    return idx;
  }

  /* ---------------- objectives ---------------- */
  function objective(items, flash) {
    const o = $('objective');
    if (!items) { o.classList.remove('on'); return; }
    if (!Array.isArray(items[0])) items = [items];
    o.querySelector('.obj-h').textContent = L(STR.objective);
    o.querySelector('.obj-t').innerHTML = items.map(it => `<div class="${it[2] ? 'done' : ''}">${it[2] ? '✓ ' : '• '}${U.esc(L(it))}</div>`).join('');
    o.classList.add('on');
    if (flash !== false) { o.classList.remove('flash'); void o.offsetWidth; o.classList.add('flash'); Sound.sfx('chime'); }
  }

  /* ---------------- exploration ---------------- */
  function explore(cfg) {
    const r = G.run;
    return new Promise(res => {
      const p = G.actors[cfg.player || 'migs'];
      G.explore = Object.assign({ res, busy: false, target: null, speed: 330, near: null, p, finished: false }, cfg);
      G.explore.finish = () => { if (G.explore && !G.explore.finished) { G.explore.finished = true; const x = G.explore; G.explore = null; clearExploreUI(); p.pose = 'stand'; x.res(); } };
      G.follow = p.id;
      buildHotspots();
    }).then(() => chk(r));
  }
  function clearExploreUI() { $('hotspots').innerHTML = ''; $('prompt').classList.remove('on'); padOn(false); }
  /* ---------------- touch walk pad: ◀ ▶ hold to walk, E to interact ---------------- */
  const isTouch = () => /[?&]touch=1/.test(location.search) || matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints || 0) > 0;
  let padInit = false;
  function padSetup() {
    if (padInit) return; padInit = true;
    const pad = $('pad'); if (!pad) return;
    if (pad.parentElement !== document.body) document.body.appendChild(pad); // fixed to the real screen, never cropped with the stage
    pad.querySelectorAll('.pk').forEach(b => {
      const k = b.dataset.k;
      const up = e => { b.classList.remove('down'); if (k !== 'act') G.keys[k] = false; };
      b.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation(); Sound.init();
        try { b.setPointerCapture(e.pointerId); } catch (_) { }
        b.classList.add('down');
        const X = G.explore; if (!X || X.busy || G.paused) return;
        if (k === 'act') { if (X.near) interact(X.near); return; }
        X.target = null; G.keys[k] = true;
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, up));
      b.addEventListener('click', e => e.stopPropagation());
      b.addEventListener('contextmenu', e => e.preventDefault());
    });
  }
  function padOn(on) {
    const pad = $('pad'); if (!pad) return;
    if (on) padSetup();
    if (pad.classList.contains('on') !== !!on) pad.classList.toggle('on', !!on);
    if (!on && (G.keys.left || G.keys.right) && pad.querySelector('.down')) { G.keys.left = G.keys.right = false; pad.querySelectorAll('.down').forEach(b => b.classList.remove('down')); }
  }
  function buildHotspots() {
    const box = $('hotspots'); box.innerHTML = '';
    const X = G.explore; if (!X) return;
    X.hotspots.forEach(h => {
      const d = U.el('div', 'hs', box); h._el = d;
      d.addEventListener('mousedown', ev => { ev.stopPropagation(); if (!G.explore || X.busy || G.paused) return; if (h.enabled && !h.enabled()) return; X.target = h; });
    });
  }
  function positionHotspots() {
    const X = G.explore; if (!X) return;
    X.hotspots.forEach(h => {
      const en = !h.enabled || h.enabled();
      const d = h._el; if (!d) return;
      d.style.display = en && !X.busy ? 'block' : 'none';
      const [x, y] = w2s(h.x - (h.w || 120) / 2, h.y - (h.h || 160) / 2);
      d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.width = (h.w || 120) * G.cam.z + 'px'; d.style.height = (h.h || 160) * G.cam.z + 'px';
      d.classList.toggle('goal', !!(h.goal && h.goal()));
      d.title = L(h.label);
    });
    padOn(isTouch() && G.mode === 'game' && !G.paused && !X.busy && !G.choice && !document.querySelector('#phone.on'));
    { const a = document.querySelector('#pad .act'); if (a) a.classList.toggle('dim', !X.near); }
    const pr = $('prompt');
    if (X.near && !X.busy) { const [x, y] = w2s(X.near.x, X.near.y - (X.near.h || 160) / 2 - 10); pr.innerHTML = `<b>E</b>${U.esc(L(X.near.label))}`; pr.style.left = x + 'px'; pr.style.top = Math.max(60, y) + 'px'; pr.classList.add('on'); }
    else pr.classList.remove('on');
  }
  function updateExplore(dt) {
    const X = G.explore, p = X.p; if (!p) return;
    if (X.busy || G.choice) { if (p.pose === 'walk') p.pose = 'stand'; X.near = null; return; }
    let dir = 0;
    if (G.keys.left) dir -= 1; if (G.keys.right) dir += 1;
    if (dir) X.target = null;
    if (X.target) { const tx = U.clamp(X.target.x, X.minX, X.maxX); const d = tx - p.x; if (Math.abs(d) < 14) { const h = X.target; X.target = null; interact(h); return; } dir = Math.sign(d); }
    if (dir) {
      p.x = U.clamp(p.x + dir * X.speed * dt, X.minX, X.maxX); p.facing = dir; p.pose = 'walk';
      X.stepT = (X.stepT || 0) + dt; if (X.stepT > .32) { X.stepT = 0; Sound.sfx('step'); }
    } else if (p.pose === 'walk') p.pose = 'stand';
    // nearest
    let best = null, bd = 1e9;
    for (const h of X.hotspots) { if (h.enabled && !h.enabled()) continue; const d = Math.abs(h.x - p.x); if (d < (h.range || 110) && d < bd) { bd = d; best = h; } }
    X.near = best;
    if (X.onUpdate) X.onUpdate(dt);
  }
  async function interact(h) {
    const X = G.explore; if (!X || X.busy) return;
    if (h.enabled && !h.enabled()) return;
    X.busy = true; X.near = null; $('prompt').classList.remove('on');
    const p = X.p; if (Math.abs(h.x - p.x) > 4) p.facing = Math.sign(h.x - p.x) || p.facing; p.pose = 'stand';
    Sound.sfx('click');
    try { await h.act(); } catch (e) { if (e !== ABORT) console.error(e); else return; }
    clearText();
    if (G.explore === X) X.busy = false;
  }

  /* ---------------- input ---------------- */
  function onKey(e) {
    if (e.key === 'Tab') e.preventDefault();
    if (G.mode === 'boot') { return Boot.key(e); }
    if (Panel.open) { Panel.key(e); return; }
    if (G.mode === 'credits') { Credits.key(e); return; }
    if (G.mode === 'menu') { Menu.key(e); return; }
    if (G.intro && e.key === 'Escape') { e.preventDefault(); Intro.skip(); return; }
    if (e.key === 'Escape') { e.preventDefault(); if (G.mode === 'game') { if (Race && Race.active) Race.pause(true); Pause.open(); } return; }
    if (G.paused) return;
    if (e.key === 'Control') { G.ctrlSkip = true; return; }
    if (Race && Race.active) { Race.key(e, true); return; }
    if (Phone && Phone.key(e)) { e.preventDefault(); return; }
    if ((e.key === 'f' || e.key === 'F') && !e.repeat && G.mode === 'game') { FS.toggle(); return; }
    if (G.choice) {
      const c = G.choice;
      if (['ArrowUp', 'ArrowLeft', 'w', 'W'].includes(e.key)) { c.sel = (c.sel + c.els.length - 1) % c.els.length; c.upd(); Sound.sfx('hover'); e.preventDefault(); }
      else if (['ArrowDown', 'ArrowRight', 's', 'S'].includes(e.key)) { c.sel = (c.sel + 1) % c.els.length; c.upd(); Sound.sfx('hover'); e.preventDefault(); }
      else if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); if (performance.now() - c.born > 350) c.pick(c.sel); }
      else if (e.key === ' ') e.preventDefault(); // Space never picks a choice
      else if (/^[1-9]$/.test(e.key) && +e.key <= c.els.length) { c.sel = +e.key - 1; c.upd(); if (performance.now() - c.born > 350) c.pick(c.sel); }
      return;
    }
    if (G.explore && !G.explore.busy) {
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) { G.keys.left = true; e.preventDefault(); return; }
      if (['ArrowRight', 'd', 'D'].includes(e.key)) { G.keys.right = true; e.preventDefault(); return; }
      if (['e', 'E', 'Enter', ' '].includes(e.key) && !e.repeat) { e.preventDefault(); if (G.explore.near) interact(G.explore.near); return; }
    }
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); advance(); return; }
    if ((e.key === 'h' || e.key === 'H') && !e.repeat) { hudAct('log'); return; }
    if ((e.key === 'a' || e.key === 'A') && !e.repeat && !G.explore) { hudAct('auto'); return; }
  }
  function onKeyUp(e) {
    if (e.key === 'Control') G.ctrlSkip = false;
    if (['ArrowLeft', 'a', 'A'].includes(e.key)) G.keys.left = false;
    if (['ArrowRight', 'd', 'D'].includes(e.key)) G.keys.right = false;
    if (Race && Race.active) Race.key(e, false);
  }
  function onClick(e) {
    Sound.init();
    if (G.mode !== 'game' || G.paused || Panel.open) return;
    if (e.button !== 0) return;
    if (e.target.closest('#phone') || e.target.closest('#choices') || e.target.closest('#hotspots') || e.target.closest('#pad')) return;
    if (G.explore && !G.explore.busy) {
      // click-to-walk on empty ground
      const [gx] = toGame(e); const wx = (gx - 800) / G.cam.z + G.cam.cx;
      G.explore.target = { x: wx, act: async () => { }, label: '' };
      return;
    }
    advance();
  }
  function hudAct(act) {
    if (G.mode !== 'game') return;
    if (act === 'pause') { Pause.open(); }
    if (act === 'auto') { G.auto = !G.auto; if (G.auto) G.skip = false; updateHud(); }
    if (act === 'skip') { G.skip = !G.skip; if (G.skip) G.auto = false; updateHud(); }
    if (act === 'log') { Panel.log(); }
    if (act === 'fs') { FS.toggle(); }
  }
  function updateHud() {
    const h = $('hud'); h.classList.toggle('on', G.mode === 'game' && !G.intro);
    h.querySelector('[data-act=auto]').classList.toggle('act', G.auto);
    h.querySelector('[data-act=skip]').classList.toggle('act', G.skip);
  }

  return { init, setScene, place, furn, actor, remove, wait, tween, fade, fadeNow, card, loc, tag, bars, grade, say, think, narr, narrEnd, floatThought, clearText, choice, objective, explore, chk, abortAll, writeSave, getSave, saveSettings, updateHud, snapshot, toast, hideDialogue, hideThought, advance, w2s };
})();

/* ==========================================================================
   PANELS: settings, pause, log
   ========================================================================== */
const Panel = (() => {
  let open = false, onClose = null, btns = [], sel = 0;
  function el() { return U.$('panel'); }
  function show(html, close) {
    const p = el(); p.innerHTML = `<div class="pn">${html}</div>`; p.classList.add('on'); open = true; onClose = close || null;
    btns = [...p.querySelectorAll('.btn:not([disabled])')]; sel = 0; mark();
    btns.forEach((b, i) => b.addEventListener('mouseenter', () => { sel = i; mark(); }));
    p.onmousedown = e => { e.stopPropagation(); if (e.target === p) close_(); };
    return p;
  }
  function mark() { btns.forEach((b, i) => b.classList.toggle('sel', i === sel)); }
  function close_() { el().classList.remove('on'); el().innerHTML = ''; open = false; const c = onClose; onClose = null; if (c) c(); }
  function key(e) {
    if (e.key === 'Escape') { e.preventDefault(); Sound.sfx('click'); close_(); return; }
    if (!btns.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { sel = (sel + 1) % btns.length; mark(); Sound.sfx('hover'); e.preventDefault(); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { sel = (sel + btns.length - 1) % btns.length; mark(); Sound.sfx('hover'); e.preventDefault(); }
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); btns[sel].click(); }
  }
  function settings(back) {
    const s = G.settings;
    const opt = (k, v, label) => `<button class="opt ${s[k] === v ? 'on' : ''}" data-k="${k}" data-v="${v}">${U.esc(L(label))}</button>`;
    const html = `<h2>${U.esc(L(STR.settings).toUpperCase())}</h2>
      <div class="row"><span>${L(STR.lang)}</span><span class="opts"><button class="opt ${LANG.cur === 'fil' ? 'on' : ''}" data-lang="fil">Filipino</button><button class="opt ${LANG.cur === 'en' ? 'on' : ''}" data-lang="en">English</button></span></div>
      <div class="row"><span>${L(STR.textSpeed)}</span><span class="opts">${opt('textSpeed', 1, STR.slow)}${opt('textSpeed', 2, STR.normal)}${opt('textSpeed', 3, STR.fast)}${opt('textSpeed', 4, STR.instant)}</span></div>
      <div class="row"><span>${L(STR.autoSpeed)}</span><span class="opts">${opt('autoDelay', 3, STR.slow)}${opt('autoDelay', 2, STR.normal)}${opt('autoDelay', 1.2, STR.fast)}</span></div>
      <div class="row"><span>${L(STR.music)}</span><input type="range" min="0" max="1" step="0.05" value="${s.music}" data-r="music"></div>
      <div class="row"><span>${L(STR.sfx)}</span><input type="range" min="0" max="1" step="0.05" value="${s.sfx}" data-r="sfx"></div>
      <div class="row"><span>${L(STR.ambVol)}</span><input type="range" min="0" max="1" step="0.05" value="${s.amb}" data-r="amb"></div>
      <div class="row"><span>${L(STR.subSize)}</span><span class="opts">${opt('subSize', 0, STR.small)}${opt('subSize', 1, STR.normal)}${opt('subSize', 2, STR.large)}</span></div>
      <div class="row"><span>${L(STR.mute)}</span><span class="opts"><button class="opt ${s.muted ? 'on' : ''}" data-mute="1">${L(STR.on)}</button><button class="opt ${!s.muted ? 'on' : ''}" data-mute="0">${L(STR.off)}</button></span></div>
      <div class="row"><span>${L(STR.fullscreen)}</span><span class="opts"><button class="opt ${FS.on() ? 'on' : ''}" data-fs="1">${L(STR.on)}</button><button class="opt ${!FS.on() ? 'on' : ''}" data-fs="0">${L(STR.off)}</button></span></div>
      <div class="btns"><button class="btn" data-back="1">${L(STR.back)}</button></div>`;
    const p = show(html, back);
    p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { s[b.dataset.k] = +b.dataset.v; E.saveSettings(); Sound.sfx('click'); settings(back); });
    p.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { LANG.cur = b.dataset.lang; E.saveSettings(); Sound.sfx('click'); Menu.refresh(); settings(back); });
    p.querySelectorAll('[data-r]').forEach(r => r.oninput = () => { s[r.dataset.r] = +r.value; E.saveSettings(); });
    p.querySelectorAll('[data-mute]').forEach(b => b.onclick = () => { s.muted = b.dataset.mute === '1'; E.saveSettings(); settings(back); });
    p.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => { const want = b.dataset.fs === '1'; s.autoFs = want; E.saveSettings(); Sound.sfx('click'); (want ? FS.enter() : (FS.exit(), Promise.resolve())).then(() => setTimeout(() => settings(back), 250)); });
    p.querySelector('[data-back]').onclick = () => { Sound.sfx('click'); close_(); };
  }
  function log() {
    const items = G.history.slice(-120).map(h => h.th ? `<p class="th">${U.esc(h.t)}</p>` : `<p><span class="n">${U.esc(h.n)}</span>${U.esc(h.t)}</p>`).join('') || `<p>${L(STR.logEmpty)}</p>`;
    const p = show(`<h2>${U.esc(L(STR.log).toUpperCase())}</h2><div class="log">${items}</div><div class="btns"><button class="btn" data-back="1">${L(STR.back)}</button></div>`, () => { G.paused = false; if (Race && Race.active) Race.pause(false); });
    G.paused = true;
    const pn = p.querySelector('.pn'); pn.scrollTop = pn.scrollHeight;
    p.querySelector('[data-back]').onclick = () => close_();
  }
  return { show, close: close_, key, settings, log, get open() { return open; } };
})();

const Pause = {
  open() {
    if (G.mode !== 'game' || Panel.open) return;
    G.paused = true; Sound.sfx('click');
    const done = () => { G.paused = false; if (Race && Race.active) Race.pause(false); };
    const p = Panel.show(`<h2>${L(STR.paused)}</h2><div class="btns">
      <button class="btn" data-a="resume">${L(STR.resume)}</button>
      <button class="btn" data-a="settings">${L(STR.settings)}</button>
      <button class="btn" data-a="log">${L(STR.log)}</button>
      <button class="btn" data-a="quit">${L(STR.saveQuit)}</button></div>`, done);
    p.querySelector('[data-a=resume]').onclick = () => { Sound.sfx('click'); Panel.close(); };
    p.querySelector('[data-a=settings]').onclick = () => { Sound.sfx('click'); Panel.settings(() => Pause.open2()); };
    p.querySelector('[data-a=log]').onclick = () => { Sound.sfx('click'); Panel.close(); Panel.log(); };
    p.querySelector('[data-a=quit]').onclick = () => { Sound.sfx('click'); Panel.close(); Game.toMenu(); };
  },
  open2() { G.paused = false; this.open(); },
};
