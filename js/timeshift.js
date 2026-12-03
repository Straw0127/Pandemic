'use strict';
/* ==========================================================================
   TIMESHIFT — the jumps between PRESENT, PAST and FUTURE.
   · clock(): the scene goes soft, the camera drifts to a wall clock, focus
     pulls onto its face, it ticks, a handwritten caption ("TWO YEARS AGO")
     writes itself in, and the new time fades up out of the light.
   · montage(): time moving FORWARD through moments (never played in reverse):
     each still pushes in slowly with its date while the next one dissolves in.
   Drawn on #shift, above the scene and below the dialogue.
   ========================================================================== */
const TimeShift = (() => {
  const TAU = Math.PI * 2;
  let cv = null, c = null, raf = 0, draw = null, bg = null;
  const HAND = '"Segoe Script","Bradley Hand","Brush Script MT","Snell Roundhand","URW Chancery L","Comic Sans MS",cursive';
  function el() { if (!cv) { cv = document.getElementById('shift'); c = cv.getContext('2d'); } return cv; }
  function loop() { cancelAnimationFrame(raf); const step = () => { if (draw) draw(performance.now() / 1000); raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); }
  function stop() { cancelAnimationFrame(raf); raf = 0; draw = null; }
  function reset() { stop(); if (cv) { cv.style.transition = 'none'; cv.classList.remove('on'); c.clearRect(0, 0, 1600, 900); } document.getElementById('view').style.removeProperty('--shiftblur'); }
  function captureView(blur) {
    bg = document.createElement('canvas'); bg.width = 1600; bg.height = 900; const b = bg.getContext('2d');
    const v = document.getElementById('view'); b.filter = `blur(${blur}px) ${v.style.filter && v.style.filter !== 'none' ? v.style.filter : ''} brightness(.7)`;
    b.drawImage(v, -40, -22, 1680, 944);
    return bg;
  }

  /* ---------------- the clock ---------------- */
  function clockFace(x, y, r, hh, mm, ss, focus, t) {
    c.save(); c.translate(x, y); c.scale(.86, 1); c.rotate(-.08);
    c.filter = focus < .98 ? `blur(${(1 - focus) * 14}px)` : 'none';
    // shadow on the wall
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(18, 22, r * 1.08, 0, TAU); c.fill();
    // frame
    const fg = c.createLinearGradient(-r, -r, r, r); fg.addColorStop(0, '#3a2a20'); fg.addColorStop(1, '#120c09');
    c.fillStyle = fg; c.beginPath(); c.arc(0, 0, r * 1.08, 0, TAU); c.fill();
    const face = c.createRadialGradient(-r * .2, -r * .25, r * .1, 0, 0, r); face.addColorStop(0, '#fbf8f1'); face.addColorStop(1, '#dcd6ca');
    c.fillStyle = face; c.beginPath(); c.arc(0, 0, r * .96, 0, TAU); c.fill();
    // ticks + numerals
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; c.strokeStyle = '#1b1b1b'; c.lineWidth = big ? 5 : 2; c.beginPath(); c.moveTo(Math.sin(a) * r * (big ? .8 : .86), -Math.cos(a) * r * (big ? .8 : .86)); c.lineTo(Math.sin(a) * r * .91, -Math.cos(a) * r * .91); c.stroke(); }
    c.fillStyle = '#1b1b1b'; c.font = `400 ${r * .2}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; c.fillText(String(i), Math.sin(a) * r * .66, -Math.cos(a) * r * .66); }
    c.font = `italic ${r * .07}px Georgia, serif`; c.fillStyle = '#6b6258'; c.fillText('Maligaya', 0, r * .34);
    // hands
    const hand = (ang, len, w, col) => { c.save(); c.rotate(ang); c.fillStyle = col; c.beginPath(); c.moveTo(-w / 2, r * .1); c.lineTo(-w * .3, -len); c.lineTo(0, -len - w); c.lineTo(w * .3, -len); c.lineTo(w / 2, r * .1); c.closePath(); c.fill(); c.restore(); };
    hand((hh % 12 + mm / 60) / 12 * TAU, r * .45, 14, '#141414');
    hand((mm + ss / 60) / 60 * TAU, r * .7, 9, '#141414');
    c.save(); c.rotate(ss / 60 * TAU); c.strokeStyle = '#b3261e'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, r * .18); c.lineTo(0, -r * .8); c.stroke(); c.restore();
    c.fillStyle = '#b3261e'; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill();
    // glass glare
    const gl = c.createLinearGradient(-r, -r, r * .2, r * .2); gl.addColorStop(0, 'rgba(255,255,255,.28)'); gl.addColorStop(.5, 'rgba(255,255,255,0)');
    c.fillStyle = gl; c.beginPath(); c.arc(0, 0, r * .96, 0, TAU); c.fill();
    c.restore();
  }
  function writeCaption(text, k, x, y, size) {
    // a handwritten line that "writes" itself from left to right
    c.save(); c.font = `${size}px ${HAND}`; c.textBaseline = 'middle';
    const w = c.measureText(text).width, x0 = x - w / 2;
    c.beginPath(); c.rect(x0 - 20, y - size, (w + 40) * U.clamp(k, 0, 1), size * 2); c.clip();
    c.shadowColor = 'rgba(255,220,190,.6)'; c.shadowBlur = 18;
    c.fillStyle = '#f6efe6'; c.fillText(text, x0, y);
    c.restore();
    // the pen
    if (k > 0 && k < 1) { const px = x0 + w * k; c.fillStyle = 'rgba(255,240,220,.9)'; c.beginPath(); c.arc(px, y + size * .1, 3, 0, TAU); c.fill(); }
  }

  /* PRESENT → PAST (or any jump): drift, focus on the clock, the caption, fade into light */
  async function clock(o) {
    o = Object.assign({ time: [10, 50, 0], caption: ['DALAWANG TAON ANG NAKARAAN', 'TWO YEARS AGO'], toward: 'white', drift: 220, sub: null }, o);
    const r = G.run;
    el(); reset();
    // 1. the scene loosens: the camera drifts aside while everything goes soft
    E.clearText();
    const v = document.getElementById('view');
    v.style.transition = 'filter 2.2s ease'; const base = v.style.filter && v.style.filter !== 'none' ? v.style.filter : '';
    v.style.filter = `${base} blur(5px) brightness(.85)`;
    E.tween(G.cam, { cx: G.cam.cx + o.drift, z: G.cam.z * 1.08 }, 2600, 'inOut').catch(() => { });
    Sound.sfx('whoosh');
    await E.wait(2300); E.chk(r);
    // 2. the clock comes into focus over the blurred room
    captureView(16);
    const t0 = performance.now() / 1000; let [hh, mm, ss] = o.time, lastS = -1, cap = 0, capT = null, fadeOut = 0;
    const CAP = L(o.caption), SUB = o.sub ? L(o.sub) : null;
    draw = now => {
      const t = now - t0;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1600, 900);
      const push = 1 + Math.min(1, t / 9) * .08;
      c.save(); c.translate(800, 450); c.scale(push, push); c.translate(-800, -450);
      c.drawImage(bg, 0, 0);
      const s = ss + Math.floor(t); if (s !== lastS) { lastS = s; if (t > .2) Sound.sfx('beep'); }
      const focus = U.clamp((t - .4) / 1.6, 0, 1);
      clockFace(1000, 430, 300, hh, mm + Math.floor((ss + t) / 60), (ss + Math.floor(t)) % 60, focus, t);
      c.restore();
      // soft light breathing in from the edge
      const lg = c.createRadialGradient(1300, 120, 40, 1300, 120, 900); lg.addColorStop(0, 'rgba(255,230,190,.25)'); lg.addColorStop(1, 'rgba(255,230,190,0)'); c.fillStyle = lg; c.fillRect(0, 0, 1600, 900);
      if (capT != null) { const k = (now - capT) / 2.2; writeCaption(CAP, k, 800, 760, 64); if (SUB && k > 1) { c.globalAlpha = U.clamp(k - 1, 0, 1); c.font = `24px ${HAND}`; c.fillStyle = '#e9dfd2'; c.textAlign = 'center'; c.fillText(SUB, 800, 820); c.globalAlpha = 1; c.textAlign = 'left'; } }
      if (fadeOut > 0) { c.fillStyle = o.toward === 'white' ? `rgba(255,250,240,${fadeOut})` : `rgba(0,0,0,${fadeOut})`; c.fillRect(0, 0, 1600, 900); }
    };
    cv.style.transition = 'opacity 1.4s ease'; void cv.offsetWidth; cv.classList.add('on'); loop();
    await E.wait(3400); E.chk(r);
    capT = performance.now() / 1000; Sound.sfx('chime');
    await E.wait(3600); E.chk(r);
    // 3. into the light
    Sound.sfx('riser');
    const f0 = performance.now();
    await new Promise(res => { const tick = () => { fadeOut = Math.min(1, (performance.now() - f0) / 1600); if (fadeOut < 1 && r === G.run) requestAnimationFrame(tick); else res(); }; tick(); });
    E.chk(r);
    v.style.transition = 'none'; v.style.filter = base;
    E.fadeNow(1, o.toward === 'white' ? '#fff' : '#000');
    stop(); cv.style.transition = 'none'; cv.classList.remove('on');
  }

  /* time moving forward through a list of moments */
  async function montage(frames, o) {
    o = o || {};
    const r = G.run; el(); reset();
    const imgs = [];
    const make = f => {
      const k = document.createElement('canvas'); k.width = 1600; k.height = 900; const x = k.getContext('2d');
      const shot = E.snapshot(f.bg, f.opts || {}, f.actors || [], f.cam || {}, 1600, 900, f.t || 3);
      const gf = { y2018: 'saturate(1.18) contrast(1.03) brightness(1.04) sepia(.06)', y2020: 'saturate(.55) contrast(.96) brightness(.95)', silence: 'saturate(.2) brightness(.75)', y2022: 'saturate(.9)', sunset: 'saturate(1.05) sepia(.08)', night: 'saturate(.9) contrast(1.05)' }[f.grade] || 'none';
      x.filter = gf; x.drawImage(shot, 0, 0); return k;
    };
    let cur = 0, prev = null, curStart = performance.now() / 1000, fadeIn = 1, white = 0, caption = null, capT = 0;
    imgs[0] = make(frames[0]);
    draw = now => {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1600, 900);
      const t = now - curStart, f = frames[cur], dur = (f.ms || o.ms || 2200) / 1000;
      const k = 1 + .07 * Math.min(1, t / (dur + 1)), pan = (f.pan || 0) * Math.min(1, t / (dur + 1));
      if (prev) { c.drawImage(prev.img, 0, 0); }
      c.save(); c.globalAlpha = Math.min(1, t / .7); c.translate(800 + pan, 450); c.scale(k, k); c.translate(-800, -450); c.drawImage(imgs[cur], 0, 0); c.restore();
      // the date, like a stamp on an old photo
      if (f.date) { c.save(); c.globalAlpha = Math.min(1, t / .6) * .95; c.font = '600 26px "Courier New", monospace'; c.fillStyle = '#ffb347'; c.shadowColor = 'rgba(255,140,40,.8)'; c.shadowBlur = 10; c.fillText(L(f.date), 70, 830); c.restore(); }
      // film edge
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, 1600, 40); c.fillRect(0, 860, 1600, 40);
      if (caption) writeCaption(caption, (now - capT) / 2, 800, 450, 70);
      if (white > 0) { c.fillStyle = `rgba(255,250,240,${white})`; c.fillRect(0, 0, 1600, 900); }
    };
    cv.style.transition = 'opacity .9s ease'; void cv.offsetWidth; cv.classList.add('on'); loop();
    E.fadeNow(0);
    for (let i = 0; i < frames.length; i++) {
      if (i > 0) { prev = { img: imgs[i - 1] }; cur = i; curStart = performance.now() / 1000; }
      if (frames[i].sfx) Sound.sfx(frames[i].sfx); else Sound.sfx('shutter');
      if (i + 1 < frames.length) imgs[i + 1] = make(frames[i + 1]);
      await E.wait(frames[i].ms || o.ms || 2200); E.chk(r);
    }
    if (o.caption) { caption = L(o.caption); capT = performance.now() / 1000; Sound.sfx('chime'); await E.wait(3200); E.chk(r); }
    const f0 = performance.now();
    await new Promise(res => { const tick = () => { white = Math.min(1, (performance.now() - f0) / 1300); if (white < 1 && r === G.run) requestAnimationFrame(tick); else res(); }; tick(); });
    E.chk(r);
    E.fadeNow(1, o.toward === 'black' ? '#000' : '#fff');
    stop(); cv.style.transition = 'none'; cv.classList.remove('on');
  }
  return { clock, montage, reset };
})();
