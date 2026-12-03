'use strict';
/* ==========================================================================
   BUHANGIN RUSH — a small pseudo-3D beach racer that runs on the phone.
   Steer: ←/→ or A/D (or hold the left/right half of the screen)
   Gas: ↑/W (auto-gas is on) · Brake: ↓/S.  Win or lose, the story goes on.
   ========================================================================== */
const Race = (() => {
  const VW = 960, VH = 488;
  const SEG = 200, RW = 2000, LANES = 3, DRAW = 160, CAMH = 1000, FOV = 100;
  const CAMD = 1 / Math.tan((FOV / 2) * Math.PI / 180);
  const MAXS = SEG / (1 / 60), ACC = MAXS / 5, BRK = -MAXS, DEC = -MAXS / 5, OFFD = -MAXS / 2, OFFMAX = MAXS / 4;
  let cv, cx, raf = 0, S = null, res = null, last = 0;
  const R = { active: false };

  function build() {
    const segs = [];
    const add = (n, curve, hill) => { const y0 = segs.length ? segs[segs.length - 1].p2.y : 0; for (let i = 0; i < n; i++) { const k = i / n; segs.push(seg(segs.length, curve * Math.sin(k * Math.PI) , y0 + hill * (1 - Math.cos(k * Math.PI)) / 2 * SEG * 4, y0)); } };
    function seg(i, curve, y, y0) { const prevY = segs.length ? segs[segs.length - 1].p2.y : 0; return { i, curve, p1: { x: 0, y: prevY, z: i * SEG }, p2: { x: 0, y: y, z: (i + 1) * SEG }, sprites: [], cars: [], color: Math.floor(i / 3) % 2 }; }
    add(60, 0, 0); add(80, 3, 1); add(60, -4, 0); add(80, 0, -1); add(70, 5, 1.5); add(50, -3, -1.5); add(90, 0, 0); add(70, -5, .8); add(60, 4, -.8); add(80, 0, 0); add(60, 2, 0); add(40, 0, 0);
    const r = U.rng(42);
    segs.forEach((s, i) => {
      if (i > 20 && i % 9 === 0) s.sprites.push({ k: 'palm', x: -1.6 - r() * 1.2 });
      if (i > 20 && i % 13 === 4) s.sprites.push({ k: r() < .5 ? 'hut' : 'umbrella', x: 1.7 + r() * 1.4 });
      if (i % 31 === 7) s.sprites.push({ k: 'sign', x: -1.4 });
      if (i > 40 && i % 17 === 0) s.sprites.push({ k: ['crab', 'castle', 'tires'][Math.floor(r() * 3)], x: [-.66, 0, .66][Math.floor(r() * 3)], hit: true });
      if (i > 30 && i % 11 === 5) for (let k = 0; k < 3; k++) segs[Math.min(segs.length - 1, i + k * 2)].sprites.push({ k: 'coin', x: [-.66, 0, .66][(i >> 2) % 3], coin: true });
    });
    return segs;
  }

  function start(host) {
    stop();
    cv = document.createElement('canvas'); cv.width = VW; cv.height = VH; host.appendChild(cv); cx = cv.getContext('2d');
    const segs = build();
    S = { segs, len: segs.length * SEG, pos: 0, x: 0, speed: 0, keys: {}, t: 0, phase: 'count', count: 3.4, coins: 0, laps: 1, lap: 1, finished: false, crash: 0, place: 4,
      cars: [{ name: 'Lance', col: '#16a085', z: SEG * 6, x: -.5, sp: MAXS * .74 }, { name: 'Bea', col: '#e84393', z: SEG * 12, x: .45, sp: MAXS * .7 }, { name: 'Bogs', col: '#e67e22', z: SEG * 18, x: 0, sp: MAXS * .77 }],
      paused: false, msg: '', touch: 0, dust: [], bgx: 0 };
    R.active = true;
    host.addEventListener('pointerdown', tp); host.addEventListener('pointerup', tu); host.addEventListener('pointerleave', tu);
    Sound.music('race', 1.2); Sound.engine(true, 0);
    last = performance.now(); loop();
    return new Promise(r => { res = r; });
  }
  function tp(e) { const r = cv.getBoundingClientRect(); S.touch = (e.clientX - r.left) < r.width / 2 ? -1 : 1; }
  function tu() { if (S) S.touch = 0; }
  function stop() { cancelAnimationFrame(raf); raf = 0; R.active = false; if (cv && cv.parentNode) cv.parentNode.removeChild(cv); Sound.engine(false); }
  function pause(p) { if (S) S.paused = p; if (p) Sound.engine(false); }
  function key(e, down) {
    if (!S) return;
    const k = e.key.toLowerCase();
    const map = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd' };
    if (map[k]) { S.keys[map[k]] = down; e.preventDefault && e.preventDefault(); }
    if (down && S.phase === 'done' && (k === 'enter' || k === ' ' || k === 'e') && S.doneT > 1.2) finish();
  }
  function finish() { if (!res) return; const r = res; res = null; const out = { win: S.place === 1, place: S.place, coins: S.coins }; stop(); r(out); }

  function loop() {
    raf = requestAnimationFrame(loop);
    const now = performance.now(); let dt = Math.min(.05, (now - last) / 1000); last = now;
    if (S.paused || G.paused) return;
    update(dt); render();
  }
  function segAt(z) { return S.segs[Math.floor(z / SEG) % S.segs.length]; }
  function update(dt) {
    S.t += dt;
    if (S.phase === 'count') {
      const prev = Math.ceil(S.count); S.count -= dt; const now = Math.ceil(S.count);
      if (now !== prev && now > 0) Sound.sfx('count'); if (S.count <= 0) { S.phase = 'race'; Sound.sfx('go'); }
      return;
    }
    if (S.phase === 'done') { S.doneT += dt; S.speed = Math.max(0, S.speed - MAXS * dt * .6); S.pos = (S.pos + S.speed * dt) % S.len; Sound.engine(true, S.speed / MAXS); return; }
    const sg = segAt(S.pos + CAMH * .5), sp = S.speed / MAXS;
    const steer = (S.keys.l ? -1 : 0) + (S.keys.r ? 1 : 0) + S.touch;
    S.x += steer * dt * 2.2 * sp;
    S.x -= dt * 2 * sp * sg.curve * .25;
    if (S.keys.d) S.speed += BRK * dt; else S.speed += ACC * dt * (S.keys.u ? 1.15 : 1);
    if (Math.abs(S.x) > 1) { if (S.speed > OFFMAX) S.speed += OFFD * dt; S.x = U.clamp(S.x, -2.2, 2.2); }
    if (S.crash > 0) { S.crash -= dt; S.speed = Math.min(S.speed, MAXS * .35); }
    S.speed = U.clamp(S.speed, 0, MAXS);
    const oldPos = S.pos; S.pos += S.speed * dt; S.bgx = (S.bgx || 0) + sg.curve * sp * dt * 40;
    if (sp > .15 && Math.random() < sp * (Math.abs(S.x) > 1 ? 1 : .5)) for (const sd of [-1, 1]) S.dust.push({ x: VW / 2 + sd * 70, y: VH - 30, vx: sd * (20 + Math.random() * 40) - steer * 60, vy: -20 - Math.random() * 30, r: 6 + Math.random() * 6, life: 1 });
    // collisions with sprites on the player's segment
    const ps = segAt(S.pos + 300);
    for (const s of ps.sprites) {
      if (s.gone) continue;
      if (Math.abs(S.x - s.x) < .32) {
        if (s.coin) { s.gone = true; S.coins++; Sound.sfx('coin'); }
        else if (s.hit && S.crash <= 0) { S.crash = .9; G.shake = 6; Sound.sfx('crash'); s.gone = true; }
      }
    }
    // opponents
    for (const c of S.cars) {
      c.z += c.sp * dt * (1 + .06 * Math.sin(S.t * .7 + c.x * 5));
      const cs = segAt(c.z); c.x += -cs.curve * .002;
      c.x = U.clamp(c.x + Math.sin(S.t * .9 + c.sp) * .002, -.8, .8);
      const dz = c.z - S.pos;
      if (dz > 0 && dz < 340 && Math.abs(c.x - S.x) < .3 && S.speed > c.sp) { S.speed = c.sp * .9; if (S.crash <= 0) { Sound.sfx('impact'); S.crash = .3; } }
    }
    S.place = 1 + S.cars.filter(c => c.z > S.pos).length;
    Sound.engine(true, S.speed / MAXS);
    if (S.pos >= S.len - SEG * 4) { S.phase = 'done'; S.doneT = 0; Sound.engine(false); Sound.sfx(S.place === 1 ? 'win' : 'lose'); Sound.music(S.place === 1 ? 'reflect' : 'reflect', 2); }
  }

  /* ---------------- rendering ---------------- */
  function project(p, camX, camY, camZ) {
    const tx = p.x - camX, ty = p.y - camY, tz = p.z - camZ;
    const sc = CAMD / tz; return { x: Math.round(VW / 2 + sc * tx * VW / 2), y: Math.round(VH / 2 - sc * ty * VH / 2), w: Math.round(sc * RW * VW / 2), s: sc };
  }
  function poly(x1, y1, x2, y2, x3, y3, x4, y4, col) { cx.fillStyle = col; cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.lineTo(x3, y3); cx.lineTo(x4, y4); cx.closePath(); cx.fill(); }
  function render() {
    const c = cx, hz = VH / 2, bx = S.bgx || 0;
    // sky
    let g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#2f7fd0'); g.addColorStop(.6, '#8fd0f0'); g.addColorStop(1, '#e8f6f4'); c.fillStyle = g; c.fillRect(0, 0, VW, hz + 2);
    const sx = VW * .72 - bx * .2 % VW, sy = VH * .17;
    g = c.createRadialGradient(sx, sy, 6, sx, sy, 150); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(.18, 'rgba(255,240,190,.9)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.fillRect(sx - 150, sy - 150, 300, 300);
    for (let i = 0; i < 7; i++) { const x = ((i * 190 - bx * .35 + S.t * 6) % (VW + 300) + VW + 300) % (VW + 300) - 150, y = 46 + (i * 37) % 90, k = .6 + (i % 3) * .25; c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.ellipse(x, y, 62 * k, 15 * k, 0, 0, 7); c.ellipse(x + 34 * k, y - 9 * k, 34 * k, 16 * k, 0, 0, 7); c.ellipse(x - 30 * k, y - 4 * k, 26 * k, 12 * k, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(190,215,235,.5)'; c.beginPath(); c.ellipse(x, y + 5 * k, 58 * k, 7 * k, 0, 0, 7); c.fill(); }
    // distant islands
    c.fillStyle = '#6f9fb6'; c.beginPath(); c.moveTo(0, hz * .9);
    for (let x = 0; x <= VW; x += 16) { const u = (x + bx * .5) / 120; c.lineTo(x, hz * .9 - Math.max(0, Math.sin(u) * 22 + Math.sin(u * 2.7) * 10 + Math.sin(u * .4) * 16)); }
    c.lineTo(VW, hz * .9); c.closePath(); c.fill();
    // sea
    g = c.createLinearGradient(0, hz * .88, 0, hz); g.addColorStop(0, '#2a7fb6'); g.addColorStop(1, '#58bcd6'); c.fillStyle = g; c.fillRect(0, hz * .88, VW, hz * .12 + 2);
    c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 40; i++) { const x = ((i * 97 - bx * .7 + S.t * 14) % VW + VW) % VW, y = hz * .89 + (i * 13) % (hz * .1); c.fillRect(x, y, 6 + (i % 4) * 3, 1.5); }
    c.fillStyle = '#f6f2e2'; c.fillRect(0, hz - 3, VW, 3);
    const base = segAt(S.pos), bp = (S.pos % SEG) / SEG;
    const playerY = base.p1.y + (base.p2.y - base.p1.y) * bp;
    let xoff = 0, dx = -(base.curve * bp), maxy = VH;
    const camY = playerY + CAMH;
    const list = [];
    for (let n = 0; n < DRAW; n++) {
      const sg = S.segs[(base.i + n) % S.segs.length]; const looped = sg.i < base.i;
      const camZ = S.pos - (looped ? S.len : 0);
      const p1 = project({ x: 0, y: sg.p1.y, z: sg.p1.z }, S.x * RW - xoff, camY, camZ);
      const p2 = project({ x: 0, y: sg.p2.y, z: sg.p2.z }, S.x * RW - xoff - dx, camY, camZ);
      xoff += dx; dx += sg.curve;
      sg._p1 = p1; sg._p2 = p2; sg._clip = maxy;
      if (p1.s <= 0 || p2.y >= maxy || p2.y >= p1.y) continue;
      const sand = sg.color ? '#f1ddaf' : '#e9d29e';
      poly(0, p2.y, VW, p2.y, VW, p1.y, 0, p1.y, sand);
      const r1 = p1.w / Math.max(6, 32), r2 = p2.w / 32;
      poly(p1.x - p1.w - r1, p1.y, p1.x - p1.w, p1.y, p2.x - p2.w, p2.y, p2.x - p2.w - r2, p2.y, sg.color ? '#c0392b' : '#f4f4f4');
      poly(p1.x + p1.w + r1, p1.y, p1.x + p1.w, p1.y, p2.x + p2.w, p2.y, p2.x + p2.w + r2, p2.y, sg.color ? '#c0392b' : '#f4f4f4');
      poly(p1.x - p1.w, p1.y, p1.x + p1.w, p1.y, p2.x + p2.w, p2.y, p2.x - p2.w, p2.y, sg.color ? '#7d7f84' : '#74767b');
      if (sg.color) for (let l = 1; l < LANES; l++) { const k = -1 + 2 * l / LANES, w1 = p1.w / 40, w2 = p2.w / 40; poly(p1.x + k * p1.w - w1, p1.y, p1.x + k * p1.w + w1, p1.y, p2.x + k * p2.w + w2, p2.y, p2.x + k * p2.w - w2, p2.y, '#f1f1f1'); }
      maxy = p1.y; list.push(sg);
    }
    // sprites & cars back to front
    for (let n = list.length - 1; n >= 0; n--) {
      const sg = list[n], p = sg._p1;
      for (const s of sg.sprites) { if (s.gone) continue; drawSprite(s.k, p.x + s.x * p.w, p.y, p.s * VW * .9, sg._clip); }
      for (const car of S.cars) { if (segAt(car.z) === sg && car.z > S.pos) drawCar(p.x + car.x * p.w, p.y, p.s * VW * .9, car.col, sg._clip, car.name); }
    }
    // player buggy
    const bounce = S.phase === 'race' ? Math.sin(S.t * 30) * (S.speed / MAXS) * 1.5 : 0;
    for (const d of S.dust) { d.x += d.vx / 60; d.y += d.vy / 60; d.r += .5; d.life -= .025; }
    S.dust = S.dust.filter(d => d.life > 0).slice(-80);
    for (const d of S.dust) { c.fillStyle = `rgba(236,214,166,${d.life * .55})`; c.beginPath(); c.arc(d.x, d.y, d.r, 0, 7); c.fill(); }
    const spd = S.speed / MAXS;
    if (spd > .62) { c.strokeStyle = `rgba(255,255,255,${(spd - .62) * .9})`; c.lineWidth = 2; for (let i = 0; i < 14; i++) { const a = (i * 2.399 + S.t * 3) % (Math.PI * 2), r0 = 260 + ((S.t * 900 + i * 77) % 260); const x0 = VW / 2 + Math.cos(a) * r0, y0 = VH * .52 + Math.sin(a) * r0 * .55; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(a) * 60, y0 + Math.sin(a) * 33); c.stroke(); } }
    drawCar(VW / 2, VH - 16 + bounce, 1.5, '#2f6fb0', VH, null, true, S.keys.d);
    hud();
  }
  function drawSprite(k, x, y, s, clip) {
    const c = cx; if (s <= 0) return;
    c.save(); c.beginPath(); c.rect(0, 0, VW, clip); c.clip(); c.translate(x, y); c.scale(s, s);
    if (k === 'palm') { c.strokeStyle = '#8a6a44'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -90, 30, -180); c.stroke(); c.fillStyle = '#2e8b57'; for (let i = 0; i < 6; i++) { c.save(); c.translate(30, -180); c.rotate(i * 1.05); c.beginPath(); c.ellipse(36, 0, 40, 9, 0, 0, 7); c.fill(); c.restore(); } }
    else if (k === 'hut') { c.fillStyle = '#b5894f'; c.fillRect(-50, -60, 100, 60); c.fillStyle = '#c9a35a'; c.beginPath(); c.moveTo(-64, -58); c.lineTo(0, -110); c.lineTo(64, -58); c.fill(); c.fillStyle = '#5a3d22'; c.fillRect(-14, -40, 28, 40); }
    else if (k === 'umbrella') { c.fillStyle = '#ddd'; c.fillRect(-2, -80, 4, 80); c.fillStyle = '#e74c3c'; c.beginPath(); c.arc(0, -78, 46, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -78); c.arc(0, -78, 46, Math.PI * 1.25, Math.PI * 1.5); c.fill(); }
    else if (k === 'sign') { c.fillStyle = '#555'; c.fillRect(-3, -90, 6, 90); c.fillStyle = '#e0663a'; c.fillRect(-70, -130, 140, 46); c.fillStyle = '#fff'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.fillText('BUHANGIN', 0, -112); c.fillText('RUSH', 0, -92); }
    else if (k === 'crab') { c.fillStyle = '#e74c3c'; c.beginPath(); c.ellipse(0, -14, 26, 14, 0, 0, 7); c.fill(); c.fillRect(-34, -22, 10, 8); c.fillRect(24, -22, 10, 8); c.fillStyle = '#fff'; c.fillRect(-8, -30, 5, 6); c.fillRect(3, -30, 5, 6); }
    else if (k === 'castle') { c.fillStyle = '#d9b26a'; c.fillRect(-30, -36, 60, 36); c.fillRect(-34, -50, 16, 14); c.fillRect(18, -50, 16, 14); c.fillRect(-6, -56, 12, 20); }
    else if (k === 'tires') { c.fillStyle = '#222'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, -10 - i * 16, 26, 10, 0, 0, 7); c.fill(); } }
    else if (k === 'coin') { const w = Math.abs(Math.sin(S.t * 4)) * 14 + 3; c.fillStyle = '#f1c40f'; c.beginPath(); c.ellipse(0, -40, w, 16, 0, 0, 7); c.fill(); c.fillStyle = '#f9e79f'; c.beginPath(); c.ellipse(0, -40, w * .5, 9, 0, 0, 7); c.fill(); }
    c.restore();
  }
  function drawCar(x, y, s, col, clip, label, me, braking) {
    const c = cx, sh = A.shade; if (s <= 0) return;
    c.save(); c.beginPath(); c.rect(0, 0, VW, clip); c.clip(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 0, 66, 10, 0, 0, 7); c.fill();
    const ink = '#1b1d22', spin = (S.pos / 40) % (Math.PI * 2);
    const wheel = wx => { A.rr(c, wx - 15, -40, 30, 42, 8); c.fillStyle = '#1e1f23'; c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); c.fillStyle = '#3a3c42'; for (let i = 0; i < 4; i++) { const yy = -36 + ((i * 10 + spin * 6) % 40); c.fillRect(wx - 14, yy, 28, 3); } c.fillStyle = '#b8bcc4'; c.beginPath(); c.ellipse(wx + (wx < 0 ? 10 : -10), -19, 5, 11, 0, 0, 7); c.fill(); };
    wheel(-50); wheel(50);
    // chassis (rear view)
    let g = c.createLinearGradient(0, -60, 0, -14); g.addColorStop(0, sh(col, .25)); g.addColorStop(.5, col); g.addColorStop(1, sh(col, -.35));
    c.beginPath(); c.moveTo(-46, -14); c.lineTo(46, -14); c.quadraticCurveTo(50, -40, 38, -50); c.lineTo(-38, -50); c.quadraticCurveTo(-50, -40, -46, -14); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = ink; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = sh(col, -.45); c.fillRect(-30, -30, 60, 14); // engine bay
    c.fillStyle = '#c9ccd2'; c.beginPath(); c.arc(-14, -22, 4, 0, 7); c.arc(14, -22, 4, 0, 7); c.fill(); // exhausts
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-36, -47, 72, 4); // highlight
    const tl = braking ? '#ff3b3b' : '#b8262b'; c.fillStyle = tl; A.rr(c, -44, -40, 12, 8, 2); c.fill(); A.rr(c, 32, -40, 12, 8, 2); c.fill();
    if (braking) { c.fillStyle = 'rgba(255,60,60,.35)'; c.beginPath(); c.arc(-38, -36, 14, 0, 7); c.arc(38, -36, 14, 0, 7); c.fill(); }
    // roll cage
    c.strokeStyle = '#2a2c31'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-34, -48); c.lineTo(-30, -92); c.lineTo(30, -92); c.lineTo(34, -48); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-31, -88); c.lineTo(29, -88); c.stroke();
    // driver: shoulders + helmet
    c.fillStyle = me ? '#f1f1ee' : sh(col, .55); c.beginPath(); c.ellipse(0, -52, 24, 12, 0, Math.PI, 0); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke();
    g = c.createRadialGradient(-5, -76, 2, 0, -70, 18); g.addColorStop(0, sh(col, .5)); g.addColorStop(1, sh(col, -.2));
    c.fillStyle = g; c.beginPath(); c.arc(0, -70, 16, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(-16, -72, 32, 4);
    if (me) { c.fillStyle = '#fff'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillText('MIGS', 0, -18); }
    if (label) { A.rr(c, -34, -122, 68, 20, 10); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill(); c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.fillText(label, 0, -107); }
    c.restore();
  }
  function pill(c, x, y, w, h) { A.rr(c, x, y, w, h, h / 2 > 18 ? 18 : h / 2); c.fillStyle = 'rgba(10,20,35,.55)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1.5; c.stroke(); }
  function hud() {
    const c = cx; c.save();
    pill(c, 18, 16, 190, 70);
    c.fillStyle = '#ffd36b'; c.font = 'bold 38px sans-serif'; c.textAlign = 'left'; c.fillText(String(S.place), 34, 66);
    c.fillStyle = '#fff'; c.font = 'bold 18px sans-serif'; c.fillText('/ 4', 62, 66); c.font = '12px sans-serif'; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText(L(STR.race.pos), 108, 40); c.font = 'bold 15px sans-serif'; c.fillStyle = '#fff'; c.fillText('🪙 ' + S.coins, 108, 66);
    // speedometer
    const k = S.speed / MAXS, gx = VW - 92, gy = 92; pill(c, VW - 172, 16, 154, 96);
    c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(gx, gy, 52, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    c.strokeStyle = k > .85 ? '#ff7a45' : '#ffd36b'; c.beginPath(); c.arc(gx, gy, 52, Math.PI * 1.1, Math.PI * (1.1 + .8 * k)); c.stroke();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 26px sans-serif'; c.fillText(Math.round(k * 160), gx, gy - 8); c.font = '11px sans-serif'; c.fillText('km/h', gx, gy + 8);
    // progress bar with racers
    const pk = Math.min(1, S.pos / (S.len - SEG * 4)), bx0 = VW / 2 - 170;
    pill(c, bx0 - 14, 20, 368, 28); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(bx0, 32, 340, 4); c.fillStyle = '#ffd36b'; c.fillRect(bx0, 32, 340 * pk, 4);
    c.fillStyle = '#fff'; c.fillRect(bx0 + 338, 24, 3, 20);
    S.cars.forEach(car => { const kk = Math.min(1, car.z / (S.len - SEG * 4)); c.fillStyle = car.col; c.beginPath(); c.arc(bx0 + 340 * kk, 34, 6, 0, 7); c.fill(); });
    c.fillStyle = '#2f6fb0'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(bx0 + 340 * pk, 34, 8, 0, 7); c.fill(); c.stroke();
    c.textAlign = 'center';
    if (S.phase === 'count') { const n = Math.ceil(S.count); c.font = 'bold 120px sans-serif'; c.fillStyle = '#fff'; c.strokeStyle = '#e0663a'; c.lineWidth = 8; const tx = n > 3 ? L(STR.race.ready) : String(n); c.strokeText(tx, VW / 2, VH / 2 + 30); c.fillText(tx, VW / 2, VH / 2 + 30); pill(c, VW / 2 - 330, VH - 58, 660, 36); c.fillStyle = '#fff'; c.font = '15px sans-serif'; c.fillText(L(STR.race.help), VW / 2, VH - 34); }
    else if (S.phase === 'race' && S.t < 5.5) { c.font = 'bold 90px sans-serif'; c.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - (S.t - 3.4))})`; c.fillText(L(STR.race.go), VW / 2, VH / 2); }
    if (S.phase === 'done') {
      const g = c.createLinearGradient(0, VH / 2 - 90, 0, VH / 2 + 90); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.3, 'rgba(0,0,0,.6)'); g.addColorStop(.7, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, VH / 2 - 90, VW, 180);
      c.fillStyle = S.place === 1 ? '#ffd36b' : '#fff'; c.font = 'bold 64px sans-serif'; c.fillText(S.place === 1 ? L(STR.race.win) : L(STR.race.lose), VW / 2, VH / 2 - 10);
      c.font = '18px sans-serif'; c.fillStyle = '#fff'; c.fillText(ordinal(S.place) + ' · 🪙 ' + S.coins, VW / 2, VH / 2 + 26);
      if (S.doneT > 1.2) { c.font = 'bold 16px sans-serif'; c.fillText(L(STR.race.cont), VW / 2, VH / 2 + 62); }
    }
    c.restore();
  }
  function ordinal(n) { return LANG.cur === 'fil' ? 'Ika-' + n : n + (['', 'st', 'nd', 'rd'][n] || 'th'); }
  // click to continue at the end
  document.addEventListener('pointerdown', () => { if (S && S.phase === 'done' && S.doneT > 1.2 && R.active) finish(); });

  Object.defineProperty(R, "state", { get: () => S });
  return Object.assign(R, { start, stop, pause, key });
})();
