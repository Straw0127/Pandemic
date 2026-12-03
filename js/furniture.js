'use strict';
/* ==========================================================================
   FURNITURE — chairs and tables people actually sit on and eat at.
   - A seated person in a scene that has chairs (the Octagon's monoblocs, the
     kitchen's wooden chairs) gets one under them, placed the moment they sit and
     left where it is when they stand up and walk off.
   - Story code can set down a table: E.furn('dtable', x, { top, w }).
   Both are depth-sorted with the people: a chair just behind its sitter, a table
   just in front, so the table hides laps and legs, not hands on the tabletop.
   ========================================================================== */
const Furn = (() => {
  const { shade, rgba } = A;
  const TAU = Math.PI * 2;
  const SIT = /^(sit|eat$|phoneSit$|laptop$|typeSit$)/;

  function ink(c, col, w) { c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = shade(col, -.6); c.lineWidth = w || 1.8; c.stroke(); }
  function quad(c, pts) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); }

  /* side view. Local space: x forward (where the sitter faces), y up is negative, 0 = floor.
     top = height of the seat surface. */
  function monobloc(c, col, top) {
    const st = -top, lg = c.createLinearGradient(0, st - 120, 0, 0);
    lg.addColorStop(0, shade(col, .08)); lg.addColorStop(.6, col); lg.addColorStop(1, shade(col, -.18));
    // legs: flared plastic panels, the far one darker
    quad(c, [-30, st + 4, -18, st + 4, -30, 0, -46, 0]); c.fillStyle = shade(col, -.2); c.fill(); ink(c, col);
    quad(c, [20, st + 4, 32, st + 4, 46, 0, 32, 0]); c.fillStyle = lg; c.fill(); ink(c, col);
    // the cut-out arch between the legs reads as shadow
    c.fillStyle = rgba(shade(col, -.45), .35); c.beginPath(); c.ellipse(0, st + 10, 26, 6, 0, 0, TAU); c.fill();
    // backrest: reclined, rolled top edge, with the slotted pattern
    c.beginPath(); c.moveTo(-36, st + 2); c.bezierCurveTo(-40, st - 40, -44, st - 80, -50, st - 116);
    c.quadraticCurveTo(-46, st - 126, -38, st - 118); c.bezierCurveTo(-32, st - 80, -28, st - 40, -24, st + 2); c.closePath();
    c.fillStyle = lg; c.fill(); ink(c, col);
    c.strokeStyle = rgba(shade(col, -.3), .55); c.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) { const y = st - 30 - i * 20; c.beginPath(); c.moveTo(-38 - i * 2.4, y); c.lineTo(-30 - i * 1.8, y - 8); c.stroke(); }
    // seat slab with a rounded front lip
    c.beginPath(); c.moveTo(-40, st); c.lineTo(34, st); c.quadraticCurveTo(42, st + 1, 40, st + 9); c.lineTo(-36, st + 9); c.closePath();
    c.fillStyle = shade(col, .04); c.fill(); ink(c, col);
    c.strokeStyle = rgba('#ffffff', .55); c.lineWidth = 1.5; c.beginPath(); c.moveTo(-34, st + 1.5); c.lineTo(30, st + 1.5); c.stroke();
  }
  function dining(c, col, top) {
    const st = -top, wood = col, dk = shade(wood, -.25);
    const leg = (x0, x1, y0, dark) => { quad(c, [x0, y0, x0 + 6, y0, x1 + 6, 0, x1, 0]); c.fillStyle = dark ? dk : wood; c.fill(); ink(c, wood, 1.4); };
    leg(-34, -36, st + 6, true); leg(26, 28, st + 6, false);
    // stretcher bar
    c.fillStyle = dk; c.fillRect(-32, -26, 60, 4);
    // backrest posts + slats
    quad(c, [-38, st + 4, -31, st + 4, -34, st - 116, -42, st - 116]); c.fillStyle = wood; c.fill(); ink(c, wood, 1.4);
    for (let i = 0; i < 3; i++) { const y = st - 36 - i * 28; quad(c, [-41 + i * .6, y, -32 + i * .6, y, -32 + i * .6, y - 12, -41 + i * .6, y - 12]); c.fillStyle = shade(wood, .06); c.fill(); ink(c, wood, 1.2); }
    // seat with a thin cushion
    quad(c, [-40, st + 2, 34, st + 2, 34, st + 10, -40, st + 10]); c.fillStyle = wood; c.fill(); ink(c, wood, 1.4);
    c.beginPath(); c.moveTo(-36, st + 2); c.quadraticCurveTo(-2, st - 7, 30, st + 2); c.closePath(); c.fillStyle = '#b8574a'; c.fill(); ink(c, '#b8574a', 1.2);
    c.strokeStyle = rgba('#ffffff', .25); c.lineWidth = 2; c.beginPath(); c.moveTo(-30, st + 4); c.lineTo(28, st + 4); c.stroke();
  }
  const KIND = { monobloc, dining };
  function drawChair(c, ch, t) {
    const al = ch.born == null ? 1 : U.clamp((t - ch.born) / .35, 0, 1);
    c.save(); c.globalAlpha *= al;
    c.translate(ch.x, ch.y);
    const g = c.createRadialGradient(0, 2, 2, 0, 2, 56 * ch.s); g.addColorStop(0, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 2, 56 * ch.s, 9 * ch.s, 0, 0, TAU); c.fill();
    c.scale(ch.s * ch.facing, ch.s);
    KIND[ch.kind](c, ch.col, ch.top);
    c.restore();
  }

  /* a small dining table seen from the front, with a tablecloth (house breakfasts) */
  function dtable(c, f, t) {
    const x = f.x, w = f.w || 230, top = f.top, F = f.y, cloth = f.cloth || '#e9e2cf', wood = '#7a5232';
    const L = x - w / 2, R = x + w / 2;
    const g = c.createRadialGradient(x, F, 4, x, F, w * .7); g.addColorStop(0, 'rgba(0,0,0,0.26)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, F, w * .66, 14, 0, 0, TAU); c.fill();
    [[L + 16, true], [R - 28, false]].forEach(([lx]) => { quad(c, [lx, top + 40, lx + 12, top + 40, lx + 11, F, lx + 1, F]); c.fillStyle = wood; c.fill(); ink(c, wood, 1.4); });
    // top surface in perspective, then the cloth hanging off the front
    quad(c, [L + 14, top - 16, R - 14, top - 16, R, top, L, top]); c.fillStyle = shade(cloth, .05); c.fill();
    c.beginPath(); c.moveTo(L - 4, top); c.lineTo(R + 4, top);
    for (let i = 0; i <= 8; i++) { const xx = R + 6 - i * (w + 12) / 8; c.lineTo(xx, top + 44 + Math.sin(i * 1.7) * 3); }
    c.closePath();
    const cg = c.createLinearGradient(0, top, 0, top + 46); cg.addColorStop(0, cloth); cg.addColorStop(1, shade(cloth, -.16)); c.fillStyle = cg; c.fill(); ink(c, cloth, 1.6);
    c.save(); c.clip(); c.strokeStyle = rgba(shade(cloth, -.3), .35); c.lineWidth = 2;
    for (let i = 1; i < 6; i++) { const xx = L + i * w / 6; c.beginPath(); c.moveTo(xx, top + 6); c.quadraticCurveTo(xx + 4, top + 26, xx - 2, top + 48); c.stroke(); }
    c.fillStyle = rgba('#c0392b', .14); for (let i = 0; i < w / 18; i++) c.fillRect(L + i * 18, top + 30, 9, 4); c.restore();
    c.strokeStyle = rgba('#ffffff', .5); c.lineWidth = 1.5; c.beginPath(); c.moveTo(L + 2, top + 1.5); c.lineTo(R - 2, top + 1.5); c.stroke();
    (f.dishes || []).forEach(d => dish(c, d, top - 6));
  }
  function dish(c, d, y) {
    const x = d.x;
    c.fillStyle = 'rgba(0,0,0,0.14)'; c.beginPath(); c.ellipse(x, y + 4, 30, 6, 0, 0, TAU); c.fill();
    c.fillStyle = '#f6f4ee'; c.beginPath(); c.ellipse(x, y, 30, 7, 0, 0, TAU); c.fill(); ink(c, '#f6f4ee', 1.2);
    if (d.k === 'rice') { c.fillStyle = '#f3e6c4'; c.beginPath(); c.ellipse(x, y - 4, 18, 8, 0, Math.PI, 0); c.fill(); c.fillStyle = '#c9a25a'; for (let i = 0; i < 6; i++) c.fillRect(x - 12 + i * 4, y - 7 + (i % 2) * 2, 2, 2); }
    if (d.k === 'egg') { c.fillStyle = '#fbfaf5'; c.beginPath(); c.ellipse(x - 2, y - 2, 16, 5, 0, 0, TAU); c.fill(); c.fillStyle = '#f2b51e'; c.beginPath(); c.ellipse(x + 1, y - 4, 6, 4, 0, 0, TAU); c.fill(); }
    if (d.k === 'tuyo') { c.fillStyle = '#9a6a3a'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x - 12 + i * 12, y - 3, 9, 3, .2, 0, TAU); c.fill(); } }
    if (d.k === 'mug') { c.fillStyle = '#e8e3d8'; c.fillRect(x - 8, y - 22, 16, 20); ink(c, '#e8e3d8', 1.2); c.strokeStyle = '#d8d2c4'; c.lineWidth = 3; c.beginPath(); c.arc(x + 10, y - 12, 5, -1.2, 1.2); c.stroke(); }
  }
  const TABLE = { dtable };

  // the chair someone sits on: placed when they first sit, left behind when they go
  function chairFor(sc, a) {
    if (!sc.chairFor || a.noChair || a.lie) return null;
    if (!SIT.test(a.pose || '') || (a.seat || 104) > 126) return null;
    return sc.chairFor(a);
  }
  /* depth items for the furniture in a scene, given its people */
  function items(sc, actors, t, furn) {
    const out = [];
    for (const a of actors) {
      const kind = chairFor(sc, a);
      if (!kind) a._stood = true; // a chair only slides in for someone who sits down; anyone placed seated already has theirs
      if (kind) {
        const k = typeof kind === 'string' ? { kind } : kind;
        if (!a._chair || Math.abs(a._chair.x - a.x) > 40) a._chair = { kind: k.kind, col: k.col || '#efefe9', x: a.x - (a.facing || 1) * 4, y: a.y, s: a.s || 1, facing: a.facing || 1, top: (a.seat || 104) - 14, born: a._chair || a._stood ? t : null };
      }
      if (a._chair) { const ch = a._chair; out.push({ z: a.z || 0, y: ch.y - .5, sp: { draw: (c, t2) => drawChair(c, ch, t2) } }); }
    }
    for (const f of (furn || [])) out.push({ z: f.z || 0, y: f.y + .5, sp: { draw: (c, t2) => TABLE[f.kind](c, f, t2) } });
    return out;
  }
  return { items, drawChair, monobloc, dining, TABLE };
})();
