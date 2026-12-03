'use strict';
/* ==========================================================================
   PROPS — the individual asset library.
   Every reusable object in the world is its own named asset, grouped by
   category (vehicles/, products/, stores/, environment/, ui/), drawn once into
   an offscreen canvas and reused wherever it appears. Each can be positioned,
   scaled, layered and animated on its own.
   tools/export_assets.js writes every asset to assets/<category>/<name>.png;
   when those PNGs are present the game loads and uses them, and falls back to
   drawing the asset itself if a file is missing.
   Units: 1 px = 1/230 m (the same scale as the characters), origin at the
   asset's ground contact point (bottom centre), facing right.
   ========================================================================== */
const Props = (() => {
  const { shade, rgba, rr, fillRR, rect, ell, poly, line } = A;
  const TAU = Math.PI * 2;
  const REG = {};          // name -> { cat, w, h, ox, oy, draw(c, v) , variants }
  const CACHE = {};        // name|variant|scale -> canvas
  const PNG = {};          // name|variant -> Image (from assets/)
  const INK = '#23201f';
  let FLIP = 1; // set to -1 while drawing a mirrored (left-facing) asset so its lettering still reads correctly
  // readable label colour for a given background, and auto-fit to a max width
  function ink(bg) { const h = String(bg).replace('#', ''); if (h.length < 6) return '#fff'; const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return (r * .299 + g * .587 + b * .114) > 160 ? '#1d2230' : '#fff'; }
  function text(c, s, x, y, size, col, o) {
    if (o && o.max) { c.font = `${o.weight || 700} ${size}px ${o.font || 'Arial, Helvetica, sans-serif'}`; const w = c.measureText(s).width; if (w > o.max) size *= o.max / w; }
    return text0(c, s, x, y, size, col, o);
  }
  function text0(c, s, x, y, size, col, o) { if (FLIP === 1) return A.text(c, s, x, y, size, col, o); c.save(); c.translate(x, y); c.scale(-1, 1); A.text(c, s, 0, 0, size, col, Object.assign({}, o, o && o.align === 'left' ? { align: 'right' } : o && o.align === 'right' ? { align: 'left' } : {})); c.restore(); }
  function strokeText(c, s, x, y) { if (FLIP === 1) return c.strokeText(s, x, y); c.save(); c.translate(x, y); c.scale(-1, 1); c.strokeText(s, 0, 0); c.restore(); }
  function reg(name, cat, w, h, draw, o) { REG[name] = Object.assign({ name, cat, w, h, ox: w / 2, oy: h, draw, variants: [0] }, o || {}); }

  /* ---------------- shared drawing helpers ---------------- */
  function stroke(c, w, col) { c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = w || 2.4; c.strokeStyle = col || INK; c.stroke(); }
  function path(c, pts, close) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); if (close !== false) c.closePath(); }
  function grad(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function chrome(c, x0, y0, x1, y1) { return grad(c, x0, y0, x1, y1, [[0, '#f4f6f8'], [.35, '#9aa3ab'], [.55, '#e9edf0'], [.8, '#7d858c'], [1, '#d8dde1']]); }
  function shadowUnder(c, w, h, a) { const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, `rgba(0,0,0,${a || .38})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.scale(1, h / w); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore(); }
  // a tyre + rim; spin turns the spokes
  function wheel(c, x, y, r, spin, o) {
    o = o || {};
    c.save(); c.translate(x, y);
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#1b1b1e'; c.fill(); stroke(c, 2.4, '#0c0c0e');
    c.beginPath(); c.arc(0, 0, r * .92, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = r * .08; c.stroke();
    const rim = r * (o.rim || .62);
    c.beginPath(); c.arc(0, 0, rim, 0, TAU); c.fillStyle = o.rimCol || chrome(c, -rim, -rim, rim, rim); c.fill(); stroke(c, 1.6, '#3a3d42');
    c.rotate(spin || 0);
    if (o.spokes) { c.strokeStyle = '#c9ced3'; c.lineWidth = 1.4; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * rim * .18, Math.sin(a) * rim * .18); c.lineTo(Math.cos(a + .3) * rim * .95, Math.sin(a + .3) * rim * .95); c.stroke(); } }
    else { c.fillStyle = '#5e646b'; for (let i = 0; i < 5; i++) { c.save(); c.rotate(i / 5 * TAU); rr(c, -rim * .1, -rim * .9, rim * .2, rim * .62, rim * .08); c.fill(); c.restore(); } }
    ell(c, 0, 0, rim * .22, rim * .22, '#2c2f33'); ell(c, -rim * .05, -rim * .06, rim * .08, rim * .08, '#e6e9ec');
    c.restore();
  }

  /* ======================================================================
     VEHICLES
     ====================================================================== */
  // Nueva Ecija-style motorized tricycle: a 150cc street bike with a tall
  // passenger sidecar bolted to its right side, one long roof over both.
  // Drawn from the sidecar side. Layers: 'bike' (far), 'cab' (interior back wall), 'shell' (near).
  const TRIKE_SCHEMES = [
    { body: '#1f5fa8', trim: '#f4c430', stripe: '#d62d2d', roof: '#1b3f73', name: 'TALAVERA TODA', no: '143', motto: 'GOD BLESS OUR TRIP' },
    { body: '#c62f2a', trim: '#ffffff', stripe: '#f4c430', roof: '#7a1c1a', name: 'TALAVERA TODA', no: '087', motto: 'INGAT SA BIYAHE' },
    { body: '#2b8a4f', trim: '#f2f2f2', stripe: '#f4c430', roof: '#1d5d36', name: 'BRGY. SAN ROQUE TODA', no: '212', motto: 'SALAMAT PO' },
    { body: '#e2e4e6', trim: '#1f5fa8', stripe: '#d62d2d', roof: '#3a3f46', name: 'MALIGAYA TODA', no: '031', motto: 'IN GOD WE TRUST' },
  ];
  const TRIKE = { len: 520, roofY: -446, seatY: -205, wheelR: 68, fx: 222, rx: -78, scx: -78, handle: [176, -292] };
  function trikeBike(c, v, spin) {
    const S = TRIKE_SCHEMES[v % TRIKE_SCHEMES.length], R = TRIKE.wheelR;
    // rear wheel (mostly behind the sidecar) and the bike's frame
    wheel(c, TRIKE.rx, -R, R, spin, { spokes: true });
    c.fillStyle = '#2a2b30'; path(c, [-120, -170, 40, -210, 120, -200, 150, -150, 60, -120, -40, -120]); c.fill(); stroke(c, 2.2);
    c.fillStyle = '#4b4e55'; rr(c, 30, -170, 70, 54, 8); c.fill(); stroke(c, 2);                      // engine
    line(c, 40, -128, -90, -96, 7, '#8d939a'); line(c, 40, -128, -90, -96, 2, '#d7dbde');                // exhaust
    // fuel tank in the trike's colour, seat
    c.fillStyle = grad(c, 0, -250, 0, -200, [[0, shade(S.body, .25)], [1, shade(S.body, -.25)]]);
    path(c, [70, -206, 88, -246, 150, -250, 180, -222, 168, -200]); c.fill(); stroke(c, 2.2);
    c.fillStyle = '#17181b'; rr(c, -30, -222, 120, 22, 10); c.fill(); stroke(c, 2);
    // front fork, front wheel, fender
    wheel(c, TRIKE.fx, -R, R, spin, { spokes: true });
    c.fillStyle = shade(S.body, -.1); c.beginPath(); c.arc(TRIKE.fx, -R, R + 8, Math.PI * 1.05, Math.PI * 1.75); c.lineTo(TRIKE.fx + 20, -R - 40); c.closePath(); c.fill(); stroke(c, 2);
    line(c, TRIKE.fx, -R, 186, -268, 9, '#b9bfc5'); line(c, TRIKE.fx, -R, 186, -268, 2.5, '#eef1f3');
    // headlight with chrome ring, indicator
    c.save(); c.translate(214, -252); ell(c, 0, 0, 22, 24, chrome(c, -22, -24, 22, 24)); ell(c, 4, 0, 15, 18, '#fff6cf'); ell(c, 8, -5, 5, 6, '#ffffff'); c.beginPath(); c.ellipse(0, 0, 22, 24, 0, 0, TAU); stroke(c, 2); c.restore();
    ell(c, 196, -228, 6, 5, '#ff9a2e');
    // handlebar, grips, mirrors on long stalks (a Nueva Ecija favourite)
    line(c, 186, -268, TRIKE.handle[0], TRIKE.handle[1], 6, '#9aa1a8');
    line(c, 150, -300, 196, -286, 7, '#2a2b30');
    for (const [mx, my] of [[150, -300], [196, -286]]) { line(c, mx, my, mx - 18, my - 66, 2.5, '#c9ced3'); c.save(); c.translate(mx - 20, my - 74); c.rotate(-.25); ell(c, 0, 0, 13, 9, chrome(c, -13, -9, 13, 9)); c.beginPath(); c.ellipse(0, 0, 13, 9, 0, 0, TAU); stroke(c, 1.6); c.restore(); }
  }
  function trikeCab(c, v) {
    // the inside back wall of the sidecar, seen through the side opening
    c.fillStyle = 'rgba(30,26,24,.38)'; path(c, [-214, -238, 112, -238, 140, -392, -214, -392]); c.fill();   // shade under the roof
    c.fillStyle = '#2c2724'; path(c, [-214, -238, 60, -238, 60, -292, -214, -292]); c.fill();             // far-side panel (low)
    c.fillStyle = '#5a1f22'; rr(c, -196, -312, 210, 72, 10); c.fill();                                  // vinyl bench back
    c.fillStyle = 'rgba(255,255,255,.06)'; rr(c, -190, -296, 196, 14, 7); c.fill();
  }
  function trikeShell(c, v) {
    const S = TRIKE_SCHEMES[v % TRIKE_SCHEMES.length], R2 = 56;
    // sidecar wheel under its fender
    wheel(c, TRIKE.scx, -R2, R2, 0, {});
    // lower body: a boat-like tub with a rounded nose
    const body = () => { c.beginPath(); c.moveTo(-226, -82); c.lineTo(132, -82); c.quadraticCurveTo(206, -86, 212, -160); c.quadraticCurveTo(212, -228, 160, -244); c.lineTo(-226, -244); c.closePath(); };
    body(); c.fillStyle = grad(c, 0, -244, 0, -82, [[0, shade(S.body, .18)], [.5, S.body], [1, shade(S.body, -.3)]]); c.fill();
    c.save(); body(); c.clip();
    c.fillStyle = S.stripe; c.fillRect(-240, -196, 470, 16);                                            // paint stripe
    c.fillStyle = S.trim; c.fillRect(-240, -178, 470, 5);
    c.fillStyle = chrome(c, 0, -120, 0, -104); c.fillRect(-240, -120, 470, 14);                          // chrome rub strip
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.arc(TRIKE.scx, -56, 74, Math.PI, 0); c.fill();      // wheel arch shadow
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-240, -238, 470, 8);                              // top highlight
    c.restore();
    body(); stroke(c, 2.6);
    // wheel arch
    c.fillStyle = '#141416'; c.beginPath(); c.arc(TRIKE.scx, -56, 66, Math.PI, 0); c.lineTo(TRIKE.scx + 66, -82); c.lineTo(TRIKE.scx - 66, -82); c.closePath(); c.fill();
    wheel(c, TRIKE.scx, -R2, R2, 0, {});
    c.fillStyle = shade(S.body, -.2); c.beginPath(); c.arc(TRIKE.scx, -56, 70, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(TRIKE.scx + 66, -66); c.lineTo(TRIKE.scx - 66, -66); c.closePath(); c.fill(); stroke(c, 2);
    // TODA name and body number, painted on
    text(c, S.name, -40, -150, 19, '#ffffff', { weight: 900 });
    c.lineWidth = 3; c.strokeStyle = shade(S.body, -.5); c.font = '900 19px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; strokeText(c, S.name, -40, -150); text(c, S.name, -40, -150, 19, '#ffffff', { weight: 900 });
    fillRR(c, -214, -232, 64, 30, 5, '#ffffff'); text(c, S.no, -182, -217, 19, '#111', { weight: 900 }); rr(c, -214, -232, 64, 30, 5); stroke(c, 1.6);
    // step plate and mud flap
    fillRR(c, -226, -92, 40, 12, 3, chrome(c, 0, -92, 0, -80));
    fillRR(c, -238, -110, 14, 60, 3, '#141416'); text(c, '✦', -231, -70, 9, '#d33');
    // pillars and the long roof
    const pil = (x0, y0, x1, y1) => { line(c, x0, y0, x1, y1, 9, '#b9bfc5'); line(c, x0, y0, x1, y1, 2.5, '#eef1f3'); };
    pil(-218, -244, -218, TRIKE.roofY + 14); pil(156, -244, 132, TRIKE.roofY + 14); pil(-40, -244, -40, TRIKE.roofY + 14);
    // windshield (front of the sidecar), tinted with a sticker
    c.fillStyle = 'rgba(160,205,230,.35)'; path(c, [160, -246, 210, -250, 196, -402, 136, -402]); c.fill(); stroke(c, 2);
    fillRR(c, 150, -392, 50, 14, 3, 'rgba(240,240,240,.85)'); text(c, S.motto.split(' ')[0], 175, -385, 8, '#c62f2a', { weight: 900 });
    // roof: a long canopy that also shades the rider, with a scalloped valance
    const ry = TRIKE.roofY;
    c.beginPath(); c.moveTo(-236, ry + 18); c.lineTo(-232, ry - 4); c.quadraticCurveTo(0, ry - 16, 236, ry - 6); c.lineTo(246, ry + 18); c.closePath();
    c.fillStyle = grad(c, 0, ry - 16, 0, ry + 18, [[0, shade(S.roof, .3)], [1, S.roof]]); c.fill(); stroke(c, 2.4);
    c.fillStyle = S.trim; c.beginPath(); c.moveTo(-236, ry + 18); for (let x = -236; x <= 246; x += 24) c.quadraticCurveTo(x + 12, ry + 34, x + 24, ry + 18); c.lineTo(246, ry + 14); c.lineTo(-236, ry + 14); c.closePath(); c.fill(); stroke(c, 1.6);
    text(c, S.motto, 0, ry + 4, 13, '#ffffff', { weight: 800 });
    // roof support down to the bike's front
    pil(236, ry + 16, 196, -262);
    // rolled-up rain curtain
    fillRR(c, -214, ry + 32, 360, 14, 7, 'rgba(60,70,80,.75)');
  }
  function trikeDraw(c, v, layer, spin) {
    if (layer === 'bike') return trikeBike(c, v, spin || 0);
    if (layer === 'cab') return trikeCab(c, v);
    if (layer === 'shell') return trikeShell(c, v);
    c.save(); shadowUnder(c, 300, 22, .4); c.restore();
    trikeBike(c, v, spin || 0); trikeCab(c, v); trikeShell(c, v);
  }
  reg('tricycle', 'vehicles/tricycles', 560, 480, (c, v) => trikeDraw(c, v), { variants: [0, 1, 2, 3], oy: 470 });

  // Jeepney: long stainless body with painted panels, chrome hood horses,
  // open side windows and a route sign above the windshield.
  const JEEP_SCHEMES = [
    { base: '#c9ced3', a: '#d62d2d', b: '#1f5fa8', c: '#f4c430', name: 'MARIA LOURDES', route: 'TALAVERA · CABANATUAN' },
    { base: '#f2f2ef', a: '#2b8a4f', b: '#f4c430', c: '#d62d2d', name: 'BIYAHENG NUEVA ECIJA', route: 'MUÑOZ · TALAVERA · CABANATUAN' },
    { base: '#cfd5da', a: '#7a2fb0', b: '#e85d2a', c: '#2bb3c0', name: 'ANAK NG MALIGAYA', route: 'MALIGAYA · TALAVERA' },
  ];
  const JEEP = { fx: 470, rx: -380, r: 92, roof: -536, floor: -150 };
  function jeepShell(c, v, spin) {
    const S = JEEP_SCHEMES[v % JEEP_SCHEMES.length], R = JEEP.r;
    // chassis + wheel wells
    c.fillStyle = '#17181b'; c.fillRect(-700, -170, 1400, 40);
    // passenger body
    const body = () => { c.beginPath(); c.moveTo(-724, -150); c.lineTo(-724, JEEP.roof + 20); c.quadraticCurveTo(-722, JEEP.roof, -700, JEEP.roof); c.lineTo(370, JEEP.roof); c.lineTo(406, -470); c.lineTo(420, -320); c.lineTo(420, -150); c.closePath(); };
    body(); c.fillStyle = grad(c, 0, JEEP.roof, 0, -150, [[0, '#eef1f3'], [.4, S.base], [.7, shade(S.base, -.1)], [1, shade(S.base, -.35)]]); c.fill();
    c.save(); body(); c.clip();
    // brushed-metal sheen and painted art bands
    for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,255,255,${.04 + (i % 3) * .02})`; c.fillRect(-724 + i * 44, -320, 22, 170); }
    c.fillStyle = S.a; c.fillRect(-730, -318, 1160, 26); c.fillStyle = S.c; c.fillRect(-730, -292, 1160, 8);
    c.fillStyle = S.b; for (let x = -720; x < 420; x += 70) { c.beginPath(); c.moveTo(x, -250); c.quadraticCurveTo(x + 35, -282, x + 70, -250); c.quadraticCurveTo(x + 35, -238, x, -250); c.fill(); }
    c.fillStyle = chrome(c, 0, -200, 0, -182); c.fillRect(-730, -200, 1160, 18);
    c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(-730, -160, 1160, 12);
    c.restore();
    body(); stroke(c, 2.8);
    // open side windows with passengers' silhouettes and a dark interior
    for (let i = 0; i < 9; i++) {
      const x = -690 + i * 112, w = 92; if (x + w > 300) break;
      c.fillStyle = '#1e1d22'; rr(c, x, -476, w, 120, 8); c.fill();
      c.save(); rr(c, x, -476, w, 120, 8); c.clip();
      if ((i * 37 + v * 11) % 5 > 1) { const sk = ['#b07a52', '#c68e63', '#8e5d3b', '#d2a07a'][(i + v) % 4], sh2 = ['#e74c3c', '#ecf0f1', '#3498db', '#f39c12', '#2c3e50'][(i * 3 + v) % 5]; ell(c, x + w * .5, -420, 18, 21, sk); ell(c, x + w * .5, -440, 19, 12, '#1a1412'); fillRR(c, x + w * .5 - 30, -400, 60, 60, 16, sh2); }
      c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(x, -476, w, 18);
      c.restore(); rr(c, x, -476, w, 120, 8); stroke(c, 2);
    }
    // window ledge + roof rain-gutter in chrome
    fillRR(c, -720, -356, 1120, 10, 4, chrome(c, 0, -356, 0, -346));
    fillRR(c, -726, JEEP.roof - 10, 1100, 16, 6, chrome(c, 0, JEEP.roof - 10, 0, JEEP.roof + 6)); rr(c, -726, JEEP.roof - 10, 1100, 16, 6); stroke(c, 1.6);
    // painted name on the side
    c.font = 'italic 900 34px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = '#fff'; strokeText(c, S.name, -170, -222); c.fillStyle = S.a; if (FLIP === 1) c.fillText(S.name, -170, -222); else { c.save(); c.translate(-170, -222); c.scale(-1, 1); c.fillText(S.name, 0, 0); c.restore(); }
    // rear entrance + step
    c.fillStyle = '#26252a'; rr(c, -722, -470, 30, 300, 6); c.fill();
    fillRR(c, -740, -170, 60, 14, 4, chrome(c, 0, -170, 0, -156));
    // front: windshield, driver, cowl, hood with horses, grille, bumper
    c.fillStyle = 'rgba(150,195,220,.45)'; path(c, [372, JEEP.roof + 6, 404, -474, 416, -350, 372, -350]); c.fill(); stroke(c, 2);
    // hood
    const hood = () => { c.beginPath(); c.moveTo(418, -360); c.lineTo(700, -330); c.quadraticCurveTo(730, -326, 732, -300); c.lineTo(736, -170); c.lineTo(418, -170); c.closePath(); };
    hood(); c.fillStyle = grad(c, 0, -360, 0, -170, [[0, '#f4f6f7'], [.5, S.base], [1, shade(S.base, -.3)]]); c.fill();
    c.save(); hood(); c.clip(); c.fillStyle = S.a; c.fillRect(410, -300, 340, 14); c.fillStyle = S.c; c.fillRect(410, -286, 340, 5); c.restore();
    hood(); stroke(c, 2.6);
    // vent louvres
    for (let i = 0; i < 6; i++) line(c, 470 + i * 26, -260, 490 + i * 26, -212, 3, 'rgba(40,40,45,.55)');
    // chrome horses on the hood
    for (const [hx, hs] of [[560, 1], [640, .85]]) {
      c.save(); c.translate(hx, -334); c.scale(hs, hs);
      c.fillStyle = chrome(c, -20, -60, 20, 0);
      c.beginPath(); c.moveTo(-18, 0); c.lineTo(-14, -26); c.quadraticCurveTo(-24, -40, -16, -52); c.lineTo(-4, -64); c.lineTo(10, -60); c.lineTo(8, -50); c.lineTo(20, -44); c.lineTo(16, -36); c.lineTo(4, -38); c.quadraticCurveTo(8, -20, 18, -14); c.lineTo(14, 0); c.closePath(); c.fill(); stroke(c, 1.6);
      c.restore();
    }
    // grille, headlights, bumper, fender
    c.fillStyle = chrome(c, 0, -320, 0, -190); rr(c, 716, -318, 24, 140, 6); c.fill(); stroke(c, 2);
    for (const hy of [-286, -236]) { ell(c, 726, hy, 15, 17, chrome(c, 710, hy - 17, 742, hy + 17)); ell(c, 730, hy, 10, 12, '#fff3c4'); }
    fillRR(c, 560, -178, 196, 26, 8, chrome(c, 0, -178, 0, -152)); rr(c, 560, -178, 196, 26, 8); stroke(c, 2);
    c.fillStyle = '#17181b'; c.beginPath(); c.arc(JEEP.fx, -R, R + 16, Math.PI, 0); c.lineTo(JEEP.fx + R + 16, -150); c.lineTo(JEEP.fx - R - 16, -150); c.closePath(); c.fill();
    c.beginPath(); c.arc(JEEP.rx, -R, R + 16, Math.PI, 0); c.lineTo(JEEP.rx + R + 16, -150); c.lineTo(JEEP.rx - R - 16, -150); c.closePath(); c.fill();
    // route sign over the windshield, side mirror, antenna
    fillRR(c, -40, JEEP.roof - 64, 420, 52, 8, '#111'); rr(c, -40, JEEP.roof - 64, 420, 52, 8); stroke(c, 2);
    text(c, S.route, 170, JEEP.roof - 38, 22, '#ffd34d', { weight: 900 });
    line(c, 404, -420, 440, -436, 3, '#c9ced3'); ell(c, 446, -440, 12, 16, chrome(c, 434, -456, 458, -424));
    line(c, -700, JEEP.roof - 8, -690, JEEP.roof - 90, 2, '#c9ced3');
    // wheels
    wheel(c, JEEP.rx, -R, R, spin || 0, { rim: .55 }); wheel(c, JEEP.fx, -R, R, spin || 0, { rim: .55 });
    fillRR(c, JEEP.rx - R - 26, -150, 16, 70, 3, '#141416'); fillRR(c, JEEP.fx - R - 26, -150, 16, 70, 3, '#141416'); // mudflaps
  }
  reg('jeepney', 'vehicles/jeepneys', 1520, 640, (c, v) => { shadowUnder(c, 760, 30, .42); jeepShell(c, v, 0); }, { variants: [0, 1, 2], oy: 620, ox: 760 });

  // small vehicles for variety
  reg('motorcycle', 'vehicles/motorcycles', 420, 330, (c, v) => {
    shadowUnder(c, 180, 14, .35);
    const col = ['#c62f2a', '#1f5fa8', '#222'][v % 3];
    wheel(c, -130, -64, 64, 0, { spokes: true }); wheel(c, 140, -64, 64, 0, { spokes: true });
    c.fillStyle = '#2a2b30'; path(c, [-140, -110, 20, -170, 100, -160, 120, -110, 20, -90]); c.fill(); stroke(c, 2);
    c.fillStyle = grad(c, 0, -230, 0, -170, [[0, shade(col, .25)], [1, shade(col, -.25)]]); path(c, [10, -176, 30, -222, 100, -228, 120, -196, 100, -172]); c.fill(); stroke(c, 2);
    c.fillStyle = '#17181b'; rr(c, -110, -200, 130, 22, 10); c.fill(); stroke(c, 2);
    line(c, 140, -64, 110, -250, 9, '#b9bfc5'); line(c, 90, -262, 136, -250, 7, '#2a2b30');
    ell(c, 150, -232, 18, 20, chrome(c, 132, -252, 168, -212)); ell(c, 154, -232, 12, 14, '#fff6cf');
    line(c, 20, -120, -150, -96, 7, '#8d939a');
  }, { variants: [0, 1, 2], oy: 320 });
  reg('bicycle', 'vehicles/bicycles', 380, 260, (c, v) => {
    shadowUnder(c, 160, 10, .3);
    wheel(c, -110, -70, 70, 0, { spokes: true, rim: .9, rimCol: 'rgba(0,0,0,0)' }); wheel(c, 120, -70, 70, 0, { spokes: true, rim: .9, rimCol: 'rgba(0,0,0,0)' });
    const col = ['#2b8a4f', '#c62f2a', '#1f5fa8'][v % 3];
    c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-110, -70); c.lineTo(-10, -70); c.lineTo(80, -170); c.lineTo(-40, -170); c.lineTo(-10, -70); c.moveTo(-110, -70); c.lineTo(-40, -170); c.moveTo(120, -70); c.lineTo(80, -170); c.lineTo(70, -205); c.stroke();
    line(c, 50, -208, 96, -210, 6, '#222'); c.fillStyle = '#17181b'; rr(c, -66, -186, 50, 14, 6); c.fill();
    ell(c, -10, -70, 14, 14, '#8d939a');
  }, { variants: [0, 1, 2], oy: 250 });
  reg('car', 'vehicles/cars', 1000, 360, (c, v) => {
    shadowUnder(c, 470, 22, .4);
    const col = ['#e7e9ea', '#8b1e1e', '#2c3e50'][v % 3];
    const body = () => { c.beginPath(); c.moveTo(-470, -80); c.quadraticCurveTo(-480, -170, -430, -180); c.lineTo(-300, -186); c.quadraticCurveTo(-210, -300, -60, -304); c.lineTo(140, -300); c.quadraticCurveTo(230, -290, 300, -196); c.lineTo(440, -180); c.quadraticCurveTo(480, -170, 478, -90); c.lineTo(470, -60); c.lineTo(-460, -60); c.closePath(); };
    body(); c.fillStyle = grad(c, 0, -304, 0, -60, [[0, shade(col, .35)], [.5, col], [1, shade(col, -.35)]]); c.fill(); stroke(c, 2.6);
    c.fillStyle = 'rgba(40,60,80,.85)'; path(c, [-270, -192, -190, -284, -70, -288, -70, -192]); c.fill(); stroke(c, 2); path(c, [-50, -192, -50, -288, 120, -286, 260, -196]); c.fill(); stroke(c, 2);
    line(c, -460, -130, 470, -130, 2, rgba(INK, .4));
    wheel(c, -300, -66, 66, 0, {}); wheel(c, 300, -66, 66, 0, {});
    ell(c, 462, -150, 12, 9, '#fff3c4'); ell(c, -466, -150, 8, 9, '#d33');
  }, { variants: [0, 1, 2], oy: 350 });

  /* ======================================================================
     ENVIRONMENT
     ====================================================================== */
  // The Philippine flag (1:2). Hoist on the left: blue above red, white equilateral
  // triangle with a golden sun of eight rays and three five-pointed stars.
  function star(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .38 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); c.fill(); }
  function flagPH(c, W) {
    const H = W / 2, tri = H * Math.sqrt(3) / 2, gold = '#fcd116';
    c.fillStyle = '#0038a8'; c.fillRect(0, 0, W, H / 2);
    c.fillStyle = '#ce1126'; c.fillRect(0, H / 2, W, H / 2);
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, 0); c.lineTo(tri, H / 2); c.lineTo(0, H); c.closePath(); c.fill();
    // sun: centred in the triangle, eight primary rays (each a group of three)
    const cx = tri / 3, cy = H / 2, sr = H * .1;
    c.fillStyle = gold;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + Math.PI / 8 - Math.PI / 8; // rays point to the corners and the sides
      for (const [da, len, wdt] of [[0, H * .2, .07], [-.2, H * .155, .045], [.2, H * .155, .045]]) {
        const aa = a + da; c.beginPath(); c.moveTo(cx + Math.cos(aa - wdt) * sr * 1.1, cy + Math.sin(aa - wdt) * sr * 1.1); c.lineTo(cx + Math.cos(aa) * (sr + len), cy + Math.sin(aa) * (sr + len)); c.lineTo(cx + Math.cos(aa + wdt) * sr * 1.1, cy + Math.sin(aa + wdt) * sr * 1.1); c.closePath(); c.fill();
      }
    }
    c.beginPath(); c.arc(cx, cy, sr, 0, TAU); c.fill();
    // three stars at the triangle's corners
    const sR = H * .05; star(c, H * .085, H * .09, sR); star(c, H * .085, H - H * .09, sR); star(c, tri - H * .13, H / 2, sR);
  }
  reg('flag_ph', 'environment/flags', 400, 200, c => { c.translate(-200, -200); flagPH(c, 400); }, { oy: 200 });
  let FLAGTEX = null;
  // waving flag on a pole: pole base at (x, ground), height h (px), flag width fw
  function flagPole(c, x, ground, h, fw, t, o) {
    o = o || {};
    if (!FLAGTEX) { FLAGTEX = document.createElement('canvas'); FLAGTEX.width = 400; FLAGTEX.height = 200; flagPH(FLAGTEX.getContext('2d'), 400); }
    const top = ground - h, fh = fw / 2;
    if (!o.noPole) {
      c.fillStyle = grad(c, x - 5, 0, x + 5, 0, [[0, '#9aa1a8'], [.4, '#f1f3f5'], [1, '#7d858c']]); c.fillRect(x - 5, top, 10, h);
      ell(c, x, top - 6, 9, 9, '#e2c25a'); ell(c, x - 2, top - 8, 3, 3, '#fff5c0');
      c.fillStyle = '#8d939a'; c.fillRect(x - 16, ground - 14, 32, 14); // base
    }
    const N = 28, sw = fw / N;
    for (let i = 0; i < N; i++) {
      const u = i / N, amp = (o.amp || 1) * fh * .09 * u, ph = t * 3.2 - u * 6.5;
      const dy = Math.sin(ph) * amp, shadeK = Math.cos(ph) * .18 * u;
      c.drawImage(FLAGTEX, u * 400, 0, 400 / N + 1, 200, x + 5 + u * fw, top + 8 + dy, sw + 1, fh * (1 - u * .04));
      if (shadeK) { c.fillStyle = shadeK > 0 ? `rgba(255,255,255,${shadeK * .5})` : `rgba(0,0,0,${-shadeK})`; c.fillRect(x + 5 + u * fw, top + 8 + dy, sw + 1, fh * (1 - u * .04)); }
    }
  }

  reg('electric_post', 'environment/street', 60, 900, c => {
    c.fillStyle = grad(c, -16, 0, 16, 0, [[0, '#8a8b86'], [.45, '#c9c9c2'], [1, '#76776f']]); path(c, [-18, 0, 18, 0, 12, -880, -12, -880]); c.fill(); stroke(c, 2);
    fillRR(c, -60, -840, 120, 10, 3, '#5a5045'); fillRR(c, -50, -790, 100, 10, 3, '#5a5045');
    for (const x of [-50, -16, 16, 50]) { ell(c, x, -846, 5, 8, '#e8e8e0'); }
    fillRR(c, -26, -720, 52, 80, 6, '#6b6f73'); rr(c, -26, -720, 52, 80, 6); stroke(c, 1.6); // transformer
    fillRR(c, -20, -420, 40, 30, 3, '#f4c430'); text(c, 'NEECO', 0, -405, 9, '#111', { weight: 900 });
  }, { oy: 900 });
  reg('street_sign', 'environment/street', 260, 340, (c, v) => {
    line(c, 0, 0, 0, -300, 8, '#6d7378');
    const names = [['RIZAL ST.', 'BRGY. SAN ROQUE'], ['MAHARLIKA HWY', 'TALAVERA'], ['MABINI ST.', 'POBLACION']][v % 3];
    fillRR(c, -120, -330, 240, 44, 6, '#1f6f3a'); rr(c, -120, -330, 240, 44, 6); stroke(c, 2); text(c, names[0], 0, -308, 22, '#fff', { weight: 900 });
    fillRR(c, -100, -280, 200, 28, 5, '#1f6f3a'); text(c, names[1], 0, -266, 13, '#fff', { weight: 800 });
  }, { variants: [0, 1, 2], oy: 340 });
  reg('bench', 'environment/furniture', 300, 120, c => {
    shadowUnder(c, 140, 10, .3);
    for (const x of [-120, 110]) { c.fillStyle = '#9ea3a6'; c.fillRect(x, -60, 12, 60); }
    fillRR(c, -140, -70, 280, 16, 4, '#8b5a33'); fillRR(c, -140, -110, 280, 14, 4, '#9b6a3f'); rr(c, -140, -70, 280, 16, 4); stroke(c, 1.8);
  }, { oy: 118 });
  reg('trash_bin', 'environment/street', 110, 170, (c, v) => {
    shadowUnder(c, 50, 7, .3);
    const col = ['#2b8a4f', '#1f5fa8', '#c62f2a'][v % 3];
    c.fillStyle = grad(c, -44, 0, 44, 0, [[0, shade(col, -.3)], [.5, col], [1, shade(col, -.35)]]); path(c, [-40, 0, 40, 0, 46, -150, -46, -150]); c.fill(); stroke(c, 2);
    fillRR(c, -50, -164, 100, 18, 6, shade(col, .2)); rr(c, -50, -164, 100, 18, 6); stroke(c, 2);
    text(c, ['NABUBULOK', 'DI-NABUBULOK', 'RECYCLABLE'][v % 3], 0, -80, 10, '#fff', { weight: 900 });
  }, { variants: [0, 1, 2], oy: 168 });
  reg('streetlight', 'environment/street', 220, 820, c => {
    c.fillStyle = '#6d7378'; path(c, [-8, 0, 8, 0, 5, -760, -5, -760]); c.fill();
    c.strokeStyle = '#6d7378'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -756); c.quadraticCurveTo(10, -800, 90, -800); c.stroke();
    fillRR(c, 70, -808, 70, 18, 8, '#505457'); ell(c, 105, -790, 26, 6, '#fff4c8');
  }, { oy: 820 });
  reg('potted_plant', 'environment/plants', 160, 220, (c, v) => {
    shadowUnder(c, 60, 8, .3);
    const r = U.rng(3 + v);
    c.fillStyle = '#a5532e'; path(c, [-38, -70, 38, -70, 28, 0, -28, 0]); c.fill(); stroke(c, 2); fillRR(c, -44, -80, 88, 14, 4, '#b8653b');
    for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (r() - .5) * 2.4, l = 50 + r() * 70; c.save(); c.translate(0, -80); c.rotate(a + Math.PI / 2); c.fillStyle = i % 2 ? '#2f7a3d' : '#46a053'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -l * .5, 0, -l); c.quadraticCurveTo(-14, -l * .5, 0, 0); c.fill(); c.restore(); }
  }, { variants: [0, 1], oy: 218 });

  /* ======================================================================
     PRODUCTS — original packaging inspired by everyday Filipino store items.
     Sizes are real-world: a snack bag is ~25 cm (57 px) tall.
     ====================================================================== */
  // a pillow-pack snack bag with crimped seals, a window and a mascot/food picture
  function bag(c, w, h, col, col2, name, sub, pic) {
    const crimp = (y) => { c.fillStyle = shade(col, -.15); c.fillRect(-w / 2 - 1, y, w + 2, h * .07); c.fillStyle = 'rgba(255,255,255,.35)'; for (let x = -w / 2; x < w / 2; x += 3) c.fillRect(x, y, 1, h * .07); };
    c.beginPath(); c.moveTo(-w / 2, -h * .93); c.quadraticCurveTo(-w * .56, -h * .5, -w / 2, -h * .07); c.lineTo(w / 2, -h * .07); c.quadraticCurveTo(w * .56, -h * .5, w / 2, -h * .93); c.closePath();
    c.fillStyle = grad(c, -w / 2, 0, w / 2, 0, [[0, shade(col, -.2)], [.4, shade(col, .12)], [.6, col], [1, shade(col, -.28)]]); c.fill(); stroke(c, 1.2, shade(col, -.6));
    crimp(-h); crimp(-h * .07);
    fillRR(c, -w * .42, -h * .82, w * .84, h * .22, h * .05, col2);
    c.font = `900 ${h * .14}px Arial`; const fs = Math.min(h * .14, h * .14 * w * .8 / c.measureText(name).width);
    c.lineWidth = fs * .18; c.strokeStyle = shade(col2, -.5); c.font = `900 ${fs}px Arial`; c.textBaseline = 'middle'; c.textAlign = 'center'; strokeText(c, name, 0, -h * .71); text(c, name, 0, -h * .71, fs, '#fff', { weight: 900 });
    if (pic) pic(c, 0, -h * .36, h);
    if (sub) text(c, sub, 0, -h * .15, h * .075, '#fff', { weight: 800, max: w * .9 });
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-w * .22, -h * .55, w * .07, h * .3, 0, 0, TAU); c.fill();
  }
  const pics = {
    hexChips: (c, x, y, h) => { for (let i = 0; i < 3; i++) { c.save(); c.translate(x - h * .12 + i * h * .12, y + (i % 2) * h * .04); c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(Math.cos(k * Math.PI / 3) * h * .09, Math.sin(k * Math.PI / 3) * h * .09); c.closePath(); c.fillStyle = '#f5c542'; c.fill(); stroke(c, 1, '#b8860b'); c.restore(); } },
    curly: (c, x, y, h) => { for (let i = 0; i < 4; i++) ell(c, x - h * .14 + i * h * .09, y + Math.sin(i) * h * .04, h * .06, h * .035, '#e9a23b'); },
    corn: (c, x, y, h) => { ell(c, x, y, h * .07, h * .16, '#f4d03f'); for (let i = 0; i < 4; i++) ell(c, x, y - h * .1 + i * h * .06, h * .05, h * .02, '#e6b800'); c.fillStyle = '#58a33d'; c.beginPath(); c.moveTo(x, y + h * .16); c.quadraticCurveTo(x - h * .16, y, x - h * .06, y - h * .14); c.quadraticCurveTo(x - h * .04, y + h * .06, x, y + h * .16); c.fill(); },
    garlic: (c, x, y, h) => { ell(c, x, y, h * .11, h * .1, '#fbf7ea'); line(c, x, y - h * .1, x, y - h * .17, h * .02, '#b9a77a'); for (let i = -1; i <= 1; i++) line(c, x + i * h * .04, y - h * .08, x + i * h * .05, y + h * .08, 1, '#d8ccaa'); },
    shrimp: (c, x, y, h) => { c.strokeStyle = '#f08a5d'; c.lineWidth = h * .05; c.beginPath(); c.arc(x, y, h * .09, -.5, 3.6); c.stroke(); },
    ridges: (c, x, y, h) => { for (let i = 0; i < 2; i++) { c.save(); c.translate(x - h * .08 + i * h * .14, y); c.fillStyle = '#f2c14e'; c.beginPath(); c.ellipse(0, 0, h * .1, h * .07, .3, 0, TAU); c.fill(); c.strokeStyle = '#c9952a'; c.lineWidth = 1; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * h * .03, -h * .06); c.lineTo(k * h * .03 + 3, h * .06); c.stroke(); } c.restore(); } },
  };
  const SNACKS = [
    // name, sub, colour, band, picture
    ['HEXA', 'cheese', '#1d5fbf', '#f4b400', 'hexChips'],
    ['GRANO', 'multigrain', '#c0392b', '#f39c12', 'curly'],
    ['KURBA', 'potato ridges', '#7b2fa0', '#e84393', 'ridges'],
    ['CHIPSI', 'barbecue', '#d35400', '#c0392b', 'curly'],
    ['MAIS-MAIS', 'corn chips', '#27ae60', '#f1c40f', 'corn'],
    ['BAWANGERS', 'garlic corn', '#8e44ad', '#f1c40f', 'garlic'],
    ['HIPON', 'shrimp crackers', '#e67e22', '#2980b9', 'shrimp'],
    ['TSITSARON', 'cracklings', '#b03a2e', '#f5b041', 'curly'],
  ];
  SNACKS.forEach((s, i) => reg('snack_' + s[0].toLowerCase().replace(/[^a-z]/g, ''), 'products/snacks', 52, 66, c => bag(c, 46, 62, s[2], s[3], s[0], s[1], pics[s[4]])));
  // biscuits: rectangular packs
  function pack(c, w, h, col, col2, name, sub, deco) {
    fillRR(c, -w / 2, -h, w, h, 2, grad(c, 0, -h, 0, 0, [[0, shade(col, .15)], [1, shade(col, -.15)]])); rr(c, -w / 2, -h, w, h, 2); stroke(c, 1.2, shade(col, -.6));
    fillRR(c, -w / 2 + 2, -h * .7, w - 4, h * .3, 2, col2); text(c, name, 0, -h * .55, h * .2, ink(col2), { weight: 900, max: w - 8 });
    if (sub) text(c, sub, 0, -h * .22, h * .11, ink(col) === '#fff' ? 'rgba(255,255,255,.85)' : 'rgba(20,24,34,.8)', { weight: 800, max: w - 6 });
    if (deco) deco(c, w, h);
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-w / 2 + 2, -h + 2, w - 4, h * .14);
  }
  [['LANGIT', 'crackers', '#ffffff', '#1d5fbf', (c, w, h) => { for (let i = 0; i < 3; i++) fillRR(c, -w * .38 + i * w * .26, -h * .9, w * .2, h * .14, 2, '#e9c98a'); }],
   ['PINO', 'crackers', '#f1c40f', '#c0392b', null],
   ['KREMOSA', 'vanilla sandwich', '#1a237e', '#ffffff', (c, w, h) => { ell(c, -w * .28, -h * .86, w * .12, h * .1, '#3e2723'); ell(c, -w * .28, -h * .86, w * .12, h * .04, '#fff'); }],
   ['TSOKOBAR', 'chocolate', '#4e2a1e', '#e8b04a', null],
   ['MOKA', 'mocha sandwich', '#8d6e63', '#fff3e0', null],
  ].forEach(b => reg('biscuit_' + b[0].toLowerCase(), 'products/biscuits', 70, 48, c => pack(c, 66, 44, b[2], b[3], b[0], b[1], b[4])));
  // drinks: glass/PET bottles, cans, tetra packs
  function bottle(c, h, liquid, label, name, cap, glass) {
    const w = h * .3;
    c.beginPath(); c.moveTo(-w * .18, -h); c.lineTo(-w * .18, -h * .86); c.quadraticCurveTo(-w * .5, -h * .7, -w * .5, -h * .5); c.lineTo(-w * .5, -h * .04); c.quadraticCurveTo(-w * .5, 0, -w * .42, 0); c.lineTo(w * .42, 0); c.quadraticCurveTo(w * .5, 0, w * .5, -h * .04); c.lineTo(w * .5, -h * .5); c.quadraticCurveTo(w * .5, -h * .7, w * .18, -h * .86); c.lineTo(w * .18, -h); c.closePath();
    c.fillStyle = glass ? rgba(liquid, .92) : liquid; c.fill(); stroke(c, 1.2, shade(liquid, -.6));
    fillRR(c, -w * .2, -h - h * .06, w * .4, h * .07, 2, cap);
    fillRR(c, -w * .5, -h * .45, w, h * .24, 1, label); text(c, name, 0, -h * .33, h * .1, ink(label), { weight: 900, max: w - 3 });
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-w * .36, -h * .8, w * .1, h * .7);
  }
  function can(c, h, col, col2, name) {
    const w = h * .55;
    fillRR(c, -w / 2, -h, w, h, 3, grad(c, -w / 2, 0, w / 2, 0, [[0, shade(col, -.3)], [.35, shade(col, .2)], [1, shade(col, -.35)]])); rr(c, -w / 2, -h, w, h, 3); stroke(c, 1.2, shade(col, -.6));
    fillRR(c, -w / 2, -h, w, h * .08, 2, chrome(c, 0, -h, 0, -h * .92)); fillRR(c, -w / 2, -h * .08, w, h * .08, 2, chrome(c, 0, -h * .08, 0, 0));
    fillRR(c, -w / 2 + 1, -h * .62, w - 2, h * .24, 1, col2); text(c, name, 0, -h * .5, h * .14, ink(col2) === '#fff' ? '#fff' : shade(col, -.2), { weight: 900, max: w - 4 });
  }
  function tetra(c, h, col, col2, name, pic) {
    const w = h * .62;
    fillRR(c, -w / 2, -h, w, h, 2, col); rr(c, -w / 2, -h, w, h, 2); stroke(c, 1.2, shade(col, -.6));
    poly(c, [-w / 2, -h, w / 2, -h, w * .3, -h - h * .08, -w * .3, -h - h * .08], shade(col, -.1));
    fillRR(c, -w / 2 + 2, -h * .8, w - 4, h * .26, 2, col2); text(c, name, 0, -h * .67, h * .14, ink(col2), { weight: 900, max: w - 6 });
    if (pic) pic(c, w, h);
    line(c, w * .22, -h - h * .08, w * .3, -h - h * .3, 2.5, '#e8e8e8');
  }
  reg('drink_kola', 'products/drinks', 30, 92, c => bottle(c, 88, '#3b0d0a', '#d62d2d', 'KOLA', '#d62d2d', true));
  reg('drink_limon', 'products/drinks', 30, 92, c => bottle(c, 88, '#7fc97f', '#1f7a3a', 'LIMON', '#1f7a3a', true));
  reg('drink_kahel', 'products/drinks', 30, 92, c => bottle(c, 88, '#f39c12', '#1d4fa0', 'KAHEL', '#f4c430', true));
  reg('drink_dagitab', 'products/drinks', 30, 92, c => bottle(c, 88, '#c6e34b', '#0f5132', 'DAGITAB', '#0f5132', true));
  reg('drink_tsaa', 'products/drinks', 30, 92, c => bottle(c, 88, '#b8d86b', '#2e7d32', 'TSAA', '#2e7d32', true));
  reg('water_malinaw', 'products/drinks', 30, 92, c => bottle(c, 88, '#d6eef8', '#1d6fb8', 'MALINAW', '#1d6fb8', true));
  reg('can_kola', 'products/drinks', 32, 60, c => can(c, 56, '#c62f2a', '#ffffff', 'KOLA'));
  reg('can_dagitab', 'products/drinks', 32, 60, c => can(c, 56, '#1f7a3a', '#c6e34b', 'DAGITAB'));
  reg('juice_zesta', 'products/drinks', 36, 62, c => tetra(c, 54, '#f39c12', '#c0392b', 'ZESTA', (c2, w, h) => ell(c2, 0, -h * .3, w * .22, w * .22, '#ff9f1a')));
  reg('milk_tsoko', 'products/drinks', 36, 62, c => tetra(c, 54, '#5d3a1a', '#1d5fbf', 'TSOKO', (c2, w, h) => ell(c2, 0, -h * .3, w * .2, w * .14, '#ffffff')));
  reg('malta_choco', 'products/drinks', 44, 70, c => { can(c, 64, '#2e7d32', '#f4c430', 'MALTA'); });
  // groceries
  reg('noodles_kainna', 'products/groceries', 60, 52, c => { pack(c, 56, 46, '#f4c430', '#c62f2a', 'KAIN NA!', 'pancit canton', (c2, w, h) => { for (let i = 0; i < 5; i++) { c2.strokeStyle = '#d9a441'; c2.lineWidth = 2; c2.beginPath(); c2.arc(-w * .2 + i * 5, -h * .3, 5, 0, Math.PI); c2.stroke(); } }); });
  reg('sardines_isla', 'products/groceries', 56, 34, c => { fillRR(c, -26, -30, 52, 30, 10, chrome(c, 0, -30, 0, 0)); rr(c, -26, -30, 52, 30, 10); stroke(c, 1.2); fillRR(c, -24, -26, 48, 22, 8, '#d62d2d'); text(c, 'ISLA', 0, -19, 9, '#fff', { weight: 900 }); text(c, 'sardinas', 0, -9, 6.5, '#ffe9a8', { weight: 800 }); });
  reg('corned_tamis', 'products/groceries', 40, 50, c => { can(c, 46, '#7a1c1a', '#f4c430', 'TAMIS'); });
  reg('milk_gatas', 'products/groceries', 44, 90, c => tetra(c, 80, '#ffffff', '#1d5fbf', 'GATAS', (c2, w, h) => { c2.fillStyle = '#1d5fbf'; c2.beginPath(); c2.ellipse(0, -h * .3, w * .25, h * .12, 0, 0, TAU); c2.fill(); }));
  reg('coffee_strip', 'products/groceries', 40, 150, c => { for (let i = 0; i < 5; i++) { fillRR(c, -18, -150 + i * 30, 36, 28, 2, i % 2 ? '#5d3a1a' : '#6d4422'); text(c, '3in1', 0, -136 + i * 30, 8, '#f4c430', { weight: 900 }); line(c, -18, -122 + i * 30, 18, -122 + i * 30, 1, 'rgba(255,255,255,.4)'); } }, { oy: 150 });
  reg('shampoo_strip', 'products/toiletries', 40, 150, c => { for (let i = 0; i < 5; i++) { fillRR(c, -18, -150 + i * 30, 36, 28, 2, i % 2 ? '#1d6fb8' : '#2d84cf'); text(c, 'LINIS', 0, -136 + i * 30, 8, '#fff', { weight: 900 }); } }, { oy: 150 });
  reg('soap_bango', 'products/toiletries', 60, 30, c => { fillRR(c, -28, -26, 56, 26, 6, '#f8bbd0'); rr(c, -28, -26, 56, 26, 6); stroke(c, 1.2); text(c, 'BANGO', 0, -13, 10, '#ad1457', { weight: 900 }); });
  reg('toothpaste_ngiti', 'products/toiletries', 90, 28, c => { fillRR(c, -42, -24, 84, 24, 3, '#ffffff'); rr(c, -42, -24, 84, 24, 3); stroke(c, 1.2); fillRR(c, -42, -24, 30, 24, 3, '#d62d2d'); text(c, 'NGITI', 10, -12, 11, '#d62d2d', { weight: 900 }); });
  reg('alcohol_70', 'products/toiletries', 36, 100, c => { bottle(c, 92, '#e8f2f8', '#2b7bd1', '70%', '#2b7bd1', true); });
  // Filipino food
  reg('pandesal', 'products/filipino_food', 50, 36, c => { for (const [x, y] of [[-12, -10], [10, -12], [0, -22]]) { ell(c, x, y, 14, 11, '#c98b4b'); ell(c, x, y - 3, 11, 6, '#e0a868'); c.fillStyle = 'rgba(240,225,200,.8)'; for (let i = 0; i < 5; i++) c.fillRect(x - 8 + i * 4, y - 6, 1.5, 1.5); } });
  reg('siopao', 'products/filipino_food', 50, 40, c => { ell(c, 0, -16, 22, 17, '#fbf6ea'); ell(c, 0, -24, 14, 7, '#ffffff'); ell(c, 0, -30, 4, 2, '#e9dcc0'); c.beginPath(); c.ellipse(0, -16, 22, 17, 0, 0, TAU); stroke(c, 1.2, '#c9bda3'); fillRR(c, -14, -3, 28, 4, 2, '#e8d6a8'); });
  reg('siomai', 'products/filipino_food', 60, 30, c => { for (let i = 0; i < 4; i++) { const x = -20 + i * 13; ell(c, x, -10, 8, 9, '#f2e3b3'); ell(c, x, -16, 5, 3, '#e78c6b'); } });
  reg('lumpia', 'products/filipino_food', 70, 24, c => { for (let i = 0; i < 3; i++) { c.save(); c.translate(-14 + i * 14, -8 - i * 2); c.rotate(-.2); fillRR(c, -24, -5, 48, 10, 5, '#d4943c'); line(c, -18, -2, 18, -2, 1, '#f0c07a'); c.restore(); } });
  reg('turon', 'products/filipino_food', 70, 30, c => { for (let i = 0; i < 2; i++) { c.save(); c.translate(-12 + i * 22, -10); c.rotate(.15); fillRR(c, -26, -7, 52, 14, 7, '#b5651d'); c.fillStyle = 'rgba(255,220,140,.6)'; c.fillRect(-20, -5, 40, 3); c.restore(); } });
  reg('banana_cue', 'products/filipino_food', 40, 120, c => { line(c, 0, 0, 0, -118, 2.5, '#d8c19a'); for (let i = 0; i < 2; i++) { ell(c, 0, -40 - i * 36, 11, 18, '#b85a12'); ell(c, -3, -46 - i * 36, 4, 8, 'rgba(255,200,120,.6)'); } }, { oy: 120 });
  reg('hotdog_sandwich', 'products/filipino_food', 80, 34, c => { fillRR(c, -36, -22, 72, 20, 10, '#e0a868'); fillRR(c, -40, -26, 80, 12, 6, '#c0392b'); line(c, -30, -22, 30, -22, 2, '#f1c40f'); });
  reg('silog_plate', 'products/filipino_food', 110, 40, c => { ell(c, 0, -10, 52, 14, '#f5f5f2'); c.beginPath(); c.ellipse(0, -10, 52, 14, 0, 0, TAU); stroke(c, 1.2, '#bbb'); ell(c, -16, -18, 22, 10, '#f3e7b9'); ell(c, 20, -16, 16, 8, '#ffffff'); ell(c, 22, -17, 6, 5, '#f4c430'); fillRR(c, 0, -24, 26, 8, 3, '#9b3b2a'); });
  reg('pancit_bilao', 'products/filipino_food', 120, 40, c => { ell(c, 0, -10, 56, 16, '#c8a165'); ell(c, 0, -14, 48, 12, '#e0b45a'); for (let i = 0; i < 10; i++) line(c, -40 + i * 8, -16 + Math.sin(i) * 4, -30 + i * 8, -10, 1.5, '#c7952f'); ell(c, -12, -20, 6, 3, '#58a33d'); ell(c, 14, -18, 6, 3, '#e67e22'); ell(c, 30, -14, 6, 4, '#f1c40f'); });

  /* ======================================================================
     STORES — fictional Filipino establishments with consistent branding
     ====================================================================== */
  // Palagi Mart: a local convenience-store chain (orange sunrise "P" mark)
  function logoPalagi(c, s) {
    c.save(); c.scale(s, s);
    fillRR(c, -60, -60, 120, 120, 26, '#f28c28'); rr(c, -60, -60, 120, 120, 26); stroke(c, 4, '#a24f0a');
    c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(0, 18, 34, Math.PI, 0); c.fill();
    c.strokeStyle = '#fff6e0'; c.lineWidth = 6; for (let i = 0; i < 5; i++) { const a = Math.PI + (i + .5) * Math.PI / 5; c.beginPath(); c.moveTo(Math.cos(a) * 42, 18 + Math.sin(a) * 42); c.lineTo(Math.cos(a) * 52, 18 + Math.sin(a) * 52); c.stroke(); }
    text(c, 'P', 0, 4, 46, '#f28c28', { weight: 900 }); fillRR(c, -48, 26, 96, 8, 4, '#fff6e0');
    c.restore();
  }
  reg('logo_palagi_mart', 'ui/logos', 140, 140, c => { c.translate(0, -70); logoPalagi(c, 1); }, { oy: 140 });
  reg('sign_palagi_mart', 'stores/convenience_store', 620, 140, c => {
    fillRR(c, -306, -136, 612, 130, 14, '#1f3b5a'); rr(c, -306, -136, 612, 130, 14); stroke(c, 3);
    c.save(); c.translate(-236, -71); logoPalagi(c, .8); c.restore();
    text(c, 'PALAGI MART', 40, -88, 54, '#ffffff', { weight: 900 }); text(c, 'BUKAS 24 ORAS · LAGING MAY STOCK', 40, -40, 18, '#f9b25a', { weight: 800 });
  }, { oy: 140 });
  // Botika San Roque: neighbourhood pharmacy (green cross)
  function logoBotika(c, s) { c.save(); c.scale(s, s); fillRR(c, -50, -50, 100, 100, 18, '#ffffff'); c.fillStyle = '#1e9e57'; c.fillRect(-14, -38, 28, 76); c.fillRect(-38, -14, 76, 28); c.restore(); }
  reg('sign_botika', 'stores/pharmacy', 600, 130, c => {
    fillRR(c, -296, -126, 592, 120, 12, '#1e9e57'); rr(c, -296, -126, 592, 120, 12); stroke(c, 3);
    c.save(); c.translate(-230, -66); logoBotika(c, .8); c.restore();
    text(c, 'BOTIKA SAN ROQUE', 40, -80, 44, '#ffffff', { weight: 900 }); text(c, 'GAMOT · VITAMINS · PERSONAL CARE', 40, -36, 17, '#d6f5e3', { weight: 800 });
  }, { oy: 130 });
  // Mely's Sari-Sari Store: hand-painted sign with a soft-drink stripe
  reg('sign_sarisari_mely', 'stores/sari_sari_store', 560, 150, c => {
    fillRR(c, -276, -146, 552, 140, 8, '#f6f1df'); rr(c, -276, -146, 552, 140, 8); stroke(c, 3);
    c.fillStyle = '#d62d2d'; c.fillRect(-270, -140, 540, 34); text(c, '★ KOLA ★  ANG SARAP NG SAMAHAN', 0, -123, 16, '#fff', { weight: 900 });
    text(c, "MELY'S SARI-SARI STORE", 0, -76, 38, '#1f3b5a', { italic: true, weight: 900, font: 'Georgia, serif' });
    text(c, 'LOAD · ICE · YELO · ECASH', 0, -32, 18, '#d62d2d', { weight: 900 });
  }, { oy: 150 });
  reg('sign_panaderia', 'stores/bakery', 520, 130, c => {
    fillRR(c, -256, -126, 512, 120, 60, '#7a4a24'); rr(c, -256, -126, 512, 120, 60); stroke(c, 3);
    text(c, 'PANADERIA MALIGAYA', 0, -82, 38, '#ffe8b0', { weight: 900, font: 'Georgia, serif' }); text(c, 'Mainit na pandesal · 5AM', 0, -40, 18, '#ffd27a', { italic: true, weight: 700 });
  }, { oy: 130 });
  reg('sign_masaya', 'stores/restaurant', 560, 140, c => {
    fillRR(c, -276, -136, 552, 130, 14, '#d62d2d'); rr(c, -276, -136, 552, 130, 14); stroke(c, 3);
    ell(c, -210, -71, 44, 44, '#f4c430'); text(c, '☺', -210, -70, 54, '#d62d2d', { weight: 900 });
    text(c, 'MASAYA', 40, -88, 58, '#f4c430', { weight: 900 }); text(c, 'CHICKEN · BURGER · SPAGHETTI', 40, -36, 17, '#fff', { weight: 800 });
  }, { oy: 140 });
  reg('sign_netzone', 'stores/computer_shop', 480, 120, c => {
    fillRR(c, -236, -116, 472, 110, 10, '#111827'); rr(c, -236, -116, 472, 110, 10); stroke(c, 3);
    text(c, 'NETZONE', 0, -76, 44, '#38bdf8', { weight: 900 }); text(c, 'COMPUTER SHOP · PRINT · XEROX · ₱15/HR', 0, -34, 15, '#e5e7eb', { weight: 800 });
  }, { oy: 120 });
  reg('sign_school_supplies', 'stores/school_supplies', 480, 120, c => {
    fillRR(c, -236, -116, 472, 110, 10, '#1d5fbf'); rr(c, -236, -116, 472, 110, 10); stroke(c, 3);
    text(c, "ALING ROSA'S", 0, -78, 34, '#ffffff', { weight: 900 }); text(c, 'SCHOOL SUPPLIES · PHOTOCOPY', 0, -36, 17, '#f4c430', { weight: 800 });
  }, { oy: 120 });

  // ECASH: fictional Philippine e-wallet (teal wallet mark, lowercase wordmark)
  function logoEcash(c, s, bg) {
    c.save(); c.scale(s, s);
    if (bg !== false) { fillRR(c, -50, -50, 100, 100, 24, grad(c, 0, -50, 0, 50, [[0, '#14b8a6'], [1, '#0e7490']])); }
    fillRR(c, -30, -22, 60, 44, 9, '#ffffff'); fillRR(c, 6, -8, 30, 16, 6, '#0e7490'); ell(c, 18, 0, 4, 4, '#ffffff');
    c.strokeStyle = '#f4c430'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-30, -14); c.quadraticCurveTo(-10, -36, 18, -24); c.stroke();
    c.restore();
  }
  reg('logo_ecash', 'ui/logos', 110, 110, c => { c.translate(0, -55); logoEcash(c, 1); }, { oy: 110 });
  reg('sign_ecash_accepted', 'ui/payment', 300, 120, c => {
    fillRR(c, -146, -116, 292, 110, 14, '#ffffff'); rr(c, -146, -116, 292, 110, 14); stroke(c, 2.4, '#0e7490');
    c.save(); c.translate(-92, -61); logoEcash(c, .72); c.restore();
    text(c, 'ecash', 40, -78, 36, '#0e7490', { weight: 900 }); text(c, 'SCAN TO PAY · QR', 40, -40, 15, '#475569', { weight: 800 });
  }, { oy: 120 });

  // store fixtures
  reg('fridge_drinks', 'stores/convenience_store', 260, 560, c => {
    shadowUnder(c, 130, 10, .35);
    fillRR(c, -126, -556, 252, 556, 8, '#e9ecef'); rr(c, -126, -556, 252, 556, 8); stroke(c, 2.4);
    fillRR(c, -120, -550, 240, 50, 6, '#d62d2d'); text(c, 'COLD DRINKS', 0, -525, 22, '#fff', { weight: 900 });
    fillRR(c, -110, -490, 220, 470, 4, '#203040');
    const items = ['drink_kola', 'drink_limon', 'drink_kahel', 'drink_tsaa', 'water_malinaw', 'drink_dagitab'];
    for (let r = 0; r < 4; r++) { line(c, -110, -390 + r * 112, 110, -390 + r * 112, 3, '#9aa3aa'); for (let i = 0; i < 6; i++) { c.save(); c.translate(-90 + i * 36, -392 + r * 112); c.scale(.95, .95); drawInto(c, items[(i + r * 2) % items.length], 0); c.restore(); } }
    c.fillStyle = 'rgba(200,230,255,.16)'; c.fillRect(-110, -490, 220, 470); line(c, 0, -490, 0, -20, 3, '#c9ced3');
    c.fillStyle = 'rgba(255,255,255,.22)'; path(c, [-100, -480, -60, -480, -100, -380]); c.fill();
  }, { oy: 560 });
  reg('cashier_counter', 'stores/convenience_store', 420, 260, c => {
    shadowUnder(c, 210, 12, .35);
    fillRR(c, -206, -200, 412, 200, 6, '#f1ede4'); rr(c, -206, -200, 412, 200, 6); stroke(c, 2.4);
    fillRR(c, -214, -214, 428, 20, 4, '#3a3f46'); fillRR(c, -200, -150, 400, 30, 2, '#f28c28');
    fillRR(c, 90, -270, 80, 56, 6, '#2c3138'); fillRR(c, 98, -264, 64, 36, 3, '#7fd1c7');   // register
    c.save(); c.translate(-120, -214); c.scale(.6, .6); drawInto(c, 'sign_ecash_accepted', 0); c.restore();
  }, { oy: 260 });
  reg('store_shelf', 'stores/convenience_store', 340, 300, (c, v) => {
    shadowUnder(c, 170, 10, .3);
    fillRR(c, -166, -296, 332, 296, 4, '#2f7a5a'); fillRR(c, -158, -288, 316, 280, 2, '#eef0ec');
    const rows = [['snack_hexa', 'snack_grano', 'snack_kurba', 'snack_chipsi', 'snack_maismais', 'snack_bawangers'], ['biscuit_langit', 'biscuit_pino', 'biscuit_kremosa', 'biscuit_tsokobar'], ['noodles_kainna', 'sardines_isla', 'corned_tamis', 'noodles_kainna', 'sardines_isla']];
    rows.forEach((row, r) => { const y = -200 + r * 90; line(c, -160, y + 2, 160, y + 2, 6, '#c9ced3'); let x = -140; while (x < 140) { const n = row[Math.floor((x + 140 + v * 30) / 50) % row.length]; c.save(); c.translate(x + 22, y); drawInto(c, n, 0); c.restore(); x += REG[n].w + 2; } });
  }, { variants: [0, 1], oy: 300 });
  reg('sarisari_window', 'stores/sari_sari_store', 520, 320, c => {
    // the barred window of a sari-sari store, goods inside and sachets hanging
    fillRR(c, -256, -316, 512, 316, 6, '#3a2a1e'); fillRR(c, -244, -304, 488, 292, 4, '#1c1612');
    for (let r = 0; r < 2; r++) { line(c, -240, -170 + r * 120, 240, -170 + r * 120, 6, '#7a5a3a'); const row = r ? ['drink_kola', 'drink_kahel', 'drink_limon', 'water_malinaw', 'drink_kola', 'drink_tsaa'] : ['biscuit_langit', 'snack_hexa', 'biscuit_kremosa', 'snack_bawangers']; let x = -220; let i = 0; while (x < 210) { const n = row[i++ % row.length]; c.save(); c.translate(x + REG[n].w / 2, -172 + r * 120); drawInto(c, n, 0); c.restore(); x += REG[n].w + 6; } }
    for (let i = 0; i < 6; i++) { c.save(); c.translate(-200 + i * 80, -300); c.scale(.7, .7); drawInto(c, i % 2 ? 'shampoo_strip' : 'coffee_strip', 0, true); c.restore(); }
    c.fillStyle = '#9aa1a8'; for (let x = -240; x <= 240; x += 30) c.fillRect(x - 2, -304, 4, 292);
    fillRR(c, -256, -20, 512, 20, 3, '#5a4030'); fillRR(c, 140, -64, 90, 44, 4, '#ffffff'); text(c, 'ECASH ✓', 185, -42, 13, '#0e7490', { weight: 900 });
  }, { oy: 320 });

  /* ---------------- drawing & caching ---------------- */
  // draw a registered asset with its ground point at the current origin (no cache)
  function drawInto(c, name, v, top) {
    const R = REG[name]; if (!R) return;
    c.save(); if (top) c.translate(0, R.oy); R.draw(c, v || 0); c.restore();
  }
  // render an asset once at a given pixel scale into an offscreen canvas
  function cached(name, v, k, blur, dir) {
    dir = dir || 1; const R = REG[name]; const key = name + '|' + (v || 0) + '|' + k.toFixed(2) + '|' + (blur || 0) + '|' + dir;
    if (CACHE[key]) return CACHE[key];
    const pad = 20 + (blur || 0) * 3, cv = document.createElement('canvas');
    cv.width = Math.ceil((R.w + pad * 2) * k); cv.height = Math.ceil((R.h + pad * 2) * k);
    const c = cv.getContext('2d'); c.scale(k, k); c.translate(R.ox + pad, R.oy + pad);
    const png = PNG[name + '|' + (v || 0)];
    if (blur) { const tmp = cached(name, v, k, 0, dir); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${blur * k}px)`; c.drawImage(tmp, (pad - 20) * k, (pad - 20) * k); }
    else if (dir === -1) { c.translate(R.w - 2 * R.ox, 0); c.scale(-1, 1); FLIP = -1; try { R.draw(c, v || 0); } finally { FLIP = 1; } }
    else if (png) { c.drawImage(png, -R.ox - 20, -R.oy - 20, R.w + 40, R.h + 40); }
    else R.draw(c, v || 0);
    cv._ox = (R.ox + pad); cv._oy = (R.oy + pad);
    return (CACHE[key] = cv);
  }
  // place an asset in the world: ground point at (x, y), scale s, dir ±1
  function draw(c, name, x, y, s, o) {
    o = o || {}; const R = REG[name]; if (!R) return;
    const tr = c.getTransform(), k = Math.min(3, Math.max(.25, Math.hypot(tr.a, tr.b) * (s || 1))), q = Math.round(k * 4) / 4 || .25;
    const cv = cached(name, o.v || 0, q, o.blur || 0, o.dir || 1);
    c.save(); c.translate(x, y); c.scale((s || 1) / q, (s || 1) / q); if (o.alpha != null) c.globalAlpha *= o.alpha;
    c.drawImage(cv, -(o.dir === -1 ? cv.width / q - cv._ox : cv._ox) * q, -cv._oy * q);
    c.restore();
  }

  /* ---------------- vehicles with people (live) ---------------- */
  // A moving tricycle with its driver (and maybe a passenger) seated properly.
  // drv / pas are character looks; spin advances with distance travelled.
  const _act = {};
  function person(id, look, x, y, s, pose, o) {
    const a = _act[id] || (_act[id] = { look, phase: Math.random() * 6 });
    Object.assign(a, { look, x, y, s, facing: 1, pose, expr: o && o.expr || 'neutral', seat: o && o.seat, reach: o && o.reach, noShadow: true, noShield: true });
    return a;
  }
  function tricycle(c, x, y, s, dir, t, o) {
    o = o || {}; const v = o.v || 0, spin = (o.dist || 0) / TRIKE.wheelR, bob = Math.sin(t * 15 + v) * 1.2;
    c.save(); c.translate(x, y); c.scale(s * dir, s); FLIP = dir;
    if (o.blur) c.filter = `blur(${o.blur}px)`;
    shadowUnder(c, 290, 20, .42);
    c.translate(0, bob);
    trikeBike(c, v, spin);
    // driver on the bike's seat, hands on the grips
    if (o.driver !== false) {
      const d = person('trkd' + v, o.driver || 'tricyDriver', 70, 0, 1, 'ride', { seat: -TRIKE.seatY + 4, reach: [96, 22] });
      d.y = 0; d.x = 70; Chars.draw(c, d, t);
    }
    trikeCab(c, v);
    if (o.passenger) { const p = person('trkp' + v, o.passenger, -90, 0, 1, 'passenger', { seat: 112 }); p.x = -100; p.y = -64; Chars.draw(c, p, t); }
    trikeShell(c, v);
    c.restore(); FLIP = 1;
  }
  function jeepney(c, x, y, s, dir, t, o) {
    o = o || {}; const v = o.v || 0, bob = Math.sin(t * 11 + v) * 1.4;
    c.save(); c.translate(x, y); c.scale(s * dir, s); FLIP = dir;
    if (o.blur) c.filter = `blur(${o.blur}px)`;
    shadowUnder(c, 760, 30, .42);
    c.translate(0, bob);
    // the driver sits behind the windshield, hands on the wheel
    jeepShell(c, v, (o.dist || 0) / JEEP.r);
    const d = person('jpd' + v, o.driver || 'jeepDriver', 0, 0, 1, 'drive', { seat: 150, reach: [92, 60] });
    d.x = 300; d.y = -160;
    c.save(); c.beginPath(); c.rect(312, -476, 58, 120); c.moveTo(372, JEEP.roof + 6); c.lineTo(404, -474); c.lineTo(416, -350); c.lineTo(372, -350); c.closePath(); c.clip();
    fillRR(c, 300, -480, 130, 140, 0, 'rgba(30,29,34,.55)'); Chars.draw(c, d, t);
    c.fillStyle = 'rgba(150,195,220,.25)'; c.fillRect(370, -480, 60, 140); c.restore();
    rr(c, 312, -476, 58, 120, 8); stroke(c, 2);
    c.restore(); FLIP = 1;
  }

  /* ---------------- PNG library ---------------- */
  function load() {
    const names = (window.ASSET_FILES || []);
    return Promise.all(names.map(f => new Promise(res => {
      const im = new Image(); im.onload = () => { PNG[f.key] = im; res(); }; im.onerror = () => res(); im.src = f.src;
    })));
  }
  function list() { const out = []; for (const n in REG) for (const v of REG[n].variants) out.push({ name: n, cat: REG[n].cat, v, w: REG[n].w, h: REG[n].h, ox: REG[n].ox, oy: REG[n].oy }); return out; }

  return { REG, draw, drawInto, cached, tricycle, jeepney, flagPole, flagPH, logoEcash, logoPalagi, list, load, TRIKE, JEEP };
})();
