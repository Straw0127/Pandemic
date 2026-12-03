'use strict';
/* ==========================================================================
   CINE — cinematic close-ups. A front-facing, illustrated bust of a character
   drawn large over a blurred (depth-of-field) copy of the scene, with slow
   camera push-ins, light from one side, breathing, blinking, watery eyes,
   tears that slide and fall, rain on the glass, and over-the-shoulder shots.
   Everything is drawn live on #cine; dialogue and thoughts appear on top.
   ========================================================================== */
const Cine = (() => {
  const TAU = Math.PI * 2;
  const { shade, rgba } = A;
  let cv = null, cx = null, layer = null, lx = null, blurBg = null;
  let st = null; // current shot
  const ink = col => shade(col, -.7);
  let GRAIN = null;
  const grain = c => GRAIN || (GRAIN = c.createPattern(A.noiseCanvas(), 'repeat'));

  function init() {
    cv = document.getElementById('cine'); if (!cv) return;
    cx = cv.getContext('2d');
    layer = document.createElement('canvas'); layer.width = 1600; layer.height = 900; lx = layer.getContext('2d');
    blurBg = document.createElement('canvas'); blurBg.width = 1600; blurBg.height = 900;
  }

  /* ---------------- front-view hair ----------------
     lock = [rootX, rootY, tipX, tipY, width, bend]; head radius ≈ 100, eyes at y≈35 */
  const FH = {
    messy: { top: -136, line: -72, ear: 1,
      spikes: [[-70, -112, -96, -150, 40, 10], [-30, -128, -36, -166, 38, -8], [14, -130, 30, -164, 36, 8], [56, -116, 86, -146, 38, -8],
        [-100, -40, -134, -30, 40, -10], [100, -40, 136, -26, 40, 10], [-104, 10, -132, 50, 34, -8], [104, 10, 134, 50, 34, 8], [-98, 40, -116, 86, 26, -6], [98, 40, 118, 84, 26, 6]],
      fringe: [[-88, -100, -98, 36, 34, -8], [-66, -108, -70, 50, 30, 8], [-44, -112, -38, 30, 30, -6], [-22, -116, -24, 54, 28, 6], [0, -118, 8, 40, 28, -6], [22, -116, 18, 58, 28, 6], [44, -112, 52, 32, 30, -6], [66, -108, 70, 50, 30, 8], [88, -100, 100, 34, 34, -8], [-10, -104, 30, 20, 22, 10], [10, -104, -28, 24, 22, -10]],
      side: [[-100, -20, -110, 92, 28, -6], [100, -20, 112, 92, 28, 6]] },
    crew: { top: -118, line: -66, ear: 1, buzz: .25,
      spikes: [[-30, -112, -36, -132, 30, 4], [10, -116, 18, -134, 30, -4]],
      fringe: [[-20, -96, -10, -70, 40, 4], [14, -98, 26, -72, 36, -4]], side: [] },
    crop: { top: -120, line: -50, ear: 1,
      spikes: [],
      fringe: [[-80, -96, -84, -36, 44, 0], [-48, -104, -48, -30, 44, 0], [-14, -108, -12, -28, 44, 0], [20, -108, 20, -30, 44, 0], [54, -104, 56, -32, 44, 0], [84, -94, 86, -40, 40, 0]], side: [] },
    sidepart: { top: -124, line: -60, ear: 1, part: -40,
      spikes: [[-60, -110, -78, -138, 40, 6]],
      fringe: [[-40, -112, 96, -36, 60, -20], [-36, -100, 74, -14, 46, -16], [-40, -110, -92, -30, 44, 6], [-70, -96, -100, 10, 30, -4]], side: [[98, -40, 104, 40, 24, 4]] },
    long: { top: -122, line: -62, back: 'long', ear: 0,
      spikes: [],
      fringe: [[-60, -92, -54, 14, 30, 6], [-30, -98, -22, 22, 28, -6], [0, -100, 6, 18, 28, 6], [28, -98, 36, 22, 28, -6], [56, -92, 62, 12, 30, 6]],
      side: [[-96, -50, -124, 230, 50, -14], [96, -50, 124, 230, 50, 14], [-86, -10, -100, 150, 28, -8], [86, -10, 100, 150, 28, 8]] },
    pony: { top: -122, line: -70, back: 'pony', ear: 1,
      spikes: [],
      fringe: [[-80, -100, 40, -14, 54, -14], [-60, -108, 70, -40, 42, -12]],
      side: [[-96, -40, -100, 50, 18, -4], [96, -40, 102, 40, 16, 4]] },
    bob: { top: -122, line: -62, back: 'bob', ear: 0,
      fringe: [[-70, -92, -66, -16, 40, 2], [-36, -98, -34, -10, 40, -2], [0, -100, 2, -10, 40, 2], [36, -98, 38, -10, 40, -2], [70, -92, 70, -16, 40, 2]],
      spikes: [], side: [[-98, -40, -110, 110, 52, -6], [98, -40, 110, 110, 52, 6]] },
    spikeUp: { top: -126, line: -72, ear: 1, buzz: .2, band: true,
      spikes: [[-74, -100, -100, -146, 32, 6], [-40, -118, -50, -170, 32, -6], [-4, -124, 0, -178, 32, 6], [32, -120, 44, -170, 32, -6], [66, -104, 92, -148, 30, 6]],
      fringe: [[-22, -100, -14, -76, 32, 4], [18, -100, 28, -78, 28, -4]], side: [] },
    curly: { top: -140, line: -56, ear: 1, curly: true,
      spikes: [[-96, -84, -118, -96, 56, 18], [-64, -116, -80, -140, 56, -18], [-22, -132, -26, -156, 56, 18], [22, -132, 28, -156, 56, -18], [64, -116, 82, -138, 56, 18], [96, -84, 118, -94, 56, -18], [-108, -30, -128, -12, 50, 16], [108, -30, 128, -12, 50, -16]],
      fringe: [[-74, -92, -76, -50, 46, 16], [-38, -102, -36, -50, 46, -16], [0, -106, 2, -52, 46, 16], [38, -102, 40, -50, 46, -16], [74, -92, 76, -50, 46, 16]], side: [] },
    bun: { top: -120, line: -74, back: 'bun', ear: 1,
      spikes: [], fringe: [[-30, -108, 60, -60, 50, -10]], side: [[-94, -40, -98, 40, 12, -3], [94, -40, 98, 30, 10, 3]] },
  };
  const STYLE_OF = { migsRef: 'messy', migsRefLong: 'messy', migs: 'messy', migsLong: 'messy', messy: 'messy', crew: 'crew', buzz: 'crew', crop: 'crop', sidepart: 'sidepart', long: 'long', longTied: 'long', pony: 'pony', bob: 'bob', bobTeacher: 'bob', bun: 'bun', spikeUp: 'spikeUp', curly: 'curly' };

  function lock(p, rx, ry, tx, ty, w, bend) {
    const dx = tx - rx, dy = ty - ry, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, r = w / 2;
    const mx = rx + dx * .5 + nx * bend, my = ry + dy * .5 + ny * bend;
    p.moveTo(rx - nx * r, ry - ny * r);
    p.quadraticCurveTo(mx - nx * r * .7, my - ny * r * .7, tx, ty);
    p.quadraticCurveTo(mx + nx * r * .9, my + ny * r * .9, rx + nx * r, ry + ny * r);
    p.arc(rx, ry, r, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
    p.closePath();
  }
  const HP = {};
  function hairPaths(style) {
    if (HP[style]) return HP[style];
    const S = FH[style] || FH.crew, top = S.top;
    const mass = new Path2D();
    mass.moveTo(-106, 40); mass.bezierCurveTo(-118, -60, -70, top, 0, top); mass.bezierCurveTo(70, top, 118, -60, 106, 40);
    mass.quadraticCurveTo(96, S.line + 10, 60, S.line); mass.quadraticCurveTo(0, S.line - 16, -60, S.line); mass.quadraticCurveTo(-96, S.line + 10, -106, 40); mass.closePath();
    const front = new Path2D(); front.addPath(mass);
    (S.spikes || []).forEach(l => lock(front, ...l));
    (S.fringe || []).forEach(l => lock(front, ...l));
    const side = new Path2D(); (S.side || []).forEach(l => lock(side, ...l));
    const lines = new Path2D();
    (S.fringe || []).concat(S.side || []).forEach(([rx, ry, tx, ty, w, b]) => { lines.moveTo(rx + (tx - rx) * .35, ry + (ty - ry) * .35); lines.quadraticCurveTo(rx + (tx - rx) * .65 + b * .5, ry + (ty - ry) * .65, tx - (tx - rx) * .06, ty - (ty - ry) * .06); });
    return (HP[style] = { S, mass, front, side, lines });
  }

  /* ---------------- the face ---------------- */
  const FACE = new Path2D();
  FACE.moveTo(-90, -20); FACE.bezierCurveTo(-94, -110, 94, -110, 90, -20);
  FACE.bezierCurveTo(90, 44, 64, 100, 26, 126); FACE.quadraticCurveTo(0, 140, -26, 126); FACE.bezierCurveTo(-64, 100, -90, 44, -90, -20); FACE.closePath();

  function eye(c, x, side, L, E, P, t) {
    const fem = !!L.fem, W = fem ? 52 : 50, H = fem ? 44 : 38, y = 34;
    let mode = P.blink ? 'closed' : E.eyes || 'open';
    if (mode === 'closedSad' && P.blink) mode = 'closedSad';
    const irisC = L.eye || '#4a2a1a';
    c.save(); c.translate(x, y);
    if (side < 0) c.scale(-1, 1);              // draw the right eye, mirror for the left one; outer corner toward +x
    const lid = { open: 0, soft: .22, half: .44, down: .42, drained: .5, side: .14, up: 0, wide: 0, shock: 0, angry: .12 }[mode];
    if (mode === 'closed' || mode === 'closedSad' || mode === 'happy') {
      c.strokeStyle = '#1c120e'; c.lineCap = 'round'; c.lineWidth = 6;
      c.beginPath();
      if (mode === 'happy') { c.moveTo(-W * .5, 6); c.quadraticCurveTo(0, -16, W * .5, 4); }
      else { c.moveTo(-W * .5, -2); c.quadraticCurveTo(0, mode === 'closedSad' ? 12 : 14, W * .5, -4); }
      c.stroke();
      c.lineWidth = 3; c.beginPath(); c.moveTo(W * .45, -3); c.lineTo(W * .62, mode === 'happy' ? -2 : 2); c.stroke(); // outer lash
      if (E.tears) { c.strokeStyle = 'rgba(200,235,255,.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-W * .3, mode === 'happy' ? 4 : 10); c.quadraticCurveTo(0, mode === 'happy' ? 0 : 16, W * .4, 6); c.stroke(); }
      c.restore(); return;
    }
    let ry = H / 2, ir = 1, glint = 1;
    if (mode === 'wide') { ry *= 1.12; ir = .82; }
    if (mode === 'shock') { ry *= 1.18; ir = .6; glint = .5; }
    if (E.dull) glint = 0;
    const look = P.lookX || 0, lookY = (mode === 'down' ? 6 : mode === 'up' ? -6 : 0) + (P.lookY || 0) + (E.nod || 0) * 20;
    const shape = new Path2D();
    shape.moveTo(-W * .5, 4); shape.bezierCurveTo(-W * .4, -ry * 1.05, W * .3, -ry * 1.2, W * .56, -4);
    shape.bezierCurveTo(W * .5, ry * .7, -W * .2, ry * 1.05, -W * .5, 4); shape.closePath();
    c.fillStyle = '#fbf8f4'; c.fill(shape);
    c.save(); c.clip(shape);
    // iris + pupil + light
    const ix = look * 8 + 2, iy = 3 + lookY, rr = ry * .95 * ir;
    const g = c.createLinearGradient(0, iy - rr, 0, iy + rr);
    g.addColorStop(0, shade(irisC, -.6)); g.addColorStop(.5, irisC); g.addColorStop(1, shade(irisC, .55));
    c.beginPath(); c.ellipse(ix, iy, rr * .84, rr, 0, 0, TAU); c.fillStyle = g; c.fill();
    c.strokeStyle = shade(irisC, -.7); c.lineWidth = 2; c.stroke();
    c.save(); c.translate(ix, iy); c.scale(.84, 1);
    c.strokeStyle = rgba(shade(irisC, .55), .32); c.lineWidth = 1.3; c.beginPath();
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + .1; c.moveTo(Math.cos(a) * rr * .42, Math.sin(a) * rr * .42); c.lineTo(Math.cos(a) * rr * (.82 + (i % 3) * .05), Math.sin(a) * rr * (.82 + (i % 3) * .05)); }
    c.stroke();
    c.strokeStyle = rgba(shade(irisC, -.75), .55); c.lineWidth = 3.4; c.beginPath(); c.arc(0, 0, rr * .93, 0, TAU); c.stroke();
    c.restore();
    c.beginPath(); c.ellipse(ix, iy - 1, rr * .38, rr * .46, 0, 0, TAU); c.fillStyle = '#0f0806'; c.fill();
    c.fillStyle = rgba(shade(irisC, .7), .45); c.beginPath(); c.ellipse(ix, iy + rr * .55, rr * .55, rr * .25, 0, 0, TAU); c.fill();
    // the upper lid's shadow on the eyeball
    c.fillStyle = 'rgba(60,30,40,.28)'; c.beginPath(); c.ellipse(0, -ry * .9, W * .7, ry * .55, 0, 0, TAU); c.fill();
    if (glint) {
      const wet = (E.watery || E.tears) ? 1.25 : 1, tw = 1 + Math.sin(t * 2.3) * .04;
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ix - rr * .35, iy - rr * .42, 6.5 * wet * tw, 8.5 * wet * tw, -.4, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(ix + rr * .38, iy + rr * .35, 2.8 * wet, 2.8 * wet, 0, 0, TAU); c.fill();
      if (wet > 1) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(ix + rr * .1, iy - rr * .1, 2, 2, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(ix - rr * .6, iy + rr * .3, 1.6, 1.6, 0, 0, TAU); c.fill(); }
    }
    // lid closing from the top
    if (lid > 0) { c.fillStyle = P.skin; c.fillRect(-W, -ry * 1.6, W * 2, ry * 2.2 * lid + ry * .2); }
    c.restore();
    // lashes: a thick upper line, heavier toward the outer corner, a flick, a lighter lower line
    const ly = -ry + ry * 2 * lid;
    c.strokeStyle = '#1a100c'; c.lineCap = 'round'; c.lineJoin = 'round';
    c.lineWidth = 6; c.beginPath(); c.moveTo(-W * .52, 3 + lid * 6); c.bezierCurveTo(-W * .36, ly - 4, W * .3, ly - 6 + lid * 2, W * .58, -3 + lid * 4); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(W * .5, -4 + lid * 4); c.quadraticCurveTo(W * .66, -6, W * .74, fem ? -14 : -9); c.stroke();
    if (fem) { c.lineWidth = 2.6; c.beginPath(); c.moveTo(W * .36, ly - 2); c.lineTo(W * .5, ly - 12); c.stroke(); }
    c.lineWidth = 2; c.strokeStyle = 'rgba(40,20,16,.55)'; c.beginPath(); c.moveTo(-W * .25, ry * .8); c.quadraticCurveTo(W * .2, ry * .95, W * .5, ry * .2); c.stroke();
    // double-eyelid crease
    c.lineWidth = 2; c.strokeStyle = 'rgba(80,40,30,.35)'; c.beginPath(); c.moveTo(-W * .3, -ry - 8 + lid * 4); c.quadraticCurveTo(W * .1, -ry - 14, W * .5, -ry - 4); c.stroke();
    // wet lower rim
    if (E.watery || E.tears) { c.strokeStyle = `rgba(215,240,255,${.75 + Math.sin(t * 3) * .15})`; c.lineWidth = 3.2; c.beginPath(); c.moveTo(-W * .3, ry * .72); c.quadraticCurveTo(W * .15, ry * 1.02, W * .52, ry * .3); c.stroke(); }
    if (E.bags) { c.strokeStyle = 'rgba(90,50,80,.3)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-W * .3, ry + 8); c.quadraticCurveTo(W * .1, ry + 16, W * .45, ry + 4); c.stroke(); }
    c.restore();
  }
  function brows(c, L, E) {
    const bc = shade(L.hair || '#222', .08), y = -12;
    [-1, 1].forEach(s => {
      const inY = y + (E.bi || 0) * 2.2, outY = y + 3 + (E.bo || 0) * 2.2 - (E.raise && s > 0 ? 10 : 0);
      c.strokeStyle = bc; c.lineCap = 'round'; c.lineWidth = L.fem ? 5 : 7;
      c.beginPath(); c.moveTo(s * 18, inY); c.quadraticCurveTo(s * 44, Math.min(inY, outY) - 8, s * 72, outY); c.stroke();
    });
  }
  function mouth(c, L, E, P, t) {
    let m = E.mouth || 'soft';
    if (P.talk) { const v = Math.sin(t * 12.5) * .6 + Math.sin(t * 7.3) * .4; if (v > .05) m = /smile|grin/.test(m) ? 'openS' : (v > .5 ? 'open' : 'openSm'); }
    const y = 100, mc = '#7a3530', k = L.mw || 1;
    c.strokeStyle = mc; c.lineWidth = 3.4; c.lineCap = 'round'; c.fillStyle = '#5a1e1c';
    c.beginPath();
    const tremble = E.cry ? Math.sin(t * 22) * 1.4 : 0;
    switch (m) {
      case 'smile': c.moveTo(-16 * k, y - 3); c.quadraticCurveTo(0, y + 9, 16 * k, y - 3); c.stroke(); break;
      case 'smileS': c.moveTo(-10 * k, y - 1); c.quadraticCurveTo(0, y + 5, 10 * k, y - 1); c.stroke(); break;
      case 'soft': c.moveTo(-9 * k, y); c.quadraticCurveTo(0, y + 3, 9 * k, y); c.stroke(); break;
      case 'line': c.moveTo(-11 * k, y + 1); c.lineTo(11 * k, y + 1); c.stroke(); break;
      case 'frown': c.moveTo(-14 * k, y + 5); c.quadraticCurveTo(0, y - 5, 14 * k, y + 5); c.stroke(); break;
      case 'frownS': c.moveTo(-9 * k, y + 3); c.quadraticCurveTo(0, y - 2, 9 * k, y + 3); c.stroke(); break;
      case 'wavy': c.moveTo(-14 * k, y + 2 + tremble); c.quadraticCurveTo(-7, y - 4, 0, y + 1 - tremble); c.quadraticCurveTo(7, y + 5, 14 * k, y + tremble); c.stroke(); break;
      case 'smirk': case 'smirkS': c.moveTo(-10 * k, y + 2); c.quadraticCurveTo(4, y + 4, 14 * k, y - 5); c.stroke(); break;
      case 'slack': c.ellipse(0, y + 2, 7 * k, 4, 0, 0, TAU); c.fill(); break;
      case 'o': c.ellipse(0, y + 2, 7, 9, 0, 0, TAU); c.fill(); break;
      case 'gasp': c.ellipse(0, y + 4 + tremble, 11, 13, 0, 0, TAU); c.fill(); c.fillStyle = '#c56a66'; c.beginPath(); c.ellipse(0, y + 11, 6, 4, 0, 0, TAU); c.fill(); break;
      case 'teeth': c.moveTo(-14, y - 2); c.lineTo(14, y - 3); c.lineTo(12, y + 8); c.lineTo(-12, y + 8); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.stroke(); break;
      case 'openSm': c.ellipse(0, y + 2, 8 * k, 5, 0, 0, TAU); c.fill(); break;
      case 'open': c.moveTo(-12 * k, y - 2); c.quadraticCurveTo(0, y + 20, 12 * k, y - 2); c.closePath(); c.fill(); c.fillStyle = '#c56a66'; c.beginPath(); c.ellipse(0, y + 8, 6, 3.5, 0, 0, TAU); c.fill(); break;
      default: { // openS / grin
        c.moveTo(-18 * k, y - 4); c.quadraticCurveTo(0, y - 6, 18 * k, y - 4); c.quadraticCurveTo(0, y + 24, -18 * k, y - 4); c.closePath(); c.fill();
        c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-20, y - 8, 40, 7); c.fillStyle = '#c56a66'; c.beginPath(); c.ellipse(0, y + 14, 9, 5, 0, 0, TAU); c.fill(); c.restore();
      }
    }
    c.strokeStyle = 'rgba(120,60,50,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, y + 14); c.quadraticCurveTo(0, y + 16, 6, y + 14); c.stroke();
  }
  function tears(c, E, t) {
    if (!E.tears) return;
    const streams = E.cry ? [-1, 1] : [1];
    streams.forEach(s => {
      const x0 = s * 52, y0 = 52;
      // a glossy wet trail down the cheek
      c.strokeStyle = 'rgba(190,225,255,.45)'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + s * 2, y0 + 30, x0 - s * 4, y0 + 60, x0 - s * 10, y0 + 88); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.6; c.stroke();
      for (let i = 0; i < (E.cry ? 3 : 2); i++) {
        const k = (t * .33 + i / 3 + (s > 0 ? 0 : .5)) % 1, yy = y0 + k * 92, xx = x0 - s * 10 * k;
        const r = 4 + k * 2;
        c.fillStyle = `rgba(200,232,255,${.95 - k * .3})`; c.beginPath(); c.moveTo(xx, yy - r * 2.2); c.quadraticCurveTo(xx + r, yy - r * .3, xx, yy + r); c.quadraticCurveTo(xx - r, yy - r * .3, xx, yy - r * 2.2); c.fill();
        c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(xx - r * .3, yy - r * .4, r * .32, 0, TAU); c.fill();
      }
      // a drop gathering at the jaw, then falling
      const f = (t * .5 + (s > 0 ? 0 : .4)) % 1;
      if (f > .55) { const q = (f - .55) / .45; c.fillStyle = `rgba(200,232,255,${.9 - q * .6})`; c.beginPath(); c.arc(x0 - s * 12, y0 + 94 + q * q * 120, 4.5, 0, TAU); c.fill(); }
    });
  }

  /* ---------------- clothing (front) ---------------- */
  function torso(c, L, P, t) {
    const col = L.top === 'hoodieP' ? L.topC : (L.hoodie || L.over || L.cardigan || L.topC || '#777'), base = L.topC || '#777';
    const br = Math.sin(t * 1.5) * 2;
    const body = new Path2D();
    body.moveTo(-44, 156); body.bezierCurveTo(-110, 172, -186, 180, -214, 236 + br); body.quadraticCurveTo(-232, 300, -236, 700); body.lineTo(236, 700); body.quadraticCurveTo(232, 300, 214, 236 + br); body.bezierCurveTo(186, 180, 110, 172, 44, 156); body.closePath();
    // neck
    c.fillStyle = P.skin; c.beginPath(); c.moveTo(-40, 90); c.lineTo(-44, 175); c.lineTo(44, 175); c.lineTo(40, 90); c.closePath(); c.fill();
    c.fillStyle = shade(P.skin, -.28); c.beginPath(); c.moveTo(-42, 100); c.quadraticCurveTo(0, 150, 42, 100); c.lineTo(42, 130); c.quadraticCurveTo(0, 170, -42, 130); c.closePath(); c.fill();
    const under = (L.top === 'hoodieP' || L.hoodie || L.over || L.cardigan) ? (L.hoodie || L.over || L.cardigan ? base : (L.collar || '#f2f2ef')) : null;
    { const cg = c.createLinearGradient(0, 150, 0, 700); cg.addColorStop(0, shade(col, .12)); cg.addColorStop(.5, col); cg.addColorStop(1, shade(col, -.25)); c.fillStyle = cg; }
    c.fill(body);
    c.save(); c.clip(body);
    { const sg = c.createLinearGradient(-300, 0, -60, 0); sg.addColorStop(0, rgba(shade(col, -.45), .7)); sg.addColorStop(1, rgba(shade(col, -.45), 0)); c.fillStyle = sg; c.fillRect(-300, 160, 300, 600); } // shadow side
    { const rg2 = c.createLinearGradient(300, 0, 150, 0); rg2.addColorStop(0, rgba(shade(col, .45), .35)); rg2.addColorStop(1, rgba(shade(col, .45), 0)); c.fillStyle = rg2; c.fillRect(150, 160, 150, 600); } // rim light
    [[-160, 232], [165, 228]].forEach(([x, y], i) => { const hg = c.createRadialGradient(x, y, 4, x, y, 90); hg.addColorStop(0, rgba(shade(col, .35), i ? .3 : .12)); hg.addColorStop(1, rgba(shade(col, .35), 0)); c.fillStyle = hg; c.fillRect(x - 100, y - 100, 200, 200); });
    // shoulder seams, stitched
    c.setLineDash([7, 6]); c.strokeStyle = rgba(shade(col, .3), .35); c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-70, 176); c.quadraticCurveTo(-150, 210, -176, 330); c.moveTo(70, 176); c.quadraticCurveTo(150, 210, 176, 330); c.stroke(); c.setLineDash([]);
    // knit/fleece texture
    c.save(); c.globalAlpha = L.top === 'hoodieP' || L.top === 'oversized' ? .16 : .1; c.globalCompositeOperation = 'overlay'; c.fillStyle = grain(c); c.fillRect(-300, 140, 600, 600); c.restore();
    // folds
    c.strokeStyle = rgba(shade(col, -.45), .5); c.lineWidth = 3;
    [[-150, 260, -120, 420], [130, 250, 150, 420], [-60, 330, -40, 520], [70, 340, 60, 520]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2 + 14, (b + e) / 2, d, e); c.stroke(); });
    if (L.overPlaid) { c.globalAlpha = .3; const pc = L.overPlaid; for (let i = -12; i < 12; i++) { c.fillStyle = pc; c.fillRect(i * 26, 150, 5, 600); c.fillRect(-300, 160 + (i + 12) * 26, 600, 5); } c.globalAlpha = 1; }
    c.restore();
    c.strokeStyle = ink(col); c.lineWidth = 4; c.stroke(body);
    c.strokeStyle = rgba(ink(col), .7); c.lineWidth = 3; c.beginPath(); c.moveTo(-180, 300); c.quadraticCurveTo(-176, 460, -184, 700); c.moveTo(180, 300); c.quadraticCurveTo(176, 460, 184, 700); c.stroke();
    if (L.top === 'hoodieP') {
      // hood folded around the neck, the white collar points, two drawstrings
      c.fillStyle = shade(col, -.12);
      c.beginPath(); c.moveTo(-130, 190); c.bezierCurveTo(-120, 120, -60, 120, 0, 150); c.bezierCurveTo(60, 120, 120, 120, 130, 190); c.bezierCurveTo(90, 210, 50, 184, 0, 200); c.bezierCurveTo(-50, 184, -90, 210, -130, 190); c.closePath(); c.fill();
      c.strokeStyle = ink(col); c.lineWidth = 3.5; c.stroke();
      c.strokeStyle = rgba(shade(col, -.5), .6); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-100, 170); c.quadraticCurveTo(0, 140, 100, 170); c.stroke();
      const cc = L.collar || '#f2f2ef';
      c.fillStyle = cc; c.strokeStyle = '#9a9a96'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(-42, 160); c.lineTo(-6, 214); c.lineTo(-48, 206); c.lineTo(-62, 176); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(42, 160); c.lineTo(6, 214); c.lineTo(48, 206); c.lineTo(62, 176); c.closePath(); c.fillStyle = shade(cc, -.06); c.fill(); c.stroke();
      c.strokeStyle = '#ecece8'; c.lineWidth = 6; c.lineCap = 'round';
      const sw = Math.sin(t * 1.2) * 3;
      c.beginPath(); c.moveTo(-34, 204); c.quadraticCurveTo(-38 + sw, 270, -36 + sw, 330); c.moveTo(34, 204); c.quadraticCurveTo(38 + sw, 260, 36 + sw, 318); c.stroke();
      c.fillStyle = '#b9bdc2'; c.fillRect(-41 + sw, 326, 10, 18); c.fillRect(31 + sw, 314, 10, 18);
    } else if (L.hoodie || L.over || L.cardigan) {
      // open jacket over a shirt
      c.fillStyle = under || '#f2f2ef'; c.beginPath(); c.moveTo(-60, 160); c.lineTo(60, 160); c.lineTo(80, 700); c.lineTo(-80, 700); c.closePath(); c.fill();
      c.strokeStyle = ink(col); c.lineWidth = 4; c.beginPath(); c.moveTo(-60, 160); c.lineTo(-80, 700); c.moveTo(60, 160); c.lineTo(80, 700); c.stroke();
      if (L.top === 'polo') { collarPolo(c, under); }
      if (L.lace) lace(c, L.lace);
    } else if (L.top === 'polo' || L.top === 'blouse' || L.top === 'blouseL') {
      collarPolo(c, base);
      if (L.top === 'blouse' && L.bow) { c.fillStyle = L.bow; c.beginPath(); c.moveTo(0, 196); c.lineTo(-36, 176); c.lineTo(-36, 220); c.closePath(); c.moveTo(0, 196); c.lineTo(36, 176); c.lineTo(36, 220); c.closePath(); c.fill(); c.beginPath(); c.arc(0, 196, 9, 0, TAU); c.fillStyle = shade(L.bow, -.2); c.fill(); }
      if (L.lace) lace(c, L.lace);
    } else if (L.top === 'tank') {
      c.fillStyle = P.skin; c.beginPath(); c.moveTo(-250, 300); c.bezierCurveTo(-230, 190, -120, 170, -40, 150); c.lineTo(-90, 160); c.bezierCurveTo(-120, 260, -160, 300, -190, 320); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(250, 300); c.bezierCurveTo(230, 190, 120, 170, 40, 150); c.lineTo(90, 160); c.bezierCurveTo(120, 260, 160, 300, 190, 320); c.closePath(); c.fill();
      c.fillStyle = P.skin; c.beginPath(); c.moveTo(-60, 160); c.quadraticCurveTo(0, 260, 60, 160); c.closePath(); c.fill();
    } else {
      c.strokeStyle = ink(base); c.lineWidth = 4; c.beginPath(); c.moveTo(-58, 160); c.quadraticCurveTo(0, 214, 58, 160); c.stroke();
      c.fillStyle = P.skin; c.beginPath(); c.moveTo(-56, 158); c.quadraticCurveTo(0, 208, 56, 158); c.closePath(); c.fill();
      if (L.print) printGraphic(c, L.print, L.top === 'oversized' ? 340 : 320);
    }
  }
  // screen-printed tee graphic: a sun over the Sierra Madre, a rice-field arc, and a name — slightly worn
  const PRINTS = {};
  function printGraphic(c, col, y) {
    let k = PRINTS[col];
    if (!k) {
      k = PRINTS[col] = document.createElement('canvas'); k.width = 160; k.height = 170; const x = k.getContext('2d');
      x.translate(80, 74); x.strokeStyle = rgba(col, .92); x.fillStyle = rgba(col, .92); x.lineWidth = 4;
      x.beginPath(); x.arc(0, -10, 44, Math.PI, 0); x.stroke();
      x.beginPath(); x.arc(0, -10, 20, Math.PI, 0); x.fill();
      for (let i = 0; i < 7; i++) { const a = Math.PI + (i + .5) / 7 * Math.PI; x.beginPath(); x.moveTo(Math.cos(a) * 26, -10 + Math.sin(a) * 26); x.lineTo(Math.cos(a) * 36, -10 + Math.sin(a) * 36); x.stroke(); }
      x.beginPath(); x.moveTo(-56, -10); x.lineTo(-26, -34); x.lineTo(-8, -18); x.lineTo(14, -40); x.lineTo(56, -10); x.closePath(); x.fill();
      for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-56, 2 + i * 9); x.quadraticCurveTo(0, -6 + i * 9, 56, 2 + i * 9); x.stroke(); }
      x.font = '800 21px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('SAN ROQUE', 0, 58);
      x.font = '600 11px system-ui, sans-serif'; x.fillText('NUEVA ECIJA', 0, 76);
      // worn print: knock tiny holes out of it
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = .3; x.fillStyle = x.createPattern(A.noiseCanvas(), 'repeat'); x.fillRect(0, 0, 160, 170);
    }
    c.drawImage(k, -80, y - 74);
  }
  function collarPolo(c, col) {
    c.fillStyle = col || '#f6f6f2'; c.strokeStyle = '#8a8e96'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-46, 150); c.lineTo(-2, 210); c.lineTo(-70, 220); c.lineTo(-86, 172); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(46, 150); c.lineTo(2, 210); c.lineTo(70, 220); c.lineTo(86, 172); c.closePath(); c.fill(); c.stroke();
  }
  function lace(c, col) { c.strokeStyle = col; c.lineWidth = 9; c.beginPath(); c.moveTo(-60, 200); c.quadraticCurveTo(-30, 420, 0, 470); c.quadraticCurveTo(30, 420, 60, 200); c.stroke(); }

  /* ---------------- whole bust ---------------- */
  function bust(c, L, E, P, t) {
    const hs = HP[STYLE_OF[L.hairS]] || hairPaths(STYLE_OF[L.hairS] || (L.fem ? 'long' : 'crew'));
    const hair = L.hair || '#1a1412', hi = L.hairHi || shade(hair, .4);
    const S = hs.S;
    // hair behind the head
    c.save();
    c.fillStyle = shade(hair, -.15); c.strokeStyle = ink(hair); c.lineWidth = 5; c.lineJoin = 'round';
    if (S.back === 'long') { const sw = Math.sin(t * 1.1) * 4; c.beginPath(); c.moveTo(-110, -40); c.bezierCurveTo(-170, 120, -190 + sw, 300, -160 + sw, 420); c.lineTo(160 + sw, 420); c.bezierCurveTo(190 + sw, 300, 170, 120, 110, -40); c.closePath(); c.fill(); c.stroke(); }
    if (S.back === 'bob') { c.beginPath(); c.moveTo(-110, -40); c.bezierCurveTo(-140, 60, -130, 140, -96, 150); c.lineTo(96, 150); c.bezierCurveTo(130, 140, 140, 60, 110, -40); c.closePath(); c.fill(); c.stroke(); }
    if (S.back === 'pony') { const sw = Math.sin(t * 2.2) * 8; c.beginPath(); c.moveTo(60, -110); c.bezierCurveTo(160, -150, 190 + sw, -20, 150 + sw, 90); c.bezierCurveTo(140, 20, 120, -40, 80, -70); c.closePath(); c.fill(); c.stroke(); c.fillStyle = L.scrunchie || '#fc3'; c.beginPath(); c.ellipse(78, -104, 18, 14, .5, 0, TAU); c.fill(); }
    if (S.back === 'bun') { c.beginPath(); c.arc(0, -134, 40, 0, TAU); c.fill(); c.stroke(); }
    c.restore();
    torso(c, L, P, t);
    // ears
    if (S.ear) { [-1, 1].forEach(s => { c.beginPath(); c.ellipse(s * 94, 30, 14, 24, s * .15, 0, TAU); c.fillStyle = P.skin; c.fill(); c.strokeStyle = ink(P.skin); c.lineWidth = 3; c.stroke(); c.beginPath(); c.ellipse(s * 94, 30, 6, 13, s * .15, 0, TAU); c.fillStyle = shade(P.skin, -.2); c.fill(); }); }
    // face
    c.fillStyle = P.skin; c.fill(FACE);
    c.save(); c.clip(FACE);
    const g = c.createLinearGradient(-100, 0, 100, 0); g.addColorStop(0, rgba(shade(P.skin, -.3), .55)); g.addColorStop(.35, rgba(P.skin, 0)); g.addColorStop(1, rgba(shade(P.skin, .18), .25));
    c.fillStyle = g; c.fillRect(-110, -120, 220, 270);
    // hair shadow on the forehead
    c.save(); c.translate(4, 14); c.fillStyle = rgba(shade(P.skin, -.4), .45); c.fill(hs.front); c.restore();
    c.fillStyle = rgba('#f08080', L.fem ? .16 : .08); c.beginPath(); c.ellipse(-54, 72, 24, 12, 0, 0, TAU); c.ellipse(54, 72, 24, 12, 0, 0, TAU); c.fill();
    // painted skin: a soft key highlight on forehead + cheekbone, eye sockets, warm nose tip, cooler jaw, grain
    { const hl = c.createRadialGradient(34, -6, 6, 34, -6, 110); hl.addColorStop(0, rgba(shade(P.skin, .28), .32)); hl.addColorStop(1, rgba(shade(P.skin, .28), 0)); c.fillStyle = hl; c.fillRect(-110, -120, 220, 270); }
    c.fillStyle = rgba(shade(P.skin, -.3), .16); c.beginPath(); c.ellipse(-44, 16, 34, 16, 0, 0, TAU); c.ellipse(44, 16, 34, 16, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(214,104,96,.13)'; c.beginPath(); c.ellipse(5, 72, 12, 8, 0, 0, TAU); c.fill();
    { const jg = c.createLinearGradient(0, 70, 0, 140); jg.addColorStop(0, rgba(shade(P.skin, -.3), 0)); jg.addColorStop(1, rgba(shade(P.skin, -.35), .35)); c.fillStyle = jg; c.fillRect(-110, 70, 220, 80); }
    c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.ellipse(62, 50, 12, 6, -.4, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.ellipse(-60, 50, 10, 5, .4, 0, TAU); c.fill();
    c.save(); c.globalAlpha = .07; c.globalCompositeOperation = 'overlay'; c.fillStyle = grain(c); c.fillRect(-110, -120, 220, 270); c.restore();
    c.restore();
    c.strokeStyle = ink(P.skin); c.lineWidth = 3.5; c.stroke(FACE);
    // nose, mouth
    c.strokeStyle = rgba(shade(P.skin, -.45), .8); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, 60); c.quadraticCurveTo(10, 72, 2, 76); c.stroke();
    c.fillStyle = rgba('#fff', .4); c.beginPath(); c.ellipse(4, 64, 2.5, 5, 0, 0, TAU); c.fill();
    if (!L.mask || P.maskDown) mouth(c, L, E, P, t);
    if (L.freckles) { c.fillStyle = rgba(shade(P.skin, -.4), .5); [[-60, 64], [-48, 70], [-56, 76], [52, 66], [62, 72]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); }); }
    if (L.mole) { c.fillStyle = '#3a2418'; c.beginPath(); c.arc(46, 96, 2.6, 0, TAU); c.fill(); }
    // blush
    const bl = (E.blush || 0) + (P.blush || 0);
    if (bl > 0) { c.fillStyle = `rgba(240,110,120,${.35 * bl})`; c.beginPath(); c.ellipse(-56, 70, 26, 12, 0, 0, TAU); c.ellipse(56, 70, 26, 12, 0, 0, TAU); c.fill(); c.strokeStyle = `rgba(210,80,90,${.7 * bl})`; c.lineWidth = 2; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(s * 40 + i * 8 - 12, 78); c.lineTo(s * 40 + i * 8 - 6, 64); c.stroke(); } }
    // eyes, then brows
    eye(c, -44, -1, L, E, P, t); eye(c, 44, 1, L, E, P, t);
    tears(c, E, t);
    if (L.mask && !P.maskDown) { c.fillStyle = L.mask; c.beginPath(); c.moveTo(-96, 50); c.quadraticCurveTo(0, 30, 96, 50); c.quadraticCurveTo(92, 120, 0, 138); c.quadraticCurveTo(-92, 120, -96, 50); c.closePath(); c.fill(); c.strokeStyle = shade(L.mask, -.35); c.lineWidth = 3; c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-70, 70 + i * 18); c.quadraticCurveTo(0, 60 + i * 20, 70, 70 + i * 18); c.stroke(); } }
    // hair in front
    c.save(); c.lineJoin = 'round';
    c.strokeStyle = ink(hair); c.lineWidth = 7; c.stroke(hs.front); c.stroke(hs.side);
    { const hg = c.createLinearGradient(0, S.top - 20, 0, 70); hg.addColorStop(0, shade(hair, .16)); hg.addColorStop(.45, hair); hg.addColorStop(1, shade(hair, -.35)); c.fillStyle = hg; }
    c.fill(hs.front); c.fill(hs.side);
    c.save(); c.clip(hs.front);
    { const sg = c.createLinearGradient(-160, 0, 40, 0); sg.addColorStop(0, rgba(shade(hair, -.5), .6)); sg.addColorStop(1, rgba(shade(hair, -.5), 0)); c.fillStyle = sg; c.fillRect(-160, -200, 200, 300); }
    if (S.buzz) { c.fillStyle = rgba(P.skin, S.buzz); c.fillRect(-120, -140, 240, 120); }
    // sheen: short strokes that follow the curve of the skull, brightest toward the light
    for (let i = 0; i < 15; i++) {
      const u = -1 + i / 7, x = u * 82, y = S.top + 42 + u * u * 20, a = (1 - Math.abs(u) * .8) * (u > -.4 ? .5 : .22);
      c.strokeStyle = rgba(hi, a); c.lineWidth = 5 - Math.abs(u) * 2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - 7 + u * 4, y - 10); c.quadraticCurveTo(x + 2, y + 2, x + u * 6, y + 16 + (i % 3) * 4); c.stroke();
      if (i % 2) { c.strokeStyle = rgba('#ffffff', a * .45); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 4, y - 6); c.quadraticCurveTo(x + 2, y + 2, x + u * 4, y + 10); c.stroke(); }
    }
    // fine strands
    c.strokeStyle = rgba(hi, .1); c.lineWidth = 1.2;
    for (let i = 0; i < 22; i++) { const x = -96 + i * 9; c.beginPath(); c.moveTo(x, S.top + 18 + Math.abs(i - 11) * 2.4); c.quadraticCurveTo(x + 5, S.top + 70, x + (i % 2 ? 8 : -4), S.top + 120); c.stroke(); }
    c.save(); c.globalAlpha = .1; c.globalCompositeOperation = 'overlay'; c.fillStyle = grain(c); c.fillRect(-160, -220, 320, 320); c.restore();
    c.restore();
    // rim light on the lit side of the hair
    c.save(); c.clip(hs.front); { const rg3 = c.createLinearGradient(124, 0, 60, 0); rg3.addColorStop(0, rgba(shade(hi, .3), .4)); rg3.addColorStop(1, rgba(shade(hi, .3), 0)); c.fillStyle = rg3; c.fillRect(40, -260, 120, 320); } c.restore();
    c.strokeStyle = rgba(ink(hair), .8); c.lineWidth = 2.4; c.stroke(hs.lines);
    c.save(); c.translate(1.5, 1.5); c.strokeStyle = rgba(hi, .25); c.lineWidth = 1.2; c.stroke(hs.lines); c.restore();
    if (S.curly) { c.save(); c.clip(hs.front); c.strokeStyle = rgba(shade(hair, -.55), .75); c.lineWidth = 3;
      [[-90, -96], [-60, -130], [-22, -146], [20, -146], [60, -130], [92, -96], [-110, -20], [110, -20], [-72, -66], [-36, -74], [0, -78], [36, -74], [72, -66], [-40, -116], [40, -116], [0, -112]].forEach(([x, y], i) => { c.beginPath(); c.arc(x, y, 12, i % 2 ? .6 : 3.6, (i % 2 ? .6 : 3.6) + 3.8); c.stroke(); });
      c.strokeStyle = rgba(hi, .5); c.lineWidth = 3; [[-54, -124], [-10, -140], [34, -132], [-24, -84], [24, -84]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 9, 3.8, 5.6); c.stroke(); }); c.restore(); }
    if (L.headband) { // terry sweatband across the forehead, above the brows
      const hb = L.headband, p = new Path2D(); p.moveTo(-104, -66); p.quadraticCurveTo(0, -110, 104, -66); p.lineTo(102, -40); p.quadraticCurveTo(0, -82, -102, -40); p.closePath();
      c.fillStyle = hb; c.fill(p); c.strokeStyle = ink(hb); c.lineWidth = 4; c.stroke(p);
      c.save(); c.clip(p); c.fillStyle = '#f4f1ea'; c.beginPath(); c.moveTo(-104, -57); c.quadraticCurveTo(0, -100, 104, -57); c.lineTo(104, -50); c.quadraticCurveTo(0, -93, -104, -50); c.closePath(); c.fill();
      c.strokeStyle = rgba(shade(hb, -.35), .4); c.lineWidth = 1.5; for (let x = -100; x <= 100; x += 9) { c.beginPath(); c.moveTo(x, -110); c.lineTo(x + 3, -36); c.stroke(); } c.restore(); }
    if (S.part) { c.strokeStyle = shade(hair, -.5); c.lineWidth = 3; c.beginPath(); c.moveTo(S.part, -118); c.quadraticCurveTo(S.part + 6, -100, S.part + 2, -84); c.stroke(); }
    c.restore();
    // anime convention: the eyes and brows read through the fringe
    c.save(); c.globalAlpha = .62; c.clip(hs.front); eye(c, -44, -1, L, E, P, t); eye(c, 44, 1, L, E, P, t); c.restore();
    c.save(); c.globalAlpha = .7; brows(c, L, E); c.restore();
    if (L.clip && (S.back === 'long' || S.back === 'bob')) { c.save(); c.translate(70, -70); c.rotate(-.4); c.fillStyle = L.clip; c.fillRect(-20, -6, 40, 12); c.restore(); }
    if (L.glasses) { c.strokeStyle = '#2a2a2e'; c.lineWidth = 4; c.beginPath(); c.roundRect ? (c.roundRect(-82, 8, 70, 54, 14), c.roundRect(12, 8, 70, 54, 14)) : (c.rect(-82, 8, 70, 54), c.rect(12, 8, 70, 54)); c.moveTo(-12, 26); c.lineTo(12, 26); c.stroke(); c.fillStyle = 'rgba(200,225,255,.14)'; c.fill(); }
  }
  /* ---------------- hands holding a phone, seen from the front ----------------
     Seated at the desk, the phone held low in both hands, screen toward his face: we see the
     back of the phone, his fingers wrapped round it (backs of the fingers, nails toward the
     middle), the sides of his palms and his thumbs working on the screen behind it. */
  function phoneHands(c, L, P, t) {
    const sk = P.skin, ik = ink(sk), col = L.top === 'hoodieP' ? L.topC : (L.hoodie || L.over || L.cardigan || L.topC || '#777');
    const tp = st && st.tapT != null ? Math.max(0, 1 - (G.t - st.tapT) * 6) : 0, side = st ? st.tapSide || 1 : 1;
    const idle = Math.sin(t * 1.3) * 3, PY = 328 + idle * .4, PW = 92, PH = 174, E = PW / 2;
    const bobOf = s => (s === side ? tp : 0) * 3;
    // forearms: from the wrists under the phone's bottom corners, down and out to the elbows (below the desk edge);
    // the screen's light catches their top edge, so they read clearly against the hoodie
    for (const s of [-1, 1]) {
      const b = bobOf(s), wx = s * (E + 8), wy = PY + PH / 2 - 6 + b;
      c.fillStyle = 'rgba(0,0,8,.32)'; c.beginPath(); c.moveTo(wx + s * 6, wy + 30); c.lineTo(s * 230, PY + 250); c.lineTo(s * 150, PY + 260); c.lineTo(wx - s * 14, wy + 40); c.closePath(); c.fill();
      const arm = new Path2D();
      arm.moveTo(wx - s * 22, wy + 4); arm.bezierCurveTo(wx + s * 4, wy - 18, wx + s * 40, wy - 10, wx + s * 52, wy + 6);
      arm.lineTo(s * 236, PY + 214); arm.lineTo(s * 128, PY + 250); arm.bezierCurveTo(wx + s * 20, wy + 90, wx - s * 20, wy + 60, wx - s * 22, wy + 4); arm.closePath();
      const g = c.createLinearGradient(0, wy - 20, 0, wy + 120); g.addColorStop(0, shade(col, .34)); g.addColorStop(.35, shade(col, .1)); g.addColorStop(1, shade(col, -.25));
      c.fillStyle = g; c.fill(arm); c.strokeStyle = ink(col); c.lineWidth = 3.4; c.lineJoin = 'round'; c.stroke(arm);
      c.strokeStyle = rgba(shade(col, -.5), .5); c.lineWidth = 2.2;
      [[46, 40], [80, 66]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(wx + s * (dx - 10), wy + dy - 18); c.quadraticCurveTo(wx + s * (dx - 20), wy + dy, wx + s * (dx - 6), wy + dy + 16); c.stroke(); }); // sleeve folds
      c.strokeStyle = rgba('#cfe0ff', .35); c.lineWidth = 2; c.beginPath(); c.moveTo(wx + s * 2, wy - 10); c.quadraticCurveTo(wx + s * 30, wy - 12, wx + s * 50, wy + 4); c.stroke(); // rim light
    }
    // the phone (its back to us; the screen's light leaks round the top edge onto his face)
    c.save(); c.translate(0, PY); c.rotate(Math.sin(t * .9) * .012);
    c.fillStyle = '#20232a'; c.beginPath(); c.roundRect(-E, -PH / 2, PW, PH, 18); c.fill(); c.strokeStyle = '#0b0c10'; c.lineWidth = 3.5; c.stroke();
    { const g = c.createLinearGradient(-E, 0, E, 0); g.addColorStop(0, 'rgba(255,255,255,.02)'); g.addColorStop(.7, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(255,255,255,.02)'); c.fillStyle = g; c.beginPath(); c.roundRect(-E + 4, -PH / 2 + 4, PW - 8, PH - 8, 15); c.fill(); }
    c.fillStyle = '#15171c'; c.beginPath(); c.roundRect(E - 50, -PH / 2 + 10, 40, 46, 10); c.fill(); c.strokeStyle = '#2c3038'; c.lineWidth = 2; c.stroke();
    [[E - 38, -PH / 2 + 22], [E - 22, -PH / 2 + 22], [E - 30, -PH / 2 + 42]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fillStyle = '#0a0b0e'; c.fill(); c.strokeStyle = '#3a3f48'; c.lineWidth = 1.6; c.stroke(); c.fillStyle = 'rgba(130,160,220,.5)'; c.beginPath(); c.arc(x - 1.5, y - 1.5, 1.6, 0, TAU); c.fill(); });
    c.strokeStyle = 'rgba(170,205,255,.75)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-E + 16, -PH / 2 - 1); c.lineTo(E - 16, -PH / 2 - 1); c.stroke();
    c.restore();
    // each hand cups the phone from behind: the back of the hand wraps the side edge and the bottom
    // corner, the fingers curl across the back (nails toward us), the thumbs stay on the screen side.
    // Drawn like the hair: the whole hand is one silhouette (thick stroke under the fill), with only
    // thin lines inside between the fingers, so it reads as one soft shape instead of separate pieces
    const finger = (P2, s, x0, y0, len, wd, ang, curl) => {
      // centreline from the root (on the phone's edge) inward, bending toward the phone's back near the tip
      const ca = Math.cos(ang), sa = Math.sin(ang), d = [-s * ca, -sa], n = [-d[1], d[0]];
      const P = (u, v) => [x0 + d[0] * u + n[0] * v * s - 0, y0 + d[1] * u + n[1] * v * s + curl * (u / len) * (u / len) * 6];
      const r0 = wd / 2, r1 = wd * .42;
      const a0 = P(0, -r0), a1 = P(len * .55, -r0 * .98), a2 = P(len - r1, -r1), tp = P(len + r1 * .2, 0), b2 = P(len - r1, r1), b1 = P(len * .55, r0 * .98), b0 = P(0, r0);
      P2.moveTo(...a0); P2.quadraticCurveTo(...a1, ...a2); P2.quadraticCurveTo(...P(len + r1 * .25, -r1 * .7), ...tp); P2.quadraticCurveTo(...P(len + r1 * .25, r1 * .7), ...b2); P2.quadraticCurveTo(...b1, ...b0); P2.closePath();
      return { lower: [b0, b1, b2], nail: P(len - r1 * 1.15, 0), ang: Math.atan2(d[1], d[0]), r1 };
    };
    for (const s of [-1, 1]) {
      const b = bobOf(s), oy = s > 0 ? 0 : 6, BY = PY + PH / 2;
      const H = new Path2D();
      // back of the hand: round over the phone's side, down to the heel under the bottom corner
      H.moveTo(s * (E - 6), PY - 30 + b + oy);
      H.bezierCurveTo(s * (E + 12), PY - 40 + b + oy, s * (E + 21), PY - 4 + b, s * (E + 20), PY + 34 + b);
      H.bezierCurveTo(s * (E + 19), PY + 62 + b, s * (E + 20), BY - 4 + b, s * (E + 14), BY + 14 + b);
      H.lineTo(s * (E - 18), BY + 12 + b);
      H.bezierCurveTo(s * (E - 26), BY - 6 + b, s * (E - 22), PY + 44 + b, s * (E - 12), PY + 30 + b);
      H.closePath();
      const FG = [[PY - 18, 46, 19, .16, 1], [PY + 4, 51, 19.5, .04, 1.2], [PY + 26, 46, 18.5, -.08, 1.2], [PY + 47, 34, 16, -.24, 1.4]];
      const fs = FG.map(([y, len, wd, ang, cu]) => finger(H, s, s * (E + 4), y + b + oy, len, wd, ang, cu));
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      c.save(); c.translate(2, 5); c.fillStyle = 'rgba(0,0,6,.35)'; c.fill(H, 'nonzero'); c.restore(); // shadow on the phone
      c.strokeStyle = ik; c.lineWidth = 5; c.stroke(H);
      const g = c.createLinearGradient(s * (E + 22), PY - 40, s * (E - 40), PY + 60); g.addColorStop(0, shade(sk, -.2)); g.addColorStop(.4, shade(sk, -.02)); g.addColorStop(1, shade(sk, .08));
      c.fillStyle = g; c.fill(H, 'nonzero');
      c.save(); c.clip(H, 'nonzero');
      // soft shade along the lower side of each finger, and a highlight on top
      fs.forEach(f => {
        c.strokeStyle = rgba(shade(sk, -.4), .35); c.lineWidth = 6; c.beginPath(); c.moveTo(...f.lower[0]); c.quadraticCurveTo(...f.lower[1], ...f.lower[2]); c.stroke();
      });
      c.fillStyle = rgba('#bcd4ff', .12); c.fillRect(-300, PY - 120, 600, 90); // screen light spilling over the top fingers
      c.restore();
      // the lines between the fingers
      c.strokeStyle = rgba(ik, .75); c.lineWidth = 1.8;
      fs.slice(1).forEach(f => { c.beginPath(); c.moveTo(...f.lower[0]); c.quadraticCurveTo(...f.lower[1], ...f.lower[2]); c.stroke(); });
      fs.forEach((f, i) => { if (i === 0) return; });
      { const f = fs[0]; c.beginPath(); c.moveTo(...f.lower[0]); c.quadraticCurveTo(...f.lower[1], ...f.lower[2]); c.stroke(); }
      // nails, no outline: a lighter tint with a tiny shine
      fs.forEach(f => {
        c.save(); c.translate(...f.nail); c.rotate(f.ang);
        c.fillStyle = rgba(shade(sk, .3), .9); c.beginPath(); c.ellipse(0, 0, f.r1 * 1.05, f.r1 * .72, 0, 0, TAU); c.fill();
        c.strokeStyle = rgba(shade(sk, -.3), .45); c.lineWidth = 1; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-1, -f.r1 * .3, f.r1 * .4, f.r1 * .16, 0, 0, TAU); c.fill();
        c.restore();
      });
      // a tendon on the back of the hand
      c.strokeStyle = rgba(shade(sk, -.4), .3); c.lineWidth = 1.6; c.beginPath(); c.moveTo(s * (E + 12), BY - 6 + b); c.quadraticCurveTo(s * (E + 8), PY + 30 + b, s * (E + 6), PY + 4 + b); c.stroke();
      // the hoodie's ribbed cuff around the wrist, pushed up a little
      c.save(); c.translate(s * (E + 6), BY + 18 + b); c.rotate(s * -.55);
      c.fillStyle = shade(col, .08); c.beginPath(); c.roundRect(-27, -12, 54, 24, 9); c.fill(); c.strokeStyle = ink(col); c.lineWidth = 3; c.stroke();
      c.strokeStyle = rgba(shade(col, -.45), .45); c.lineWidth = 1.3; for (let x = -20; x <= 20; x += 5.5) { c.beginPath(); c.moveTo(x, -10); c.lineTo(x, 10); c.stroke(); }
      c.strokeStyle = rgba('#cfe0ff', .3); c.lineWidth = 2; c.beginPath(); c.moveTo(-22, -11); c.lineTo(22, -11); c.stroke();
      c.restore();
      c.restore();
    }
    // thumb tips show over the top corners now and then as they reach for the keys
    for (const s of [-1, 1]) {
      const up = (s === side ? tp : 0);
      if (up < .05) continue;
      c.save(); c.translate(s * (E - 26), PY - PH / 2 + 8 - up * 14); c.rotate(-s * .5);
      c.beginPath(); c.ellipse(0, 0, 13, 17, 0, Math.PI, TAU); c.fillStyle = sk; c.fill(); c.strokeStyle = ik; c.lineWidth = 2.6; c.stroke(); c.restore();
    }
    // the screen glow on the fingers nearest it
    c.save(); c.globalCompositeOperation = 'source-atop'; const gl = c.createRadialGradient(0, PY - PH / 2, 10, 0, PY - PH / 2, 260); gl.addColorStop(0, 'rgba(160,200,255,.16)'); gl.addColorStop(1, 'rgba(160,200,255,0)'); c.fillStyle = gl; c.fillRect(-300, PY - PH, 600, PH * 2); c.restore();
  }
  // the back of someone's head and shoulder, close to the camera (over-the-shoulder shots)
  function backOf(c, L, t) {
    const hair = L.hair || '#1a1412', col = L.top === 'hoodieP' ? L.topC : (L.hoodie || L.over || L.cardigan || L.topC || '#555');
    c.fillStyle = col; c.beginPath(); c.moveTo(-320, 700); c.bezierCurveTo(-300, 300, -200, 230, -40, 210); c.lineTo(60, 210); c.bezierCurveTo(220, 240, 300, 330, 330, 700); c.closePath(); c.fill();
    c.fillStyle = shade(L.skin || '#c98f60', -.2); c.fillRect(-46, 120, 92, 110);
    const S = (FH[STYLE_OF[L.hairS]] || FH.crew);
    c.fillStyle = hair; c.beginPath(); c.ellipse(0, 0, 116, 136, 0, 0, TAU); c.fill();
    (S.spikes || []).forEach(l => { const p = new Path2D(); lock(p, ...l); c.fill(p); });
    if (S.back === 'long') { c.beginPath(); c.moveTo(-116, 0); c.bezierCurveTo(-150, 200, -140, 330, -120, 420); c.lineTo(120, 420); c.bezierCurveTo(140, 330, 150, 200, 116, 0); c.closePath(); c.fill(); }
    c.fillStyle = rgba(shade(hair, .4), .25); c.beginPath(); c.ellipse(20, -60, 60, 26, -.2, 0, TAU); c.fill();
  }

  /* ---------------- backgrounds ---------------- */
  function captureBlur(amount, dark) {
    const v = document.getElementById('view'), b = blurBg.getContext('2d');
    b.save(); b.clearRect(0, 0, 1600, 900); b.filter = `blur(${amount}px) ${v.style.filter && v.style.filter !== 'none' ? v.style.filter : ''}`;
    b.drawImage(v, -60, -34, 1720, 968); b.restore();
    if (dark) { b.fillStyle = `rgba(0,0,0,${dark})`; b.fillRect(0, 0, 1600, 900); }
  }
  const BOKEH = []; for (let i = 0; i < 26; i++) BOKEH.push({ x: Math.random() * 1600, y: Math.random() * 900, r: 14 + Math.random() * 46, s: .2 + Math.random() * .8, h: Math.random() });
  function background(c, o, t) {
    const kind = o.bg || 'blur';
    if (kind === 'blur') { c.drawImage(blurBg, 0, 0); }
    else {
      const g = c.createLinearGradient(0, 0, 0, 900);
      const pal = { dark: ['#10131a', '#06070a'], window: ['#1b2638', '#0b111c'], sky: ['#f0a86a', '#5a4a7a'], memory: ['#f4d6a8', '#c98a5a'], night: ['#0e1626', '#05070c'], room: ['#2b2420', '#120e0c'] }[kind] || ['#111', '#000'];
      g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
      if (kind === 'window' || kind === 'night') { // blurred street lights beyond the glass
        c.save(); c.globalCompositeOperation = 'lighter';
        BOKEH.forEach((b, i) => { const x = (b.x + t * 6 * b.s) % 1700 - 50, col = b.h < .5 ? '255,200,130' : '160,190,255'; const gg = c.createRadialGradient(x, b.y * .7, 0, x, b.y * .7, b.r); gg.addColorStop(0, `rgba(${col},.28)`); gg.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gg; c.fillRect(x - b.r, b.y * .7 - b.r, b.r * 2, b.r * 2); });
        c.restore();
        if (kind === 'window') { c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 26; c.strokeRect(190, -20, 1220, 960); c.beginPath(); c.moveTo(800, -20); c.lineTo(800, 940); c.stroke(); }
      }
      if (kind === 'memory' || kind === 'sky') {
        c.save(); c.globalCompositeOperation = 'lighter';
        BOKEH.forEach(b => { const y = (b.y - t * 10 * b.s + 900) % 900, gg = c.createRadialGradient(b.x, y, 0, b.x, y, b.r * 1.3); gg.addColorStop(0, 'rgba(255,240,210,.22)'); gg.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = gg; c.fillRect(b.x - b.r * 1.3, y - b.r * 1.3, b.r * 2.6, b.r * 2.6); });
        c.restore();
      }
    }
  }
  // rain seen through glass: streaks far behind, droplets sliding down the pane in front
  const DROPS = []; for (let i = 0; i < 70; i++) DROPS.push({ x: Math.random() * 1600, y: Math.random() * 900, r: 2 + Math.random() * 6, v: 10 + Math.random() * 60, w: Math.random() });
  function rainBehind(c, t) {
    c.save(); c.strokeStyle = 'rgba(190,210,235,.22)'; c.lineWidth = 1.4;
    for (let i = 0; i < 120; i++) { const x = (i * 137.5 + t * 90) % 1640 - 20, y = ((i * 71.3) + t * 1300) % 980 - 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 6, y + 34); c.stroke(); }
    c.restore();
  }
  function glass(c, t, dt) {
    c.save();
    c.fillStyle = 'rgba(160,185,215,.06)'; c.fillRect(0, 0, 1600, 900);
    for (const d of DROPS) {
      d.y += d.v * (d.r > 5 ? 1.6 : .25) * dt; if (d.y > 920) { d.y = -10; d.x = Math.random() * 1600; }
      if (d.r > 5) { c.strokeStyle = 'rgba(210,230,255,.18)'; c.lineWidth = d.r * .6; c.beginPath(); c.moveTo(d.x, d.y - 60); c.lineTo(d.x + Math.sin(d.y * .05) * 2, d.y); c.stroke(); }
      const g = c.createRadialGradient(d.x - d.r * .3, d.y - d.r * .3, 0, d.x, d.y, d.r);
      g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(200,220,245,.18)'); g.addColorStop(1, 'rgba(40,60,90,.35)');
      c.fillStyle = g; c.beginPath(); c.ellipse(d.x, d.y, d.r * .8, d.r, 0, 0, TAU); c.fill();
    }
    c.restore();
  }

  /* ---------------- show / hide ---------------- */
  function show(o) {
    if (!cv) init(); if (!cv) return;
    o = Object.assign({ who: 'migs', look: 'migs20', expr: 'neutral', shot: 'close', bg: 'blur', side: 0, zoom: [1, 1.06], ms: 9000, light: null }, o || {});
    if ((o.bg || 'blur') === 'blur') captureBlur(o.blur || 14, o.dim == null ? .18 : o.dim);
    const L = typeof o.look === 'string' ? Chars.LOOKS[o.look] : o.look;
    st = { o, L, expr: o.expr, t0: G.t, blinkT: 2, blink: 0, last: G.t, talk: false, otsL: o.ots ? (typeof o.ots.look === 'string' ? Chars.LOOKS[o.ots.look] : o.ots.look) : null };
    cv.style.transition = `opacity ${(o.fade == null ? 900 : o.fade) / 1000}s ease`; cv.style.filter = document.getElementById('view').style.filter;
    void cv.offsetWidth; cv.classList.add('on');
    draw(G.t);
  }
  addEventListener('phone-typing', () => { if (st) { st.tapT = G.t; st.tapSide = -(st.tapSide || 1); } });
  function expr(e) { if (st) st.expr = e; }
  function talk(on) { if (st) st.talk = !!on; }
  function set(k) { if (st) Object.assign(st.o, k); }
  function hide(ms) { if (!cv) return Promise.resolve(); cv.style.transition = `opacity ${(ms == null ? 800 : ms) / 1000}s ease`; cv.classList.remove('on'); const s0 = st; return new Promise(r => setTimeout(() => { if (st === s0) st = null; r(); }, ms == null ? 800 : ms)); }
  function reset() { if (cv) { cv.style.transition = 'none'; cv.classList.remove('on'); } st = null; }

  function draw(t) {
    if (!st || !cx) return;
    const o = st.o, L = st.L, dt = Math.max(0, Math.min(.1, t - st.last)); st.last = t;
    st.blinkT -= dt; if (st.blinkT < 0) { st.blink = .13; st.blinkT = 2.4 + Math.random() * 3.5; } if (st.blink > 0) st.blink -= dt;
    const E = Chars.EXPR[st.expr] || Chars.EXPR.neutral;
    const P = { skin: L.skin, blink: st.blink > 0 && !/closed|happy/.test(E.eyes), talk: st.talk || (G.actors[o.who] && G.actors[o.who].talking), lookX: o.lookX || 0, lookY: o.lookY || 0, maskDown: o.maskDown };
    const el = t - st.t0, k = U.clamp(el / (o.ms / 1000), 0, 1), ke = U.ease.inOut(k);
    const z = o.zoom[0] + (o.zoom[1] - o.zoom[0]) * ke;
    const c = cx;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1600, 900);
    c.save(); const bz = 1 + (z - 1) * .35; c.translate(800, 450); c.scale(bz, bz); c.translate(-800, -450); background(c, o, t); c.restore();
    if (o.rain) rainBehind(c, t);
    // the character on its own layer so light can be painted on just them
    const l = lx; l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, 1600, 900);
    const scale = (o.shot === 'desk' ? 1.12 : o.shot === 'medium' ? 1.18 : o.shot === 'wide' ? .9 : 1.75) * z;
    const sx = 800 + (o.side || 0) * 330 + (o.pan ? (o.pan[0] + (o.pan[1] - o.pan[0]) * ke) : 0);
    const sy = (o.shot === 'desk' ? 300 : o.shot === 'medium' ? 330 : o.shot === 'wide' ? 380 : 400) + Math.sin(t * 1.5) * 2.5 + (E.nod || 0) * 60;
    l.translate(sx, sy); l.scale(scale, scale);
    l.rotate((E.tilt || 0) * .8 + (o.tilt || 0) + Math.sin(t * .7) * .006);
    bust(l, L, E, P, t);
    if (o.hands === 'phone') { if (o.tapAuto && (st.tapT == null || G.t - st.tapT > .28 + (Math.sin(G.t * 7.1) + 1) * .2)) { st.tapT = G.t; st.tapSide = -(st.tapSide || 1); } phoneHands(l, L, P, t); }
    l.setTransform(1, 0, 0, 1, 0, 0);
    // ground the bust in the frame: the lower body falls off into shadow
    l.globalCompositeOperation = 'source-atop';
    { const fg = l.createLinearGradient(0, sy + 380 * scale, 0, 900); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,.35)'); l.fillStyle = fg; l.fillRect(0, 0, 1600, 900); }
    l.globalCompositeOperation = 'source-over';
    // light: a soft key from one side + optional colour (phone glow, window blue, sunset)
    l.globalCompositeOperation = 'source-atop';
    const li = o.light;
    if (li) {
      const lg = li === 'phone' ? ['160,200,255', .35, 'below'] : li === 'window' ? ['150,180,230', .3, 'left'] : li === 'sunset' ? ['255,170,90', .32, 'right'] : li === 'night' ? ['20,30,60', .5, 'flat'] : li === 'warm' ? ['255,200,140', .22, 'right'] : ['255,255,255', .1, 'right'];
      let g;
      if (lg[2] === 'below') { g = l.createLinearGradient(0, 900, 0, 200); }
      else if (lg[2] === 'left') { g = l.createLinearGradient(0, 0, 1600, 0); }
      else if (lg[2] === 'flat') { l.fillStyle = `rgba(${lg[0]},${lg[1]})`; l.fillRect(0, 0, 1600, 900); }
      else g = l.createLinearGradient(1600, 0, 0, 0);
      if (g) { g.addColorStop(0, `rgba(${lg[0]},${lg[1]})`); g.addColorStop(.6, `rgba(${lg[0]},0)`); l.fillStyle = g; l.fillRect(0, 0, 1600, 900); }
      if (li === 'night' || li === 'phone' || li === 'window') { const sg = l.createLinearGradient(sx - 400, 0, sx + 400, 0); sg.addColorStop(0, li === 'window' ? 'rgba(0,0,0,0)' : 'rgba(0,0,10,.35)'); sg.addColorStop(1, li === 'window' ? 'rgba(0,0,10,.4)' : 'rgba(0,0,0,0)'); l.fillStyle = sg; l.fillRect(0, 0, 1600, 900); }
    }
    l.globalCompositeOperation = 'source-over';
    c.drawImage(layer, 0, 0);
    // foreground: someone's shoulder, out of focus
    if (st.otsL) {
      const os = o.ots.side || -1;
      l.clearRect(0, 0, 1600, 900); l.save(); l.translate(800 + os * 560, 620); l.scale(1.9, 1.9); backOf(l, st.otsL, t); l.restore();
      c.save(); c.filter = 'blur(9px) brightness(.55)'; c.drawImage(layer, 0, 0); c.restore();
    }
    if (o.glass) glass(c, t, dt);
    if (o.desk) { // the edge of the desk he sits at, close to the lens and soft
      c.save(); c.filter = 'blur(3px)'; const dg = c.createLinearGradient(0, 836, 0, 900); dg.addColorStop(0, '#5a3d26'); dg.addColorStop(.18, '#3a2718'); dg.addColorStop(1, '#1c130c'); c.fillStyle = dg; c.fillRect(-20, 840, 1640, 80);
      c.fillStyle = 'rgba(255,220,170,.12)'; c.fillRect(-20, 840, 1640, 5); c.restore(); }
    // letterbox + soft vignette for the cinematic frame
    const vg = c.createRadialGradient(800, 430, 300, 800, 450, 980); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = vg; c.fillRect(0, 0, 1600, 900);
  }
  return { init, show, hide, reset, expr, talk, set, draw, get active() { return !!st; } };
})();
