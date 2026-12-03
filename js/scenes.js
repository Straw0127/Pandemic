'use strict';
/* ==========================================================================
   RENDERED BACKGROUNDS — the locations are pre-rendered 3D scenes (Blender,
   see tools/blender). Each is laid over the procedural scene of the same
   name, which stays as a fallback if an image fails to load. The canvas adds
   the living parts on top: sky and clouds, fans, TV, rain, birds, traffic,
   flags, and the lighting that falls on the characters.
   ========================================================================== */
const Assets = (() => {
  const LIST = {
    house_night: 'jpg', house_day: 'jpg', house_xmas: 'jpg', house_rain: 'jpg',
    street_day: 'webp', store_day: 'jpg',
    plaza_2018: 'webp', plaza_2020: 'webp', plaza_2022: 'webp', plaza_est: 'webp', plaza_est22: 'webp',
    octagon_2018: 'webp', octagon_2020: 'webp', octagon_2022: 'webp',
    corridor_2018: 'jpg', corridor_2022: 'jpg', classroom_2018: 'jpg', classroom_2022: 'jpg',
    churchside: 'webp', gate: 'webp', rice: 'webp',
  };
  const IMG = {};
  function load(onProgress) {
    const keys = Object.keys(LIST); let done = 0;
    return Promise.all(keys.map(k => new Promise(res => {
      const im = new Image();
      im.onload = () => { IMG[k] = im; done++; onProgress && onProgress(done / keys.length); res(); };
      im.onerror = () => { done++; onProgress && onProgress(done / keys.length); res(); };
      im.src = 'assets/bg/' + k + '.' + LIST[k];
    })));
  }
  return { load, IMG, LIST };
})();

(() => {
  const OLD = Object.assign({}, BG);
  const IMG = Assets.IMG;
  const { rect, ell, poly, line, text, lg, rg, fillRR } = A;
  const PX = 230;

  /* camera models used by the renders, so overlays line up with them */
  function persp(W, F, dist, eye) {
    const hz = F - eye * PX;
    return (Xpx, y, z) => { const k = dist / (dist + y); return [W / 2 + (Xpx - W / 2) * k, hz + (eye - z) * PX * k, k]; };
  }
  const TILT = 12 * Math.PI / 180;
  function ortho(F) { return (Xpx, y, z) => [Xpx, F - (y * Math.sin(TILT) + z * Math.cos(TILT)) * PX, 1]; }

  function skyBack(W, stops, clouds, cloudCol, sun) {
    return (c, t) => {
      A.sky(c, W, 900, stops);
      if (sun) { const [x, y, r, col] = sun; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, x, y, 0, r * 8, [[0, `rgba(${col},0.55)`], [1, `rgba(${col},0)`]]); c.fillRect(x - r * 8, y - r * 8, r * 16, r * 16); c.restore(); ell(c, x, y, r, r, `rgba(${col},1)`); }
      for (let i = 0; i < (clouds || 0); i++) {
        const x = ((i * 610 + t * (6 + i % 3 * 2)) % (W + 600)) - 300;
        A.cloud(c, x, 70 + (i % 4) * 55, 1.1 + (i % 3) * .45, cloudCol || '#f4f6f7', .85);
      }
    };
  }
  const imgBuild = (key, w) => c => { const im = IMG[key]; c.drawImage(im, 0, 0, w, 900); };
  function birds(c, t, W, n, y0) { for (let i = 0; i < n; i++) A.bird(c, ((t * (34 + i * 4) + i * 420) % (W + 300)) - 150, (y0 || 150) + i * 28 + Math.sin(t + i) * 10, .8, t + i); }
  function fanBlur(c, x, y, r, t, sq) {
    c.save(); c.translate(x, y); c.scale(1, sq || 1); c.rotate(t * 25);
    for (let i = 0; i < 3; i++) { c.rotate(Math.PI * 2 / 3); c.fillStyle = 'rgba(70,140,190,0.32)'; c.beginPath(); c.ellipse(r * .5, 0, r * .5, r * .16, 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgba(200,220,235,0.12)'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  function rainIn(c, x, y, w, h, t, a) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.strokeStyle = `rgba(215,230,250,${a || .5})`; c.lineWidth = 1.4;
    for (let i = 0; i < w / 6; i++) { const px = x + ((i * 53.7 + t * 30) % w), py = y + ((i * 97.1 + t * 950) % (h + 40)) - 20; c.beginPath(); c.moveTo(px, py); c.lineTo(px - 3, py + 18); c.stroke(); }
    c.restore();
  }
  function beam(c, pts, a, col) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(${col || '255,236,190'},${a})`; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); c.restore(); }
  function motes(c, x, y, w, h, t, n, col) { for (let i = 0; i < n; i++) { const px = x + ((i * 97.3 + Math.sin(t * .3 + i) * 30 + t * 6) % w + w) % w, py = y + ((i * 61.7 + t * (4 + i % 5)) % h); ell(c, px, py, 1.6, 1.6, `rgba(${col || '255,240,210'},${.2 + .2 * Math.sin(t * 2 + i)})`); } }
    function phoneLights(actors, L, onActors) { for (const a of actors) if (a.phoneLit && a.handX != null && !(onActors && a.phoneBack)) {
    // a phone held in front of someone seen from behind lights the desk and the wall ahead, less of him
    const k = a.phoneBack ? .55 : 1; L.holes.push({ x: a.handX, y: a.handY - 30, r: 300 * (a.phoneBack ? .85 : 1), a: a.phoneBack ? .85 : 1 }); L.glows.push({ x: a.handX, y: a.handY - 20, r: 200, col: '130,175,255', a: .35 * k }); } }

  /* vehicles passing on the road in front (Maharlika highway / barangay road).
     They are depth-sorted sprites: closer lanes are lower on screen and a little larger,
     so they pass in front of anyone standing on the sidewalk. One vehicle at a time per lane. */
  function trafficSprites(W, floor, opts) {
    opts = opts || {};
    const lanes = [
      { dir: -1, y: floor + (opts.near ? opts.near[0] : 62), period: 23, off: 9, speed: 1050 },
      { dir: 1, y: floor + (opts.near ? opts.near[1] : 118), period: 31, off: 0, speed: 1250 },
    ];
    const scaleAt = y => 1 + (y - floor) / 700;
    return t => {
      const out = [];
      lanes.forEach((l, li) => {
        const tt = t + l.off, n = Math.floor(tt / l.period), ph = tt - n * l.period;
        const len = W + 2200, dur = len / l.speed;
        if (ph > dur) return;
        const d = ph * l.speed, x = l.dir > 0 ? -1100 + d : W + 1100 - d, s = scaleAt(l.y);
        const pick = (n * 7 + li * 3) % 5, jeep = opts.jeep && li === 1 && pick < 2;
        const v = (n + li) % 4;
        const paint = (c, t2) => {
          if (jeep) Props.jeepney(c, x, l.y, s, l.dir, t2, { v: n % 3, dist: d });
          else Props.tricycle(c, x, l.y, s, l.dir, t2, { v, dist: d, driver: opts.mask ? 'tricyDriverMask' : 'tricyDriver', passenger: pick === 3 ? (opts.mask ? 'npcMaskW' : 'npcW') : null });
        };
        // a vehicle in the near lane is solid: it hides whoever it passes until it has gone by
        out.push({ y: l.y, draw: paint });
      });
      return out;
    };
  }

  /* walls between the rooms, standing in front: a thick wall from the ceiling to the floor at
     each room's edge, cut away toward us, so whoever goes from room to room passes behind it,
     hidden for a step, and comes out on the other side, the way a camera sees through the cut
     side of a real house. Its edges are cased in door-frame wood; the bedroom's door stands
     open against it on the sala side. Everything is cut from the same plate (the front door's
     wood, each wall's own paint), so it takes that plate's light at day, night, rain or Christmas. */
  // x0..x1: the wall in front, swallowing the plate's own pillar; src: a clean column of that pillar
  const DOORS = [{ x0: 1497, x1: 1636, src: 1525, leaf: true }, { x0: 2795, x1: 2900, src: 2806 }];
  function houseDoors(c, im) {
    const BOT = 960, P = 14, FL = 712; // FL: where the plate's pillar meets its floor
    for (const d of DOORS) {
      const { x0, x1 } = d, w = x1 - x0;
      // the wall's face: the plate pillar's own paint, widened, at exactly the same heights,
      // so its two-tone split lines up with the rooms on either side
      // (the lower, wood-toned half is taken from the kitchen pillar, the one with nothing in front of it)
      c.drawImage(im, d.src, 0, 18, 318, x0, 0, w, 318);
      c.drawImage(im, 2812, 318, 18, FL - 318, x0, 318, w, FL - 318);
      c.drawImage(im, 2812, FL - 14, 18, 12, x0, FL, w, BOT - FL);
      const g = c.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, 'rgba(0,0,0,0.26)'); g.addColorStop(.15, 'rgba(0,0,0,0.06)'); g.addColorStop(.8, 'rgba(0,0,0,0.1)'); g.addColorStop(1, 'rgba(0,0,0,0.32)');
      c.fillStyle = g; c.fillRect(x0, 0, w, BOT);
      // baseboard where it meets the floor in front
      c.drawImage(im, 1700, 662, 100, 24, x0, 836, w, 30);
      c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x0, 836, w, 3);
      // door-frame casing up both edges
      c.drawImage(im, 2588, 214, 12, 440, x0 - P + 4, 0, P, BOT);
      c.drawImage(im, 2588, 214, 12, 440, x1 - 4, 0, P, BOT);
      c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(x0 + 4, 0, 3, BOT); c.fillRect(x1 - 7, 0, 3, BOT);
      // soft shadow on the floor either side
      for (const sx of [x0 - 30, x1 + 30]) { const sg = c.createRadialGradient(sx, 830, 2, sx, 830, 60); sg.addColorStop(0, 'rgba(0,0,0,0.2)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sg; c.fillRect(sx - 60, 800, 120, 60); }
      if (d.leaf) {
        // the bedroom door, swung wide open against the wall on the sala side
        const H = 560, top = 268;
        c.save(); c.translate(x1 + P - 4, top); c.transform(1, .55, 0, 1, 0, 0);
        c.drawImage(im, 2600, 216, 188, 448, 0, 0, 18, H);
        c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(0, 0, 18, H);
        c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(14, 0, 4, H);
        c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(14, H * .52, 3.2, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    }
  }

  /* the bedroom two years later (Aug 2022): a cork board of barkada photos where the blank
     poster was, a group photo in the old frame, a guitar by the bed, a new blanket, the SHS
     lanyard on the lamp, and fairy lights over the window (animated in anim) */
  function room2022(c) {
    // cork board + polaroids
    fillRR(c, 1132, 252, 132, 160, 5, '#b88a55'); c.strokeStyle = '#7a5532'; c.lineWidth = 4; c.strokeRect(1132, 252, 132, 160);
    const ph = ['#e9c46a', '#8ecae6', '#f4a261', '#a8dadc', '#e5989b', '#b5e48c'];
    ph.forEach((col, i) => { c.save(); c.translate(1160 + (i % 2) * 62, 286 + Math.floor(i / 2) * 46); c.rotate([-.08, .06, .05, -.07, -.04, .08][i]); rect(c, -24, -20, 48, 42, '#fafafa'); rect(c, -20, -16, 40, 28, col); for (let k = 0; k < 2 + i % 3; k++) { ell(c, -12 + k * 9, -4, 3.4, 4, '#5a3a24'); ell(c, -12 + k * 9, 6, 4.5, 5, ['#c33', '#36a', '#eee', '#3a6'][k % 4]); } ell(c, 0, -21, 2.6, 2.6, '#d33'); c.restore(); });
    // the old frame now holds the six of them at the Octagon
    rect(c, 1086, 152, 136, 98, '#d8c7a4'); rect(c, 1092, 158, 124, 86, '#e6a65a');
    for (let k = 0; k < 6; k++) { ell(c, 1104 + k * 20, 196, 6.5, 7.5, '#5a3a24'); ell(c, 1104 + k * 20, 214, 8, 10, ['#2b2c33', '#d8402c', '#e3b23c', '#2f4466', '#b9a3e3', '#e7a3b5'][k]); }
    rect(c, 1092, 228, 124, 16, '#8a5a34');
    // new blanket over the mattress
    fillRR(c, 1062, 604, 410, 44, 10, '#3d5a80'); for (let i = 0; i < 9; i++) rect(c, 1072 + i * 46, 608, 16, 38, 'rgba(255,255,255,0.10)');
    // guitar leaning between the desk and the bed
    c.save(); c.translate(985, 742); c.rotate(-.18); ell(c, 0, -20, 34, 40, '#b5651d'); ell(c, 0, -70, 25, 28, '#b5651d'); c.strokeStyle = '#5a2e0c'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -20, 34, 40, 0, 0, Math.PI * 2); c.stroke(); ell(c, 0, -40, 9, 9, '#2b1a0e'); rect(c, -5, -210, 10, 140, '#5a3a1e'); rect(c, -8, -238, 16, 30, '#3a2412'); c.restore();
    // SHS lanyard + ID hanging from the desk lamp
    c.strokeStyle = '#9b2335'; c.lineWidth = 3; c.beginPath(); c.moveTo(805, 446); c.quadraticCurveTo(815, 482, 822, 500); c.quadraticCurveTo(828, 482, 836, 446); c.stroke(); fillRR(c, 812, 498, 22, 28, 2, '#f7f7f2'); rect(c, 815, 502, 16, 10, '#8fb3d9');
  }

  /* --------------------------------------------------------------- HOUSE */
  BG.house = o => {
    o = o || {}; const time = o.time || 'day', S = o.state || {};
    const b = OLD.house(o), key = 'house_' + time;
    if (!IMG[key]) return b;
    const pj = ortho(800);
    b.build = o.year === 2022 ? (c => { imgBuild(key, b.w)(c); room2022(c); }) : imgBuild(key, b.w);
    // the door frames stand on the walking line, in front of everyone
    { const im = IMG[key], oldFg = b.fg; b.fg = (c, t, cam) => { if (oldFg) oldFg(c, t, cam); houseDoors(c, im); }; }
    b.anim = (c, t) => {
      const [fx, fy] = pj(1010, 2.06, 2.2); fanBlur(c, fx, fy, 56, t, 1);
      if (o.year === 2022) { for (let i = 0; i < 14; i++) { const on = .55 + .45 * Math.sin(t * 2 + i * 1.7); ell(c, 175 + i * 22, 168 + Math.sin(i * .9) * 7, 4, 4, `rgba(255,${200 + (i % 3) * 20},120,${on})`); } }
      // TV
      const [tx0, ty0] = pj(2310 - 112, 2.11, 1.25), [tx1, ty1] = pj(2310 + 112, 2.11, .69);
      if (S.tvOn !== false && (time === 'day' || time === 'rain')) {
        c.save(); c.beginPath(); c.rect(tx0, ty0, tx1 - tx0, ty1 - ty0); c.clip();
        rect(c, tx0, ty0, tx1 - tx0, ty1 - ty0, '#1b3d6e'); rect(c, tx0, ty1 - 28, tx1 - tx0, 28, '#c0392b'); text(c, 'BALITA · COVID-19 UPDATE', (tx0 + tx1) / 2, ty1 - 14, 12, '#fff');
        ell(c, tx0 + 70, ty0 + 52, 20, 24, '#c99a72'); rect(c, tx0 + 44, ty0 + 72, 52, 26, '#2c3e50'); rect(c, tx1 - 84, ty0 + 14, 70, 52, '#3a5f8a'); text(c, '+3,962', tx1 - 49, ty0 + 40, 14, '#fff');
        c.fillStyle = `rgba(255,255,255,${.03 + Math.random() * .03})`; c.fillRect(tx0, ty0, tx1 - tx0, ty1 - ty0); c.restore();
      }
      // things on the small table by the door
      const [dx, dy] = pj(2525, 2.15, .84);
      if (!S.gotShield) { c.fillStyle = 'rgba(200,230,255,0.65)'; c.beginPath(); c.ellipse(dx - 30, dy - 4, 26, 9, 0, 0, Math.PI * 2); c.fill(); line(c, dx - 55, dy - 8, dx - 5, dy - 8, 4, '#5b9bd5'); }
      if (!S.gotAlcohol) { fillRR(c, dx + 18, dy - 44, 18, 44, 4, '#e8f2f8'); rect(c, dx + 18, dy - 32, 18, 16, '#2b7bd1'); rect(c, dx + 22, dy - 52, 10, 9, '#2b7bd1'); }
      if (S.phoneOnBed) { fillRR(c, S.phoneOnBed[0] - 16, S.phoneOnBed[1] - 5, 32, 10, 3, '#9cc4ff'); }
      if (time === 'rain') { rainIn(c, 283, 179, 334, 281, t, .45); rainIn(c, 2957, 213, 206, 191, t, .45); }
      if (time === 'day') { beam(c, [300, 190, 610, 190, 900, 800, 420, 800], .05); motes(c, 330, 240, 480, 480, t, 24); }
    };
    // kitchen chairs; the sofa and the bed are part of the room already
    b.chairFor = a => a.x > 2900 ? { kind: 'dining', col: '#8a5a34' } : null;
    // the coffee table stands in front of whoever sits on the sofa (its mug and plate too)
    b.occl = [
      // the desk chair's backrest, rail and back legs: whoever sits at the desk sits behind them
      { y: 734, poly: [741, 539, 838, 539, 839, 541, 839, 636, 842, 637, 842, 640, 832, 733, 825, 733, 835, 641, 745, 641, 755, 733, 748, 733, 737, 641, 736, 637, 739, 636, 739, 541] },
      { y: 752, poly: [1724, 633, 1937, 633, 1937, 673, 1929, 673, 1929, 761, 1913, 761, 1913, 673, 1746, 673, 1746, 761, 1730, 761, 1730, 673, 1724, 673] },
      { y: 752, poly: [1786, 636, 1873, 636, 1873, 656, 1786, 656] }, { y: 752, poly: [1815, 596, 1845, 596, 1845, 640, 1815, 640] },
    ];
    b.lights = (t, actors) => {
      if (time === 'night') {
        const L = { dark: 'rgba(3,5,12,0.42)', holes: [{ x: 450, y: 330, r: 300, a: .5 }], glows: [] };
        const AL = { dark: 'rgba(8,12,30,0.8)', holes: [{ x: 450, y: 420, r: 420, a: .45 }], glows: [{ x: 450, y: 420, r: 500, col: '90,120,200', a: .12 }] };
        phoneLights(actors, L); phoneLights(actors, AL, true);
        if (actors.some(a => a.phoneBack && a.phoneLit)) AL.dark = 'rgba(6,9,22,0.86)'; // the phone lights the desk in front of him; his back stays in shadow
        if (S.phoneOnBed) { L.holes.push({ x: S.phoneOnBed[0], y: S.phoneOnBed[1], r: 200, a: .8 }); L.glows.push({ x: S.phoneOnBed[0], y: S.phoneOnBed[1], r: 140, col: '140,180,255', a: .3 }); }
        L.actor = AL; return L;
      }
      if (time === 'xmas') {
        const L = { dark: 'rgba(5,6,14,0.18)', holes: [], glows: [{ x: 2150, y: 230, r: 260, col: '255,120,60', a: .12 }, { x: 450, y: 330, r: 220, col: '255,120,60', a: .1 }] };
        const AL = { dark: 'rgba(20,14,20,0.35)', holes: [{ x: 760, y: 300, r: 600, a: .7 }, { x: 2150, y: 300, r: 700, a: .7 }, { x: 3300, y: 300, r: 500, a: .7 }], tint: 'rgba(255,170,90,0.08)', glows: [] };
        phoneLights(actors, AL, true); L.actor = AL; return L;
      }
      if (time === 'rain') return { tint: 'rgba(30,45,70,0.10)', glows: [], actor: { tint: 'rgba(60,80,110,0.16)' } };
      return { glows: [], actor: { tint: 'rgba(255,236,210,0.05)', rim: { from: 'left', col: '255,230,190', a: .12 } } };
    };
    return b;
  };

  /* --------------------------------------------------------------- STREET */
  BG.street = o => {
    const b = OLD.street(o); if (!IMG.street_day) return b;
    b.back = skyBack(b.w, [[0, '#8fb4d6'], [.6, '#cfdbe2'], [1, '#e9e7df']], 7);
    b.build = imgBuild('street_day', b.w);
    b.anim = (c, t) => {
      const br = Math.sin(t * 2) * 2; ell(c, 760, 700, 40, 15 + br * .4, '#b98f5f'); ell(c, 726, 694, 16, 14, '#b98f5f'); ell(c, 716, 687, 6, 9, '#8e6a42');
      birds(c, t, b.w, 4, 120);
      A.banner(c, 1250, 260, 520, 40, 'STAY HOME · STAY SAFE · BRGY. SAN ROQUE', '#f6f2e6', '#1d3f8a', t);
    };
    b.fg = () => { };
    b.sprites = trafficSprites(b.w, b.floor, { mask: true });
    b.lights = () => ({ glows: [], actor: { tint: 'rgba(90,100,115,0.06)', rim: { from: 'left', col: '255,240,215', a: .1 } } });
    b.spots = { store: 715, caloy: 1090, court: 1650, tanod: 2690, home: 120 };
    return b;
  };

  /* --------------------------------------------------------------- STORE */
  // Palagi Mart's shelves, fridges and counter, stocked with individual product assets
  const SHELF_ROWS = {
    A: { x0: 618, x1: 952, rows: [506, 587, 667, 748], stock: [
      ['snack_hexa', 'snack_grano', 'snack_kurba', 'snack_chipsi', 'snack_hexa', 'snack_maismais'],
      ['snack_bawangers', 'snack_hipon', 'snack_tsitsaron', 'snack_grano', 'snack_hexa', 'snack_kurba'],
      ['noodles_kainna', 'noodles_kainna', 'sardines_isla', 'sardines_isla', 'corned_tamis', 'noodles_kainna'],
      ['biscuit_langit', 'biscuit_pino', 'biscuit_kremosa', 'biscuit_tsokobar', 'biscuit_moka']] },
    B: { x0: 1035, x1: 1357, rows: [506, 587, 667, 748], stock: [
      ['alcohol_70', 'alcohol_70', 'alcohol_70', 'water_malinaw', 'water_malinaw', 'alcohol_70'],
      ['soap_bango', 'toothpaste_ngiti', 'soap_bango', 'toothpaste_ngiti'],
      ['milk_gatas', 'juice_zesta', 'milk_tsoko', 'juice_zesta', 'milk_tsoko', 'milk_gatas'],
      ['malta_choco', 'corned_tamis', 'malta_choco', 'sardines_isla', 'corned_tamis', 'malta_choco']] },
    W: { x0: 1764, x1: 2052, rows: [351, 414, 481], k: .78, stock: [
      ['biscuit_langit', 'biscuit_kremosa', 'biscuit_pino', 'biscuit_tsokobar'],
      ['noodles_kainna', 'sardines_isla', 'noodles_kainna', 'corned_tamis'],
      ['snack_hexa', 'snack_chipsi', 'snack_bawangers', 'snack_grano']] },
  };
  function stockRow(c, x0, x1, y, list, k) {
    let x = x0, i = 0;
    while (x < x1 - 8) {
      const n = list[i++ % list.length], R = Props.REG[n]; if (!R) break;
      const w = R.w * k; if (x + w > x1 + 4) break;
      Props.draw(c, n, x + R.ox * k, y, k); x += w - 2 * k;
    }
  }
  function storeDressing(c, t) {
    for (const key in SHELF_ROWS) { const S = SHELF_ROWS[key]; S.rows.forEach((y, r) => stockRow(c, S.x0, S.x1, y, S.stock[r], S.k || .96)); }
    // drinks fridges: three glass doors
    [[1350, 1470], [1486, 1614], [1628, 1690]].forEach(([x0, x1], d) => {
      c.save(); c.beginPath(); c.rect(x0, 376, x1 - x0, 372); c.clip();
      c.fillStyle = '#25313b'; c.fillRect(x0, 376, x1 - x0, 372);
      const drinks = [['drink_kola', 'drink_limon', 'drink_kahel'], ['drink_tsaa', 'water_malinaw', 'drink_dagitab'], ['can_kola', 'can_dagitab', 'juice_zesta'], ['water_malinaw', 'drink_kola', 'drink_tsaa']];
      for (let r = 0; r < 4; r++) { const y = 460 + r * 92; c.fillStyle = '#9aa3aa'; c.fillRect(x0, y, x1 - x0, 4); stockRow(c, x0 + 4, x1 - 2, y, drinks[(r + d) % 4], .9); }
      c.fillStyle = 'rgba(230,245,255,.18)'; c.fillRect(x0, 376, x1 - x0, 372);
      c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(x0, 376); c.lineTo(x0 + 40, 376); c.lineTo(x0, 470); c.closePath(); c.fill();
      c.restore();
    });
    // brand mark beside the store name, ECASH sign on the counter, siopao in the steamer
    Props.draw(c, 'logo_palagi_mart', 1764, 300, .42);
    Props.draw(c, 'sign_ecash_accepted', 1760, 640, .34);
    for (let i = 0; i < 3; i++) Props.draw(c, 'siopao', 1724 + i * 26, 548, .62);
    c.fillStyle = `rgba(255,255,255,${.12 + .05 * Math.sin(t * 2)})`; for (let i = 0; i < 3; i++) { const y = 500 - ((t * 20 + i * 14) % 40); c.beginPath(); c.ellipse(1750 + i * 18, y, 6, 10, 0, 0, Math.PI * 2); c.fill(); }
  }

  BG.store = o => {
    const b = OLD.store(o); if (!IMG.store_day) return b;
    b.build = imgBuild('store_day', b.w);
    const pj = persp(2300, 812, 12, 1.55);
    b.anim = (c, t) => storeDressing(c, t);
    b.fg = () => { };
    b.lights = () => ({ glows: [], actor: { tint: 'rgba(225,240,255,0.05)', rim: { from: 'left', col: '255,250,235', a: .14 } } });
    b.spots = { door: 240, guard: 330, alcohol: 470, shelfA: 790, shelfB: 1200, fridge: 1600, steamer: 1840, counter: 1990, window: 900 };
    return b;
  };

  /* --------------------------------------------------------------- PLAZA */
  BG.plaza = o => {
    o = o || {}; const era = o.era || 2018, key = 'plaza_' + era;
    const b = OLD.plaza(o); if (!IMG[key]) return b;
    const sunset = era === 2022;
    b.back = sunset ? skyBack(b.w, [[0, '#3b3f78'], [.35, '#9a5f8a'], [.62, '#f08a62'], [.85, '#ffc98a']], 5, '#f7a98c', [2700, 470, 46, '255,214,150'])
      : era === 2020 ? skyBack(b.w, [[0, '#9fb3c4'], [1, '#e4e3dc']], 8, '#eef0ef') : skyBack(b.w, [[0, '#5d9fdc'], [.7, '#bfe0f2'], [1, '#e8f3f2']], 7);
    b.w = 4000;
    b.build = imgBuild(key, b.w);
    const pj = persp(4000, 832, 14, .9);
    b.anim = (c, t) => {
      const [fx, fy] = pj(700, 4.0, .5);
      Props.flagPole(c, fx, fy, fy - 70, 190, t);
      birds(c, t, b.w, sunset ? 6 : 4, sunset ? 200 : 110);
      if (sunset) motes(c, 1800, 300, 1300, 500, t, 30, '255,220,170');
    };
    b.fg = () => { };
    b.sprites = trafficSprites(b.w, b.floor, { jeep: true, mask: era !== 2018 });
    b.lights = () => sunset ? { tint: 'rgba(255,140,80,0.05)', glows: [], actor: { tint: 'rgba(255,150,90,0.12)', rim: { from: 'right', col: '255,170,100', a: .3 } } }
      : era === 2020 ? { glows: [], actor: { tint: 'rgba(110,125,140,0.08)' } } : { glows: [], actor: { tint: 'rgba(255,240,210,0.05)', rim: { from: 'left', col: '255,240,200', a: .12 } } };
    b.spots = { hall: 520, flag: 700, bench: 1250, fountain: 1500, octagon: 2150, statues: 2900, tricycles: 2780, church: 3150 };
    return b;
  };
  BG.plazaEst = o => {
    o = o || {}; const key = o.era === 2022 ? 'plaza_est22' : 'plaza_est';
    const sunset = o.era === 2022;
    return {
      w: 1600, floor: 860, name: 'plazaEst',
      back: sunset ? skyBack(1600, [[0, '#3b3f78'], [.4, '#9a5f8a'], [.7, '#f08a62'], [1, '#ffc98a']], 4, '#f7a98c', [1250, 420, 40, '255,214,150']) : skyBack(1600, [[0, '#5d9fdc'], [.7, '#bfe0f2'], [1, '#e8f3f2']], 5),
      build(c) { if (IMG[key]) c.drawImage(IMG[key], 0, 0, 1600, 900); },
      anim(c, t) { birds(c, t, 1600, 5, 160); },
      fg() { },
      sprites: trafficSprites(1600, 800, { jeep: true, mask: !!o.mask }),
      lights() { return null; },
    };
  };

  /* --------------------------------------------------------------- THE OCTAGON (pavilion in the plaza) */
  BG.octagon = o => {
    o = o || {}; const era = o.era || 2018, key = 'octagon_' + era;
    const b = OLD.octagon(o); if (!IMG[key]) return b;
    const sunset = era === 2022;
    b.back = sunset ? skyBack(b.w, [[0, '#3b3f78'], [.35, '#9a5f8a'], [.62, '#f08a62'], [.85, '#ffc98a']], 4, '#f7a98c', [1250, 420, 44, '255,214,150'])
      : era === 2020 ? skyBack(b.w, [[0, '#9fb3c4'], [1, '#e4e3dc']], 6, '#eef0ef') : skyBack(b.w, [[0, '#5d9fdc'], [.7, '#bfe0f2'], [1, '#e8f3f2']], 6);
    b.build = imgBuild(key, b.w);
    b.anim = (c, t) => {
      birds(c, t, b.w, 3, 140);
      if (sunset) motes(c, 600, 250, 900, 500, t, 26, '255,220,170');
    };
    b.lights = () => sunset ? { glows: [], actor: { tint: 'rgba(255,150,80,0.12)', rim: { from: 'right', col: '255,170,100', a: .3 } } }
      : era === 2020 ? { glows: [], actor: { tint: 'rgba(90,105,120,0.1)' } } : { glows: [], actor: { tint: 'rgba(255,225,180,0.06)', rim: { from: 'right', col: '255,240,210', a: .14 } } };
    return b;
  };

  /* --------------------------------------------------------------- SCHOOL */
  BG.corridor = o => {
    o = o || {}; const era = o.era || 2018, key = 'corridor_' + era;
    const b = OLD.corridor(o); if (!IMG[key]) return b;
    b.build = imgBuild(key, b.w);
    const pj = persp(2600, 828, 12, 1.4);
    const doors = [300, 1300, 2300].map(d => pj(d, 2.55, 2.6));
    const secs = era === 2018 ? ['8-ILANG-ILANG', '8-SAMPAGUITA', '8-ROSAL'] : ['12-HUMSS A', '12-STEM A', '12-ABM A'];
    b.anim = (c, t) => { doors.forEach(([x, y], i) => text(c, secs[i], x, y + 5, 17, '#fff', { weight: 800 })); };
    const oldFg = b.fg; b.fg = oldFg || (() => { });
    b.lights = () => ({ glows: [], actor: { tint: era === 2018 ? 'rgba(255,230,190,0.05)' : 'rgba(225,235,245,0.05)' } });
    b.spots = { door1: Math.round(doors[0][0]), door2: Math.round(doors[1][0]), door3: Math.round(doors[2][0]), board1: 1052, board2: 1861, wash: 2278 };
    return b;
  };
  BG.classroom = o => {
    o = o || {}; const era = o.era || 2018, key = 'classroom_' + era;
    const b = OLD.classroom(o); if (!IMG[key]) return b;
    const chairsFg = b.fg; const oldBuild = b.build;
    b.build = imgBuild(key, b.w);
    const chalk = era === 2018 ? 'rgba(240,240,228,0.92)' : 'rgba(30,60,140,0.9)';
    const font = 'Comic Sans MS, cursive';
    b.anim = (c, t) => {
      if (era === 2018 && o.board) {
        text(c, o.board[0], 1080, 388, 18, chalk, { align: 'right', weight: 400, font });
        text(c, o.board[1], 520, 420, 24, chalk, { align: 'left', font });
        text(c, o.board[2], 800, 480, 46, chalk, { font });
        text(c, o.board[3], 800, 525, 21, chalk, { weight: 400, font });
      } else if (era === 2018) {
        text(c, 'Hulyo 16, 2018', 1080, 388, 18, chalk, { align: 'right', weight: 400, font });
        text(c, 'ARALING PANLIPUNAN 8', 520, 420, 24, chalk, { align: 'left', font });
        text(c, 'BAYANIHAN', 800, 480, 46, chalk, { font });
        text(c, '— diwa ng pagtutulungan', 800, 525, 21, chalk, { weight: 400, font });
      } else {
        text(c, 'Agosto 22, 2022', 1080, 388, 18, chalk, { align: 'right', weight: 400, font });
        text(c, 'WELCOME BACK, GRADE 12!', 800, 450, 36, chalk, { font });
        text(c, 'Mask on · 1m apart · Sanitize', 800, 505, 20, chalk, { weight: 400, font });
      }
      (b.chairs || []).forEach(ch => drawArmchair(c, ch, true));
    };
    b.fg = (c, t) => (b.chairs || []).forEach(ch => drawArmchair(c, ch, false));
    b.lights = () => ({ glows: [], actor: { tint: era === 2018 ? 'rgba(255,230,190,0.05)' : 'rgba(225,235,245,0.05)', rim: { from: 'left', col: '255,245,225', a: .12 } } });
    return b;
  };
  function drawArmchair(c, ch, back) {
    const x = ch.x, g = ch.ground || 846, s = ch.s || 1;
    c.save(); c.translate(x, g); c.scale(-s, s);
    const wood = c.createLinearGradient(0, -280, 0, 0); wood.addColorStop(0, '#a5764c'); wood.addColorStop(1, '#6d4a2c');
    if (back) {
      rect(c, -46, -102, 7, 102, '#2c2c30'); rect(c, 39, -102, 7, 102, '#2c2c30');
      fillRR(c, -54, -116, 108, 14, 4, wood); fillRR(c, -62, -262, 18, 158, 5, wood); rect(c, -58, -150, 7, 50, '#2c2c30');
      if (ch.empty) { c.strokeStyle = '#d33'; c.lineWidth = 5; c.beginPath(); c.moveTo(-30, -130); c.lineTo(30, -90); c.moveTo(30, -130); c.lineTo(-30, -90); c.stroke(); }
    } else { fillRR(c, 0, -172, 104, 15, 5, wood); rect(c, 46, -157, 7, 46, '#2c2c30'); }
    c.restore();
  }
  BG.court = o => {
    const b = OLD.court(o); if (!IMG.churchside) return b;
    b.back = skyBack(b.w, [[0, '#2b2d63'], [.4, '#6a4c8c'], [.7, '#c27aa0'], [1, '#f0a98a']], 4, '#c890b0');
    b.build = imgBuild('churchside', b.w);
    b.anim = (c, t) => {
      birds(c, t, b.w, 3, 220);
      const on = b.music, beat = Math.abs(Math.sin(t * Math.PI * 122 / 60)) * (on ? 1 : 0);
      fillRR(c, 1250, 650, 84, 118, 8, '#1b1b1d'); ell(c, 1292, 690, 26 + beat * 3, 26 + beat * 3, '#3a3a3e'); ell(c, 1292, 690, 10, 10, '#777'); ell(c, 1292, 740, 11, 11, '#4a4a4e');
      motes(c, 200, 250, 1300, 600, t, 30, '255,240,220');
    };
    b.lights = () => ({ glows: [], actor: { tint: 'rgba(120,90,160,0.16)', rim: { from: 'right', col: '255,215,170', a: .25 } } });
    return b;
  };
  BG.gate = o => {
    const b = OLD.gate(o); if (!IMG.gate) return b;
    b.back = skyBack(b.w, [[0, '#5a9ee0'], [.7, '#c4e2f4'], [1, '#eef5f2']], 7);
    b.build = imgBuild('gate', b.w);
    const pj = persp(2600, 836, 14, 1.2);
    b.anim = (c, t) => { const [fx, fy] = pj(2250, 12, 9); Props.flagPole(c, fx, fy, 0, 120, t, { noPole: true }); birds(c, t, b.w, 4, 120); };
    b.fg = () => { };
    b.sprites = trafficSprites(b.w, b.floor, { jeep: true, mask: true, near: [22, 48] });
    b.lights = () => ({ glows: [], actor: { tint: 'rgba(255,245,225,0.04)', rim: { from: 'left', col: '255,245,220', a: .14 } } });
    b.spots = { guard: 1300, gate: 1795, footbath: 1680 };
    return b;
  };
  BG.rice = o => {
    const b = OLD.rice(o); if (!IMG.rice) return b;
    const oldAnim = b.anim;
    b.back = skyBack(b.w, [[0, '#2c2f5e'], [.35, '#8a5a8a'], [.62, '#ef8c63'], [.82, '#ffd08a']], 5, '#f6a68a', [1180, 455, 50, '255,226,170']);
    b.build = imgBuild('rice', b.w);
    b.anim = (c, t) => {
      for (let i = 0; i < 4; i++) { const x = ((t * 22 + i * 380) % (b.w + 300)) - 150, y = 260 + i * 30 + Math.sin(t + i) * 8, f = Math.sin(t * 5 + i) * 6; c.strokeStyle = '#f4efe6'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 14, y - f); c.quadraticCurveTo(x, y + 4, x + 14, y - f); c.stroke(); }
      for (let i = 0; i < 18; i++) { const x = (i * 113 + Math.sin(t * .5 + i) * 40) % b.w, y = 640 + (i * 29) % 140 + Math.sin(t + i) * 10, a = .4 + .5 * Math.sin(t * 3 + i * 1.7); ell(c, x, y, 2.4, 2.4, `rgba(255,240,150,${Math.max(0, a)})`); }
    };
    b.lights = () => ({ tint: 'rgba(255,120,80,0.05)', glows: [], actor: { tint: 'rgba(255,130,90,0.14)', rim: { from: 'right', col: '255,170,110', a: .32 } } });
    return b;
  };
})();
