'use strict';
/* ==========================================================================
   BUHANGIN RUSH — a short pseudo-3D beach racer that runs on Migs's phone.
   Steer: ←/→ or A/D (or hold the left/right half of the screen)
   Gas is automatic (↑/W for a little extra) · Brake: ↓/S.
   One lap against three ghost racers. Win or lose, the story goes on.
   ========================================================================== */
const Race = (() => {
  const VW = 960, VH = 488, HZ = VH * .44;
  const SEG = 200, RW = 1000, DRAW = 150, CAMH = 800, FOV = 100;
  const CAMD = 1 / Math.tan((FOV / 2) * Math.PI / 180), PZ = CAMH * CAMD, SP0 = CAMD / PZ;
  const MAXS = SEG * 60, ACC = MAXS / 4.2;
  const PW = .17; // half the player's width, in road half-widths
  let cv, cx, raf = 0, S = null, res = null, last = 0, host = null;
  const R = { active: false };

  /* ---------------- track ---------------- */
  function build() {
    const segs = [];
    const lastY = () => segs.length ? segs[segs.length - 1].p2.y : 0;
    const add = (n, curve, hill) => {
      const y0 = lastY();
      for (let i = 0; i < n; i++) {
        const k = (i + 1) / n, y = y0 + hill * SEG * 6 * (1 - Math.cos(k * Math.PI)) / 2;
        // ease into and out of every bend
        const c = curve * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) * Math.sin(Math.min(1, (1 - k) * 1.6 + .02) * Math.PI / 2);
        const i0 = segs.length;
        segs.push({ i: i0, curve: c, p1: { y: lastY(), z: i0 * SEG }, p2: { y, z: (i0 + 1) * SEG }, sprites: [], band: Math.floor(i0 / 3) % 2 });
      }
    };
    add(36, 0, 0); add(70, 2.6, .6); add(50, 0, -.6); add(70, -3.6, 0); add(60, 0, 1);
    add(70, 4.2, -1); add(46, 0, 0); add(70, -2.8, .7); add(60, 3.2, -.7); add(70, 0, 0); add(60, -2, 0); add(44, 0, 0);
    const r = U.rng(7), n = segs.length;
    const FIN = n - 36;
    segs.forEach((s, i) => {
      if (i % 6 === 0) s.sprites.push({ k: 'palm', x: -1.45 - r() * 1.3, v: r() });
      if (i % 8 === 3) s.sprites.push({ k: 'palm', x: 1.5 + r() * 1.6, v: r() });
      if (i % 23 === 11) s.sprites.push({ k: r() < .5 ? 'hut' : 'umbrella', x: (r() < .5 ? -1 : 1) * (2.1 + r()), v: r() });
      if (i % 41 === 20) s.sprites.push({ k: 'sign', x: s.curve > 0 ? 1.35 : -1.35, v: r(), dir: s.curve > 0 ? 1 : -1 });
      if (i % 5 === 2 && i > 40 && i < FIN) s.sprites.push({ k: 'post', x: -1.2 }, { k: 'post', x: 1.2 });
    });
    // obstacles: never two in a row, always leaving a free lane
    const lanes = [-.62, 0, .62];
    for (let i = 60; i < FIN - 20; i += 22 + Math.floor(r() * 12)) {
      const k = ['crab', 'castle', 'tires', 'cone'][Math.floor(r() * 4)], l = Math.floor(r() * 3);
      segs[i].sprites.push({ k, x: lanes[l], hit: true, w: k === 'tires' ? .17 : .14, ph: r() * 6 });
      if (r() < .35) { const l2 = (l + 1 + Math.floor(r() * 2)) % 3; segs[i].sprites.push({ k: 'cone', x: lanes[l2], hit: true, w: .12, ph: 0 }); }
      // a row of coins in a free lane, leading up to it
      const cl = lanes[(l + 1) % 3];
      for (let k2 = 0; k2 < 4; k2++) segs[i - 12 + k2 * 3].sprites.push({ k: 'coin', x: cl, coin: true, w: .14 });
    }
    segs[FIN].sprites.push({ k: 'arch', x: 0 });
    return { segs, FIN };
  }

  /* ---------------- lifecycle ---------------- */
  function start(h) {
    stop();
    host = h;
    cv = document.createElement('canvas'); cv.width = VW; cv.height = VH; host.appendChild(cv); cx = cv.getContext('2d');
    const { segs, FIN } = build();
    S = {
      segs, len: segs.length * SEG, fin: FIN * SEG, pos: 0, x: 0, steer: 0, speed: 0, keys: {}, touch: 0, t: 0,
      phase: 'count', count: 3.6, coins: 0, crash: 0, spin: 0, bump: 0, flash: 0, place: 4, doneT: 0, shake: 0,
      cars: [
        { name: 'Lance', col: '#17a589', z: PZ + SEG * 3, x: -.62, tx: -.62, base: .745, sp: 0 },
        { name: 'Bea', col: '#e84393', z: PZ + SEG * 6, x: .62, tx: .62, base: .76, sp: 0 },
        { name: 'Caloy', col: '#e67e22', z: PZ + SEG * 9, x: 0, tx: 0, base: .775, sp: 0, ghost: true },
      ],
      paused: false, dust: [], bgx: 0, order: [],
    };
    R.active = true;
    host.addEventListener('pointerdown', tp); window.addEventListener('pointerup', tu); host.addEventListener('pointercancel', tu);
    window.addEventListener('blur', clearKeys); document.addEventListener('visibilitychange', clearKeys);
    Sound.music('race', 1.2); Sound.engine(true, 0);
    last = performance.now(); raf = requestAnimationFrame(loop);
    return new Promise(r => { res = r; });
  }
  function clearKeys() { if (S) { S.keys = {}; S.touch = 0; } }
  function tp(e) {
    if (!S) return;
    if (S.phase === 'done') { if (canGo()) finish(); return; }
    const r = cv.getBoundingClientRect(); S.touch = (e.clientX - r.left) < r.width / 2 ? -1 : 1;
  }
  function tu() { if (S) S.touch = 0; }
  function stop() {
    cancelAnimationFrame(raf); raf = 0; R.active = false;
    if (host) { host.removeEventListener('pointerdown', tp); host.removeEventListener('pointercancel', tu); }
    window.removeEventListener('pointerup', tu); window.removeEventListener('blur', clearKeys); document.removeEventListener('visibilitychange', clearKeys);
    if (cv && cv.parentNode) cv.parentNode.removeChild(cv);
    cv = null; host = null;
    Sound.engine(false);
  }
  function pause(p) { if (!S) return; S.paused = p; clearKeys(); if (p) Sound.engine(false); else if (R.active) last = performance.now(); }
  function key(e, down) {
    if (!S) return;
    const k = (e.key || '').toLowerCase();
    const map = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd' };
    if (map[k]) { S.keys[map[k]] = down; e.preventDefault && e.preventDefault(); }
    if (down && !e.repeat && S.phase === 'done' && (k === 'enter' || k === ' ' || k === 'e') && canGo()) finish();
  }
  const canGo = () => S && S.phase === 'done' && performance.now() - S.doneAt > 1200;
  function finish() { if (!res) return; const r = res; res = null; const out = { win: S.place === 1, place: S.place, coins: S.coins }; stop(); r(out); }

  function loop(now) {
    if (!R.active) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    if (S.paused || G.paused) return;
    update(dt); render();
  }
  const segAt = z => S.segs[((Math.floor(z / SEG) % S.segs.length) + S.segs.length) % S.segs.length];

  /* ---------------- simulation ---------------- */
  function update(dt) {
    S.t += dt;
    S.flash = Math.max(0, S.flash - dt * 2.5); S.shake = Math.max(0, S.shake - dt * 3);
    for (const d of S.dust) { d.x += d.vx * dt; d.y += d.vy * dt; d.r += 20 * dt; d.life -= dt * 1.4; }
    if (S.dust.length) S.dust = S.dust.filter(d => d.life > 0);
    if (S.phase === 'count') {
      const prev = Math.ceil(S.count); S.count -= dt; const now = Math.ceil(S.count);
      if (now !== prev && now > 0 && now <= 3) Sound.sfx('count');
      if (S.count <= 0) { S.phase = 'race'; S.raceT = 0; Sound.sfx('go'); }
      Sound.engine(true, .05 + (S.keys.u ? .25 : 0));
      return;
    }
    if (S.phase === 'done') {
      S.doneT += dt; S.steer *= .9;
      S.speed = Math.max(0, S.speed - MAXS * dt * .7); S.pos += S.speed * dt;
      for (const c of S.cars) { c.z += c.sp * dt; c.sp = Math.max(0, c.sp - MAXS * dt * .5); }
      Sound.engine(true, S.speed / MAXS);
      if (performance.now() - S.doneAt > 9000) finish(); // never leave the story waiting
      return;
    }
    S.raceT += dt;
    const pz = S.pos + PZ, sg = segAt(pz), sp = S.speed / MAXS;
    // steering eases in and out instead of snapping
    const input = U.clamp((S.keys.r ? 1 : 0) - (S.keys.l ? 1 : 0) + S.touch, -1, 1);
    S.steer += (input - S.steer) * Math.min(1, dt * (input ? 7 : 9));
    S.x += S.steer * dt * 2.3 * Math.min(1, sp * 1.8);
    S.x -= dt * sp * sp * sg.curve * .3; // the bend pushes you outward
    // throttle: auto-gas that eases off near top speed; brakes bite hard
    if (S.keys.d) S.speed -= MAXS * 1.2 * dt;
    else S.speed += ACC * (1 - sp * .55) * dt * (S.keys.u ? 1.12 : 1);
    const off = Math.abs(S.x) > 1.02;
    if (off) { if (S.speed > MAXS * .42) S.speed -= MAXS * .75 * dt; S.shake = Math.max(S.shake, .35); S.x = U.clamp(S.x, -1.9, 1.9); }
    if (S.crash > 0) S.crash -= dt;
    S.spin = Math.max(0, S.spin - dt * 1.6);
    S.speed = U.clamp(S.speed, 0, MAXS);
    const oldPZ = pz;
    S.pos += S.speed * dt;
    S.bgx += sg.curve * sp * dt * 46;
    // dust from the rear wheels; more off the road
    if (sp > .2 && Math.random() < sp * (off ? 1 : .45)) for (const sd of [-1, 1]) S.dust.push({ x: VW / 2 + sd * 74 + S.steer * 10, y: VH - 22, vx: sd * (30 + Math.random() * 50) - S.steer * 90, vy: -20 - Math.random() * 40, r: 5 + Math.random() * 6, life: 1 });
    if (S.dust.length > 70) S.dust.splice(0, S.dust.length - 70);
    // collisions: check every segment we passed this frame, so nothing is skipped at speed
    const i0 = Math.floor(oldPZ / SEG), i1 = Math.floor((S.pos + PZ) / SEG);
    for (let i = i0; i <= i1; i++) {
      const s2 = S.segs[i % S.segs.length];
      for (const o of s2.sprites) {
        if (o.gone || !(o.hit || o.coin)) continue;
        const ox = o.x + (o.k === 'crab' ? Math.sin(S.t * 2 + o.ph) * .12 : 0);
        if (Math.abs(S.x - ox) < PW + o.w) {
          if (o.coin) { o.gone = true; S.coins++; Sound.sfx('coin'); }
          else if (S.crash <= 0) {
            o.gone = true; S.crash = 1.1; S.spin = 1; S.flash = 1; S.shake = 1;
            S.speed *= .55; S.x += (S.x >= ox ? 1 : -1) * .18;
            Sound.sfx('crash'); G.shake = 5;
          }
        }
      }
    }
    // the ghost racers: hold a lane, change lanes around obstacles, rubber-band a little
    const ppz = S.pos + PZ;
    for (const c of S.cars) {
      const gap = c.z - ppz;
      const target = MAXS * c.base * (gap > 2400 ? .94 : gap < -2400 ? 1.06 : 1);
      c.sp += (target - c.sp) * Math.min(1, dt * (c.sp < target * .6 ? .55 : 1.2));
      c.z += c.sp * dt;
      const ahead = Math.floor(c.z / SEG);
      for (let k = 1; k < 9; k++) {
        const o = S.segs[(ahead + k) % S.segs.length].sprites.find(o => o.hit && !o.gone && Math.abs(o.x - c.tx) < .3);
        if (o) { const free = [-.62, 0, .62].filter(l => !S.segs[(ahead + k) % S.segs.length].sprites.some(q => q.hit && !q.gone && Math.abs(q.x - l) < .3)); if (free.length) c.tx = free.reduce((a, b) => Math.abs(b - c.x) < Math.abs(a - c.x) ? b : a); break; }
      }
      c.x += (c.tx - c.x) * Math.min(1, dt * 2.4);
      // bumping into a racer slows you and nudges you aside
      const dz = c.z - ppz;
      if (Math.abs(dz) < 230 && Math.abs(c.x - S.x) < PW * 2 + .02 && S.crash <= 0) {
        if (dz > 0 && S.speed > c.sp) S.speed = c.sp * .82;
        S.x += (S.x >= c.x ? 1 : -1) * .09; S.crash = .35; S.shake = .6; Sound.sfx('impact');
      }
    }
    S.place = 1 + S.cars.filter(c => c.z > ppz).length;
    Sound.engine(true, S.speed / MAXS);
    if (S.pos + PZ >= S.fin) {
      S.phase = 'done'; S.doneT = 0; S.doneAt = performance.now();
      // final order, by who crossed first (everyone ahead already crossed)
      const ahead = S.cars.filter(c => c.z > ppz).map(c => c.name);
      S.order = [...ahead.sort((a, b) => S.cars.find(c => c.name === b).z - S.cars.find(c => c.name === a).z), 'Migs', ...S.cars.filter(c => c.z <= ppz).sort((a, b) => b.z - a.z).map(c => c.name)];
      Sound.sfx(S.place === 1 ? 'win' : 'lose');
    }
  }

  /* ---------------- rendering ---------------- */
  function project(x, y, z, camX, camY, camZ) {
    const tz = z - camZ, sc = CAMD / tz;
    return { x: VW / 2 + sc * (x - camX) * VW / 2, y: HZ - sc * (y - camY) * VH / 2, w: sc * RW * VW / 2, s: sc };
  }
  function quad(c, x1, y1, w1, x2, y2, w2, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x1 - w1, y1); c.lineTo(x2 - w2, y2); c.lineTo(x2 + w2, y2); c.lineTo(x1 + w1, y1); c.closePath(); c.fill(); }
  function render() {
    const c = cx, bx = S.bgx;
    c.save();
    if (S.shake > 0) c.translate((Math.random() - .5) * 6 * S.shake, (Math.random() - .5) * 5 * S.shake);
    sky(c, bx);
    const base = segAt(S.pos), bp = (S.pos % SEG) / SEG;
    const ps = segAt(S.pos + PZ), pp = ((S.pos + PZ) % SEG) / SEG;
    const playerY = ps.p1.y + (ps.p2.y - ps.p1.y) * pp;
    const camY = playerY + CAMH, camX = S.x * RW;
    let xoff = 0, dx = -(base.curve * bp), maxy = VH;
    const list = [];
    for (let n = 0; n < DRAW; n++) {
      const sg = S.segs[(base.i + n) % S.segs.length], looped = sg.i < base.i;
      const camZ = S.pos - (looped ? S.len : 0);
      const p1 = project(xoff, sg.p1.y, sg.p1.z, camX, camY, camZ);
      const p2 = project(xoff + dx, sg.p2.y, sg.p2.z, camX, camY, camZ);
      xoff += dx; dx += sg.curve;
      sg._p = p1; sg._clip = maxy; sg._fog = 1 - Math.exp(-Math.pow(n / DRAW, 2) * 4.2);
      if (p1.s <= 0 || p2.y >= maxy || p2.y >= p1.y - .05) continue;
      ground(c, sg, p1, p2, n);
      maxy = p2.y; list.push(sg);
    }
    // sprites and racers, back to front
    for (let n = list.length - 1; n >= 0; n--) {
      const sg = list[n], p = sg._p, k = p.s / SP0;
      c.save(); c.beginPath(); c.rect(0, 0, VW, sg._clip); c.clip();
      c.globalAlpha = 1 - sg._fog * .85;
      for (const s of sg.sprites) {
        if (s.gone) continue;
        const ox = s.x + (s.k === 'crab' ? Math.sin(S.t * 2 + s.ph) * .12 : 0);
        sprite(c, s, p.x + ox * p.w, p.y, k, p.w);
      }
      for (const car of S.cars) {
        const cz = car.z % S.len, cs = segAt(cz);
        if (cs === sg && car.z > S.pos + 40) drawKart(c, p.x + car.x * p.w, p.y, k * 1.05, car, false);
      }
      c.restore();
    }
    // the player's kart
    for (const d of S.dust) { c.fillStyle = `rgba(236,214,166,${d.life * .5})`; c.beginPath(); c.arc(d.x, d.y, d.r, 0, 7); c.fill(); }
    const spd = S.speed / MAXS;
    if (spd > .7 && S.phase === 'race') { c.strokeStyle = `rgba(255,255,255,${(spd - .7) * 1.1})`; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = (i * 2.399 + S.t * 2) % (Math.PI * 2), r0 = 280 + ((S.t * 900 + i * 77) % 240); const x0 = VW / 2 + Math.cos(a) * r0, y0 = HZ + 40 + Math.sin(a) * r0 * .5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(a) * 54, y0 + Math.sin(a) * 27); c.stroke(); } }
    if (spd > .45 && S.phase === 'race') { const a = (spd - .45) * .55, g = c.createRadialGradient(VW / 2, HZ + 60, VH * .35, VW / 2, HZ + 60, VW * .7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,16,30,${a})`); c.fillStyle = g; c.fillRect(0, 0, VW, VH); }
    const bounce = S.phase !== 'count' ? Math.sin(S.t * 28) * spd * 1.4 + (Math.abs(S.x) > 1.02 ? Math.sin(S.t * 61) * 3 * spd : 0) : 0;
    drawKart(c, VW / 2, VH - 12 + bounce, 1.32, { col: '#2f6fb0', name: 'MIGS' }, true);
    if (S.flash > 0) { const g = c.createRadialGradient(VW / 2, VH / 2, VH * .3, VW / 2, VH / 2, VW * .62); g.addColorStop(0, 'rgba(255,40,40,0)'); g.addColorStop(1, `rgba(255,40,40,${S.flash * .45})`); c.fillStyle = g; c.fillRect(0, 0, VW, VH); }
    c.restore();
    hud(c);
  }

  function sky(c, bx) {
    let g = c.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, '#2c78cc'); g.addColorStop(.62, '#8ccff0'); g.addColorStop(1, '#eaf6f2'); c.fillStyle = g; c.fillRect(0, 0, VW, HZ + 2);
    const sx = VW * .74 - (bx * .2) % VW, sy = VH * .14;
    g = c.createRadialGradient(sx, sy, 6, sx, sy, 150); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(.18, 'rgba(255,240,190,.9)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.fillRect(sx - 150, sy - 150, 300, 300);
    for (let i = 0; i < 7; i++) {
      const x = ((i * 190 - bx * .35 + S.t * 6) % (VW + 300) + VW + 300) % (VW + 300) - 150, y = 38 + (i * 37) % 70, k = .55 + (i % 3) * .22;
      c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.ellipse(x, y, 62 * k, 15 * k, 0, 0, 7); c.ellipse(x + 34 * k, y - 9 * k, 34 * k, 16 * k, 0, 0, 7); c.ellipse(x - 30 * k, y - 4 * k, 26 * k, 12 * k, 0, 0, 7); c.fill();
    }
    // far islands, the sea, a line of foam
    c.fillStyle = '#7aa6bb'; c.beginPath(); c.moveTo(0, HZ * .9);
    for (let x = 0; x <= VW; x += 16) { const u = (x + bx * .5) / 120; c.lineTo(x, HZ * .9 - Math.max(0, Math.sin(u) * 20 + Math.sin(u * 2.7) * 9 + Math.sin(u * .4) * 15)); }
    c.lineTo(VW, HZ * .9); c.closePath(); c.fill();
    g = c.createLinearGradient(0, HZ * .88, 0, HZ); g.addColorStop(0, '#2a7fb6'); g.addColorStop(1, '#62c2d8'); c.fillStyle = g; c.fillRect(0, HZ * .88, VW, HZ * .12 + 1);
    c.fillStyle = 'rgba(255,255,255,.65)'; for (let i = 0; i < 34; i++) { const x = ((i * 97 - bx * .7 + S.t * 14) % VW + VW) % VW, y = HZ * .89 + (i * 13) % (HZ * .1); c.fillRect(x, y, 6 + (i % 4) * 3, 1.5); }
    // the beach below the horizon (anything the road doesn't cover)
    g = c.createLinearGradient(0, HZ, 0, VH); g.addColorStop(0, '#efe4c4'); g.addColorStop(1, '#e6cf98'); c.fillStyle = g; c.fillRect(0, HZ, VW, VH - HZ);
  }
  const HAZE = 'rgba(239,232,206,';
  function ground(c, sg, p1, p2, n) {
    const b = sg.band, fin = sg.i === Math.floor(S.fin / SEG) || sg.i === Math.floor(S.fin / SEG) + 1, startL = sg.i === Math.floor(PZ / SEG) + 1;
    c.fillStyle = b ? '#ead39c' : '#e4cb91'; c.fillRect(0, p2.y, VW, p1.y - p2.y + 1);
    quad(c, p1.x, p1.y, p1.w * 1.32, p2.x, p2.y, p2.w * 1.32, b ? '#d9bd84' : '#d3b67c');             // packed sand shoulder
    quad(c, p1.x, p1.y, p1.w * 1.12, p2.x, p2.y, p2.w * 1.12, b ? '#d23c31' : '#f5f2ea');             // rumble strips
    quad(c, p1.x, p1.y, p1.w, p2.x, p2.y, p2.w, b ? '#6d7077' : '#686b72');                           // asphalt
    // worn tire tracks where everyone drives, and a tar seam every few metres
    for (const u of [-.62, -.38, .38, .62]) quad(c, p1.x + u * p1.w, p1.y, p1.w * .07, p2.x + u * p2.w, p2.y, p2.w * .07, 'rgba(30,32,38,0.13)');
    quad(c, p1.x, p1.y, p1.w * .14, p2.x, p2.y, p2.w * .14, 'rgba(255,255,255,0.025)');
    if (sg.i % 7 === 0) { c.fillStyle = 'rgba(25,27,32,0.22)'; c.fillRect(p1.x - p1.w, p2.y, p1.w * 2, Math.max(1, (p1.y - p2.y) * .18)); }
    if (sg.i % 23 === 5) { c.fillStyle = 'rgba(20,22,26,0.16)'; c.beginPath(); c.ellipse(p1.x + p1.w * .22, (p1.y + p2.y) / 2, p1.w * .09, Math.max(1, (p1.y - p2.y) * .5), 0, 0, 7); c.fill(); } // oil stain
    if (fin || startL) { // checkered line
      const cols = 12;
      for (let k = 0; k < cols; k++) for (let r2 = 0; r2 < 2; r2++) {
        const u0 = -1 + 2 * k / cols, u1 = -1 + 2 * (k + 1) / cols, yA = p1.y + (p2.y - p1.y) * r2 / 2, yB = p1.y + (p2.y - p1.y) * (r2 + 1) / 2;
        const xA = p1.x + (p2.x - p1.x) * r2 / 2, wA = p1.w + (p2.w - p1.w) * r2 / 2, xB = p1.x + (p2.x - p1.x) * (r2 + 1) / 2, wB = p1.w + (p2.w - p1.w) * (r2 + 1) / 2;
        c.fillStyle = (k + r2 + sg.i) % 2 ? '#111' : '#fafafa'; c.beginPath(); c.moveTo(xA + u0 * wA, yA); c.lineTo(xA + u1 * wA, yA); c.lineTo(xB + u1 * wB, yB); c.lineTo(xB + u0 * wB, yB); c.closePath(); c.fill();
      }
    } else {
      // edge lines and dashed lane lines
      const e1 = p1.w * .03, e2 = p2.w * .03;
      for (const sd of [-1, 1]) { c.fillStyle = '#f2f0e8'; c.beginPath(); c.moveTo(p1.x + sd * (p1.w * .95 - e1), p1.y); c.lineTo(p1.x + sd * (p1.w * .95 + e1), p1.y); c.lineTo(p2.x + sd * (p2.w * .95 + e2), p2.y); c.lineTo(p2.x + sd * (p2.w * .95 - e2), p2.y); c.closePath(); c.fill(); }
      if (b) for (const u of [-1 / 3, 1 / 3]) { const w1 = p1.w * .022, w2 = p2.w * .022; c.fillStyle = '#f4f1e6'; c.beginPath(); c.moveTo(p1.x + u * 2 * p1.w - w1, p1.y); c.lineTo(p1.x + u * 2 * p1.w + w1, p1.y); c.lineTo(p2.x + u * 2 * p2.w + w2, p2.y); c.lineTo(p2.x + u * 2 * p2.w - w2, p2.y); c.closePath(); c.fill(); }
    }
    if (sg._fog > .02) { c.fillStyle = HAZE + sg._fog.toFixed(3) + ')'; c.fillRect(0, p2.y, VW, p1.y - p2.y + 1); }
  }

  function sprite(c, s, x, y, k, w) {
    if (k <= 0) return;
    if (s.k === 'arch') return arch(c, x, y, k, w, s.start);
    c.save(); c.translate(x, y); c.scale(k, k);
    const ink = '#2a2420';
    c.lineJoin = 'round'; c.lineCap = 'round';
    switch (s.k) {
      case 'palm': {
        const h = 230 + s.v * 90, lean = (s.x < 0 ? -1 : 1) * (20 + s.v * 30);
        c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(lean * .8, 0, 60, 9, 0, 0, 7); c.fill();
        c.strokeStyle = '#7a5a36'; c.lineWidth = 15; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(lean * .2, -h * .55, lean, -h); c.stroke();
        c.strokeStyle = 'rgba(60,40,20,.5)'; c.lineWidth = 2; for (let i = 1; i < 9; i++) { const t2 = i / 9, px = lean * t2 * t2, py = -h * t2; c.beginPath(); c.moveTo(px - 7, py); c.lineTo(px + 7, py - 3); c.stroke(); }
        c.save(); c.translate(lean, -h);
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI / 2 + (i - 3) * .55 + Math.sin(S.t * 1.3 + s.v * 6 + i) * .04, L2 = 95 + (i % 2) * 20;
          c.save(); c.rotate(a + Math.PI / 2);
          c.fillStyle = i % 2 ? '#2f8f4e' : '#3aa35a'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L2 * .5, -22, L2, 14); c.quadraticCurveTo(L2 * .5, 2, 0, 0); c.fill();
          c.restore();
        }
        c.fillStyle = '#5b3d1f'; c.beginPath(); c.arc(-6, 6, 8, 0, 7); c.arc(7, 8, 8, 0, 7); c.fill();
        c.restore(); break;
      }
      case 'hut':
        c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, 0, 90, 12, 0, 0, 7); c.fill();
        c.fillStyle = '#8a6237'; c.fillRect(-58, -66, 8, 66); c.fillRect(50, -66, 8, 66);
        c.fillStyle = '#b98d55'; c.fillRect(-62, -70, 124, 36); c.fillStyle = '#d9b26a'; c.beginPath(); c.moveTo(-84, -66); c.lineTo(0, -128); c.lineTo(84, -66); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(120,80,30,.6)'; c.lineWidth = 2; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 24, -68); c.lineTo(i * 4, -124); c.stroke(); }
        c.fillStyle = '#fff'; c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.fillText('BUKO', 0, -46); break;
      case 'umbrella':
        c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.ellipse(0, 0, 60, 9, 0, 0, 7); c.fill();
        c.fillStyle = '#ddd'; c.fillRect(-2, -96, 4, 96);
        for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : (s.v > .5 ? '#e74c3c' : '#2980b9'); c.beginPath(); c.moveTo(0, -112); c.arc(0, -92, 62, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); c.closePath(); c.fill(); }
        c.fillStyle = '#f39c12'; c.fillRect(20, -16, 40, 8); break;
      case 'sign':
        c.fillStyle = '#555'; c.fillRect(-4, -90, 8, 90);
        A.rr(c, -64, -142, 128, 56, 8); c.fillStyle = '#f6c344'; c.fill(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke();
        c.fillStyle = ink; c.save(); c.translate(0, -114); c.scale(s.dir, 1); for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 30 - 10, -14); c.lineTo(i * 30 + 10, 0); c.lineTo(i * 30 - 10, 14); c.lineTo(i * 30 - 2, 0); c.closePath(); c.fill(); } c.restore(); break;
      case 'post':
        c.fillStyle = '#eee'; c.fillRect(-4, -40, 8, 40); c.fillStyle = '#d23c31'; c.fillRect(-4, -40, 8, 9); break;
      case 'crab': {
        const wv = Math.sin(S.t * 8 + s.ph);
        c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 0, 44, 8, 0, 0, 7); c.fill();
        c.strokeStyle = '#b03a2e'; c.lineWidth = 5; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(sd * 18, -14 + i * 4); c.lineTo(sd * (34 + i * 3), -4 + i * 2 + wv * 2 * sd); c.stroke(); }
        c.fillStyle = '#e74c3c'; c.beginPath(); c.ellipse(0, -20, 30, 17, 0, 0, 7); c.fill(); c.strokeStyle = ink; c.lineWidth = 2.5; c.stroke();
        for (const sd of [-1, 1]) { c.save(); c.translate(sd * 34, -38 + wv * 3); c.rotate(sd * (.3 + wv * .2)); c.fillStyle = '#e74c3c'; c.beginPath(); c.ellipse(0, 0, 12, 9, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
        c.fillStyle = '#fff'; c.beginPath(); c.arc(-8, -38, 6, 0, 7); c.arc(8, -38, 6, 0, 7); c.fill(); c.fillStyle = ink; c.beginPath(); c.arc(-8, -38, 3, 0, 7); c.arc(8, -38, 3, 0, 7); c.fill(); break;
      }
      case 'castle':
        c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 0, 54, 9, 0, 0, 7); c.fill();
        c.fillStyle = '#d9b26a'; c.strokeStyle = '#9c7a3c'; c.lineWidth = 2.5;
        c.beginPath(); c.rect(-40, -44, 80, 44); c.rect(-46, -66, 22, 24); c.rect(24, -66, 22, 24); c.rect(-10, -76, 20, 34); c.fill(); c.stroke();
        c.fillStyle = '#e74c3c'; c.beginPath(); c.moveTo(0, -76); c.lineTo(0, -98); c.lineTo(16, -92); c.lineTo(0, -88); c.fill(); c.fillStyle = '#7a5a2a'; c.fillRect(-8, -24, 16, 24); break;
      case 'tires':
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 0, 50, 9, 0, 0, 7); c.fill();
        for (let i = 0; i < 3; i++) { c.fillStyle = '#26272b'; c.beginPath(); c.ellipse(0, -14 - i * 20, 40, 14, 0, 0, 7); c.fill(); c.fillStyle = i % 2 ? '#e8e8e8' : '#d23c31'; c.fillRect(-40, -18 - i * 20, 80, 6); c.fillStyle = '#111'; c.beginPath(); c.ellipse(0, -20 - i * 20, 16, 5, 0, 0, 7); c.fill(); }
        break;
      case 'cone':
        c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 0, 32, 7, 0, 0, 7); c.fill();
        c.fillStyle = '#333'; c.fillRect(-28, -6, 56, 6);
        c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(-22, -6); c.lineTo(-5, -66); c.lineTo(5, -66); c.lineTo(22, -6); c.closePath(); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-16, -26); c.lineTo(-10, -46); c.lineTo(10, -46); c.lineTo(16, -26); c.closePath(); c.fill(); break;
      case 'coin': {
        const ww = Math.abs(Math.sin(S.t * 4 + s.x * 3)) * 16 + 3;
        c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(0, 0, 16, 4, 0, 0, 7); c.fill();
        c.fillStyle = '#f1c40f'; c.beginPath(); c.ellipse(0, -46, ww, 18, 0, 0, 7); c.fill(); c.strokeStyle = '#b7950b'; c.lineWidth = 2.5; c.stroke();
        c.fillStyle = '#f9e79f'; c.beginPath(); c.ellipse(0, -46, ww * .5, 10, 0, 0, 7); c.fill(); break;
      }
    }
    c.restore();
  }
  function arch(c, x, y, k, w, isStart) {
    const pw = w * 1.22, top = 260 * k, ink = '#1f1f24';
    c.save();
    c.fillStyle = '#e8e8e8'; c.strokeStyle = ink; c.lineWidth = Math.max(1, 3 * k);
    for (const sd of [-1, 1]) { c.fillRect(x + sd * pw - 9 * k, y - top, 18 * k, top); c.strokeRect(x + sd * pw - 9 * k, y - top, 18 * k, top); }
    const bh = 54 * k; c.fillStyle = isStart ? '#2f6fb0' : '#d23c31'; c.fillRect(x - pw, y - top, pw * 2, bh); c.strokeRect(x - pw, y - top, pw * 2, bh);
    for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#111' : '#fff'; c.fillRect(x - pw + i * pw / 12, y - top + bh - 10 * k, pw / 12, 10 * k); }
    c.fillStyle = '#fff'; c.font = `bold ${Math.max(6, 34 * k)}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(isStart ? L(STR.race.title) : 'FINISH', x, y - top + bh * .42);
    c.restore();
  }

  /* rear view of a beach kart; yaw/roll follow steering, a spin after a crash */
  function drawKart(c, x, y, s, car, me) {
    if (s <= 0) return;
    const col = car.col, sh = A.shade, ink = '#18191d';
    const steer = me ? S.steer : Math.max(-1, Math.min(1, (car.tx - car.x) * 3));
    const spin = me ? S.spin : 0;
    c.save(); c.translate(x, y); c.scale(s, s);
    if (car.ghost) c.globalAlpha *= .82;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0, 78, 11, 0, 0, 7); c.fill();
    c.rotate(steer * -.035 + Math.sin(spin * 22) * spin * .22);
    const yaw = steer * 9 + Math.sin(spin * 22) * spin * 18; // body shifts as it turns
    const roll = (S.pos / 38) % 1;
    const tire = (wx, big) => {
      const tw = big ? 34 : 26, th = big ? 46 : 34;
      A.rr(c, wx - tw / 2, -th, tw, th, 9); c.fillStyle = '#1c1d21'; c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#34363c'; for (let i = 0; i < 4; i++) { const yy = -th + 3 + ((i / 4 + roll) % 1) * (th - 6); c.fillRect(wx - tw / 2 + 3, yy, tw - 6, 3); }
    };
    // front wheels peek out (turned), then the fat rear tires
    for (const sd of [-1, 1]) { c.save(); c.translate(sd * 50 + yaw * 1.4, -34); c.rotate(steer * .25); A.rr(c, -9, -16, 18, 22, 6); c.fillStyle = '#26272c'; c.fill(); c.restore(); }
    tire(-60, true); tire(60, true);
    // chassis
    let g = c.createLinearGradient(0, -66, 0, -12); g.addColorStop(0, sh(col, .3)); g.addColorStop(.5, col); g.addColorStop(1, sh(col, -.38));
    c.beginPath(); c.moveTo(-48, -12); c.lineTo(48, -12); c.quadraticCurveTo(54, -44, 40 + yaw * .5, -56); c.lineTo(-40 + yaw * .5, -56); c.quadraticCurveTo(-54, -44, -48, -12); c.closePath();
    c.fillStyle = g; c.fill(); c.strokeStyle = ink; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = sh(col, -.5); A.rr(c, -30, -36, 60, 18, 4); c.fill();
    c.fillStyle = '#c9ccd2'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 16, -24, 6, 5, 0, 0, 7); c.fill(); c.fillStyle = '#4a4c52'; c.beginPath(); c.ellipse(sd * 16, -24, 3, 2.5, 0, 0, 7); c.fill(); c.fillStyle = '#c9ccd2'; }
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-38 + yaw * .5, -53, 76, 4);
    const braking = me && S.keys.d;
    for (const sd of [-1, 1]) { A.rr(c, sd * 40 - 7, -46, 14, 9, 2); c.fillStyle = braking ? '#ff3b3b' : '#b8262b'; c.fill(); }
    if (braking) { c.fillStyle = 'rgba(255,60,60,.35)'; c.beginPath(); c.arc(-40, -42, 16, 0, 7); c.arc(40, -42, 16, 0, 7); c.fill(); }
    // rear wing
    c.fillStyle = sh(col, -.2); c.fillRect(-14 + yaw * .3, -74, 6, 20); c.fillRect(8 + yaw * .3, -74, 6, 20);
    A.rr(c, -58 + yaw * .4, -84, 116, 12, 4); c.fillStyle = sh(col, .15); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke();
    // driver
    const hx = yaw * 1.1 + steer * 4;
    c.fillStyle = me ? '#f1f1ee' : sh(col, .55); c.beginPath(); c.ellipse(hx * .6, -82, 26, 13, 0, Math.PI, 0); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke();
    g = c.createRadialGradient(hx - 6, -110, 2, hx, -102, 20); g.addColorStop(0, sh(col, .55)); g.addColorStop(1, sh(col, -.15));
    c.fillStyle = g; c.beginPath(); c.arc(hx, -102, 19, 0, 7); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(hx - 19, -104, 38, 5);
    // visor reflection
    c.fillStyle = 'rgba(160,210,255,.55)'; c.beginPath(); c.ellipse(hx + 6, -108, 7, 3, -.3, 0, 7); c.fill();
    if (me) {
      // number plate under the bumper, clear of the exhausts
      A.rr(c, -22, -15, 44, 13, 3); c.fillStyle = '#f4f2ea'; c.fill(); c.strokeStyle = ink; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#1d2a44'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.fillText('MIGS', 0, -5);
      // exhaust puffs when on the gas
      const spd = S.speed / MAXS;
      if (S.phase === 'race' && S.keys.u) for (let i = 0; i < 5; i++) { const k = ((S.t * 3.2 + i / 5) % 1); for (const sd of [-1, 1]) { c.fillStyle = `rgba(200,200,205,${(1 - k) * .28 * (.4 + spd)})`; c.beginPath(); c.arc(sd * 16 + sd * k * 14, -24 + k * 18, 4 + k * 14, 0, 7); c.fill(); } }
    }
    if (!me && car.name) { A.rr(c, -42, -158, 84, 24, 12); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill(); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; c.textAlign = 'center'; c.fillText(car.ghost ? '👻 ' + car.name : car.name, 0, -141); }
    c.restore();
  }

  function pill(c, x, y, w, h) { A.rr(c, x, y, w, h, Math.min(18, h / 2)); c.fillStyle = 'rgba(10,20,35,.74)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1.5; c.stroke(); }
  function hud(c) {
    c.save();
    pill(c, 18, 16, 196, 70);
    c.fillStyle = S.place === 1 ? '#ffd36b' : '#fff'; c.font = 'bold 38px sans-serif'; c.textAlign = 'left'; c.fillText(String(S.place), 34, 66);
    c.fillStyle = '#fff'; c.font = 'bold 18px sans-serif'; c.fillText('/ 4', 62, 66); c.font = '12px sans-serif'; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText(L(STR.race.pos), 108, 40); c.font = 'bold 15px sans-serif'; c.fillStyle = '#fff'; c.fillText('🪙 ' + S.coins, 108, 66);
    const k = S.speed / MAXS, gx = VW - 92, gy = 92; pill(c, VW - 172, 16, 154, 96);
    c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(gx, gy, 52, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    c.strokeStyle = k > .85 ? '#ff7a45' : '#ffd36b'; c.beginPath(); c.arc(gx, gy, 52, Math.PI * 1.1, Math.PI * (1.1 + .8 * k)); c.stroke();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 26px sans-serif'; c.fillText(Math.round(k * 160), gx, gy - 8); c.font = '11px sans-serif'; c.fillText('km/h', gx, gy + 8);
    // progress bar with racers
    const total = S.fin - PZ, pk = U.clamp(S.pos / total, 0, 1), bx0 = VW / 2 - 170;
    pill(c, bx0 - 14, 20, 368, 28); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(bx0, 32, 340, 4); c.fillStyle = '#ffd36b'; c.fillRect(bx0, 32, 340 * pk, 4);
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#111' : '#fff'; c.fillRect(bx0 + 336, 24 + i * 5, 6, 5); }
    S.cars.forEach(car => { const kk = U.clamp((car.z - PZ) / total, 0, 1); c.fillStyle = car.col; c.beginPath(); c.arc(bx0 + 340 * kk, 34, 6, 0, 7); c.fill(); });
    c.fillStyle = '#2f6fb0'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(bx0 + 340 * pk, 34, 8, 0, 7); c.fill(); c.stroke();
    c.textAlign = 'center';
    if (S.phase === 'count') {
      const n = Math.ceil(S.count), tx = n > 3 ? L(STR.race.ready) : String(n), pop = 1 + (S.count % 1) * .25;
      c.save(); c.translate(VW / 2, VH / 2 + 10); c.scale(pop, pop); c.font = 'bold 110px sans-serif'; c.fillStyle = '#fff'; c.strokeStyle = '#e0663a'; c.lineWidth = 8; c.strokeText(tx, 0, 30); c.fillText(tx, 0, 30); c.restore();
      pill(c, VW / 2 - 330, VH - 58, 660, 36); c.fillStyle = '#fff'; c.font = '15px sans-serif'; c.fillText(L(STR.race.help), VW / 2, VH - 34);
    } else if (S.phase === 'race' && S.raceT < 1.2) { c.font = 'bold 96px sans-serif'; c.fillStyle = `rgba(255,255,255,${1 - S.raceT / 1.2})`; c.strokeStyle = `rgba(224,102,58,${1 - S.raceT / 1.2})`; c.lineWidth = 7; c.strokeText(L(STR.race.go), VW / 2, VH / 2); c.fillText(L(STR.race.go), VW / 2, VH / 2); }
    if (S.phase === 'done') {
      const a = Math.min(1, S.doneT / .6);
      c.fillStyle = `rgba(6,10,20,${.55 * a})`; c.fillRect(0, 0, VW, VH);
      c.globalAlpha = a;
      c.fillStyle = S.place === 1 ? '#ffd36b' : '#fff'; c.font = 'bold 60px sans-serif'; c.fillText(S.place === 1 ? L(STR.race.win) : L(STR.race.lose), VW / 2, 150);
      pill(c, VW / 2 - 150, 178, 300, 34 + S.order.length * 30);
      S.order.forEach((nm, i) => {
        const me = nm === 'Migs', y0 = 206 + i * 30;
        c.font = (me ? 'bold ' : '') + '19px sans-serif'; c.fillStyle = me ? '#ffd36b' : '#fff'; c.textAlign = 'left';
        c.fillText(ordinal(i + 1), VW / 2 - 124, y0 + 10); c.fillText(nm === 'Caloy' ? '👻 Caloy (2018)' : nm, VW / 2 - 50, y0 + 10);
      });
      c.textAlign = 'center'; c.font = '16px sans-serif'; c.fillStyle = '#fff'; c.fillText('🪙 ' + S.coins, VW / 2, 206 + S.order.length * 30 + 22);
      if (canGo()) { c.globalAlpha = .6 + Math.sin(S.doneT * 4) * .4; c.font = 'bold 16px sans-serif'; c.fillText(L(STR.race.cont), VW / 2, VH - 30); }
    }
    c.restore();
  }
  function ordinal(n) { return LANG.cur === 'fil' ? 'Ika-' + n : n + (['', 'st', 'nd', 'rd'][n] || 'th'); }

  Object.defineProperty(R, 'state', { get: () => S });
  return Object.assign(R, { start, stop, pause, key });
})();
