'use strict';
/* ==========================================================================
   ART — drawing primitives and a library of original props used to paint
   every environment procedurally on canvas.
   ========================================================================== */
const A = (() => {
  const TAU = Math.PI * 2;
  function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgb2hex(r, g, b) { return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
  function shade(h, a) { const [r, g, b] = hex2rgb(h); if (a < 0) return rgb2hex(r * (1 + a), g * (1 + a), b * (1 + a)); return rgb2hex(r + (255 - r) * a, g + (255 - g) * a, b + (255 - b) * a); }
  function mix(h1, h2, t) { const a = hex2rgb(h1), b = hex2rgb(h2); return rgb2hex(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); }
  function rgba(h, a) { const [r, g, b] = hex2rgb(h); return `rgba(${r},${g},${b},${a})`; }
  function rr(c, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function fillRR(c, x, y, w, h, r, f) { rr(c, x, y, w, h, r); c.fillStyle = f; c.fill(); }
  function lg(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function rg(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function rect(c, x, y, w, h, f) { c.fillStyle = f; c.fillRect(x, y, w, h); }
  function ell(c, x, y, rx, ry, f) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); c.fillStyle = f; c.fill(); }
  function poly(c, pts, f) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = f; c.fill(); }
  function line(c, x1, y1, x2, y2, w, col, cap) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = w; c.strokeStyle = col; c.lineCap = cap || 'round'; c.stroke(); }
  function text(c, s, x, y, size, col, o) { o = o || {}; c.font = `${o.italic ? 'italic ' : ''}${o.weight || 700} ${size}px ${o.font || 'Arial, Helvetica, sans-serif'}`; c.fillStyle = col; c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle'; c.fillText(s, x, y); }

  /* noise texture */
  let _noise = null;
  function noiseCanvas() {
    if (_noise) return _noise;
    const n = document.createElement('canvas'); n.width = n.height = 256; const x = n.getContext('2d'); const id = x.createImageData(256, 256);
    for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    x.putImageData(id, 0, 0); return (_noise = n);
  }
  function texture(c, x, y, w, h, alpha) { c.save(); c.globalAlpha = alpha; c.globalCompositeOperation = 'overlay'; c.fillStyle = c.createPattern(noiseCanvas(), 'repeat'); c.fillRect(x, y, w, h); c.restore(); }

  /* ---------------- generic environment pieces ---------------- */
  function sky(c, w, h, stops) { c.fillStyle = lg(c, 0, 0, 0, h, stops); c.fillRect(0, 0, w, h); }
  function cloud(c, x, y, s, col, a) {
    c.save(); c.globalAlpha = a == null ? 1 : a; c.fillStyle = col;
    const b = [[0, 0, 60], [55, -18, 48], [100, 2, 52], [-50, 8, 40], [40, 18, 50]];
    c.beginPath(); b.forEach(p => { c.moveTo(x + p[0] * s + p[2] * s, y + p[1] * s); c.arc(x + p[0] * s, y + p[1] * s, p[2] * s, 0, TAU); }); c.fill();
    c.globalAlpha *= .35; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + 40 * s, y - 20 * s, 34 * s, 0, TAU); c.fill(); c.restore();
  }
  function wall(c, x, y, w, h, col, opt) {
    opt = opt || {}; rect(c, x, y, w, h, col);
    c.fillStyle = lg(c, 0, y, 0, y + h, [[0, 'rgba(0,0,0,0.08)'], [.6, 'rgba(0,0,0,0)'], [1, 'rgba(60,40,20,0.12)']]); c.fillRect(x, y, w, h);
    const r = U.rng(opt.seed || 7);
    for (let i = 0; i < (opt.stains || 6); i++) { const sx = x + r() * w, sy = y + h * (.55 + r() * .45); ell(c, sx, sy, 30 + r() * 90, 10 + r() * 40, 'rgba(90,70,40,0.05)'); }
    texture(c, x, y, w, h, .07);
  }
  function floorTiles(c, x, y, w, h, c1, c2, size, vp) {
    rect(c, x, y, w, h, c1);
    vp = vp == null ? x + w / 2 : vp;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    // rows
    let yy = y, gap = size * .35, k = 0;
    while (yy < y + h) { const ny = yy + gap; if (k % 2) { c.fillStyle = c2; } yy = ny; gap *= 1.35; k++; }
    for (let i = -40; i < 80; i++) { const bx = x + i * size; c.beginPath(); c.moveTo(vp + (bx - vp) * .55, y); c.lineTo(bx + (bx - vp) * .25, y + h); c.strokeStyle = 'rgba(0,0,0,0.10)'; c.lineWidth = 2; c.stroke(); }
    yy = y; gap = size * .3; while (yy < y + h) { line(c, x, yy, x + w, yy, 2, 'rgba(0,0,0,0.10)', 'butt'); yy += gap; gap *= 1.3; }
    c.fillStyle = lg(c, 0, y, 0, y + h, [[0, 'rgba(0,0,0,0.18)'], [.4, 'rgba(0,0,0,0)'], [1, 'rgba(255,255,255,0.05)']]); c.fillRect(x, y, w, h);
    c.restore(); texture(c, x, y, w, h, .05);
  }
  function planks(c, x, y, w, h, col) {
    rect(c, x, y, w, h, col); const r = U.rng(3);
    let yy = y, gap = 14; while (yy < y + h) { line(c, x, yy, x + w, yy, 2, 'rgba(0,0,0,0.18)', 'butt'); for (let i = 0; i < 8; i++) { const px = x + r() * w; line(c, px, yy, px, yy + gap, 1.5, 'rgba(0,0,0,0.12)', 'butt'); } yy += gap; gap *= 1.25; }
    c.fillStyle = lg(c, 0, y, 0, y + h, [[0, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(x, y, w, h);
  }
  function tree(c, x, y, s, t, o) {
    o = o || {}; const col = o.col || '#3f7a3a', r = U.rng(o.seed || (x | 0));
    const sw = Math.sin(t * .8 + x * .01) * 3 * s;
    // trunk
    c.fillStyle = o.trunk || '#5a4030'; c.beginPath(); c.moveTo(x - 14 * s, y); c.quadraticCurveTo(x - 6 * s, y - 120 * s, x - 18 * s + sw * .3, y - 230 * s); c.lineTo(x + 14 * s + sw * .3, y - 230 * s); c.quadraticCurveTo(x + 8 * s, y - 120 * s, x + 16 * s, y); c.fill();
    line(c, x, y - 160 * s, x + 70 * s + sw * .5, y - 250 * s, 10 * s, o.trunk || '#5a4030');
    line(c, x - 4 * s, y - 180 * s, x - 70 * s + sw * .5, y - 260 * s, 9 * s, o.trunk || '#5a4030');
    const blobs = o.blobs || 11, wide = o.wide || 1;
    for (let pass = 0; pass < 3; pass++) {
      const cc = pass === 0 ? shade(col, -.3) : pass === 1 ? col : shade(col, .18);
      c.fillStyle = cc; c.beginPath();
      for (let i = 0; i < blobs; i++) {
        const a = (i / blobs) * Math.PI + Math.PI, rad = (95 + r() * 40) * s * wide;
        const bx = x + Math.cos(a) * rad * 1.15 + sw * (1 + pass * .3), by = y - 270 * s + Math.sin(a) * rad * .55 - pass * 14 * s;
        const br = (48 + r() * 34) * s * (pass === 2 ? .6 : 1);
        c.moveTo(bx + br, by); c.arc(bx, by, br, 0, TAU);
      }
      c.fill();
    }
  }
  function bush(c, x, y, s, col) { const r = U.rng(x | 0); c.fillStyle = col; c.beginPath(); for (let i = 0; i < 6; i++) { const bx = x + (r() - .5) * 90 * s, br = (20 + r() * 22) * s; c.moveTo(bx + br, y - br * .6); c.arc(bx, y - br * .6, br, 0, TAU); } c.fill(); }
  function palm(c, x, y, s, t, col) {
    col = col || '#2f7d4a'; const sw = Math.sin(t * 1.1 + x) * 6 * s;
    c.strokeStyle = '#7a5a3a'; c.lineWidth = 12 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 30 * s, y - 120 * s, x + 20 * s + sw, y - 230 * s); c.stroke();
    const tx = x + 20 * s + sw, ty = y - 230 * s;
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .55 + Math.sin(t * 1.4 + i) * .05; c.strokeStyle = i % 2 ? col : shade(col, .15); c.lineWidth = 9 * s; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * 70 * s, ty + Math.sin(a) * 70 * s - 10 * s, tx + Math.cos(a) * 120 * s, ty + Math.sin(a) * 60 * s + 40 * s); c.stroke(); }
  }
  function pole(c, x, ground, h, col) {
    col = col || '#8d8a84'; rect(c, x - 7, ground - h, 14, h, col); rect(c, x - 7, ground - h, 4, h, shade(col, .15));
    rect(c, x - 40, ground - h + 20, 80, 8, shade(col, -.2)); rect(c, x - 30, ground - h + 50, 60, 6, shade(col, -.2));
    ell(c, x - 34, ground - h + 14, 5, 7, '#ddd'); ell(c, x + 34, ground - h + 14, 5, 7, '#ddd');
    rect(c, x + 8, ground - h + 70, 26, 34, '#5b5f63'); // transformer box
  }
  function wires(c, pts, sag, col, w) {
    c.strokeStyle = col || 'rgba(20,20,25,0.7)'; c.lineWidth = w || 2;
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], o = k * 9;
        c.moveTo(x1, y1 + o); c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + o + sag + k * 6, x2, y2 + o);
      }
      c.stroke();
    }
  }
  function signboard(c, x, y, w, h, lines, bg, fg, o) {
    o = o || {}; if (o.posts) { rect(c, x + 10, y + h, 6, o.posts, '#555'); rect(c, x + w - 16, y + h, 6, o.posts, '#555'); }
    fillRR(c, x, y, w, h, o.r == null ? 4 : o.r, bg); if (o.border) { rr(c, x + 4, y + 4, w - 8, h - 8, 3); c.strokeStyle = o.border; c.lineWidth = 2; c.stroke(); }
    const n = lines.length, lh = h / (n + .6);
    lines.forEach((l, i) => { const sz = (o.size || lh * .62) * (i === 0 && o.first ? o.first : 1); text(c, l, x + w / 2, y + lh * (i + .8), sz, fg, { weight: o.weight || 800 }); });
  }
  function banner(c, x, y, w, h, txt, bg, fg, t) {
    const wave = t ? Math.sin(t * 1.5 + x) * 3 : 0;
    c.save(); c.translate(0, wave * .3);
    c.fillStyle = bg; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y + wave, x + w, y); c.lineTo(x + w, y + h); c.quadraticCurveTo(x + w / 2, y + h + wave, x, y + h); c.closePath(); c.fill();
    text(c, txt, x + w / 2, y + h / 2 + wave * .5, h * .5, fg, { weight: 900 }); c.restore();
  }
  function jalousie(c, x, y, w, h, outside, o) {
    o = o || {};
    // frame
    fillRR(c, x - 10, y - 10, w + 20, h + 20, 3, o.frame || '#d9d2c3');
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); outside(c, x, y, w, h); c.restore();
    // glass louvers
    const n = Math.floor(h / 26);
    for (let i = 0; i < n; i++) { const yy = y + i * (h / n); c.fillStyle = 'rgba(200,225,235,0.18)'; c.fillRect(x, yy, w, h / n * .7); line(c, x, yy + 1, x + w, yy + 1, 2, 'rgba(255,255,255,0.35)', 'butt'); }
    line(c, x + w / 2, y, x + w / 2, y + h, 6, o.frame || '#d9d2c3', 'butt');
    // steel grill
    if (o.grill !== false) {
      c.strokeStyle = o.grillCol || 'rgba(40,40,45,0.85)'; c.lineWidth = 3;
      for (let gx = x + w / 8; gx < x + w; gx += w / 4) { c.beginPath(); c.moveTo(gx, y); c.lineTo(gx, y + h); c.stroke(); }
      c.beginPath(); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
      for (let gx = x + w / 8; gx < x + w; gx += w / 4) { c.beginPath(); c.arc(gx + w / 8, y + h / 2, w / 10, 0, TAU); c.stroke(); }
    }
    rect(c, x - 16, y + h + 6, w + 32, 10, shade(o.frame || '#d9d2c3', -.1));
  }
  function curtain(c, x, y, w, h, t, col, o) {
    o = o || {}; const folds = o.folds || 6, sway = (o.sway == null ? 1 : o.sway);
    for (let i = 0; i < folds; i++) {
      const fx = x + (w / folds) * i, fw = w / folds, d = Math.sin(t * 1.1 + i * .9) * 6 * sway;
      c.fillStyle = lg(c, fx, 0, fx + fw, 0, [[0, shade(col, -.18)], [.5, shade(col, .08)], [1, shade(col, -.1)]]);
      c.beginPath(); c.moveTo(fx, y); c.lineTo(fx + fw, y); c.quadraticCurveTo(fx + fw + d * .5, y + h * .6, fx + fw + d, y + h); c.lineTo(fx + d, y + h); c.quadraticCurveTo(fx + d * .5, y + h * .6, fx, y); c.fill();
      if (o.print) { c.fillStyle = rgba(o.print, .5); for (let k = 0; k < h / 40; k++) { ell(c, fx + fw / 2 + d * (k * 40 / h), y + 20 + k * 40, 5, 5, rgba(o.print, .55)); } }
    }
    if (o.rod !== false) line(c, x - 14, y, x + w + 14, y, 6, o.rod || '#6b5a48');
  }
  function door(c, x, ground, w, h, col, o) {
    o = o || {}; fillRR(c, x - 8, ground - h - 8, w + 16, h + 8, 2, o.frame || shade(col, -.25));
    rect(c, x, ground - h, w, h, col);
    for (let i = 0; i < 3; i++) { rr(c, x + 14, ground - h + 16 + i * (h - 30) / 3, w - 28, (h - 30) / 3 - 14, 3); c.strokeStyle = shade(col, -.2); c.lineWidth = 3; c.stroke(); }
    ell(c, x + w - 18, ground - h / 2, 6, 6, '#c9b26a');
    texture(c, x, ground - h, w, h, .08);
  }
  function monobloc(c, x, ground, s, col, flip) {
    col = col || '#f1f1ee'; c.save(); c.translate(x, ground); c.scale(s * (flip ? -1 : 1), s);
    poly(c, [-40, -110, 40, -110, 44, -98, -44, -98], shade(col, -.08));
    line(c, -38, -100, -46, 0, 7, shade(col, -.12)); line(c, 38, -100, 46, 0, 7, shade(col, -.05));
    fillRR(c, 26, -230, 18, 130, 6, col); fillRR(c, 20, -240, 30, 50, 8, col);
    line(c, -36, -150, 30, -150, 6, shade(col, -.05));
    c.restore();
  }
  function table(c, x, ground, w, h, col, o) {
    o = o || {}; rect(c, x, ground - h, w, 14, col); rect(c, x, ground - h + 14, w, 6, shade(col, -.25));
    rect(c, x + 10, ground - h + 14, 12, h - 14, shade(col, -.15)); rect(c, x + w - 22, ground - h + 14, 12, h - 14, shade(col, -.15));
    if (o.cloth) { c.fillStyle = o.cloth; c.beginPath(); c.moveTo(x - 6, ground - h - 2); c.lineTo(x + w + 6, ground - h - 2); c.lineTo(x + w + 10, ground - h + 46); c.lineTo(x - 10, ground - h + 46); c.fill(); if (o.clothPrint) for (let i = 0; i < w / 30; i++) ell(c, x + 10 + i * 30, ground - h + 22, 7, 7, o.clothPrint); }
  }
  function ceilingFan(c, x, y, s, t, on) {
    line(c, x, y, x, y + 46 * s, 5 * s, '#ddd'); ell(c, x, y + 52 * s, 22 * s, 10 * s, '#e6e6e6'); ell(c, x, y + 58 * s, 14 * s, 6 * s, '#bbb');
    const a = on === false ? .4 : t * 9;
    for (let i = 0; i < 3; i++) { const ang = a + i * TAU / 3, cx = Math.cos(ang); c.fillStyle = 'rgba(235,235,232,0.9)'; c.beginPath(); c.ellipse(x + cx * 70 * s, y + 52 * s + Math.sin(ang) * 3 * s, Math.abs(cx) * 70 * s + 6 * s, 6 * s, 0, 0, TAU); c.fill(); }
    if (on !== false) { c.fillStyle = 'rgba(230,230,230,0.18)'; c.beginPath(); c.ellipse(x, y + 52 * s, 150 * s, 9 * s, 0, 0, TAU); c.fill(); }
  }
  function standFan(c, x, ground, s, t, o) {
    o = o || {}; const col = o.col || '#4b88c4', osc = Math.sin(t * .5) * .25;
    c.save(); c.translate(x, ground); c.scale(s, s);
    ell(c, 0, -6, 46, 10, shade(col, -.3)); rect(c, -5, -200, 10, 196, '#cfd3d6');
    c.translate(0, -230); c.scale(Math.cos(osc), 1);
    ell(c, 0, 0, 62, 62, 'rgba(230,240,250,0.15)'); c.lineWidth = 2; c.strokeStyle = 'rgba(220,230,240,0.85)';
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 62, Math.sin(a) * 62); c.stroke(); }
    c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.stroke();
    const sp = t * 22; for (let i = 0; i < 3; i++) { c.save(); c.rotate(sp + i * TAU / 3); c.fillStyle = rgba(col, .55); c.beginPath(); c.ellipse(28, 0, 28, 13, 0, 0, TAU); c.fill(); c.restore(); }
    ell(c, 0, 0, 12, 12, col); c.restore();
  }
  function wallFan(c, x, y, s, t) {
    const osc = Math.sin(t * .6) * .5; c.save(); c.translate(x, y); c.scale(s, s);
    rect(c, -10, -10, 20, 30, '#ddd'); c.translate(0, 30); c.scale(Math.cos(osc), 1);
    c.strokeStyle = 'rgba(240,240,240,0.9)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.stroke();
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); c.stroke(); }
    for (let i = 0; i < 3; i++) { c.save(); c.rotate(t * 20 + i * TAU / 3); c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(20, 0, 20, 9, 0, 0, TAU); c.fill(); c.restore(); }
    ell(c, 0, 0, 8, 8, '#eee'); c.restore();
  }
  function lamp(c, x, ground, h, lit, t) {
    rect(c, x - 4, ground - h, 8, h, '#2d3236'); line(c, x, ground - h, x + 40, ground - h - 10, 6, '#2d3236');
    poly(c, [x + 28, ground - h - 12, x + 64, ground - h - 12, x + 56, ground - h, x + 34, ground - h], '#2d3236');
    if (lit) { const f = .85 + Math.sin(t * 13) * .03; c.save(); c.globalCompositeOperation = 'lighter'; ell(c, x + 45, ground - h + 2, 18, 5, `rgba(255,220,150,${f})`); c.fillStyle = rg(c, x + 45, ground - h, 0, 160, [[0, 'rgba(255,210,140,0.35)'], [1, 'rgba(255,210,140,0)']]); c.beginPath(); c.arc(x + 45, ground - h, 160, 0, TAU); c.fill(); c.restore(); }
  }
  function bench(c, x, ground, w, taped) {
    rect(c, x, ground - 62, w, 12, '#8a5e3c'); rect(c, x, ground - 50, w, 4, '#5d3f28');
    rect(c, x, ground - 110, w, 10, '#8a5e3c'); rect(c, x, ground - 90, w, 10, '#8a5e3c');
    rect(c, x + 10, ground - 112, 8, 112, '#3a3a3e'); rect(c, x + w - 18, ground - 112, 8, 112, '#3a3a3e');
    if (taped) { for (let i = 1; i < 3; i++) { const cx = x + w * i / 3; line(c, cx - 16, ground - 74, cx + 16, ground - 52, 5, '#e33', 'butt'); line(c, cx + 16, ground - 74, cx - 16, ground - 52, 5, '#e33', 'butt'); } }
  }
  function plant(c, x, ground, s, o) {
    o = o || {}; c.save(); c.translate(x, ground); c.scale(s, s);
    poly(c, [-24, -50, 24, -50, 18, 0, -18, 0], o.pot || '#b5653d'); rect(c, -27, -56, 54, 10, shade(o.pot || '#b5653d', -.15));
    const col = o.col || '#3f8a46', r = U.rng(o.seed || 5);
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (r() - .5) * 2.2, len = 50 + r() * 50; c.fillStyle = i % 2 ? col : shade(col, .2); c.beginPath(); c.ellipse(Math.cos(a) * len * .5, -54 + Math.sin(a) * len * .5, len * .5, 9, a, 0, TAU); c.fill(); }
    if (o.flowers) for (let i = 0; i < 6; i++) ell(c, (r() - .5) * 70, -90 - r() * 40, 7, 7, o.flowers);
    c.restore();
  }
  function tricycle(c, x, y, s, col, t, dir, o) {
    if (typeof Props !== 'undefined') return Props.tricycle(c, x, y, s, dir || 1, t, { v: ['#2f5f9a', '#b8332f', '#2f8a5a'].indexOf(col) + 1 || 0, driver: o && o.mask ? 'tricyDriverMask' : 'tricyDriver' });
    o = o || {}; c.save(); c.translate(x, y); c.scale(s * (dir || 1), s);
    const bob = Math.sin(t * 14) * 1.2;
    // sidecar cab
    c.translate(0, bob);
    fillRR(c, -120, -150, 150, 120, 14, col); fillRR(c, -126, -170, 168, 26, 8, shade(col, -.25));
    rect(c, -110, -140, 60, 46, 'rgba(30,40,50,0.7)'); rect(c, -40, -140, 60, 46, 'rgba(30,40,50,0.6)');
    rect(c, -120, -66, 150, 8, shade(col, .3)); c.save(); c.translate(-45, -45); c.scale(dir || 1, 1); text(c, o.label || 'TODA', 0, 0, 16, '#fff', { weight: 900 }); c.restore();
    // motorcycle
    rect(c, 30, -100, 80, 22, '#2b2b2b'); line(c, 100, -100, 125, -140, 6, '#999'); line(c, 115, -140, 135, -140, 5, '#333');
    fillRR(c, 40, -118, 60, 18, 6, '#1d1d1d');
    if (o.driver !== false) { ell(c, 72, -165, 16, 18, o.skin || '#a87650'); rect(c, 58, -150, 30, 50, o.shirt || '#c94a3a'); ell(c, 74, -176, 18, 10, '#1d1d1d'); if (o.mask) rect(c, 76, -165, 13, 9, '#9cd3f0'); }
    c.translate(0, -bob);
    [[-80, -14], [-10, -14], [110, -14]].forEach(([wx, wy]) => { ell(c, wx, wy, 22, 22, '#1a1a1a'); ell(c, wx, wy, 9, 9, '#888'); });
    c.restore();
  }
  function car(c, x, y, s, col, dir) {
    c.save(); c.translate(x, y); c.scale(s * (dir || 1), s);
    fillRR(c, -150, -80, 300, 56, 18, col); poly(c, [-90, -80, -60, -130, 70, -130, 110, -80], shade(col, -.1));
    poly(c, [-80, -84, -55, -124, 0, -124, 0, -84], 'rgba(30,40,55,0.75)'); poly(c, [8, -84, 8, -124, 66, -124, 98, -84], 'rgba(30,40,55,0.75)');
    [[-95, -20], [95, -20]].forEach(([wx, wy]) => { ell(c, wx, wy, 26, 26, '#151515'); ell(c, wx, wy, 11, 11, '#999'); });
    ell(c, 146, -56, 8, 6, '#ffe9a8'); c.restore();
  }
  function bird(c, x, y, s, t) { const f = Math.sin(t * 9) * 6 * s; c.strokeStyle = 'rgba(30,30,35,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 10 * s, y - f); c.quadraticCurveTo(x - 4 * s, y - 4 * s, x, y); c.quadraticCurveTo(x + 4 * s, y - 4 * s, x + 10 * s, y - f); c.stroke(); }
  function flag(c, x, ground, h, t, s) {
    if (typeof Props !== 'undefined') return Props.flagPole(c, x, ground, h, 150 * (s || 1), t);
    s = s || 1; rect(c, x - 4, ground - h, 8, h, '#ddd'); ell(c, x, ground - h, 7, 7, '#d8b44a');
    const fx = x + 4, fy = ground - h + 10, fw = 150 * s, fh = 80 * s, N = 30;
    for (let i = 0; i < N; i++) {
      const u = i / N, wv = Math.sin(t * 4 - u * 7) * 6 * u * s, sw = fw / N + 1;
      const xx = fx + u * fw;
      // blue top, red bottom
      c.fillStyle = '#1d3f9b'; c.fillRect(xx, fy + wv, sw, fh / 2);
      c.fillStyle = '#c8202f'; c.fillRect(xx, fy + fh / 2 + wv, sw, fh / 2);
      // white triangle
      const triW = fh * .87; if (u * fw < triW) { const half = (fh / 2) * (1 - (u * fw) / triW); c.fillStyle = '#f7f7f2'; c.fillRect(xx, fy + fh / 2 - half + wv, sw, half * 2); }
    }
    ell(c, fx + fh * .3, fy + fh / 2 + Math.sin(t * 4 - 1.5) * 1.5 * s, 7 * s, 7 * s, '#f2c933');
  }
  function shelf(c, x, ground, w, h, seed, o) {
    o = o || {}; const r = U.rng(seed || 11);
    rect(c, x, ground - h, w, h, o.back || '#e7e8ea'); rect(c, x - 6, ground - h - 10, w + 12, 12, '#c9ccd0');
    const rows = o.rows || 5, rh = (h - 30) / rows;
    const pal = o.pal || ['#e6463c', '#f2b632', '#3d8fd6', '#2fae6e', '#f07c2a', '#8e57c6', '#f4f4f4', '#d73a6b', '#1f5f8b', '#ffd84d'];
    for (let i = 0; i < rows; i++) {
      const sy = ground - h + 10 + i * rh; rect(c, x, sy + rh - 8, w, 8, '#b8bcc1'); rect(c, x, sy + rh - 8, w, 3, '#d9dbde');
      let px = x + 6; while (px < x + w - 20) {
        const pw = 14 + r() * 26, ph = rh * (.45 + r() * .45), col = pal[Math.floor(r() * pal.length)];
        fillRR(c, px, sy + rh - 8 - ph, pw, ph, 3, col); rect(c, px + 3, sy + rh - 8 - ph * .7, pw - 6, ph * .25, 'rgba(255,255,255,0.55)');
        px += pw + 3;
      }
      if (o.priceTags) rect(c, x + 20, sy + rh - 6, 30, 8, '#ffe14d');
    }
    rect(c, x + w - 4, ground - h, 6, h, '#b4b8bd');
  }
  function fridge(c, x, ground, w, h, t) {
    rect(c, x, ground - h, w, h, '#c7ccd2'); rect(c, x, ground - h, w, 40, '#2a6fb0'); text(c, 'COLD DRINKS', x + w / 2, ground - h + 20, 18, '#fff', { weight: 900 });
    const n = Math.max(1, Math.round(w / 110)), dw = w / n;
    for (let d = 0; d < n; d++) {
      const dx = x + d * dw + 6, dy = ground - h + 46, dh = h - 56;
      rect(c, dx, dy, dw - 12, dh, '#dfeef6');
      const r = U.rng(d * 7 + 3);
      for (let i = 0; i < 5; i++) { const sy = dy + 12 + i * (dh - 20) / 5; rect(c, dx, sy + (dh - 20) / 5 - 6, dw - 12, 4, '#aab'); for (let k = 0; k < 4; k++) { const bx = dx + 8 + k * (dw - 28) / 4, col = ['#e33b3b', '#2c8f3d', '#f39c12', '#7a3b1e', '#3a6fd8', '#e8e8e8'][Math.floor(r() * 6)]; fillRR(c, bx, sy + 6, 16, (dh - 20) / 5 - 14, 5, col); rect(c, bx + 3, sy + 14, 10, 8, 'rgba(255,255,255,0.6)'); } }
      c.fillStyle = 'rgba(255,255,255,0.2)'; c.beginPath(); c.moveTo(dx + 10, dy); c.lineTo(dx + 40, dy); c.lineTo(dx + 10, dy + 140); c.fill();
      line(c, dx + dw - 22, dy + dh / 2 - 40, dx + dw - 22, dy + dh / 2 + 40, 5, '#888');
    }
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(160,210,255,${.06 + Math.sin(t * 2) * .01})`; c.fillRect(x, ground - h, w, h); c.restore();
  }
  function frame(c, x, y, w, h, inner, o) { o = o || {}; rect(c, x - 6, y - 6, w + 12, h + 12, o.col || '#6b4a2e'); rect(c, x, y, w, h, '#eee'); c.save(); c.beginPath(); c.rect(x + 4, y + 4, w - 8, h - 8); c.clip(); inner(c, x + 4, y + 4, w - 8, h - 8); c.restore(); }
  function clock(c, x, y, r, t) {
    ell(c, x, y, r + 5, r + 5, '#4b3b2d'); ell(c, x, y, r, r, '#f4efe4');
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(c, x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92, 2, '#333'); }
    const sec = (t % 60) / 60 * TAU - Math.PI / 2; line(c, x, y, x + Math.cos(sec) * r * .85, y + Math.sin(sec) * r * .85, 1.5, '#c33');
    line(c, x, y, x + Math.cos(-.9) * r * .5, y + Math.sin(-.9) * r * .5, 4, '#222'); line(c, x, y, x + Math.cos(.4) * r * .75, y + Math.sin(.4) * r * .75, 3, '#222');
  }
  function calendar(c, x, y, w, h, title, o) {
    o = o || {}; rect(c, x, y, w, h, '#fafafa'); rect(c, x, y, w, h * .42, o.img || '#d65a4a');
    if (o.imgFn) { c.save(); c.beginPath(); c.rect(x, y, w, h * .42); c.clip(); o.imgFn(c, x, y, w, h * .42); c.restore(); }
    text(c, title, x + w / 2, y + h * .5, h * .07, '#333', { weight: 800 });
    for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) rect(c, x + 6 + k * (w - 12) / 7, y + h * .58 + r * h * .08, (w - 12) / 7 - 3, h * .06, k === 0 ? 'rgba(200,60,60,0.35)' : 'rgba(0,0,0,0.12)');
    if (o.store) text(c, o.store, x + w / 2, y + h - 10, h * .05, '#555', { weight: 700 });
  }
  function parol(c, x, y, s, t, col) { // Filipino Christmas star lantern
    const glow = .7 + Math.sin(t * 3) * .2 + (Math.sin(t * 7.1) > .7 ? .2 : 0);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, x, y, 0, 160 * s, [[0, rgba(col, .55 * glow)], [1, rgba(col, 0)]]); c.beginPath(); c.arc(x, y, 160 * s, 0, TAU); c.fill(); c.restore();
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, rr2 = (i % 2 ? 22 : 52) * s; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); c.fillStyle = rgba(shade(col, .3), .95); c.fill();
    c.strokeStyle = shade(col, -.3); c.lineWidth = 2; c.stroke();
    for (let i = 0; i < 2; i++) line(c, x - 10 * s + i * 20 * s, y + 30 * s, x - 14 * s + i * 28 * s + Math.sin(t * 2 + i) * 4, y + 100 * s, 3 * s, rgba(col, .9));
  }
  function xmasLights(c, x1, x2, y, t, sag) {
    sag = sag || 30; c.strokeStyle = 'rgba(20,30,20,0.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x1, y); c.quadraticCurveTo((x1 + x2) / 2, y + sag * 2, x2, y); c.stroke();
    const cols = ['#ff4a4a', '#4aff7a', '#ffd84a', '#4ab0ff', '#ff7af0'];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, px = x1 + (x2 - x1) * u, py = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * (y + sag * 2) + u * u * y;
      const on = Math.sin(t * 2.5 + i * 1.7) > -.2, col = cols[i % 5];
      ell(c, px, py + 6, 4, 6, on ? col : shade(col, -.6));
      if (on) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, px, py + 6, 0, 26, [[0, rgba(col, .5)], [1, rgba(col, 0)]]); c.fillRect(px - 26, py - 20, 52, 52); c.restore(); }
    }
  }
  function houseFacade(c, x, ground, w, h, o) {
    o = o || {}; const wallC = o.wall || '#e8d9b8', roofC = o.roof || '#7d8d93', r = U.rng(o.seed || (x | 0));
    // roof (GI sheets)
    poly(c, [x - 20, ground - h, x + w + 20, ground - h, x + w - 10, ground - h - 50, x + 10, ground - h - 50], roofC);
    for (let i = 0; i < w / 14; i++) line(c, x + i * 14, ground - h - 48, x - 12 + i * 14.6, ground - h, 2, shade(roofC, -.18), 'butt');
    for (let i = 0; i < 3; i++) ell(c, x + r() * w, ground - h - 25, 18, 6, 'rgba(140,70,40,0.25)'); // rust
    wall(c, x, ground - h, w, h, wallC, { seed: o.seed || 3, stains: 4 });
    rect(c, x, ground - h, w, 10, shade(wallC, -.2));
    // windows
    const nw = o.windows || 2;
    for (let i = 0; i < nw; i++) {
      const wx = x + 30 + i * (w - 60) / nw + ((w - 60) / nw - 110) / 2, wy = ground - h + 40;
      jalousie(c, wx, wy, 110, 90, (cc, a, b, ww, hh) => { rect(cc, a, b, ww, hh, o.night ? '#1a2234' : '#3c4a52'); if (o.curtainCol) { rect(cc, a, b, ww * .4, hh, o.curtainCol); } }, { frame: shade(wallC, -.12) });
    }
    if (o.gate) {
      const gx = x + w * .5 - 80, gh = 120; rect(c, x - 10, ground - 110, w + 20, 14, shade(wallC, -.15));
      for (let i = 0; i < 18; i++) line(c, gx + i * 9, ground - gh, gx + i * 9, ground, 4, o.gateCol || '#2f4a3a', 'butt');
      line(c, gx, ground - gh, gx + 160, ground - gh, 6, o.gateCol || '#2f4a3a', 'butt');
      rect(c, x - 10, ground - 96, gx - x + 10, 96, shade(wallC, -.05)); rect(c, gx + 162, ground - 96, x + w - gx - 152, 96, shade(wallC, -.05));
    }
  }
  function sariSari(c, x, ground, w, h, o) {
    o = o || {}; houseFacade(c, x, ground, w, h, { wall: o.wall || '#cfe0c8', windows: 0, seed: 9 });
    const sx = x + 30, sy = ground - h + 50, sw = w - 60, sh = 120;
    if (o.closed) { rect(c, sx, sy, sw, sh, '#8a8f93'); for (let i = 0; i < sh / 8; i++) line(c, sx, sy + i * 8, sx + sw, sy + i * 8, 2, 'rgba(0,0,0,0.25)', 'butt'); fillRR(c, sx + sw / 2 - 90, sy + 30, 180, 56, 3, '#d9c39a'); text(c, o.closedText || 'SARADO MUNA', sx + sw / 2, sy + 58, 22, '#7a1f1f', { weight: 900, font: 'Comic Sans MS, Arial' }); }
    else {
      rect(c, sx, sy, sw, sh, '#2e2a26'); shelf(c, sx + 10, sy + sh, sw - 20, sh - 10, 4, { rows: 3, back: '#4a3e35' });
      for (let i = 0; i < sw / 12; i++) line(c, sx + i * 12, sy, sx + i * 12, sy + sh, 3, 'rgba(70,90,80,0.8)', 'butt');
      for (let i = 0; i < 6; i++) { const px = sx + 20 + i * (sw - 40) / 6; line(c, px, sy - 6, px, sy + 30 + (i % 2) * 14, 1, '#555'); fillRR(c, px - 8, sy + 30 + (i % 2) * 14, 16, 26, 2, ['#e84', '#4ae', '#ec4', '#e44'][i % 4]); }
    }
    signboard(c, x + 40, ground - h - 6, w - 80, 46, [o.name || 'TINDAHAN'], o.signBg || '#1f6aa5', '#fff', { size: 22 });
    rect(c, sx - 10, sy + sh, sw + 20, 14, '#6b5a48');
  }
  function basketball(c, x, ground, s, o) {
    o = o || {}; c.save(); c.translate(x, ground); c.scale(s, s);
    rect(c, -8, -380, 16, 380, '#3d4a55'); line(c, 0, -360, 60, -360, 10, '#3d4a55');
    rect(c, 50, -440, 14, 120, '#f3f3f3'); rect(c, 50, -400, 14, 40, '#d33');
    ell(c, 90, -340, 30, 7, 'rgba(0,0,0,0)'); c.strokeStyle = '#e2622a'; c.lineWidth = 5; c.beginPath(); c.ellipse(90, -350, 30, 7, 0, 0, TAU); c.stroke();
    if (!o.noNet) { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(62 + i * 11, -350); c.lineTo(72 + i * 7, -310); c.stroke(); } }
    c.restore();
  }
  function mountains(c, w, base, col, seed, amp) {
    const r = U.rng(seed || 2); c.fillStyle = col; c.beginPath(); c.moveTo(0, base + 200); let y = base;
    for (let x = 0; x <= w; x += 40) { y = base - (Math.sin(x * .004 + seed) * .5 + .5) * amp - r() * amp * .15; c.lineTo(x, y); }
    c.lineTo(w, base + 200); c.fill();
  }

  return { TAU, shade, mix, rgba, rr, fillRR, lg, rg, rect, ell, poly, line, text, texture, noiseCanvas, sky, cloud, wall, floorTiles, planks, tree, bush, palm, pole, wires, signboard, banner, jalousie, curtain, door, monobloc, table, ceilingFan, standFan, wallFan, lamp, bench, plant, tricycle, car, bird, flag, shelf, fridge, frame, clock, calendar, parol, xmasLights, houseFacade, sariSari, basketball, mountains };
})();
