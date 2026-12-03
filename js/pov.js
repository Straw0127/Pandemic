'use strict';
/* ==========================================================================
   POV — the first-person view behind the phone: whenever Migs looks at his
   phone the camera drops to what is under it (the bedsheet at home, the
   table outside), lit by the screen, with his hands holding the phone.
   ========================================================================== */
const Pov = (() => {
  const TAU = Math.PI * 2;
  let cv = null, kindNow = null;
  const SKIN = '#c98f60';

  function el() {
    if (!cv) cv = document.getElementById('pov');
    return cv;
  }
  function pick() {
    const sc = G.scene && G.scene.name, t = (G.sceneOpts && G.sceneOpts.time) || 'night';
    if (sc === 'house') return 'bed-' + t;
    return 'table';
  }

  /* ---------------- bedsheet ---------------- */
  function flower(c, x, y, r, col, mid) {
    c.fillStyle = col;
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.beginPath(); c.ellipse(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7, r * .55, r * .38, a, 0, TAU); c.fill(); }
    c.fillStyle = mid; c.beginPath(); c.arc(x, y, r * .3, 0, TAU); c.fill();
  }
  function bed(c, W, H, time, land) {
    const r = U.rng(77);
    // sheet base with a slight top-to-bottom perspective falloff
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fa9c9'); g.addColorStop(1, '#a9c0dc');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // floral print (rows get smaller toward the top = farther away)
    for (let row = 0; row < 16; row++) {
      const yy = Math.pow(row / 15, 1.25) * (H + 60) - 30, sc = .55 + row / 15 * .65, step = 120 * sc;
      for (let x = -step + (row % 2) * step / 2; x < W + step; x += step) {
        const jx = (r() - .5) * 14 * sc, jy = (r() - .5) * 10 * sc;
        flower(c, x + jx, yy + jy, 13 * sc, r() < .5 ? 'rgba(240,170,190,0.85)' : 'rgba(250,246,236,0.85)', 'rgba(240,205,90,0.9)');
        c.fillStyle = 'rgba(110,160,120,0.55)'; c.beginPath(); c.ellipse(x + jx + 16 * sc, yy + jy + 10 * sc, 9 * sc, 4 * sc, .6, 0, TAU); c.fill();
      }
    }
    // soft fabric folds (shadow + highlight pairs)
    const folds = [[-50, 160, 520, 260, 900, 120, 1650, 330], [-80, 560, 360, 470, 760, 640, 1300, 520], [200, 900, 420, 720, 610, 760, 820, 610], [900, 900, 1020, 760, 1260, 820, 1700, 700], [1100, -20, 1180, 180, 1380, 220, 1700, 150]];
    folds.forEach(f => {
      c.save(); c.lineCap = 'round';
      c.filter = 'blur(10px)';
      c.strokeStyle = 'rgba(30,40,70,0.32)'; c.lineWidth = 34; c.beginPath(); c.moveTo(f[0], f[1]); c.bezierCurveTo(f[2], f[3], f[4], f[5], f[6], f[7]); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 16; c.beginPath(); c.moveTo(f[0], f[1] - 26); c.bezierCurveTo(f[2], f[3] - 26, f[4], f[5] - 26, f[6], f[7] - 26); c.stroke();
      c.restore();
    });
    // pillow corner (top left) and the folded blanket over his legs (bottom)
    c.save(); c.filter = 'blur(3px)';
    c.fillStyle = '#ecebe6'; c.beginPath(); c.moveTo(-40, -40); c.lineTo(560, -40); c.quadraticCurveTo(600, 120, 470, 220); c.quadraticCurveTo(200, 270, -40, 230); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(120,120,140,0.35)'; c.lineWidth = 10; c.beginPath(); c.moveTo(40, 150); c.quadraticCurveTo(260, 200, 470, 150); c.stroke();
    c.fillStyle = 'rgba(200,120,140,0.45)'; for (let i = 0; i < 6; i++) c.fillRect(30 + i * 80, 40, 30, 120);
    // blanket
    const bl = c.createLinearGradient(0, H - 260, 0, H); bl.addColorStop(0, '#7b4a5c'); bl.addColorStop(1, '#5a3443');
    c.fillStyle = bl; c.beginPath(); c.moveTo(-40, H + 40); c.lineTo(-40, H - 150); c.quadraticCurveTo(260, H - 250, 520, H - 170); c.quadraticCurveTo(760, H - 120, 980, H - 210); c.quadraticCurveTo(1240, H - 290, 1660, H - 190); c.lineTo(1660, H + 40); c.closePath(); c.fill();
    c.globalAlpha = .35; c.strokeStyle = '#e8c87a'; c.lineWidth = 8;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-40, H - 110 + i * 34); c.quadraticCurveTo(500, H - 160 + i * 34, 980, H - 150 + i * 34); c.quadraticCurveTo(1300, H - 220 + i * 34, 1660, H - 140 + i * 34); c.stroke(); }
    c.globalAlpha = 1; c.restore();
    // lighting by time of day
    const tint = { night: ['#1b2440', .78], day: ['#f1dcc0', .18], rain: ['#4a5870', .55], xmas: ['#24203a', .7] }[time] || ['#1b2440', .78];
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = tint[1]; c.fillStyle = tint[0]; c.fillRect(0, 0, W, H); c.restore();
    if (time === 'day') { const sun = c.createLinearGradient(0, 0, W, H); sun.addColorStop(0, 'rgba(255,230,180,0.35)'); sun.addColorStop(.6, 'rgba(255,230,180,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, H); }
    if (time === 'xmas') { for (let i = 0; i < 18; i++) { const x = r() * 700, y = r() * 300; const col = ['255,90,90', '255,210,90', '90,220,140', '120,170,255'][i % 4]; const gg = c.createRadialGradient(x, y, 0, x, y, 40); gg.addColorStop(0, `rgba(${col},0.55)`); gg.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gg; c.fillRect(x - 40, y - 40, 80, 80); } }
    if (time === 'rain') { c.fillStyle = 'rgba(160,190,230,0.08)'; for (let i = 0; i < 40; i++) c.fillRect(r() * W, 0, 2, H); }
  }

  /* ---------------- table outside (octagon) ---------------- */
  function table(c, W, H) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#c9a27a'); g.addColorStop(1, '#a87d58'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(90,60,40,0.25)'; c.lineWidth = 3;
    for (let y = 40; y < H; y += 120) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y + 10); c.stroke(); for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(0, y + 20 + k * 16); c.bezierCurveTo(400, y + 10 + k * 16, 900, y + 34 + k * 16, W, y + 18 + k * 16); c.strokeStyle = 'rgba(90,60,40,0.08)'; c.stroke(); } c.strokeStyle = 'rgba(90,60,40,0.25)'; }
    // a plate of pancit and a plastic cup, out of focus
    c.save(); c.filter = 'blur(4px)';
    c.fillStyle = '#f4f2ec'; c.beginPath(); c.ellipse(300, 700, 220, 120, 0, 0, TAU); c.fill();
    c.fillStyle = '#e2b860'; c.beginPath(); c.ellipse(300, 690, 150, 70, 0, 0, TAU); c.fill();
    c.fillStyle = '#d94a3a'; c.beginPath(); c.ellipse(560, 210, 70, 60, 0, 0, TAU); c.fill();
    c.restore();
    const sun = c.createLinearGradient(W, 0, 0, H); sun.addColorStop(0, 'rgba(255,170,90,0.35)'); sun.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, H);
  }

  function paint(kind, land) {
    const c = el().getContext('2d'), W = 1600, H = 900;
    c.save(); c.clearRect(0, 0, W, H);
    if (kind.startsWith('bed')) bed(c, W, H, kind.split('-')[1], land); else table(c, W, H);
    // the screen's glow falling on the sheet around the phone
    const px = land ? 800 : 1250, py = 450, gl = c.createRadialGradient(px, py, 60, px, py, land ? 900 : 620);
    gl.addColorStop(0, 'rgba(170,200,255,0.35)'); gl.addColorStop(1, 'rgba(170,200,255,0)');
    c.globalCompositeOperation = 'screen'; c.fillStyle = gl; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    const v = c.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1000); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    c.restore();
  }
  function show(o) {
    o = o || {};
    const kind = o.pov || pick();
    paint(kind, !!o.land); kindNow = kind;
    el().classList.add('on');
  }
  function land(on) { if (kindNow) paint(kindNow, on); }
  function hide() { if (cv) cv.classList.remove('on'); kindNow = null; }

  /* ---------------- hands ---------------- */
  // drawn into a canvas that sits inside #phone, so they move with it.
  // portrait phone box: 0..400 x 0..800 ; landscape: 0..1180 x 0..600
  function ink(c, w) { c.strokeStyle = '#5a321e'; c.lineWidth = w || 2.4; c.stroke(); }
  function cap(c, x1, y1, x2, y2, w1, w2) {
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, a = Math.atan2(ny, nx);
    c.beginPath(); c.moveTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); c.lineTo(x2 + nx * w2 / 2, y2 + ny * w2 / 2);
    c.arc(x2, y2, w2 / 2, a, a + Math.PI, true); c.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2); c.arc(x1, y1, w1 / 2, a + Math.PI, a, true); c.closePath();
  }
  function skinFill(c, x1, y1, x2, y2, dark) {
    const g = c.createLinearGradient(x1, y1, x2, y2); g.addColorStop(0, A.shade(SKIN, dark ? -.25 : -.05)); g.addColorStop(1, A.shade(SKIN, dark ? -.1 : .12)); c.fillStyle = g; c.fill();
  }
  function nail(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 5, 7, 0, 0, TAU); c.fillStyle = 'rgba(255,225,210,0.75)'; c.fill(); c.restore(); }
  /* The right hand holds the phone (palm behind its lower right, fingertips curling round the
     left edge) and its thumb does the work: it rests on the edge, taps across the bottom of the
     screen while Migs types, and swipes up the screen when he scrolls. */
  let HC = null, HL = false, raf = 0;
  const REST = [404, 592];
  const TH = { x: REST[0], y: REST[1], tx: REST[0], ty: REST[1], press: 0, mode: 'rest', until: 0, sw: null };
  const BASE = [478, 872];
  function finger(c, y, a, len, w, i) {
    // one fingertip wrapping the left edge from behind: the pad on the bezel, nail toward us
    c.save(); c.translate(6, y); c.rotate(a);
    cap(c, -len, 4, 0, 0, w, w * .86); skinFill(c, -len, 0, 0, 0, true); ink(c);
    c.beginPath(); c.ellipse(-4, -1, w * .2, w * .3, 0, 0, TAU); c.fillStyle = 'rgba(255,226,212,0.7)'; c.fill(); // nail
    c.beginPath(); c.moveTo(-len * .55, -w * .38); c.quadraticCurveTo(-len * .6, 2, -len * .55, w * .4); c.strokeStyle = 'rgba(90,50,30,0.32)'; c.lineWidth = 1.3; c.stroke(); // knuckle crease
    c.restore();
  }
  // the four fingertips curling round the left edge from behind, drawn as ONE soft silhouette
  // (ink stroked under the fill, like the hair) so they read as a hand, not separate pieces
  function fingers(c) {
    const F = [[452, -.16, 40, 58], [510, -.05, 46, 58], [567, .06, 42, 55], [619, .17, 32, 47]];
    const P = new Path2D(), lows = [];
    F.forEach(([y, a, len, w]) => {
      const ca = Math.cos(a), sa = Math.sin(a), T = (u, v) => [6 + u * ca - v * sa, y + u * sa + v * ca], r = w / 2, rt = w * .43;
      const p0 = T(-len - 30, -r), p1 = T(-6, -r * .96), p2 = T(len * .02 + 2 - rt, -rt), tip = T(4 + rt * .3, 0), q2 = T(2 - rt, rt), q1 = T(-6, r * .98), q0 = T(-len - 30, r);
      P.moveTo(...p0); P.lineTo(...p1); P.quadraticCurveTo(...T(4, -r * .9), ...p2); P.quadraticCurveTo(...T(6 + rt * .4, -rt * .6), ...tip); P.quadraticCurveTo(...T(6 + rt * .4, rt * .6), ...q2); P.quadraticCurveTo(...T(4, r * .95), ...q1); P.lineTo(...q0); P.closePath();
      lows.push([T(-len, r * .92), T(-10, r * .9), T(0, rt * .9)]);
    });
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.save(); c.translate(3, 6); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill(P); c.restore();
    c.strokeStyle = '#5a321e'; c.lineWidth = 4.4; c.stroke(P);
    const g = c.createLinearGradient(-40, 0, 14, 0); g.addColorStop(0, A.shade(SKIN, -.26)); g.addColorStop(1, A.shade(SKIN, -.04)); c.fillStyle = g; c.fill(P);
    c.save(); c.clip(P); lows.forEach(([a, b, d]) => { c.strokeStyle = 'rgba(70,35,20,.28)'; c.lineWidth = 7; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.stroke(); }); c.restore();
    c.strokeStyle = 'rgba(90,50,30,.8)'; c.lineWidth = 1.8; lows.slice(0, 3).forEach(([a, b, d]) => { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.stroke(); });
    F.forEach(([y, a]) => { c.save(); c.translate(6 + Math.cos(a) * -4, y + Math.sin(a) * -4); c.rotate(a); c.beginPath(); c.ellipse(-6, -1, 10, 14, 0, 0, TAU); c.fillStyle = 'rgba(255,226,212,.55)'; c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-7, -6, 3.6, 2.4, 0, 0, TAU); c.fill(); c.restore(); });
    c.restore();
  }
  function thumb(c) {
    const tx = TH.x, ty = TH.y, bx = BASE[0], by = BASE[1];
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
    // the joint bows out to the right, more when the thumb reaches in further
    const bow = 26 + Math.max(0, 300 - l) * .12;
    const kx = bx + dx * .5 + nx * bow, ky = by + dy * .5 + ny * bow;
    const w = 1 + TH.press * .06;
    if (TH.press > .05) { c.save(); c.globalAlpha = .25 * TH.press; c.fillStyle = '#000'; c.beginPath(); c.ellipse(tx - 4, ty + 6, 16, 12, 0, 0, TAU); c.fill(); c.restore(); }
    cap(c, bx, by, kx, ky, 54 * w, 42 * w); skinFill(c, bx, by, kx, ky, true); ink(c);
    cap(c, kx, ky, tx, ty, 42 * w, 31 * w); skinFill(c, kx, ky, tx, ty); ink(c);
    c.beginPath(); const cx2 = kx + (tx - kx) * .12, cy2 = ky + (ty - ky) * .12; c.moveTo(cx2 - 10, cy2 + 6); c.quadraticCurveTo(cx2, cy2 - 2, cx2 + 10, cy2 + 4); c.strokeStyle = 'rgba(90,50,30,0.45)'; c.lineWidth = 1.6; c.stroke();
    nail(c, tx + (kx - tx) * .1, ty + (ky - ty) * .1, Math.atan2(ty - ky, tx - kx) + Math.PI / 2);
  }
  function render() {
    if (!HC) return;
    const c = HC.getContext('2d'); c.clearRect(0, 0, HC.width, HC.height);
    c.save();
    if (!HL) {
      c.translate(140, 60); // phone origin inside the hand canvas (canvas spans -140..540, -60..940)
      // palm behind the phone's lower right, seen around its edge
      c.save(); c.beginPath(); c.rect(-200, -100, 900, 1100); c.roundRect(0, 0, 400, 800, 52); c.clip('evenodd');
      c.beginPath(); c.moveTo(250, 960); c.quadraticCurveTo(330, 700, 420, 600); c.quadraticCurveTo(470, 640, 460, 760); c.quadraticCurveTo(470, 880, 520, 960); c.closePath(); skinFill(c, 250, 900, 480, 640, true); ink(c);
      c.restore();
      // fingertips round the left edge: index highest and longest, little finger short and low
      fingers(c);
      thumb(c);
    } else {
      c.translate(140, 60); // landscape phone 0..1180 x 0..600
      [[-1, 0], [1, 1180]].forEach(([sd]) => {
        c.save(); if (sd > 0) { c.translate(1180, 0); c.scale(-1, 1); }
        c.beginPath(); c.moveTo(-170, 860); c.quadraticCurveTo(-130, 420, -30, 330); c.quadraticCurveTo(14, 360, 8, 480); c.quadraticCurveTo(4, 640, 30, 860); c.closePath(); skinFill(c, -170, 800, 10, 360, true); ink(c);
        cap(c, 30, -22, 44, 6, 30, 28); skinFill(c, 30, -22, 44, 6, true); ink(c);
        cap(c, -30, 520, 34, 452, 40, 28); skinFill(c, -30, 520, 34, 452); ink(c); nail(c, 30, 456, -.8);
        c.restore();
      });
    }
    c.restore();
  }
  function tick(now) {
    raf = 0;
    if (!HC || !document.body.contains(HC)) { HC = null; return; }
    if (TH.mode !== 'rest' && now > TH.until) { TH.mode = 'rest'; TH.tx = REST[0]; TH.ty = REST[1]; }
    if (TH.sw) { const k = Math.min(1, (now - TH.sw.t0) / 230); TH.tx = TH.sw.x; TH.ty = TH.sw.y0 + (TH.sw.y1 - TH.sw.y0) * k; if (k >= 1) TH.sw = null; }
    const e = TH.mode === 'swipe' ? .5 : .34;
    TH.x += (TH.tx - TH.x) * e; TH.y += (TH.ty - TH.y) * e; TH.press *= .8;
    render();
    const moving = Math.abs(TH.tx - TH.x) + Math.abs(TH.ty - TH.y) > .5 || TH.press > .02 || TH.mode !== 'rest' || TH.sw;
    if (moving) raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf && HC) raf = requestAnimationFrame(tick); }
  function drawHands(hc, land) { HC = hc; HL = land; TH.x = TH.tx = REST[0]; TH.y = TH.ty = REST[1]; TH.mode = 'rest'; render(); }
  // each letter Migs types: the thumb hops to a key along the bottom of the screen and taps it
  addEventListener('phone-typing', e => {
    if (!HC || HL) return;
    if (!e.detail) { TH.until = 0; wake(); return; }
    TH.mode = 'type'; TH.until = performance.now() + 700;
    TH.tx = 200 + Math.random() * 170; TH.ty = 600 + Math.random() * 150; TH.press = 1; wake();
  });
  // scrolling: a quick upward (or downward) swipe up the middle of the screen
  addEventListener('phone-scroll', e => {
    if (!HC || HL) return;
    const up = e.detail > 0, now = performance.now();
    if (TH.sw && now - TH.sw.t0 < 230) return;
    TH.mode = 'swipe'; TH.until = now + 650;
    TH.sw = { t0: now, x: 300 + Math.random() * 30, y0: up ? 660 : 470, y1: up ? 470 : 660 }; wake();
  });

  return { show, hide, land, drawHands, get kind() { return kindNow; } };
})();
