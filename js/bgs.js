'use strict';
/* ==========================================================================
   BACKGROUNDS — every location is an original, procedurally painted scene.
   Locations are artistic reconstructions inspired by a Central Luzon town
   (Talavera, Nueva Ecija); they are not exact depictions of real places.
   Scene contract: { w, floor, build(c), anim(c,t), fg(c,t), lights(t) }
   ========================================================================== */
const BG = (() => {
  const { rect, ell, poly, line, text, lg, rg, fillRR, rr, shade, rgba, mix } = A;
  const TAU = Math.PI * 2;

  /* outside views reused in windows */
  function outsideDay(c, x, y, w, h, o) {
    o = o || {};
    rect(c, x, y, w, h, o.overcast ? '#c9d3d8' : '#bfe3f5');
    c.fillStyle = lg(c, 0, y, 0, y + h, [[0, o.overcast ? '#b8c4cc' : '#8fcdf0'], [1, o.overcast ? '#e3e2da' : '#e8f4f0']]); c.fillRect(x, y, w, h);
    ell(c, x + w * .3, y + h * .85, w * .5, h * .35, o.overcast ? '#8a9e8c' : '#5f9b5a');
    ell(c, x + w * .85, y + h * .9, w * .4, h * .3, o.overcast ? '#7d917f' : '#4e8a4c');
    rect(c, x, y + h * .78, w, h * .22, o.overcast ? '#9aa69a' : '#79a86d');
    if (o.house) { rect(c, x + w * .55, y + h * .5, w * .35, h * .35, '#e2d3b2'); poly(c, [x + w * .52, y + h * .5, x + w * .93, y + h * .5, x + w * .72, y + h * .36], '#7b8a90'); }
  }
  function outsideNight(c, x, y, w, h, t) {
    c.fillStyle = lg(c, 0, y, 0, y + h, [[0, '#0b1326'], [1, '#1d2a44']]); c.fillRect(x, y, w, h);
    ell(c, x + w * .72, y + h * .25, 16, 16, '#f4f1dc'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, x + w * .72, y + h * .25, 0, 90, [[0, 'rgba(220,225,255,0.25)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(x, y, w, h); c.restore();
    const r = U.rng(5); for (let i = 0; i < 20; i++) { const a = .3 + .5 * Math.abs(Math.sin(t * 1.5 + i)); ell(c, x + r() * w, y + r() * h * .6, 1.2, 1.2, `rgba(255,255,255,${a})`); }
    rect(c, x, y + h * .72, w, h * .28, '#070b14'); for (let i = 0; i < 5; i++) rect(c, x + 20 + i * w / 5, y + h * .78, 10, 8, i % 2 ? 'rgba(255,210,140,0.75)' : 'rgba(255,240,200,0.4)');
  }
  function rainOn(c, x, y, w, h, t) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.strokeStyle = 'rgba(220,235,255,0.45)'; c.lineWidth = 1.5;
    for (let i = 0; i < 60; i++) { const px = x + ((i * 53.7 + t * 40) % w), py = y + ((i * 97.1 + t * 900) % (h + 40)) - 20; c.beginPath(); c.moveTo(px, py); c.lineTo(px - 3, py + 18); c.stroke(); }
    for (let i = 0; i < 14; i++) { const px = x + (i * 71.3) % w, py = y + ((i * 41 + t * (30 + i * 3)) % h); ell(c, px, py, 3, 4, 'rgba(230,240,255,0.35)'); }
    c.restore();
  }
  function dust(c, x, y, w, h, t, n, col) {
    for (let i = 0; i < (n || 30); i++) { const px = x + ((i * 97.3 + Math.sin(t * .3 + i) * 30 + t * 6) % w + w) % w, py = y + ((i * 61.7 + t * (4 + i % 5)) % h); const a = .25 + .25 * Math.sin(t * 2 + i); ell(c, px, py, 1.6, 1.6, `rgba(${col || '255,240,210'},${a})`); }
  }
  function beam(c, pts, a, col) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(${col || '255,236,190'},${a})`; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); c.restore(); }

  /* ======================================================================
     HOUSE — bedroom | living room | kitchen.  o.time: night|day|rain|xmas
     ====================================================================== */
  // fallback for the drawn bedroom (the photo plate version is room2022 in scenes.js): a laptop, an SHS uniform,
  // the barkada photo board, a new blanket and a guitar
  function future2022(c) {
    // laptop + phone stand over the old module pile
    rect(c, 660, 500, 280, 88, '#a7c0b9');
    fillRR(c, 700, 572, 150, 12, 3, '#9aa0aa'); poly(c, [712, 572, 838, 572, 826, 492, 724, 492], '#8d939e'); poly(c, [720, 566, 830, 566, 820, 500, 730, 500], '#1c2a3a');
    rect(c, 734, 512, 70, 6, 'rgba(160,200,255,.6)'); rect(c, 734, 524, 50, 5, 'rgba(160,200,255,.4)'); rect(c, 734, 534, 60, 5, 'rgba(160,200,255,.4)');
    fillRR(c, 860, 530, 26, 50, 4, '#222'); fillRR(c, 864, 534, 18, 40, 2, '#5d8fd0');
    // barkada photo board (cork) with six polaroids + the Octagon receipt
    fillRR(c, 960, 210, 240, 180, 6, '#b88a55'); A.texture(c, 960, 210, 240, 180, .2);
    const ph = [['#e9c46a', -.08], ['#8ecae6', .06], ['#f4a261', -.04], ['#a8dadc', .08], ['#e5989b', -.06], ['#b5e48c', .04]];
    ph.forEach(([col, r], i) => { c.save(); c.translate(990 + (i % 3) * 74, 250 + Math.floor(i / 3) * 80); c.rotate(r); rect(c, -26, -30, 52, 60, '#fafafa'); rect(c, -22, -26, 44, 40, col); for (let k = 0; k < 2 + i % 3; k++) { ell(c, -12 + k * 10, -2, 4, 5, '#5a3a24'); ell(c, -12 + k * 10, 8, 6, 8, ['#c33', '#36a', '#eee', '#3a6'][k % 4]); } ell(c, 0, -32, 3, 3, '#d33'); c.restore(); });
    fillRR(c, 1150, 340, 36, 44, 2, '#f7f3e8'); for (let k = 0; k < 5; k++) rect(c, 1154, 346 + k * 7, 26 - (k % 2) * 8, 2, '#777');
    // SHS uniform hanging on the cabinet door
    line(c, 170, 250, 170, 236, 3, '#888'); poly(c, [150, 256, 190, 256, 206, 300, 196, 420, 144, 420, 134, 300], '#f4f4f0'); poly(c, [160, 256, 180, 256, 170, 290], '#9b2335'); rect(c, 176, 300, 14, 14, '#2b5aa8');
    // new blanket + pillow
    fillRR(c, 1110, 610, 350, 44, 8, '#3d5a80'); for (let i = 0; i < 8; i++) rect(c, 1120 + i * 44, 612, 18, 40, 'rgba(255,255,255,0.10)');
    fillRR(c, 1130, 585, 120, 32, 10, '#e0e1dd');
    // guitar leaning on the bed frame
    c.save(); c.translate(1500, 700); c.rotate(-.22); ell(c, 0, 40, 34, 44, '#b5651d'); ell(c, 0, -10, 26, 30, '#b5651d'); ell(c, 0, 18, 10, 10, '#2b1a0e'); rect(c, -5, -150, 10, 130, '#5a3a1e'); rect(c, -8, -176, 16, 30, '#3a2412'); c.restore();
    // grad tassel on the trophy
    line(c, 871, 330, 880, 360, 2, '#d4af37');
  }
  function house(o) {
    o = o || {}; const W = 3700, F = 800, time = o.time || 'day';
    const S = o.state || {};
    const outside = (c, x, y, w, h, t) => {
      if (time === 'night' || time === 'xmas') outsideNight(c, x, y, w, h, t);
      else outsideDay(c, x, y, w, h, { overcast: time === 'rain' || o.overcast, house: true });
      if (time === 'rain') rainOn(c, x, y, w, h, t);
    };
    return {
      w: W, floor: F, name: 'house',
      build(c) {
        // walls
        A.wall(c, 0, 40, 1500, 680, '#a7c0b9', { seed: 2 });
        A.wall(c, 1540, 40, 1260, 680, '#e4d4b2', { seed: 4 });
        A.wall(c, 2840, 40, 860, 680, '#d6e0c6', { seed: 6 });
        rect(c, 0, 0, W, 44, '#2e2824'); rect(c, 0, 40, W, 8, '#4a403a');
        // floors
        A.planks(c, 0, 712, 1520, 188, '#8a6446');
        A.floorTiles(c, 1520, 712, 2180, 188, '#d6cfbf', '#cbc3b1', 120, 2600);
        rect(c, 0, 704, W, 10, '#5c4a3c');
        // partitions
        rect(c, 1500, 40, 40, 672, '#7f938d'); rect(c, 1536, 40, 6, 672, '#5e6f6a');
        rect(c, 2800, 40, 40, 672, '#bfb08f'); rect(c, 2836, 40, 6, 672, '#988a6d');
        rect(c, 1500, 40, 180, 90, '#7f938d'); // doorway header
        rect(c, 2800, 40, 120, 70, '#bfb08f');
        /* ---- bedroom ---- */
        // cabinet (aparador)
        rect(c, 30, 230, 210, 560, '#6e4a2f'); rect(c, 30, 230, 210, 22, '#5a3b24'); rect(c, 20, 216, 230, 18, '#7d5638');
        rect(c, 44, 262, 88, 500, '#7b5435'); rect(c, 138, 262, 88, 500, '#7b5435');
        [44, 138].forEach(dx => { rr(c, dx + 12, 280, 64, 200, 6); c.strokeStyle = '#5a3b24'; c.lineWidth = 4; c.stroke(); rr(c, dx + 12, 500, 64, 230, 6); c.stroke(); });
        fillRR(c, 150, 292, 64, 176, 4, '#b9cfd6'); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(156, 300); c.lineTo(190, 300); c.lineTo(156, 380); c.fill();
        ell(c, 128, 520, 5, 5, '#d8be6a'); ell(c, 144, 520, 5, 5, '#d8be6a');
        fillRR(c, 50, 180, 90, 40, 3, '#c9a46e'); fillRR(c, 140, 190, 80, 30, 3, '#9db7c9'); A.texture(c, 30, 230, 210, 560, .1);
        // study table + shelf
        rect(c, 650, 380, 270, 14, '#6e4a2f'); rect(c, 650, 394, 270, 4, '#4a301d');
        const bc = ['#c0392b', '#2e86c1', '#f1c40f', '#27ae60', '#8e44ad', '#e67e22', '#34495e'];
        for (let i = 0; i < 12; i++) fillRR(c, 660 + i * 15, 300 + (i % 3) * 6, 13, 80 - (i % 3) * 6, 2, bc[i % 7]);
        fillRR(c, 860, 340, 22, 40, 3, '#d4af37'); ell(c, 871, 335, 12, 8, '#d4af37'); // trophy
        A.plant(c, 900, 380, .45, { col: '#3e8a46' });
        rect(c, 640, 590, 300, 18, '#8a5d3b'); rect(c, 640, 608, 300, 6, '#5d3d26'); rect(c, 650, 614, 120, 60, '#7a5234'); ell(c, 710, 644, 6, 4, '#d8be6a');
        rect(c, 652, 614, 14, 176, '#5d3d26'); rect(c, 916, 614, 14, 176, '#5d3d26');
        // modules stack + books on table
        for (let i = 0; i < 5; i++) fillRR(c, 680 + i * 2, 562 - i * 7, 110, 8, 1, ['#f4f4ee', '#e8eef7', '#f7e9d4', '#f4f4ee', '#dff0e0'][i]);
        text(c, 'MODULE', 736, 532, 11, '#556', { weight: 800 });
        fillRR(c, 820, 548, 20, 42, 3, '#3a5b8c'); line(c, 826, 548, 822, 526, 3, '#e0b030'); line(c, 832, 548, 838, 522, 3, '#d33');
        // desk lamp
        line(c, 905, 590, 905, 500, 5, '#333'); line(c, 905, 500, 870, 470, 5, '#333'); poly(c, [850, 470, 890, 455, 900, 480, 860, 492], '#2b6cb0');
        // drawings pinned on wall
        A.frame(c, 980, 240, 110, 140, (cc, x, y, w, h) => { rect(cc, x, y, w, h, '#f6f2e8'); cc.strokeStyle = '#555'; cc.lineWidth = 1.5; cc.strokeRect(x + 15, y + 50, 70, 60); cc.beginPath(); cc.moveTo(x + 10, y + 52); cc.lineTo(x + 50, y + 18); cc.lineTo(x + 90, y + 52); cc.stroke(); cc.strokeRect(x + 40, y + 80, 18, 30); cc.strokeRect(x + 22, y + 62, 14, 12); }, { col: '#f0f0f0' });
        A.frame(c, 1105, 280, 70, 90, (cc, x, y, w, h) => { rect(cc, x, y, w, h, '#f6f2e8'); cc.strokeStyle = '#666'; cc.lineWidth = 1.2; for (let i = 0; i < 6; i++) { cc.beginPath(); cc.moveTo(x + 8, y + 15 + i * 11); cc.lineTo(x + w - 8 - (i % 2) * 15, y + 15 + i * 11); cc.stroke(); } }, { col: '#f0f0f0' });
        // calendar
        A.calendar(c, 1220, 230, 120, 170, o.month || 'SETYEMBRE 2020', { img: '#e2b04a', imgFn: (cc, x, y, w, h) => { rect(cc, x, y, w, h, '#8fc1d8'); ell(cc, x + w * .5, y + h * 1.1, w * .7, h * .7, '#6aa35a'); }, store: 'Palagi Mart' });
        // bed
        rect(c, 1110, 640, 360, 120, '#7a5234'); rect(c, 1110, 640, 360, 10, '#8c6242');
        rect(c, 1120, 760, 16, 34, '#5d3d26'); rect(c, 1450, 760, 16, 34, '#5d3d26');
        fillRR(c, 1110, 590, 350, 60, 10, '#e8eef4'); fillRR(c, 1110, 610, 350, 44, 8, '#9db8d6');
        for (let i = 0; i < 8; i++) rect(c, 1120 + i * 44, 612, 18, 40, 'rgba(255,255,255,0.18)');
        fillRR(c, 1360, 560, 96, 46, 18, '#f7f4ee'); fillRR(c, 1366, 566, 84, 10, 5, 'rgba(0,0,0,0.05)');
        fillRR(c, 1130, 585, 120, 32, 10, '#c4544a'); for (let i = 0; i < 4; i++) rect(c, 1136 + i * 30, 588, 10, 26, '#e7b44a');
        rect(c, 1462, 470, 30, 320, '#6e4a2f'); fillRR(c, 1456, 460, 42, 26, 6, '#7d5638');
        if (o.year === 2022) future2022(c);
        /* ---- living room ---- */
        // family photos
        A.frame(c, 1760, 290, 120, 90, (cc, x, y, w, h) => { rect(cc, x, y, w, h, '#c9b38a'); for (let i = 0; i < 5; i++) { ell(cc, x + 16 + i * 22, y + h * .55, 9, 11, '#7a5236'); ell(cc, x + 16 + i * 22, y + h * .9, 12, 16, ['#c33', '#36a', '#eee', '#3a6', '#e83'][i]); } }, { col: '#5b3e26' });
        A.frame(c, 1910, 270, 80, 110, (cc, x, y, w, h) => { rect(cc, x, y, w, h, '#4b6d9a'); ell(cc, x + w / 2, y + h * .45, 16, 19, '#8a5c3d'); poly(cc, [x + w / 2 - 22, y + h * .24, x + w / 2 + 22, y + h * .24, x + w / 2, y + h * .16], '#111'); ell(cc, x + w / 2, y + h * .95, 26, 30, '#111'); }, { col: '#c9a64a' });
        A.frame(c, 2020, 300, 100, 76, (cc, x, y, w, h) => { rect(cc, x, y, w, h, '#e8d2a6'); ell(cc, x + w * .35, y + h * .6, 11, 13, '#7a5236'); ell(cc, x + w * .65, y + h * .6, 11, 13, '#7a5236'); ell(cc, x + w * .5, y + h * .62, 8, 10, '#7a5236'); }, { col: '#5b3e26' });
        // sofa (sala set)
        rect(c, 1720, 620, 420, 26, '#6b4026'); rect(c, 1720, 646, 420, 70, '#5a341f');
        fillRR(c, 1730, 560, 400, 70, 12, '#8e2f3b'); for (let i = 0; i < 3; i++) fillRR(c, 1740 + i * 130, 585, 120, 50, 10, '#a63a47');
        rect(c, 1710, 540, 26, 200, '#6b4026'); rect(c, 2124, 540, 26, 200, '#6b4026'); rect(c, 1726, 716, 12, 74, '#4a2a18'); rect(c, 2122, 716, 12, 74, '#4a2a18');
        fillRR(c, 1760, 560, 60, 50, 12, '#e3c870');
        // TV cabinet + altar
        rect(c, 2180, 620, 270, 172, '#6e4a2f'); rect(c, 2190, 640, 120, 140, '#7b5435'); rect(c, 2320, 640, 120, 140, '#7b5435'); rect(c, 2180, 620, 270, 10, '#86603f');
        fillRR(c, 2196, 466, 238, 150, 6, '#141414'); rect(c, 2300, 616, 30, 6, '#222');
        rect(c, 2190, 380, 260, 14, '#5a3b24'); poly(c, [2190, 394, 2210, 394, 2200, 420], '#5a3b24'); poly(c, [2430, 394, 2450, 394, 2440, 420], '#5a3b24');
        // santo nino statue
        poly(c, [2300, 380, 2340, 380, 2330, 320, 2310, 320], '#b3202c'); ell(c, 2320, 312, 10, 11, '#e0b48c'); poly(c, [2308, 302, 2332, 302, 2326, 288, 2320, 294, 2314, 288], '#e1b840'); ell(c, 2335, 340, 7, 7, '#5b9bd5');
        A.plant(c, 2250, 380, .3, { col: '#4c8a3f', flowers: '#f7f7f7' }); A.plant(c, 2390, 380, .3, { col: '#4c8a3f', flowers: '#f7f7f7' });
        // palaspas (palm frond)
        line(c, 2470, 300, 2490, 220, 4, '#c8b24a'); for (let i = 0; i < 6; i++) line(c, 2475 + i * 2.5, 290 - i * 12, 2460 + (i % 2) * 40, 280 - i * 12, 2, '#d4c060');
        // small table by door
        rect(c, 2470, 650, 110, 12, '#8a5d3b'); rect(c, 2478, 662, 10, 128, '#5d3d26'); rect(c, 2562, 662, 10, 128, '#5d3d26');
        // front door
        A.door(c, 2620, 790, 140, 360, '#7b4b2a', { frame: '#4a2d18' });
        rect(c, 2650, 470, 80, 70, '#2c3a40'); for (let i = 0; i < 6; i++) line(c, 2654 + i * 14, 470, 2654 + i * 14, 540, 2, '#111');
        // shoes by door
        fillRR(c, 2600, 778, 34, 12, 4, '#2c58a8'); fillRR(c, 2630, 780, 34, 10, 4, '#c33');
        /* ---- kitchen ---- */
        rect(c, 2880, 610, 460, 180, '#d8d5cc'); rect(c, 2870, 596, 480, 18, '#9a9a96');
        for (let i = 0; i < 12; i++) for (let k = 0; k < 4; k++) rect(c, 2880 + i * 38, 470 + k * 30, 36, 28, (i + k) % 2 ? '#e9eef0' : '#dfe8ec');
        rect(c, 2890, 640, 140, 140, '#b8b4aa'); rect(c, 3040, 640, 140, 140, '#b8b4aa'); rect(c, 3190, 640, 140, 140, '#b8b4aa');
        // stove + pot
        rect(c, 3150, 576, 160, 22, '#2b2b2b'); ell(c, 3190, 576, 26, 5, '#111'); ell(c, 3270, 576, 26, 5, '#111');
        fillRR(c, 3240, 520, 70, 56, 8, '#9aa3a8'); rect(c, 3232, 520, 86, 8, '#7d868b');
        // rice cooker
        fillRR(c, 2920, 530, 80, 66, 18, '#f1f1ec'); ell(c, 2960, 532, 40, 10, '#e3e3dd'); fillRR(c, 2945, 560, 30, 14, 3, '#d33');
        // dish rack + hanging pans
        rect(c, 3030, 540, 100, 56, '#9db7c9'); for (let i = 0; i < 6; i++) ell(c, 3045 + i * 15, 556, 6, 22, '#f8f8f8');
        line(c, 2900, 300, 3330, 300, 4, '#6b5a48'); ell(c, 3260, 350, 30, 30, '#5a5a5a'); line(c, 3260, 320, 3260, 300, 3, '#333');
        // fridge
        fillRR(c, 3350, 420, 130, 372, 10, '#e9ecef'); line(c, 3350, 540, 3480, 540, 3, '#c9ced3'); rect(c, 3462, 450, 8, 70, '#aab'); rect(c, 3462, 560, 8, 100, '#aab');
        ell(c, 3380, 470, 8, 8, '#e74c3c'); fillRR(c, 3395, 580, 40, 30, 3, '#f6e27a'); ell(c, 3420, 640, 8, 8, '#3498db');
        // dining table + calendar
        A.table(c, 3510, 790, 180, 140, '#8a5d3b', { cloth: '#f3e8e8', clothPrint: '#e67e9c' });
        A.monobloc(c, 3500, 790, .8, '#f1f1ee'); A.monobloc(c, 3700, 790, .8, '#2e86c1', true);
        A.calendar(c, 3560, 240, 110, 150, o.month || 'SETYEMBRE 2020', { img: '#2a6fb0', imgFn: (cc, x, y, w, h) => { rect(cc, x, y, w, h, '#2a6fb0'); text(cc, 'PALAGI MART', x + w / 2, y + h / 2, 12, '#fff'); } });
        A.texture(c, 0, 0, W, 900, .04);
      },
      anim(c, t) {
        // bedroom window
        A.jalousie(c, 310, 210, 280, 250, (cc, x, y, w, h) => outside(cc, x, y, w, h, t), { frame: '#e0dccf' });
        A.curtain(c, 285, 196, 110, 300, t, '#d98f6a', { folds: 4, sway: time === 'rain' ? 1.5 : .8, print: '#f6e1b0', rod: '#7a5a40' });
        A.curtain(c, 505, 196, 110, 300, t + 1, '#d98f6a', { folds: 4, sway: time === 'rain' ? 1.5 : .8, print: '#f6e1b0', rod: false });
        if (time === 'xmas') { A.xmasLights(c, 300, 600, 200, t, 18); A.parol(c, 450, 300, .9, t, '#ff5a4a'); }
        // doorway curtain
        A.curtain(c, 1542, 130, 136, 520, t * .7, '#3f7cac', { folds: 5, sway: .6, print: '#f2d36b', rod: '#555' });
        // stand fan
        A.standFan(c, 1010, 795, .85, t, { col: '#3e86c6' });
        // kitchen window
        A.jalousie(c, 2960, 250, 240, 190, (cc, x, y, w, h) => outside(cc, x, y, w, h, t), { frame: '#e0dccf' });
        A.curtain(c, 2950, 240, 260, 70, t, '#f0d264', { folds: 6, sway: .4, rod: '#7a5a40' });
        // living room: ceiling fan, clock, tv, candle
        A.ceilingFan(c, 2000, 44, 1, t);
        A.clock(c, 2150, 220, 30, t);
        c.save(); c.beginPath(); c.rect(2204, 474, 222, 134); c.clip();
        if (S.tvOn !== false && time !== 'night' && time !== 'xmas') {
          rect(c, 2204, 474, 222, 134, '#1b3d6e'); rect(c, 2204, 574, 222, 34, '#c0392b'); text(c, 'BALITA · COVID-19 UPDATE', 2315, 591, 12, '#fff');
          ell(c, 2280, 530, 24, 28, '#c99a72'); rect(c, 2250, 552, 60, 30, '#2c3e50'); rect(c, 2340, 494, 70, 60, '#3a5f8a'); text(c, '+3,962', 2375, 524, 14, '#fff');
          c.fillStyle = `rgba(255,255,255,${.03 + Math.random() * .03})`; c.fillRect(2204, 474, 222, 134);
        } else rect(c, 2204, 474, 222, 134, '#0c0c0e');
        c.restore();
        rect(c, 2312, 360, 10, 20, '#f4f1e8'); const fl = Math.sin(t * 13) * 1.5; ell(c, 2317, 354 + fl * .3, 4, 8 + fl, '#ffcf5a');
        // things on the door table
        if (!S.gotShield) { c.fillStyle = 'rgba(200,230,255,0.6)'; c.beginPath(); c.ellipse(2505, 638, 30, 12, 0, 0, TAU); c.fill(); line(c, 2476, 634, 2534, 634, 4, '#5b9bd5'); }
        if (!S.gotAlcohol) { fillRR(c, 2545, 596, 22, 54, 4, '#e8f2f8'); rect(c, 2545, 610, 22, 20, '#2b7bd1'); rect(c, 2550, 586, 12, 12, '#2b7bd1'); }
        if (time === 'day' || time === 'rain') {
          beam(c, [310, 210, 590, 210, 820, 712, 420, 712], time === 'rain' ? .03 : .07);
          beam(c, [2960, 250, 3200, 250, 3380, 712, 3040, 712], time === 'rain' ? .02 : .05);
          dust(c, 330, 260, 450, 420, t, 26);
        }
      },
      fg(c, t) { },
      lights(t, actors) {
        if (time === 'night' || time === 'xmas') {
          const L = { dark: time === 'xmas' ? 'rgba(6,8,18,0.86)' : 'rgba(4,6,14,0.9)', holes: [], glows: [] };
          L.holes.push({ x: 450, y: 330, r: 260, a: .55 });
          for (const a of actors) if (a.phoneLit && a.handX != null) { L.holes.push({ x: a.handX, y: a.handY - 30, r: 380, a: 1 }); L.glows.push({ x: a.handX, y: a.handY - 20, r: 260, col: '120,170,255', a: .32 }); }
          if (time === 'xmas') { L.holes.push({ x: 450, y: 300, r: 340, a: .7 }); L.glows.push({ x: 450, y: 300, r: 380, col: '255,90,70', a: .22 }); }
          if (S.phoneOnBed) { L.holes.push({ x: S.phoneOnBed[0], y: S.phoneOnBed[1], r: 200, a: .8 }); L.glows.push({ x: S.phoneOnBed[0], y: S.phoneOnBed[1], r: 140, col: '140,180,255', a: .35 }); }
          return L;
        }
        if (time === 'rain') return { tint: 'rgba(30,45,70,0.18)' };
        return null;
      },
      spots: { cabinet: 135, table: 790, bed: 1280, window: 450, fan: 1010, photos: 1900, tv: 2310, altar: 2320, doorTable: 2525, door: 2690, stove: 3220, fridge: 3415, dining: 3600 },
    };
  }

  /* ======================================================================
     STREET 2020 — quiet neighborhood under quarantine
     ====================================================================== */
  function street(o) {
    o = o || {}; const W = 3000, F = 772;
    return {
      w: W, floor: F, name: 'street',
      back(c, t) {
        A.sky(c, W, 800, [[0, '#b9c6ce'], [1, '#e9e7df']]);
        for (let i = 0; i < 6; i++) A.cloud(c, ((i * 520 + t * 8) % (W + 400)) - 200, 110 + (i % 3) * 50, 1 + (i % 2) * .4, '#f1f2ef', .75);
      },
      build(c) {
        A.mountains(c, W, 470, '#b3bfc4', 3, 60);
        for (let i = 0; i < 26; i++) A.bush(c, i * 120 + 30, 560, 1.6, '#93a596');
        // houses
        A.houseFacade(c, 40, 700, 440, 300, { wall: '#e6d7b5', windows: 2, gate: true, seed: 1 });
        A.sariSari(c, 520, 700, 360, 300, { closed: true, name: 'TINDAHAN NI ALING MELY', closedText: 'SARADO MUNA' });
        A.houseFacade(c, 920, 700, 380, 280, { wall: '#d4e0e6', windows: 2, gate: true, gateCol: '#6b2f2f', seed: 4 });
        fillRR(c, 1040, 600, 140, 60, 3, '#f5f5f0'); text(c, 'FOR RENT', 1110, 622, 20, '#b22', { weight: 900 }); text(c, '0917-XXX-XXXX', 1110, 646, 13, '#333');
        // basketball court
        rect(c, 1340, 600, 580, 100, '#9da5a0'); for (let i = 0; i < 30; i++) line(c, 1340 + i * 20, 560, 1340 + i * 20, 700, 2, 'rgba(60,70,70,0.5)'); line(c, 1340, 560, 1920, 560, 4, '#555');
        A.basketball(c, 1560, 700, .62, { noNet: true });
        A.signboard(c, 1750, 520, 200, 90, ['BAWAL MAGLARO', 'Brgy. Ordinance', 'COVID-19'], '#c0392b', '#fff', { posts: 90, size: 15, first: 1.4 });
        A.houseFacade(c, 1960, 700, 520, 310, { wall: '#ecd7c2', windows: 3, gate: true, seed: 7 });
        // checkpoint tent
        rect(c, 2540, 520, 10, 180, '#ccc'); rect(c, 2860, 520, 10, 180, '#ccc'); poly(c, [2520, 520, 2890, 520, 2860, 470, 2550, 470], '#2a62b0');
        rect(c, 2580, 620, 240, 14, '#8a5d3b'); rect(c, 2590, 634, 8, 66, '#5d3d26'); rect(c, 2802, 634, 8, 66, '#5d3d26');
        A.signboard(c, 2580, 480, 250, 36, ['BRGY. CHECKPOINT'], '#fff', '#1d3f8a', { size: 18 });
        fillRR(c, 2700, 580, 60, 40, 3, '#f7f7f7');
        // sidewalk & road
        rect(c, 0, 700, W, 90, '#bdb7aa'); for (let i = 0; i < W / 120; i++) line(c, i * 120, 700, i * 120 - 30, 790, 2, 'rgba(0,0,0,0.12)');
        A.texture(c, 0, 700, W, 90, .12);
        rect(c, 0, 786, W, 12, '#d8d4c8'); rect(c, 0, 798, W, 102, '#5b5e62'); A.texture(c, 0, 798, W, 102, .15);
        for (let i = 0; i < W / 160; i++) rect(c, i * 160 + 40, 852, 80, 6, 'rgba(240,230,180,0.5)');
        // poles + wires
        [220, 980, 1720, 2470].forEach(x => A.pole(c, x, 700, 420));
        A.wires(c, [[0, 300], [220, 300], [980, 300], [1720, 300], [2470, 300], [3000, 300]], 50);
        // plants at doors
        A.plant(c, 120, 700, .7, { col: '#3f8a46', flowers: '#e74c8c' }); A.plant(c, 460, 700, .6, { col: '#4c9a46' }); A.plant(c, 2010, 700, .7, { col: '#3f8a46', flowers: '#f39c12' });
        A.texture(c, 0, 0, W, 900, .04);
      },
      anim(c, t) {
        A.banner(c, 1100, 250, 520, 46, 'STAY HOME · STAY SAFE · TALAVERA', '#f6f2e6', '#1d3f8a', t);
        A.tree(c, 1250, 700, .9, t, { col: '#4b7a45', seed: 4 });
        A.tree(c, 2920, 700, 1.1, t, { col: '#4b7a45', seed: 9 });
        // clothesline
        line(c, 60, 470, 300, 470, 2, '#555');
        ['#e74c3c', '#f5f5f5', '#3498db', '#f1c40f'].forEach((col, i) => { const sw = Math.sin(t * 1.6 + i) * 4; poly(c, [80 + i * 55, 470, 120 + i * 55, 470, 122 + i * 55 + sw, 530, 78 + i * 55 + sw, 530], col); });
        // sleeping dog
        const br = Math.sin(t * 2) * 2; ell(c, 700, 690, 46, 18 + br * .4, '#c9a170'); ell(c, 660, 684, 18, 16, '#c9a170'); ell(c, 650, 676, 7, 10, '#a67c4c'); line(c, 744, 690, 770, 696, 6, '#c9a170');
        for (let i = 0; i < 3; i++) A.bird(c, ((t * 40 + i * 300) % (W + 200)) - 100, 160 + i * 30 + Math.sin(t + i) * 10, 1, t + i);
      },
      fg(c, t) {
        const cyc = 14, k = (t % cyc) / cyc; const x = -400 + k * (W + 800);
        A.tricycle(c, x, 880, 1.05, '#2f8a5a', t, 1, { mask: true, label: 'TODA 07' });
        const k2 = ((t + 7) % 21) / 21; A.tricycle(c, W + 400 - k2 * (W + 800), 890, 1.1, '#b8332f', t, -1, { mask: true, label: 'TODA 12' });
      },
      lights() { return { tint: 'rgba(80,90,100,0.08)' }; },
      spots: { store: 700, court: 1600, caloy: 1110, tanod: 2690 },
    };
  }

  /* ======================================================================
     PALAGI MART — fictional convenience store
     ====================================================================== */
  function store(o) {
    const W = 2300, F = 812;
    function logo(c, x, y, s) { ell(c, x, y, 26 * s, 26 * s, '#f07c2a'); ell(c, x, y, 18 * s, 18 * s, '#fff'); text(c, 'P', x, y + 1, 26 * s, '#1f9a8a', { weight: 900 }); }
    return {
      w: W, floor: F, name: 'store',
      build(c) {
        rect(c, 0, 0, W, 900, '#f1f2ef'); rect(c, 0, 0, W, 70, '#dfe3e6');
        for (let i = 0; i < 9; i++) { rect(c, 60 + i * 260, 20, 180, 30, '#ffffff'); rect(c, 60 + i * 260, 46, 180, 6, '#cfd5da'); }
        rect(c, 0, 150, W, 58, '#1f9a8a'); rect(c, 0, 208, W, 12, '#f07c2a');
        for (let i = 0; i < 4; i++) { logo(c, 260 + i * 560, 179, 1); text(c, 'PALAGI MART', 360 + i * 560, 180, 30, '#fff', { weight: 900 }); }
        text(c, 'BUKAS 24 ORAS', 2150, 180, 18, '#fff', { weight: 800 });
        A.floorTiles(c, 0, 720, W, 180, '#eceeec', '#e0e3e1', 110, 1150);
        rect(c, 0, 712, W, 10, '#c9cfd2');
        // entrance glass
        rect(c, 40, 250, 260, 470, '#cfe6ee'); outsideDay(c, 48, 258, 244, 454, { overcast: true, house: true });
        c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.moveTo(60, 260); c.lineTo(140, 260); c.lineTo(60, 520); c.fill();
        line(c, 170, 250, 170, 720, 6, '#9aa3a8'); rect(c, 34, 244, 272, 10, '#9aa3a8');
        A.signboard(c, 70, 300, 200, 110, ['NO FACE MASK', 'NO FACE SHIELD', 'NO ENTRY'], '#c0392b', '#fff', { size: 18 });
        // posters
        A.signboard(c, 330, 260, 190, 130, ['PHYSICAL', 'DISTANCING', '1 METRO'], '#fff7d6', '#c0392b', { border: '#c0392b', size: 20 });
        fillRR(c, 345, 410, 160, 160, 6, '#ffffff'); for (let i = 0; i < 7; i++) for (let k = 0; k < 7; k++) if ((i * 7 + k * 3) % 5 < 3 || i % 6 === 0 || k % 6 === 0) rect(c, 360 + i * 18, 425 + k * 18, 16, 16, '#111');
        text(c, 'SCAN · CONTACT TRACING', 425, 590, 12, '#333');
        // temp station + alcohol dispenser
        fillRR(c, 320, 640, 90, 90, 4, '#eaeaea'); rect(c, 360, 610, 8, 30, '#888');
        rect(c, 440, 520, 10, 200, '#aaa'); fillRR(c, 425, 500, 40, 70, 6, '#2b7bd1'); text(c, 'ALCOHOL', 445, 585, 10, '#2b7bd1');
        // shelves
        A.shelf(c, 560, 712, 380, 330, 21, { rows: 5, priceTags: true });
        A.shelf(c, 1010, 712, 380, 330, 33, { rows: 5, pal: ['#f4f4f4', '#c98a3a', '#7a3b1e', '#e8c26a', '#3a6fd8', '#c0392b', '#2fae6e'] });
        A.signboard(c, 600, 330, 300, 34, ['CHIPS · BISKWIT · TINAPAY'], '#f07c2a', '#fff', { size: 16 });
        A.signboard(c, 1050, 330, 300, 34, ['DE LATA · SAWSAWAN · TOYO'], '#f07c2a', '#fff', { size: 16 });
        // counter back wall
        rect(c, 1880, 300, 400, 260, '#e5e9ec'); for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) fillRR(c, 1900 + i * 74, 320 + k * 76, 60, 60, 4, ['#f2b632', '#3d8fd6', '#e6463c', '#2fae6e', '#8e57c6'][(i + k) % 5]);
        A.signboard(c, 1910, 250, 320, 40, ['LOAD · BILLS · PADALA'], '#1f9a8a', '#fff', { size: 18 });
        // floor markers
        [1480, 1640, 1800].forEach(x => { c.save(); c.translate(x, 800); c.scale(1, .3); ell(c, 0, 0, 60, 60, '#f3c623'); ell(c, 0, 0, 48, 48, '#eceeec'); c.restore(); text(c, 'DITO PO TUMAYO', x, 800, 11, '#b8860b', { weight: 900 }); });
        A.texture(c, 0, 0, W, 900, .03);
      },
      anim(c, t) {
        A.fridge(c, 1440, 712, 380, 470, t);
        for (let i = 0; i < 9; i++) { const flick = i === 4 && Math.sin(t * 23) > .6 && Math.sin(t * 3.1) > .2; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${flick ? .02 : .14})`; c.beginPath(); c.ellipse(150 + i * 260, 90, 200, 70, 0, 0, TAU); c.fill(); c.restore(); }
      },
      fg(c, t) {
        // counter
        rect(c, 1870, 590, 420, 230, '#1f9a8a'); rect(c, 1860, 580, 440, 18, '#e9edef'); rect(c, 1870, 700, 420, 8, '#f07c2a');
        logo(c, 2080, 660, 1.1);
        // register + steamer
        fillRR(c, 2150, 520, 90, 62, 6, '#2a2d33'); rect(c, 2160, 530, 70, 30, '#5fd18a');
        fillRR(c, 1890, 490, 130, 92, 8, 'rgba(220,235,240,0.85)'); for (let i = 0; i < 6; i++) ell(c, 1910 + (i % 3) * 40, 530 + Math.floor(i / 3) * 28, 16, 12, '#f8f4ea'); text(c, 'SIOPAO', 1955, 504, 12, '#c0392b');
        for (let i = 0; i < 3; i++) { const sy = 480 - ((t * 20 + i * 15) % 45); c.fillStyle = `rgba(255,255,255,${.25 - ((t * 20 + i * 15) % 45) / 200})`; c.beginPath(); c.arc(1920 + i * 35 + Math.sin(t + i) * 5, sy, 10, 0, TAU); c.fill(); }
        // plastic barrier
        c.fillStyle = 'rgba(220,240,255,0.16)'; c.fillRect(1880, 300, 400, 290); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3; c.strokeRect(1880, 300, 400, 290);
        line(c, 1890, 310, 1960, 560, 3, 'rgba(255,255,255,0.35)'); line(c, 1880, 300, 1880, 0, 2, '#999'); line(c, 2280, 300, 2280, 0, 2, '#999');
      },
      lights() { return { tint: 'rgba(200,240,255,0.04)' }; },
      spots: { guard: 360, alcohol: 445, shelfA: 750, shelfB: 1200, fridge: 1630, counter: 2000, steamer: 1950 },
    };
  }

  /* ======================================================================
     PLAZA — municipal hall · plaza park · church · Octagon (era-based)
     ====================================================================== */
  function plaza(o) {
    o = o || {}; const era = o.era || 2018, W = 3200, F = 832;
    const SKY = era === 2018 ? [[0, '#6fb9ef'], [.7, '#bfe2f7'], [1, '#f4ecd6']] : era === 2020 ? [[0, '#aebcc5'], [1, '#e6e4dc']] : [[0, '#3c4f8a'], [.45, '#d47b6a'], [.75, '#f2b067'], [1, '#f7dca0']];
    const leaf = era === 2020 ? '#5a7f52' : era === 2022 ? '#4a6a3c' : '#3f8a3d';
    return {
      w: W, floor: F, name: 'plaza',
      back(c, t) {
        A.sky(c, W, 800, SKY);
        if (era === 2022) { ell(c, 2400, 430, 70, 70, '#ffe0a0'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, 2400, 430, 0, 600, [[0, 'rgba(255,190,120,0.55)'], [1, 'rgba(255,190,120,0)']]); c.fillRect(0, 0, W, 900); c.restore(); }
        if (era !== 2022) for (let i = 0; i < 7; i++) A.cloud(c, ((i * 500 + t * 10) % (W + 400)) - 200, 90 + (i % 3) * 60, 1 + (i % 2) * .5, era === 2020 ? '#eef0ee' : '#ffffff', era === 2020 ? .8 : .95);
        else for (let i = 0; i < 5; i++) A.cloud(c, ((i * 640 + t * 6) % (W + 400)) - 200, 120 + (i % 3) * 50, 1.2, '#f4a98a', .55);
      },
      build(c) {
        A.mountains(c, W, 520, era === 2022 ? '#7a5a78' : era === 2020 ? '#a6b3ba' : '#8fb0c8', 7, 70);
        for (let i = 0; i < 30; i++) A.bush(c, i * 110, 600, 1.8, shade(leaf, era === 2022 ? -.25 : .1));
        rect(c, 0, 600, W, 170, shade(leaf, era === 2022 ? -.3 : -.05));
        // municipal hall
        const hx = 120, hw = 900, hb = 742;
        rect(c, hx - 30, hb, hw + 60, 30, '#cfc8b8'); for (let i = 0; i < 4; i++) rect(c, hx + 300 - i * 10, hb + 30 - i * 8, 300 + i * 20, 8, '#d9d3c4');
        A.wall(c, hx, hb - 330, hw, 330, era === 2022 ? '#efe0c8' : '#f2ede2', { seed: 12, stains: 3 });
        rect(c, hx - 10, hb - 340, hw + 20, 18, '#d8d0bf'); rect(c, hx - 10, hb - 175, hw + 20, 12, '#d8d0bf');
        poly(c, [hx + 300, hb - 340, hx + 600, hb - 340, hx + 450, hb - 420], '#ece6d8'); poly(c, [hx + 330, hb - 346, hx + 570, hb - 346, hx + 450, hb - 404], '#e2dbc9');
        ell(c, hx + 450, hb - 370, 20, 20, '#d8b44a'); ell(c, hx + 450, hb - 370, 12, 12, '#2a5aa8');
        for (let i = 0; i < 6; i++) { const cx = hx + 318 + i * 54; rect(c, cx, hb - 320, 20, 320, '#fbf8f1'); rect(c, cx - 4, hb - 324, 28, 10, '#e4ddcc'); rect(c, cx, hb - 320, 6, 320, 'rgba(0,0,0,0.05)'); }
        for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { [hx + 30 + i * 66, hx + 640 + i * 62].forEach(wx => { rect(c, wx, hb - 300 + r * 160, 44, 90, '#5a7f9a'); rect(c, wx, hb - 300 + r * 160, 44, 8, '#e4ddcc'); line(c, wx + 22, hb - 300 + r * 160, wx + 22, hb - 210 + r * 160, 2, '#e4ddcc'); }); }
        rect(c, hx + 400, hb - 140, 100, 140, '#5b3e26');
        text(c, 'BAHAY PAMAHALAANG BAYAN NG TALAVERA', hx + 450, hb - 190, 20, '#6b5a3a', { weight: 800 });
        // plaza paving & road
        rect(c, 0, 760, W, 80, era === 2022 ? '#c9b79e' : '#d3cbbb'); for (let i = 0; i < W / 80; i++) line(c, i * 80, 760, i * 80 - 20, 840, 2, 'rgba(0,0,0,0.08)'); A.texture(c, 0, 760, W, 80, .1);
        rect(c, 0, 836, W, 10, '#e8e2d4'); rect(c, 0, 846, W, 60, '#56595d'); A.texture(c, 0, 846, W, 60, .15);
        // gazebo (kiosko)
        const gx = 1500; rect(c, gx - 170, 700, 340, 40, '#e8e2d4'); for (let i = 0; i < 5; i++) rect(c, gx - 150 + i * 72, 540, 14, 160, '#f6f3ec');
        poly(c, [gx - 200, 545, gx + 200, 545, gx + 120, 470, gx - 120, 470], era === 2022 ? '#8f3e34' : '#b5473b'); poly(c, [gx - 120, 470, gx + 120, 470, gx, 420], shade('#b5473b', -.1)); rect(c, gx - 4, 395, 8, 30, '#d8b44a');
        // church
        const cx = 2040; A.wall(c, cx, 330, 560, 420, '#d8c7a2', { seed: 21, stains: 8 });
        rect(c, cx, 140, 150, 610, '#d1bf98'); A.texture(c, cx, 140, 150, 610, .1); poly(c, [cx - 10, 140, cx + 160, 140, cx + 75, 70], '#a8432f'); rect(c, cx + 72, 40, 6, 34, '#ddd'); rect(c, cx + 62, 52, 26, 5, '#ddd');
        rr(c, cx + 45, 190, 60, 80, 30); c.fillStyle = '#3a2f25'; c.fill(); ell(c, cx + 75, 240, 16, 18, '#b48a3a');
        for (let i = 0; i < 3; i++) rect(c, cx - 6, 300 + i * 150, 162, 12, '#c4b088');
        c.fillStyle = '#d8c7a2'; c.beginPath(); c.moveTo(cx + 150, 330); c.quadraticCurveTo(cx + 355, 180, cx + 560, 330); c.fill();
        ell(c, cx + 355, 300, 44, 44, '#7a5a3a'); ell(c, cx + 355, 300, 34, 34, '#5a7f9a'); for (let i = 0; i < 8; i++) line(c, cx + 355, 300, cx + 355 + Math.cos(i * TAU / 8) * 34, 300 + Math.sin(i * TAU / 8) * 34, 2, '#7a5a3a');
        rect(c, cx + 352, 200, 6, 40, '#5b4a3a'); rect(c, cx + 342, 212, 26, 5, '#5b4a3a');
        rr(c, cx + 300, 560, 110, 190, 55); c.fillStyle = '#4a3020'; c.fill(); line(c, cx + 355, 560, cx + 355, 750, 3, '#2e1e14');
        for (let i = 0; i < 2; i++) { rr(c, cx + 200 + i * 220, 430, 50, 90, 25); c.fillStyle = '#5a7f9a'; c.fill(); }
        rect(c, cx + 150, 330, 410, 10, '#c4b088');
        // octagon eatery
        const ox = 2690; A.wall(c, ox, 520, 490, 230, '#f2e2c0', { seed: 30 }); rect(c, ox - 10, 500, 510, 24, '#7a4a2a');
        for (let i = 0; i < 10; i++) poly(c, [ox - 20 + i * 52, 524, ox + 32 + i * 52, 524, ox + 28 + i * 52, 568, ox - 16 + i * 52, 568], i % 2 ? '#c0392b' : '#f6f1e4');
        rect(c, ox + 30, 590, 180, 120, era === 2022 ? '#ffd48a' : '#ffe9b8'); rect(c, ox + 270, 590, 180, 120, era === 2022 ? '#ffd48a' : '#ffe9b8'); for (let i = 0; i < 4; i++) { line(c, ox + 30 + i * 60, 590, ox + 30 + i * 60, 710, 3, '#7a4a2a'); line(c, ox + 270 + i * 60, 590, ox + 270 + i * 60, 710, 3, '#7a4a2a'); }
        // octagon sign
        c.save(); c.translate(ox + 245, 440); c.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * TAU / 8; c.lineTo(Math.cos(a) * 58, Math.sin(a) * 58); } c.closePath(); c.fillStyle = '#1f6f5a'; c.fill(); c.strokeStyle = '#f2c94c'; c.lineWidth = 5; c.stroke(); c.restore();
        text(c, 'OCTAGON', ox + 245, 436, 21, '#fff', { weight: 900 }); text(c, 'merienda · pancit · halo-halo', ox + 245, 456, 9, '#f2c94c');
        rect(c, ox + 215, 600, 60, 150, '#6b4026');
        // era details
        if (era === 2020) {
          A.signboard(c, 1180, 600, 220, 70, ['BAWAL ANG', 'PAGKUMPOL-KUMPOL'], '#f5f5f0', '#c0392b', { posts: 90, size: 16 });
          for (let i = 0; i < 6; i++) { c.save(); c.translate(hx + 160 + i * 110, 790); c.scale(1, .3); ell(c, 0, 0, 34, 34, '#f3c623'); ell(c, 0, 0, 26, 26, '#d3cbbb'); c.restore(); }
          A.signboard(c, hx + 40, 600, 220, 60, ['AYUDA DISTRIBUTION', 'Panatilihin ang 1m'], '#1d3f8a', '#fff', { posts: 130, size: 15 });
          rect(c, ox + 30, 590, 180, 120, 'rgba(60,60,60,0.25)');
          A.signboard(c, ox + 290, 610, 140, 60, ['TAKE-OUT', 'ONLY · 50%'], '#fff', '#c0392b', { size: 14 });
        }
        if (era === 2018) {
          A.signboard(c, 1170, 610, 220, 60, ['MALIGAYANG PAGDATING', 'SA TALAVERA'], '#1f6f5a', '#fff', { posts: 80, size: 15 });
        }
        A.texture(c, 0, 0, W, 900, .035);
      },
      anim(c, t) {
        A.flag(c, 680, 742, 300, t, 1);
        [1120, 1270, 1760, 1920].forEach((x, i) => A.tree(c, x, 760, 1 + (i % 2) * .15, t, { col: leaf, seed: i + 3, wide: 1.1 }));
        A.tree(c, 40, 760, 1.1, t, { col: leaf, seed: 44 });
        A.bench(c, 1180, 790, 150, era === 2020); A.bench(c, 1820, 790, 150, era === 2020);
        [1060, 1660, 2000, 2650].forEach(x => A.lamp(c, x, 800, 300, era === 2022, t));
        // octagon umbrellas & tables
        if (era !== 2020) [2740, 3050].forEach((x, i) => { line(c, x, 790, x, 640, 4, '#888'); poly(c, [x - 90, 650, x + 90, 650, x, 600], i ? '#e67e22' : '#16a085'); rect(c, x - 60, 740, 120, 10, '#ddd'); rect(c, x - 4, 750, 8, 40, '#999'); });
        else { for (let i = 0; i < 3; i++) A.monobloc(c, 2760 + i * 10, 790 - i * 26, .6, '#f1f1ee'); }
        if (era === 2018) {
          // fishball cart + sorbetes cart
          rect(c, 1380, 720, 140, 60, '#d9a44a'); rect(c, 1370, 700, 160, 20, '#b5473b'); ell(c, 1400, 790, 16, 16, '#222'); ell(c, 1500, 790, 16, 16, '#222'); fillRR(c, 1395, 690, 50, 14, 4, '#555');
          for (let i = 0; i < 3; i++) { const sy = 680 - ((t * 25 + i * 15) % 50); ell(c, 1420 + Math.sin(t + i) * 6, sy, 8, 8, `rgba(255,255,255,${.3 - ((t * 25 + i * 15) % 50) / 180})`); }
          text(c, 'FISHBALL · KIKIAM', 1450, 750, 11, '#5a2a10');
          fillRR(c, 2180, 700, 120, 80, 10, '#f15a5a'); for (let i = 0; i < 4; i++) rect(c, 2180 + i * 30, 700, 15, 80, i % 2 ? '#f9e04a' : '#4aa8f1'); ell(c, 2200, 790, 14, 14, '#222'); ell(c, 2280, 790, 14, 14, '#222'); ell(c, 2240, 690, 30, 18, '#f7f2e8');
        }
        for (let i = 0; i < 4; i++) A.bird(c, ((t * 35 + i * 400) % (W + 200)) - 100, 150 + i * 25 + Math.sin(t * .8 + i) * 12, 1, t + i);
      },
      fg(c, t) {
        const n = era === 2018 ? 3 : era === 2022 ? 2 : 1;
        for (let i = 0; i < n; i++) { const cyc = 16 + i * 5, k = ((t + i * 6) % cyc) / cyc, dir = i % 2 ? -1 : 1; const x = dir > 0 ? -400 + k * (W + 800) : W + 400 - k * (W + 800); A.tricycle(c, x, 900, 1.05, ['#2f8a5a', '#b8332f', '#2f5f9a'][i], t, dir, { mask: era !== 2018, label: 'TALAVERA TODA' }); }
      },
      lights() { return era === 2022 ? { tint: 'rgba(255,140,80,0.10)' } : era === 2020 ? { tint: 'rgba(90,100,110,0.06)' } : null; },
      spots: { hall: 570, flag: 680, bench: 1255, gazebo: 1500, church: 2395, octagon: 2935 },
    };
  }

  /* ======================================================================
     OCTAGON — inside the merienda place (era-based)
     ====================================================================== */
  function octagon(o) {
    o = o || {}; const era = o.era || 2018, W = 1600, F = 840;
    const warm = era === 2022;
    return {
      w: W, floor: F, name: 'octagon', table: { x: 430, w: 1100, top: 690 },
      build(c) {
        A.wall(c, 0, 60, W, 660, warm ? '#f2cf9c' : '#f0dcb0', { seed: 40 });
        rect(c, 0, 520, W, 200, '#8a5a36'); for (let i = 0; i < W / 40; i++) line(c, i * 40, 520, i * 40, 720, 2, 'rgba(0,0,0,0.2)'); rect(c, 0, 512, W, 12, '#6b4026');
        rect(c, 0, 0, W, 64, '#4a2e1c'); for (let i = 0; i < 6; i++) rect(c, i * 300, 0, 26, 70, '#3a2214');
        A.planks(c, 0, 720, W, 180, '#9a6a44');
        // window to plaza
        const wx = 860, wy = 150, ww = 620, wh = 320;
        rect(c, wx - 14, wy - 14, ww + 28, wh + 28, '#6b4026');
        c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
        A.sky(c, 3000, wy + wh, era === 2022 ? [[0, '#e48a6a'], [1, '#f7d18a']] : era === 2020 ? [[0, '#b9c6ce'], [1, '#e6e4dc']] : [[0, '#79c0ef'], [1, '#e6f3f5']]);
        rect(c, wx + 300, wy + 40, 90, 260, '#d1bf98'); poly(c, [wx + 290, wy + 40, wx + 400, wy + 40, wx + 345, wy - 10], '#a8432f');
        rect(c, wx + 390, wy + 150, 260, 200, '#d8c7a2');
        ell(c, wx + 120, wy + 230, 150, 110, era === 2020 ? '#6f8f66' : '#4f8f48'); ell(c, wx + 540, wy + 260, 120, 90, '#4f8f48');
        rect(c, wx, wy + 270, ww, 60, '#cfc6b4');
        c.restore();
        line(c, wx + ww / 2, wy, wx + ww / 2, wy + wh, 8, '#6b4026'); line(c, wx, wy + wh / 2, wx + ww, wy + wh / 2, 6, '#6b4026');
        text(c, 'OCTAGON', wx + ww / 4, wy + 40, 30, 'rgba(255,255,255,0.35)', { weight: 900 });
        // menu board
        fillRR(c, 70, 150, 380, 300, 6, '#5a3b24'); rect(c, 86, 166, 348, 268, '#24382e');
        text(c, 'MENU', 260, 196, 30, '#f7f2df', { font: 'Georgia, serif' });
        const items = [['Pancit Canton', '45'], ['Lomi Batangas', '60'], ['Siopao Asado', '30'], ['Siomai (4 pcs)', '35'], ['Turon', '15'], ['Halo-Halo Special', '55'], ['Palamig', '15']];
        items.forEach((it, i) => { text(c, it[0], 106, 236 + i * 28, 17, '#f0ead2', { align: 'left', weight: 400, font: 'Georgia, serif' }); text(c, '₱' + it[1], 414, 236 + i * 28, 17, '#f2c94c', { align: 'right', weight: 700 }); });
        // posters
        fillRR(c, 500, 170, 160, 210, 4, '#fff3d6'); ell(c, 580, 260, 50, 56, '#b98ad8'); for (let i = 0; i < 5; i++) ell(c, 556 + i * 12, 236 + (i % 2) * 10, 7, 7, ['#e74c3c', '#f1c40f', '#2ecc71', '#fff', '#e67e22'][i]); rect(c, 540, 300, 80, 30, '#f6f0e4'); text(c, 'HALO-HALO', 580, 352, 20, '#c0392b', { weight: 900 });
        A.clock(c, 760, 220, 34, 30000);
        A.frame(c, 700, 300, 110, 80, (cc, x, y, w, h) => { rect(cc, x, y, w, h, '#c7b08a'); rect(cc, x + 20, y + 30, 70, 40, '#8a6a4a'); text(cc, '1998', x + w / 2, y + 16, 12, '#4a3020'); }, { col: '#4a2e1c' });
        // counter
        rect(c, 40, 610, 340, 200, '#7a4a2a'); rect(c, 30, 596, 360, 20, '#b07a4a'); fillRR(c, 60, 540, 120, 60, 6, 'rgba(230,240,240,0.7)'); for (let i = 0; i < 6; i++) ell(c, 80 + (i % 3) * 40, 570 + Math.floor(i / 3) * 14, 14, 7, ['#e8c26a', '#7a3b1e', '#f4f4f4'][i % 3]);
        fillRR(c, 220, 548, 70, 50, 6, '#c0392b'); fillRR(c, 300, 560, 60, 38, 4, '#ecf0f1');
        if (era === 2020) {
          A.signboard(c, 500, 400, 170, 90, ['1 TAO', 'BAWAT MESA'], '#fff', '#c0392b', { border: '#c0392b', size: 22 });
          A.signboard(c, 1500, 500, 90, 90, ['NO', 'MASK', 'NO', 'ENTRY'], '#c0392b', '#fff', { size: 13 });
          for (let i = 0; i < 3; i++) A.monobloc(c, 1520, 840 - i * 30, .7, '#f1f1ee');
        }
        A.texture(c, 0, 0, W, 900, .04);
      },
      anim(c, t) {
        A.ceilingFan(c, 640, 64, 1, t); A.ceilingFan(c, 1250, 64, 1, t + 1);
        if (era === 2022) beam(c, [860, 150, 1480, 150, 1300, 840, 600, 840], .06, '255,200,150');
        else beam(c, [860, 150, 1480, 150, 1350, 840, 700, 840], .05);
        dust(c, 700, 200, 800, 600, t, 22);
      },
      // everyone at the long table sits on a plastic monobloc (white in 2020; mixed colours otherwise)
      chairFor(a) { const cols = era === 2020 ? ['#efefe9'] : ['#c8372b', '#efefe9', '#2f6fb0', '#3e8e5a', '#efefe9', '#e8b53a']; return { kind: 'monobloc', col: cols[Math.abs(Math.round(a.x / 97)) % cols.length] }; },
      fg(c, t) {
        const T = Object.assign({}, this.table, o.table || {});
        const L = T.x, R = T.x + T.w, top = T.top, back = top - 20;
        // floor shadow + grey legs (far pair first, thinner and darker)
        const sg = c.createLinearGradient(0, F - 10, 0, F + 30); sg.addColorStop(0, 'rgba(0,0,0,0.28)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = sg; c.beginPath(); c.ellipse((L + R) / 2, F + 6, T.w * .56, 22, 0, 0, Math.PI * 2); c.fill();
        [[L + 52, F - 14, '#5f6367', 6], [R - 52, F - 14, '#5f6367', 6], [L + 34, F, '#7d8186', 9], [R - 34, F, '#7d8186', 9]].forEach(([x, y, col, w]) => {
          line(c, x, top + 20, x, y, w, col); line(c, x - 1.5, top + 24, x - 1.5, y - 4, 1.5, 'rgba(255,255,255,0.25)'); ell(c, x, y, w + 3, 2.5, '#2a2c30');
        });
        // plain grey tabletop in perspective (far edge shorter), a thick front edge, soft light
        const gT = c.createLinearGradient(0, back, 0, top); gT.addColorStop(0, '#b9bcbf'); gT.addColorStop(1, '#9fa3a7');
        c.beginPath(); c.moveTo(L + 16, back); c.lineTo(R - 16, back); c.lineTo(R + 6, top); c.lineTo(L - 6, top); c.closePath(); c.fillStyle = gT; c.fill();
        c.strokeStyle = 'rgba(40,44,48,0.55)'; c.lineWidth = 1.6; c.stroke();
        const sh = c.createLinearGradient(L, 0, R, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.62, 'rgba(255,255,255,0.16)'); sh.addColorStop(.8, 'rgba(255,255,255,0)');
        c.fillStyle = sh; c.beginPath(); c.moveTo(L + 16, back); c.lineTo(R - 16, back); c.lineTo(R + 6, top); c.lineTo(L - 6, top); c.closePath(); c.fill();
        const gE = c.createLinearGradient(0, top, 0, top + 18); gE.addColorStop(0, '#8d9195'); gE.addColorStop(1, '#6f7377');
        c.fillStyle = gE; c.fillRect(L - 6, top, T.w + 12, 18); c.strokeStyle = 'rgba(30,33,36,0.6)'; c.lineWidth = 1.6; c.strokeRect(L - 6, top, T.w + 12, 18);
        line(c, L - 4, top + 1.5, R + 4, top + 1.5, 1.5, 'rgba(255,255,255,0.45)');
        // apron under the top, in shadow
        c.fillStyle = '#5d6165'; c.fillRect(L + 18, top + 18, T.w - 36, 10);
        c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(L + 18, top + 28, T.w - 36, 4);
        // food sits on the top
        (o.food || []).forEach(f => food(c, f.k, f.x, top - 2, t));
        if (era === 2020 && o.dividers) o.dividers.forEach(x => { c.fillStyle = 'rgba(210,235,255,0.25)'; c.fillRect(x - 4, top - 190, 8, 200); c.fillRect(x - 70, top - 190, 140, 6); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.strokeRect(x - 70, top - 190, 140, 190); });
      },
      lights() { return era === 2022 ? { tint: 'rgba(255,140,70,0.12)' } : era === 2020 ? { tint: 'rgba(70,90,110,0.10)' } : { tint: 'rgba(255,200,120,0.05)' }; },
    };
  }
  function food(c, k, x, y, t) {
    ell(c, x, y + 8, 40, 10, '#e9e6de'); ell(c, x, y + 4, 36, 8, '#f9f7f2');
    const P = { pancit: ['pancit_bilao', 1], siopao: ['siopao', 1], turon: ['turon', 1.2], drink: ['juice_zesta', 1.1] }[k];
    if (P && typeof Props !== 'undefined') { if (k === 'siopao') Props.draw(c, 'siopao', x - 14, y + 6, P[1]); Props.draw(c, P[0], x + (k === 'siopao' ? 14 : 0), y + 6, P[1]); return; }
    if (k === 'pancit') { for (let i = 0; i < 8; i++) { c.strokeStyle = i % 2 ? '#d6a24a' : '#c48a35'; c.lineWidth = 3; c.beginPath(); c.arc(x - 14 + i * 4, y - 2, 10, Math.PI, 0); c.stroke(); } ell(c, x - 8, y - 6, 4, 3, '#3a8a3a'); ell(c, x + 10, y - 4, 5, 3, '#e67e22'); }
    if (k === 'halo') { poly(c, [x - 20, y - 50, x + 20, y - 50, x + 14, y + 4, x - 14, y + 4], 'rgba(230,240,245,0.75)'); rect(c, x - 16, y - 18, 32, 20, '#c88ad8'); rect(c, x - 17, y - 30, 34, 12, '#f2efe4'); ell(c, x, y - 52, 20, 12, '#f4f1ea'); ell(c, x - 4, y - 60, 9, 7, '#9b59b6'); ell(c, x + 8, y - 58, 7, 5, '#f1c40f'); line(c, x + 12, y - 70, x + 20, y - 40, 3, '#e74c3c'); }
    if (k === 'siopao') { ell(c, x - 12, y - 8, 16, 13, '#fbf6ea'); ell(c, x + 12, y - 8, 16, 13, '#fbf6ea'); ell(c, x - 12, y - 16, 4, 2, '#e5d9c0'); }
    if (k === 'turon') { for (let i = 0; i < 3; i++) { c.save(); c.translate(x - 16 + i * 16, y - 6); c.rotate(-.4); fillRR(c, -5, -18, 12, 36, 5, '#c98a3a'); c.restore(); } }
    if (k === 'drink') { fillRR(c, x - 12, y - 46, 24, 50, 5, 'rgba(220,240,250,0.7)'); rect(c, x - 11, y - 30, 22, 32, '#c0392b'); line(c, x + 4, y - 58, x, y - 30, 3, '#f1f1f1'); }
    if (k === 'empty') { ell(c, x + 6, y - 2, 6, 3, 'rgba(200,170,90,0.6)'); line(c, x - 20, y - 4, x + 20, y + 2, 3, '#ccc'); }
    if (k === 'lomi') { ell(c, x, y - 4, 30, 9, '#d8b46a'); ell(c, x - 6, y - 6, 6, 3, '#6b3d1e'); ell(c, x + 10, y - 6, 4, 3, '#3a8a3a'); ell(c, x, y - 2, 5, 4, '#f6e0a0'); }
  }

  /* ======================================================================
     SCHOOL CORRIDOR (era)
     ====================================================================== */
  function corridor(o) {
    o = o || {}; const era = o.era || 2018, W = 2600, F = 828;
    const sec = era === 2018 ? '8-SAMPAGUITA' : '12-STEM A';
    return {
      w: W, floor: F, name: 'corridor',
      build(c) {
        A.wall(c, 0, 80, W, 450, era === 2018 ? '#efe2bf' : '#ece4cf', { seed: 50, stains: 8 });
        A.wall(c, 0, 530, W, 210, era === 2018 ? '#4f8a5b' : '#4b7d62', { seed: 51, stains: 5 }); rect(c, 0, 524, W, 12, '#3b6b45');
        rect(c, 0, 0, W, 84, '#d7cdb2'); for (let i = 0; i < W / 200; i++) rect(c, i * 200, 0, 16, 84, '#c4b998'); rect(c, 0, 76, W, 10, '#b9ad8c');
        rect(c, 0, 740, W, 160, '#a95b48'); A.texture(c, 0, 740, W, 160, .18); c.fillStyle = lg(c, 0, 740, 0, 900, [[0, 'rgba(0,0,0,0.25)'], [1, 'rgba(255,255,255,0.05)']]); c.fillRect(0, 740, W, 160);
        rect(c, 0, 734, W, 10, '#3b6b45');
        // doors with section signs
        [[300, era === 2018 ? '8-ILANG-ILANG' : '12-ABM A'], [1300, sec], [2300, era === 2018 ? '8-ROSAL' : '12-HUMSS A']].forEach(([x, name]) => {
          A.door(c, x - 70, 740, 140, 330, '#2f6b45', { frame: '#24543a' });
          fillRR(c, x - 110, 330, 220, 44, 4, '#f7f3e6'); rr(c, x - 110, 330, 220, 44, 4); c.strokeStyle = '#24543a'; c.lineWidth = 3; c.stroke(); text(c, name, x, 353, 22, '#24543a', { weight: 900 });
        });
        // windows
        [560, 820, 1560, 1820, 2060].forEach(x => A.jalousie(c, x, 230, 170, 180, (cc, a, b, w, h) => { rect(cc, a, b, w, h, '#3d4a42'); for (let i = 0; i < 4; i++) rect(cc, a + 10 + i * 40, b + h * .5, 24, h * .5, '#6b5a48'); }, { frame: '#e8e0cc', grillCol: 'rgba(30,60,40,0.8)' }));
        // bulletin boards
        [[1000, 'ANUNSYO'], [1980, era === 2018 ? 'INTRAMURALS 2018' : 'BALIK-ESKWELA']].forEach(([x, title], k) => {
          rect(c, x - 140, 440, 280, 200, '#7a5a3a'); rect(c, x - 130, 450, 260, 180, '#c79a6a'); A.texture(c, x - 130, 450, 260, 180, .2);
          text(c, title, x, 470, 18, '#fff', { weight: 900 });
          const r = U.rng(k + 3); for (let i = 0; i < 6; i++) { const px = x - 120 + (i % 3) * 82, py = 490 + Math.floor(i / 3) * 70; c.save(); c.translate(px + 35, py + 28); c.rotate((r() - .5) * .1); rect(c, -35, -28, 70, 56, ['#fff', '#ffe9a8', '#cfe8ff', '#ffd6e0'][i % 4]); for (let l = 0; l < 4; l++) rect(c, -28, -18 + l * 11, 56 - (l % 2) * 14, 3, 'rgba(0,0,0,0.25)'); ell(c, 0, -26, 4, 4, '#d33'); c.restore(); }
        });
        // posters & bins
        A.signboard(c, 1380, 140, 230, 60, era === 2018 ? ['CLEAN AS YOU GO'] : ['WELCOME BACK, STUDENTS!'], era === 2018 ? '#2e86c1' : '#f07c2a', '#fff', { size: 20 });
        A.signboard(c, 380, 140, 220, 60, era === 2018 ? ['BAWAL MAGKALAT'] : ['WEAR YOUR MASK'], '#c0392b', '#fff', { size: 20 });
        if (era === 2022) { A.signboard(c, 2150, 140, 260, 60, ['KEEP 1 METER DISTANCE'], '#1f9a8a', '#fff', { size: 18 }); fillRR(c, 2440, 560, 90, 170, 6, '#cfd8dc'); rect(c, 2460, 600, 50, 30, '#2b7bd1'); text(c, 'HANDWASHING', 2485, 580, 10, '#333'); rect(c, 2470, 640, 30, 8, '#999'); }
        [[700, '#2e7d32', 'NABUBULOK'], [760, '#1565c0', 'DI-NABUBULOK']].forEach(([x, col, l]) => { fillRR(c, x, 650, 54, 84, 5, col); text(c, l, x + 27, 690, 7, '#fff'); });
        A.plant(c, 160, 740, .7, { col: '#3f8a46' }); A.plant(c, 1650, 740, .7, { col: '#3f8a46', flowers: '#e74c3c' }); A.plant(c, 2520, 740, .6, { col: '#3f8a46' });
        // fluorescent tubes
        for (let i = 0; i < 6; i++) fillRR(c, 150 + i * 440, 92, 180, 12, 5, '#f8f8f4');
        if (era === 2018) for (let i = 0; i < 6; i++) beam(c, [-200 + i * 480, 900, -40 + i * 480, 900, 300 + i * 480, 80, 140 + i * 480, 80], .05);
        A.texture(c, 0, 0, W, 900, .04);
      },
      anim(c, t) { dust(c, 0, 120, W, 600, t, 50); },
      fg(c, t, cam) {
        // columns in foreground (parallax)
        const par = 1.25, cx = cam ? cam.cx : 800;
        [200, 1100, 2000, 2900].forEach(x => { const px = x + (x - cx) * (par - 1); rect(c, px - 45, 0, 90, 900, '#cdbf9a'); rect(c, px - 45, 0, 18, 900, '#b8aa84'); rect(c, px + 30, 0, 15, 900, '#ddd0ad'); rect(c, px - 45, 620, 90, 280, '#4f8a5b'); rect(c, px - 45, 612, 90, 10, '#3b6b45'); });
      },
      lights() { return era === 2022 ? { tint: 'rgba(120,140,150,0.06)' } : { tint: 'rgba(255,220,160,0.05)' }; },
      spots: { door1: 300, door2: 1300, door3: 2300, board1: 1000, board2: 1980, wash: 2485 },
    };
  }

  /* ======================================================================
     CLASSROOM (era)
     ====================================================================== */
  function classroom(o) {
    o = o || {}; const era = o.era || 2018, W = 1600, F = 846;
    const chairs = o.chairs || [];
    function armchair(c, x, ground, s, back, empty) {
      c.save(); c.translate(x, ground); c.scale(-s, s); // facing left
      if (back) { rect(c, -50, -112, 100, 10, '#8a5d3b'); rect(c, -46, -102, 8, 102, '#3a3a3e'); rect(c, 38, -102, 8, 102, '#3a3a3e'); fillRR(c, -60, -260, 18, 160, 4, '#8a5d3b'); rect(c, -56, -150, 8, 50, '#3a3a3e'); }
      else { fillRR(c, 0, -170, 100, 14, 4, '#9b6b45'); rect(c, 46, -156, 8, 46, '#3a3a3e'); }
      if (empty && back) { line(c, -30, -130, 30, -90, 5, '#e33', 'butt'); line(c, 30, -130, -30, -90, 5, '#e33', 'butt'); }
      c.restore();
    }
    return {
      w: W, floor: F, name: 'classroom', chairs,
      build(c) {
        A.wall(c, 0, 50, W, 520, era === 2018 ? '#f0e6c8' : '#efe8d6', { seed: 60 });
        A.wall(c, 0, 570, W, 170, '#5a8f63', { seed: 61 }); rect(c, 0, 564, W, 10, '#3b6b45');
        rect(c, 0, 0, W, 54, '#d9cfb4'); rect(c, 0, 740, W, 160, '#b3624c'); A.texture(c, 0, 740, W, 160, .15); c.fillStyle = lg(c, 0, 740, 0, 900, [[0, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, 740, W, 160);
        // blackboard
        rect(c, 70, 190, 560, 300, '#6b4a2e'); rect(c, 84, 204, 532, 272, '#2f4a3a'); A.texture(c, 84, 204, 532, 272, .2); rect(c, 80, 476, 540, 12, '#7d5638');
        const chalk = 'rgba(245,245,235,0.9)';
        if (era === 2018) {
          text(c, 'Hulyo 16, 2018', 590, 226, 18, chalk, { align: 'right', weight: 400, font: 'Comic Sans MS, cursive' });
          text(c, 'ARALING PANLIPUNAN 8', 110, 262, 26, chalk, { align: 'left', font: 'Comic Sans MS, cursive' });
          text(c, 'BAYANIHAN', 350, 330, 46, chalk, { font: 'Comic Sans MS, cursive' });
          text(c, '— diwa ng pagtutulungan', 350, 380, 22, chalk, { weight: 400, font: 'Comic Sans MS, cursive' });
          text(c, 'Absent: wala ✓', 110, 450, 16, chalk, { align: 'left', weight: 400, font: 'Comic Sans MS, cursive' });
        } else {
          text(c, 'Agosto 22, 2022', 590, 226, 18, chalk, { align: 'right', weight: 400, font: 'Comic Sans MS, cursive' });
          text(c, 'WELCOME BACK,', 350, 300, 36, chalk, { font: 'Comic Sans MS, cursive' });
          text(c, 'GRADE 12!', 350, 350, 40, chalk, { font: 'Comic Sans MS, cursive' });
          text(c, 'Mask on · 1m apart · Sanitize', 350, 420, 18, chalk, { weight: 400, font: 'Comic Sans MS, cursive' });
        }
        // above board: flag + posters
        A.flag(c, 60, 180, 0, 1.2, .55);
        fillRR(c, 220, 80, 260, 90, 4, '#fff8e6'); text(c, 'PANATANG MAKABAYAN', 350, 100, 14, '#8a2a2a'); for (let i = 0; i < 4; i++) rect(c, 240, 116 + i * 12, 220 - (i % 2) * 40, 4, 'rgba(0,0,0,0.25)');
        A.clock(c, 560, 120, 30, 33000);
        // teacher table
        rect(c, 180, 640, 330, 16, '#8a5d3b'); rect(c, 190, 656, 310, 90, '#7a5234'); rect(c, 200, 746, 12, 100, '#5d3d26'); rect(c, 478, 746, 12, 100, '#5d3d26');
        for (let i = 0; i < 3; i++) fillRR(c, 220 + i * 10, 620 - i * 8, 90, 10, 2, ['#f4f4ee', '#e8eef7', '#f7e9d4'][i]);
        if (era === 2022) { fillRR(c, 430, 584, 26, 56, 4, '#e8f2f8'); rect(c, 430, 600, 26, 20, '#2b7bd1'); }
        else { fillRR(c, 420, 600, 40, 40, 6, '#e8c26a'); A.plant(c, 380, 640, .35, { col: '#3f8a46', flowers: '#f39c12' }); }
        // windows on back wall
        [700, 1000, 1300].forEach(x => A.jalousie(c, x, 170, 240, 270, (cc, a, b, w, h) => outsideDay(cc, a, b, w, h, { overcast: false }), { frame: '#e8e0cc', grillCol: 'rgba(30,60,40,0.7)' }));
        // class chart & posters
        fillRR(c, 1360, 470, 190, 90, 4, '#fff'); text(c, era === 2018 ? '8-SAMPAGUITA' : '12-STEM A', 1455, 490, 16, '#2e7d32'); for (let i = 0; i < 4; i++) rect(c, 1375, 506 + i * 12, 160, 3, 'rgba(0,0,0,0.2)');
        if (era === 2022) { A.signboard(c, 700, 470, 200, 70, ['KEEP YOUR', 'MASK ON'], '#1f9a8a', '#fff', { size: 18 }); A.signboard(c, 1060, 470, 220, 70, ['1 METER', 'DISTANCE'], '#f07c2a', '#fff', { size: 18 }); }
        else { fillRR(c, 720, 470, 170, 80, 4, '#ffd6e0'); text(c, 'Bawal ang Bully!', 805, 510, 18, '#c0392b'); }
        // back chair rows (static)
        chairs.forEach(ch => armchair(c, ch.x, ch.ground || F, ch.s || 1, true, ch.empty));
        A.texture(c, 0, 0, W, 900, .04);
      },
      anim(c, t) {
        A.wallFan(c, 660, 120, 1, t); A.wallFan(c, 1560, 120, 1, t + 2);
        if (era === 2018) [700, 1000, 1300].forEach(x => beam(c, [x, 170, x + 240, 170, x + 340, 840, x + 60, 840], .05));
        else [700, 1000, 1300].forEach(x => beam(c, [x, 170, x + 240, 170, x + 340, 840, x + 60, 840], .03));
        dust(c, 650, 200, 900, 600, t, 26);
      },
      fg(c, t) { chairs.forEach(ch => armchair(c, ch.x, ch.ground || F, ch.s || 1, false, ch.empty)); },
      lights() { return era === 2022 ? { tint: 'rgba(110,130,140,0.07)' } : { tint: 'rgba(255,210,150,0.05)' }; },
    };
  }

  /* ======================================================================
     COVERED COURT — dance practice, 2018 golden afternoon
     ====================================================================== */
  function court(o) {
    const W = 1600, F = 846;
    return {
      w: W, floor: F, name: 'court',
      back(c, t) {
        A.sky(c, W, 800, [[0, '#7fb3d9'], [.55, '#f3c98a'], [1, '#f7e2b0']]);
        for (let i = 0; i < 4; i++) A.cloud(c, ((i * 520 + t * 7) % 2000) - 200, 200 + (i % 2) * 70, 1, '#fde6c4', .8);
        ell(c, 1250, 520, 60, 60, '#fff1c4'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, 1250, 520, 0, 520, [[0, 'rgba(255,200,120,0.6)'], [1, 'rgba(255,200,120,0)']]); c.fillRect(0, 0, W, 900); c.restore();
      },
      build(c) {
        A.mountains(c, W, 600, '#a88f9a', 4, 50);
        // school building far
        rect(c, 80, 470, 900, 200, '#efe2bf'); rect(c, 80, 560, 900, 10, '#4f8a5b'); for (let i = 0; i < 12; i++) { rect(c, 110 + i * 72, 490, 40, 50, '#5a7f73'); rect(c, 110 + i * 72, 590, 40, 60, '#5a7f73'); } poly(c, [60, 470, 1000, 470, 980, 440, 80, 440], '#a8432f');
        rect(c, 0, 640, W, 120, '#7fa85a');
        // court floor
        rect(c, 0, 740, W, 160, '#3f7d5c'); c.fillStyle = lg(c, 0, 740, 0, 900, [[0, 'rgba(255,220,160,0.25)'], [1, 'rgba(0,0,0,0.2)']]); c.fillRect(0, 740, W, 160);
        line(c, 0, 790, W, 790, 4, 'rgba(255,255,255,0.7)'); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 4; c.beginPath(); c.ellipse(800, 830, 160, 30, 0, 0, TAU); c.stroke(); line(c, 800, 740, 800, 900, 4, 'rgba(255,255,255,0.7)');
        rect(c, 0, 740, W, 6, '#2e5c43');
        // stage
        rect(c, 1240, 620, 360, 130, '#7a4a2a'); rect(c, 1240, 610, 360, 14, '#9a6a44'); for (let i = 0; i < 4; i++) rect(c, 1200 - i * 0, 750 - i * 32, 40, 32, '#8a5a36');
        fillRR(c, 1270, 470, 300, 110, 4, '#1d3f8a'); text(c, 'INTRAMURALS 2018', 1420, 505, 26, '#f2c94c', { weight: 900 }); text(c, 'Isang Paaralan, Isang Puso', 1420, 545, 17, '#fff', { weight: 700 });
        for (let i = 0; i < 12; i++) poly(c, [1250 + i * 30, 440, 1280 + i * 30, 440, 1265 + i * 30, 462], ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71'][i % 4]);
        line(c, 1250, 440, 1610, 440, 2, '#444');
        // bench with bags
        rect(c, 60, 720, 360, 14, '#8a5d3b'); rect(c, 70, 734, 10, 60, '#5d3d26'); rect(c, 400, 734, 10, 60, '#5d3d26');
        [['#2c3e50', 90], ['#c0392b', 160], ['#8e44ad', 230], ['#16a085', 300], ['#e67e22', 360]].forEach(([col, x]) => { fillRR(c, x, 666, 52, 56, 10, col); rect(c, x + 10, 680, 32, 4, 'rgba(255,255,255,0.4)'); });
        fillRR(c, 460, 690, 40, 40, 6, '#3498db'); fillRR(c, 510, 700, 26, 30, 5, '#e74c3c');
        // columns + trusses
        [40, 800, 1560].forEach(x => { rect(c, x - 16, 120, 32, 640, '#3d5a7a'); rect(c, x - 16, 120, 8, 640, '#4d6d90'); });
        rect(c, 0, 0, W, 60, '#6f7f8a'); for (let i = 0; i < W / 18; i++) line(c, i * 18, 0, i * 18, 60, 2, 'rgba(0,0,0,0.18)');
        c.strokeStyle = '#2d4058'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 130); c.lineTo(W, 130); c.stroke(); c.beginPath(); c.moveTo(0, 60); c.lineTo(W, 60); c.stroke();
        c.lineWidth = 5; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(i * 100, 60); c.lineTo(i * 100 + 50, 130); c.lineTo(i * 100 + 100, 60); c.stroke(); }
        A.texture(c, 0, 0, W, 900, .035);
      },
      anim(c, t) {
        A.tree(c, 1060, 700, .8, t, { col: '#5a8a3a', seed: 70 }); A.tree(c, 1480, 690, .7, t, { col: '#5a8a3a', seed: 71 });
        for (let i = 0; i < 3; i++) A.bird(c, ((t * 30 + i * 500) % 1800) - 100, 250 + i * 40, 1, t + i);
        // speaker bouncing to the beat
        const b = Math.abs(Math.sin(t * Math.PI * 122 / 60)) * (this.music ? 1 : 0);
        fillRR(c, 560, 640, 80, 110, 8, '#222'); ell(c, 600, 680, 26 + b * 2, 26 + b * 2, '#444'); ell(c, 600, 680, 10, 10, '#666'); ell(c, 600, 728, 10, 10, '#555');
        beam(c, [1250, 520, 1290, 520, 700, 900, 300, 900], .07, '255,210,150'); beam(c, [1250, 520, 1270, 520, 1100, 900, 900, 900], .05, '255,210,150');
        dust(c, 200, 200, 1300, 640, t, 40, '255,225,170');
      },
      fg(c, t) { },
      lights() { return { tint: 'rgba(255,170,80,0.08)' }; },
    };
  }

  /* ======================================================================
     SCHOOL GATE 2022 — health screening
     ====================================================================== */
  function gate(o) {
    const W = 2600, F = 836;
    return {
      w: W, floor: F, name: 'gate',
      back(c, t) {
        A.sky(c, W, 800, [[0, '#86bde6'], [1, '#e4eef0']]);
        for (let i = 0; i < 6; i++) A.cloud(c, ((i * 520 + t * 9) % (W + 400)) - 200, 100 + (i % 3) * 55, 1.1, '#ffffff', .9);
      },
      build(c) {
        A.mountains(c, W, 520, '#9bb3c4', 9, 60);
        // school buildings beyond the wall
        rect(c, 1500, 330, 1100, 300, '#ece4cf'); rect(c, 1500, 470, 1100, 10, '#4b7d62'); for (let i = 0; i < 15; i++) { rect(c, 1530 + i * 70, 360, 40, 70, '#5a7f73'); rect(c, 1530 + i * 70, 500, 40, 80, '#5a7f73'); } poly(c, [1480, 330, 2620, 330, 2600, 290, 1500, 290], '#a8432f');
        rect(c, 0, 560, W, 100, '#7fa85a');
        // perimeter wall
        A.wall(c, 0, 520, 1560, 230, '#e8dcc0', { seed: 80 }); rect(c, 0, 512, 1560, 14, '#4b7d62');
        A.wall(c, 2240, 520, 360, 230, '#e8dcc0', { seed: 81 }); rect(c, 2240, 512, 360, 14, '#4b7d62');
        // tarpaulin
        rect(c, 120, 545, 760, 170, '#f7f7f2'); rect(c, 120, 545, 760, 46, '#1f6f5a'); text(c, 'WELCOME BACK, STUDENTS!', 500, 569, 30, '#fff', { weight: 900 });
        text(c, 'Ligtas na Balik-Eskwela · S.Y. 2022–2023', 500, 618, 22, '#1f6f5a', { weight: 800 }); text(c, 'Mask · Hugas-kamay · Distansya · Bakuna', 500, 654, 18, '#c0392b', { weight: 700 }); for (let i = 0; i < 4; i++) ell(c, 210 + i * 190, 690, 14, 14, ['#3498db', '#2ecc71', '#f1c40f', '#e74c3c'][i]);
        // gate arch
        rect(c, 1560, 380, 70, 380, '#d9cdb0'); rect(c, 2170, 380, 70, 380, '#d9cdb0'); rect(c, 1550, 370, 90, 20, '#c4b590'); rect(c, 2160, 370, 90, 20, '#c4b590');
        c.fillStyle = '#1f5f45'; c.beginPath(); c.moveTo(1560, 420); c.quadraticCurveTo(1900, 300, 2240, 420); c.lineTo(2240, 470); c.quadraticCurveTo(1900, 350, 1560, 470); c.closePath(); c.fill();
        text(c, 'TALAVERA NATIONAL HIGH SCHOOL', 1900, 392, 26, '#f2c94c', { weight: 900 });
        for (let i = 0; i < 6; i++) line(c, 1640 + i * 16, 520, 1640 + i * 16, 760, 5, '#2b2f33'); for (let i = 0; i < 6; i++) line(c, 2080 + i * 16, 520, 2080 + i * 16, 760, 5, '#2b2f33');
        // ground
        rect(c, 0, 750, W, 150, '#b9b3a6'); A.texture(c, 0, 750, W, 150, .12); rect(c, 0, 744, W, 8, '#d8d2c4');
        [400, 560, 720, 880, 1040].forEach(x => { c.save(); c.translate(x, 812); c.scale(1, .3); ell(c, 0, 0, 40, 40, '#f3c623'); ell(c, 0, 0, 30, 30, '#b9b3a6'); c.restore(); });
        // health screening tent
        rect(c, 1150, 560, 8, 190, '#ccc'); rect(c, 1500, 560, 8, 190, '#ccc'); poly(c, [1130, 560, 1530, 560, 1500, 500, 1160, 500], '#1f9a8a');
        A.signboard(c, 1190, 512, 280, 36, ['HEALTH SCREENING'], '#fff', '#1f9a8a', { size: 20 });
        rect(c, 1200, 680, 220, 14, '#ddd'); rect(c, 1210, 694, 8, 60, '#999'); rect(c, 1402, 694, 8, 60, '#999'); fillRR(c, 1230, 664, 90, 18, 2, '#f7f7f2'); fillRR(c, 1350, 640, 22, 42, 4, '#e8f2f8'); rect(c, 1350, 654, 22, 16, '#2b7bd1');
        fillRR(c, 1450, 800, 100, 26, 4, '#3a6fd8'); text(c, 'FOOT BATH', 1500, 814, 10, '#fff');
        A.signboard(c, 1050, 600, 90, 110, ['NO', 'MASK', 'NO', 'ENTRY'], '#c0392b', '#fff', { posts: 40, size: 14 });
        A.texture(c, 0, 0, W, 900, .03);
      },
      anim(c, t) {
        A.flag(c, 1900, 520, 260, t, .8);
        A.tree(c, 900, 520, .9, t, { col: '#4a8a42', seed: 90 }); A.tree(c, 2450, 520, 1, t, { col: '#4a8a42', seed: 91 });
      },
      fg(c, t) { const cyc = 18, k = (t % cyc) / cyc; A.tricycle(c, -400 + k * (W + 800), 900, 1.05, '#2f5f9a', t, 1, { mask: true, label: 'TALAVERA TODA' }); },
      lights() { return { tint: 'rgba(120,150,170,0.05)' }; },
      spots: { guard: 1300, gate: 1900 },
    };
  }

  /* ======================================================================
     RICE FIELDS AT DUSK — ending
     ====================================================================== */
  function rice(o) {
    const W = 1800, F = 840;
    return {
      w: W, floor: F, name: 'rice',
      back(c, t) {
        A.sky(c, W, 700, [[0, '#2c2f5e'], [.35, '#8a5a8a'], [.65, '#ef8c63'], [1, '#ffd08a']]);
        for (let i = 0; i < 5; i++) A.cloud(c, ((i * 460 + t * 5) % (W + 400)) - 200, 140 + (i % 3) * 60, 1.3, '#f6a68a', .5);
        ell(c, 1180, 520, 64, 64, '#fff0c0'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, 1180, 520, 0, 700, [[0, 'rgba(255,180,110,0.6)'], [1, 'rgba(255,180,110,0)']]); c.fillRect(0, 0, W, 900); c.restore();
      },
      build(c) {
        A.mountains(c, W, 520, '#6a4a6e', 11, 90); A.mountains(c, W, 560, '#4e3a5c', 13, 50);
        for (let i = 0; i < 40; i++) A.bush(c, i * 50, 585, .9, '#3b3348');
        // paddies
        let y = 580; let k = 0;
        while (y < 790) { const h = 12 + k * 7; c.fillStyle = k % 2 ? lg(c, 0, y, 0, y + h, [[0, '#f5b47a'], [1, '#d88a6a']]) : '#5e7a3a'; c.fillRect(0, y, W, h); if (k % 2 === 0) for (let i = 0; i < W / 8; i++) line(c, i * 8 + (k % 3), y + h, i * 8 + 2, y + 2, 1.5, 'rgba(140,170,80,0.7)'); line(c, 0, y, W, y, 2, 'rgba(60,40,40,0.3)'); y += h; k++; }
        // nipa hut
        rect(c, 300, 540, 90, 50, '#8a6a44'); poly(c, [280, 545, 410, 545, 345, 495], '#a8884a'); rect(c, 300, 590, 6, 20, '#5a4030'); rect(c, 384, 590, 6, 20, '#5a4030');
        // poles receding
        [[200, 180], [700, 130], [1000, 100], [1500, 160]].forEach(([x, h]) => { rect(c, x - 3, 600 - h, 6, h, '#3b2e3a'); rect(c, x - 18, 600 - h + 8, 36, 4, '#3b2e3a'); });
        A.wires(c, [[0, 430], [200, 428], [700, 476], [1000, 506], [1500, 446], [1800, 440]], 20, 'rgba(40,30,40,0.6)', 1.5);
        // farm road
        rect(c, 0, 790, W, 110, '#a88a6a'); A.texture(c, 0, 790, W, 110, .18); rect(c, 0, 786, W, 6, '#7a6a4a');
        c.fillStyle = lg(c, 0, 790, 0, 900, [[0, 'rgba(255,170,100,0.15)'], [1, 'rgba(40,20,40,0.35)']]); c.fillRect(0, 790, W, 110);
      },
      anim(c, t) {
        // shimmer
        for (let i = 0; i < 30; i++) { const x = (i * 61 + t * 8) % W, yy = 600 + (i * 37) % 180; c.fillStyle = `rgba(255,230,180,${.15 + .15 * Math.sin(t * 3 + i)})`; c.fillRect(x, yy, 18, 2); }
        // foreground rice stalks
        for (let i = 0; i < 90; i++) { const x = i * 20 + (i % 3) * 4, sw = Math.sin(t * 1.4 + i * .3) * 6; c.strokeStyle = i % 2 ? '#4f6a2e' : '#6a8a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 800); c.quadraticCurveTo(x + sw * .5, 760, x + sw, 730 + (i % 4) * 8); c.stroke(); }
        // egrets
        for (let i = 0; i < 4; i++) { const x = ((t * 22 + i * 380) % (W + 300)) - 150, y = 300 + i * 30 + Math.sin(t + i) * 8; const f = Math.sin(t * 5 + i) * 7; c.strokeStyle = '#f7efe6'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 16, y - f); c.quadraticCurveTo(x - 6, y - 6, x, y); c.quadraticCurveTo(x + 6, y - 6, x + 16, y - f); c.stroke(); }
        // fireflies
        for (let i = 0; i < 16; i++) { const x = (i * 113 + Math.sin(t * .5 + i) * 40) % W, y = 640 + (i * 29) % 140 + Math.sin(t + i) * 10, a = .5 + .5 * Math.sin(t * 3 + i * 2); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(230,255,140,${a * .8})`; c.beginPath(); c.arc(x, y, 2.5, 0, TAU); c.fill(); c.restore(); }
      },
      fg(c, t) { },
      lights() { return { tint: 'rgba(255,120,80,0.08)' }; },
    };
  }

  function black() { return { w: 1600, floor: 840, name: 'black', build(c) { rect(c, 0, 0, 1600, 900, '#000'); }, anim() { }, fg() { }, lights() { return null; } }; }

  return { house, street, store, plaza, octagon, corridor, classroom, court, gate, rice, black, food };
})();
