'use strict';
/* ==========================================================================
   CHARACTERS — procedural, rigged 2D characters (original designs).
   Each actor: { look, x, y, s, facing, pose, expr, talking, alpha, ... }
   Coordinates: origin at feet, facing right; flipped by facing = -1.
   ========================================================================== */
const Chars = (() => {
  const TAU = Math.PI * 2;
  const { shade, rgba, ell, line, poly, rect, fillRR } = A;

  /* ---------------- cast ---------------- */
  const CAST = {
    migs: { name: 'Migs', color: '#8fb8ff' },
    caloy: { name: 'Caloy', color: '#ffb36b' },
    bogs: { name: 'Bogs', color: '#ffd84d' },
    lance: { name: 'Lance', color: '#9fe0c4' },
    trixie: { name: 'Trixie', color: '#ff8fb5' },
    bea: { name: 'Bea', color: '#e9c4ff' },
    mama: { name: ['Mama', 'Mom'], color: '#ffc9a8' },
    dizon: { name: "Ma'am Dizon", color: '#c9d8ff' },
    weng: { name: 'Ate Weng', color: '#ffcf8f' },
    guard: { name: ['Guwardiya', 'Guard'], color: '#ccc' },
    tanod: { name: ['Tanod', 'Barangay Watchman'], color: '#ccc' },
    cashier: { name: ['Kahera', 'Cashier'], color: '#ccc' },
    student: { name: ['Kaklase', 'Classmate'], color: '#ccc' },
    all: { name: ['Lahat', 'Everyone'], color: '#fff' },
  };

  /* ---------------- looks ---------------- */
  const uniBoy = { top: 'polo', topC: '#f6f6f2', bottom: 'pants', bottomC: '#232b3a', shoe: '#151515', lace: '#2d63b8' };
  const uniGirl = { top: 'blouse', topC: '#f8f8f4', bottom: 'skirt', bottomC: '#2c4f8a', plaid: '#7aa0d8', socks: true, shoe: '#151515', lace: '#2d63b8', bow: '#2c4f8a' };
  const shsBoy = Object.assign({}, uniBoy, { lace: '#7b2b3f', bottomC: '#2a2a2e' });
  const shsGirl = Object.assign({}, uniGirl, { lace: '#7b2b3f', bottomC: '#5b2333', plaid: '#a85068', bow: '#5b2333' });
  const LOOKS = {
    migs18: Object.assign({ skin: '#c98f60', hair: '#17120f', hairS: 'taper', cool: true, hoodie: '#3d4b63', h: 1.03, legs: 1.06, face: 'sharp', eyeS: 'sharp', eye: '#4a2a1a' }, uniBoy),
    migs18nohood: Object.assign({ skin: '#c98f60', hair: '#17120f', hairS: 'taper', cool: true, h: 1.03, legs: 1.06, face: 'sharp', eyeS: 'sharp', eye: '#4a2a1a' }, uniBoy),
    migs20: { skin: '#c98f60', hair: '#17120f', hairS: 'taperLong', cool: true, h: 1.04, legs: 1.06, face: 'sharp', eyeS: 'sharp', eye: '#4a2a1a', top: 'tee', topC: '#56677a', print: '#c9d4df', bottom: 'shorts', bottomC: '#34383f', shoe: 'slippers' },
    migs20out: { skin: '#c98f60', hair: '#17120f', hairS: 'taperLong', cool: true, h: 1.04, legs: 1.06, face: 'sharp', eyeS: 'sharp', eye: '#4a2a1a', top: 'tee', topC: '#2f4a63', print: '#e8e2d0', bottom: 'pants', bottomC: '#3a4250', shoe: '#e8e8e8', mask: '#9fd2ea', shield: true },
    migs20mask: { skin: '#c98f60', hair: '#17120f', hairS: 'taperLong', cool: true, h: 1.04, legs: 1.06, face: 'sharp', eyeS: 'sharp', eye: '#4a2a1a', top: 'tee', topC: '#2f4a63', print: '#e8e2d0', bottom: 'pants', bottomC: '#3a4250', shoe: '#e8e8e8', mask: '#9fd2ea' },
    migs22: Object.assign({ skin: '#c98f60', hair: '#17120f', hairS: 'taper', cool: true, mask: '#e8eef2', h: 1.06, legs: 1.07, face: 'sharp', eyeS: 'sharp', eye: '#4a2a1a' }, shsBoy),
    migs22nomask: Object.assign({ skin: '#c98f60', hair: '#17120f', hairS: 'taper', cool: true, h: 1.06, legs: 1.07, face: 'sharp', eyeS: 'sharp', eye: '#4a2a1a' }, shsBoy),
    caloy18: Object.assign({ skin: '#a8714a', hair: '#120e0c', hairS: 'crew', w: 1.04, h: .95, legs: .98, face: 'default', eyeS: 'round', eye: '#3e2414' }, uniBoy),
    bogs18: Object.assign({ skin: '#c48857', hair: '#1a1410', hairS: 'crop', w: 1.24, head: 1.08, h: 1.06, legs: .95, face: 'round', eyeS: 'sleepy', eye: '#3a2416' }, uniBoy),
    bogs22: { skin: '#b97f50', hair: '#1a1410', hairS: 'buzz', w: 1.14, head: 1.06, h: 1.08, legs: .97, face: 'round', eyeS: 'sleepy', eye: '#3a2416', top: 'tee', topC: '#5f6468', print: '#4a4e52', stains: true, bottom: 'pants', bottomC: '#3e4a5c', shoe: '#3b3026' },
    lance18: Object.assign({ skin: '#e0b48c', hair: '#1c1714', hairS: 'sidepart', glasses: true, w: .9, h: .99, legs: 1.05, face: 'sharp', eyeS: 'narrow', eye: '#3a2a22' }, uniBoy),
    lance22: Object.assign({ skin: '#e0b48c', hair: '#1c1714', hairS: 'sidepart', glasses: true, w: .92, h: 1.12, legs: 1.1, face: 'sharp', eyeS: 'narrow', eye: '#3a2a22', mask: '#2b2f36' }, shsBoy),
    trixie18: Object.assign({ skin: '#d4a075', hair: '#2a1810', hairS: 'pony', scrunchie: '#ffcc33', w: .9, h: .9, legs: 1.0, face: 'default', eyeS: 'cat', eye: '#5a3418', fem: true }, uniGirl),
    trixie22: Object.assign({ skin: '#d4a075', hair: '#21150f', hairS: 'bob', w: .9, h: .93, legs: 1.02, face: 'default', eyeS: 'cat', eye: '#5a3418', fem: true, mask: '#f4c6d6' }, shsGirl),
    bea18: Object.assign({ skin: '#ddaf86', hair: '#2e1c14', hairS: 'long', clip: '#ff9fb2', w: .88, h: .96, legs: 1.05, face: 'soft', eyeS: 'big', eye: '#6a3e22', fem: true }, uniGirl),
    bea22: Object.assign({ skin: '#ddaf86', hair: '#2a1a13', hairS: 'longTied', clip: '#ff9fb2', w: .88, h: .98, legs: 1.06, face: 'soft', eyeS: 'big', eye: '#6a3e22', fem: true, mask: '#ffffff' }, shsGirl),
    bea22nomask: Object.assign({ skin: '#ddaf86', hair: '#2a1a13', hairS: 'longTied', clip: '#ff9fb2', w: .88, h: .98, legs: 1.06, face: 'soft', eyeS: 'big', eye: '#6a3e22', fem: true }, shsGirl),
    trixie22nomask: Object.assign({ skin: '#d4a075', hair: '#21150f', hairS: 'bob', w: .9, h: .93, legs: 1.02, face: 'default', eyeS: 'cat', eye: '#5a3418', fem: true }, shsGirl),
    lance22nomask: Object.assign({ skin: '#e0b48c', hair: '#1c1714', hairS: 'sidepart', glasses: true, w: .92, h: 1.12, legs: 1.1, face: 'sharp', eyeS: 'narrow', eye: '#3a2a22' }, shsBoy),
    mama: { skin: '#c78f66', hair: '#1d1612', hairS: 'bun', fem: true, eyeS: 'soft', face: 'soft', top: 'daster', topC: '#b8577a', print: '#f6d6e2', bottom: 'none', shoe: 'slippers', w: 1.02, h: .95 },
    dizon: { skin: '#d6a37a', hair: '#1b1410', hairS: 'bobTeacher', fem: true, eyeS: 'soft', top: 'blouseL', topC: '#e9e2f4', bottom: 'skirtLong', bottomC: '#3c3f58', shoe: '#2a2a2a', glasses: true, h: .97 },
    dizon22: { skin: '#d6a37a', hair: '#3a3230', hairS: 'bobTeacher', fem: true, eyeS: 'soft', top: 'blouseL', topC: '#d8ecf0', bottom: 'skirtLong', bottomC: '#3c3f58', shoe: '#2a2a2a', glasses: true, h: .97, mask: '#a9d3e6' },
    weng: { skin: '#c48a5f', hair: '#1c1512', hairS: 'bun', fem: true, face: 'round', eyeS: 'soft', top: 'tee', topC: '#d8643a', apron: '#f2e7d0', bottom: 'pants', bottomC: '#3a3a40', shoe: 'slippers', w: 1.08, h: .95 },
    weng20: { skin: '#c48a5f', hair: '#1c1512', hairS: 'bun', fem: true, face: 'round', eyeS: 'soft', top: 'tee', topC: '#d8643a', apron: '#f2e7d0', bottom: 'pants', bottomC: '#3a3a40', shoe: 'slippers', w: 1.08, h: .95, mask: '#ffffff', shield: true },
    guard: { skin: '#b67f55', hair: '#151110', hairS: 'buzz', top: 'guard', topC: '#2f3f5f', bottom: 'pants', bottomC: '#1f2533', shoe: '#111', mask: '#3a5070', cap: '#1f2a40', w: 1.05 },
    tanod: { skin: '#a87048', hair: '#151110', hairS: 'buzz', top: 'tee', topC: '#d9b13a', print: '#1d3f8a', bottom: 'pants', bottomC: '#2c2f38', shoe: '#222', mask: '#9fd2ea', cap: '#1d3f8a', w: 1.05 },
    cashier: { skin: '#d2a07a', hair: '#221814', hairS: 'pony', scrunchie: '#2a6fb0', top: 'polo', topC: '#2a6fb0', bottom: 'pants', bottomC: '#222', shoe: '#111', mask: '#ffffff', shield: true, w: .92, h: .95 },
  };

  /* random students / townspeople */
  function npc(seed, o) {
    o = o || {}; const r = U.rng(seed * 9973 + 17);
    const girl = o.girl != null ? o.girl : r() < .5;
    const skins = ['#c98f60', '#b07a4e', '#d8a77c', '#a86f47', '#e0b48c', '#c48857'];
    const hairsB = ['crew', 'taper', 'sidepart', 'crop', 'crew'], hairsG = ['long', 'pony', 'bob', 'longTied'];
    const L = { skin: skins[Math.floor(r() * skins.length)], hair: r() < .15 ? '#3b2a20' : '#171210', hairS: girl ? hairsG[Math.floor(r() * hairsG.length)] : hairsB[Math.floor(r() * hairsB.length)], w: (girl ? .86 : .96) + r() * .16, h: (girl ? .88 : .93) + r() * .14, legs: .96 + r() * .1, fem: girl,
      face: ['default', 'soft', 'round', 'sharp'][Math.floor(r() * 4)], eyeS: (girl ? ['big', 'cat', 'soft', 'round'] : ['round', 'sharp', 'sleepy', 'narrow'])[Math.floor(r() * 4)], eye: ['#3e2414', '#4a2a1a', '#5a3418', '#2e1c12'][Math.floor(r() * 4)] };
    if (o.uniform) Object.assign(L, o.era === 2022 ? (girl ? shsGirl : shsBoy) : (girl ? uniGirl : uniBoy));
    else {
      const tops = ['#c94a3a', '#3a6fb0', '#f0f0ea', '#2e8b6a', '#e0a030', '#6b4c9a', '#444b55', '#e86f8a'];
      Object.assign(L, { top: r() < .2 && girl ? 'blouseL' : 'tee', topC: tops[Math.floor(r() * tops.length)], print: r() < .5 ? '#ffffff' : null, bottom: girl && r() < .4 ? 'skirtLong' : (r() < .4 ? 'shorts' : 'pants'), bottomC: ['#2c3440', '#4a5a6a', '#5a4535', '#222'][Math.floor(r() * 4)], shoe: r() < .4 ? 'slippers' : '#ddd' });
    }
    if (o.mask) L.mask = ['#9fd2ea', '#ffffff', '#2b2f36', '#f4c6d6', '#a9e0c0'][Math.floor(r() * 5)];
    if (o.shield) L.shield = true;
    if (girl && r() < .5) L.clip = ['#ff9fb2', '#ffd24d', '#9fd7ff'][Math.floor(r() * 3)];
    if (!girl && r() < .15) L.glasses = true;
    return L;
  }

  /* ---------------- expressions ---------------- */
  const EXPR = {
    neutral: { eyes: 'open', brow: 0, mouth: 'soft' },
    happy: { eyes: 'open', brow: 2, mouth: 'smile' },
    smile: { eyes: 'soft', brow: 1, mouth: 'smile' },
    laugh: { eyes: 'happy', brow: 3, mouth: 'grin', blush: .3 },
    embarrassed: { eyes: 'side', brow: -1, worried: true, mouth: 'wavy', blush: .7, sweat: true },
    confused: { eyes: 'open', browUp: true, mouth: 'wavy', sweat: true },
    sad: { eyes: 'half', worried: true, mouth: 'frown' },
    tired: { eyes: 'half', brow: -2, mouth: 'line', bags: true },
    disappointed: { eyes: 'down', worried: true, mouth: 'frownS' },
    exhausted: { eyes: 'closedSad', worried: true, mouth: 'line', bags: true },
    surprised: { eyes: 'wide', brow: 6, mouth: 'o' },
    smirk: { eyes: 'soft', browUp: true, mouth: 'smirk' },
    teasing: { eyes: 'happy', brow: 3, mouth: 'grinS', blush: .15 },
    annoyed: { eyes: 'half', angry: true, mouth: 'line' },
    thinking: { eyes: 'up', browUp: true, mouth: 'smirkS' },
    teary: { eyes: 'half', worried: true, mouth: 'frownS', tears: true },
    softsad: { eyes: 'soft', worried: true, mouth: 'smileS' },
    determined: { eyes: 'open', angry: true, mouth: 'smile' },
    shy: { eyes: 'down', brow: 1, mouth: 'smileS', blush: .55 },
    closed: { eyes: 'closedSad', brow: 0, mouth: 'soft' },
  };

  /* ---------------- poses ---------------- */
  // returns rig parameters. angles: 0 = straight down, + = forward (facing direction)
  function pose(a, t) {
    const p = { hipY: -200, lean: 0, bob: 0, legB: [-.04, 0], legF: [.05, 0], armB: [-.08, .15], armF: [.1, .2], tilt: 0, nod: 0, prop: null, sit: false, look: 0 };
    const ph = (a.phase || 0), br = Math.sin(t * 1.9 + ph) * 1.4;
    p.bob = br;
    switch (a.pose) {
      case 'stand': default:
        p.armB = [-.07 + Math.sin(t * 1.9 + ph) * .015, .14]; p.armF = [.02 + Math.sin(t * 1.9 + ph + 1) * .015, .16]; p.lean = -.015; p.tilt = -.03; p.legB = [-.05, .02]; p.legF = [.06, .03]; break;
      case 'walk': {
        const w = (a.walkT || 0) * 7;
        const s = Math.sin(w);
        p.legF = [s * .42, Math.max(0, -Math.sin(w + .8)) * .7]; p.legB = [-s * .42, Math.max(0, Math.sin(w + .8)) * .7];
        p.armF = [-s * .35, .3]; p.armB = [s * .35, .3]; p.bob = Math.abs(Math.cos(w)) * -5; p.lean = .04; break;
      }
      case 'wave': p.armF = [2.6 + Math.sin(t * 7) * .25, .25 + Math.sin(t * 7) * .25]; p.tilt = -.05; break;
      case 'laugh': { const k = Math.abs(Math.sin(t * 9 + ph)); p.lean = -.06 + Math.sin(t * 4.5) * .03; p.bob = k * -4; p.armF = [.3, 1.8]; p.armB = [-.1, .5]; p.tilt = -.12; p.nod = -.08; break; }
      case 'point': p.armF = [1.45, .05]; p.lean = .03; break;
      case 'cross': p.armF = [.35, 2.1]; p.armB = [.25, 2.0]; break;
      case 'hips': p.armF = [-.55, -1.3]; p.armB = [.45, 1.3]; break;
      case 'think': p.armF = [.45, 2.55]; p.armB = [.25, 1.6]; p.tilt = .08; p.nod = -.05; break;
      case 'scratch': p.armF = [2.5, 2.3 + Math.sin(t * 10) * .12]; p.tilt = .08; p.nod = .05; break;
      case 'shy': p.armF = [.25, .55]; p.armB = [.35, .6]; p.nod = .12; p.tilt = .06; break;
      case 'sad': p.nod = .26; p.lean = .05; p.armF = [.04, .05]; p.armB = [-.02, .05]; p.bob = br * .5; break;
      case 'tired': p.nod = .14; p.lean = .07; p.armF = [.02, .1]; p.armB = [-.02, .1]; break;
      case 'raise': p.armF = [3.0, .1]; break;
      case 'cheer': p.armF = [2.7 + Math.sin(t * 8) * .1, .2]; p.armB = [2.5 + Math.sin(t * 8 + 1) * .1, .2]; p.bob = Math.abs(Math.sin(t * 8)) * -6; break;
      case 'hold': p.armF = [.55, 1.2]; p.prop = a.prop || 'cup'; break;
      case 'phone': p.armF = [.5, 1.75]; p.armB = [.35, 1.5]; p.nod = .2; p.prop = 'phone'; break;
      case 'thermo': p.armF = [1.35, .15]; p.prop = 'thermo'; break;
      case 'stretch': p.armF = [2.9, .2]; p.armB = [2.8, .2]; p.tilt = -.15; p.lean = -.05; break;
      case 'dance': case 'danceWrong': {
        const bpm = 122, beat = (a.beatT != null ? a.beatT : t) * bpm / 60 + (a.pose === 'danceWrong' ? .5 : 0);
        const move = Math.floor(beat / 4) % 4, b = beat % 1, sw = Math.sin(beat * Math.PI);
        p.bob = -Math.abs(Math.sin(beat * Math.PI)) * 9;
        if (move === 0) { p.armF = [Math.floor(beat) % 2 ? 2.7 : .3, .3]; p.armB = [Math.floor(beat) % 2 ? .3 : 2.7, .3]; p.legF = [sw * .2, 0]; p.legB = [-sw * .2, 0]; }
        else if (move === 1) { p.armF = [1.5 + sw * .3, .1]; p.armB = [-1.3 - sw * .3, -.1]; p.lean = sw * .08; p.legF = [.25, .1]; p.legB = [-.25, 0]; }
        else if (move === 2) { const up = b < .5; p.armF = [up ? 2.9 : 2.4, up ? .1 : .9]; p.armB = [up ? 2.8 : 2.3, up ? .1 : .9]; p.legF = [.12, 0]; p.legB = [-.12, 0]; }
        else { p.armF = [2.2, .1]; p.armB = [-.4, .6]; p.lean = .06; p.tilt = -.1; p.legF = [.35 * sw, .3]; p.legB = [-.1, 0]; }
        break;
      }
      case 'sit': case 'sitTable': case 'eat': case 'phoneSit': case 'sitSad': case 'sitTired': case 'sitLaugh': case 'sitHappy': {
        p.sit = true; p.hipY = -(a.seat || 104); p.legF = [1.5, 1.5]; p.legB = [1.42, 1.42];
        p.armF = [.35, .9]; p.armB = [.2, .9];
        if (a.pose === 'sitTable') { p.armF = [.9, .7]; p.armB = [.8, .8]; }
        if (a.pose === 'eat') { const k = (Math.sin(t * 1.7 + ph) + 1) / 2; p.armF = [.7 + k * .35, .9 + k * 1.3]; p.armB = [.8, .8]; p.prop = 'spoon'; p.nod = .06 - k * .06; }
        if (a.pose === 'phoneSit') { p.armF = [.55, 1.65]; p.armB = [.4, 1.5]; p.nod = .22; p.prop = 'phone'; }
        if (a.pose === 'sitSad') { p.nod = .3; p.lean = .14; p.armF = [.55, .25]; p.armB = [.45, .25]; }
        if (a.pose === 'sitTired') { p.nod = .12; p.lean = -.04; p.armF = [.4, .5]; }
        if (a.pose === 'sitLaugh') { p.lean = -.06 + Math.sin(t * 4.5) * .04; p.armF = [.3, 1.8]; p.tilt = -.1; p.nod = -.06; p.bob = -Math.abs(Math.sin(t * 9)) * 3; }
        if (a.pose === 'sitHappy') { p.armF = [.9, .7]; p.armB = [.8, .8]; p.tilt = Math.sin(t * 1.3) * .04; }
        break;
      }
      case 'floorPhone': case 'floor': case 'floorSad': {
        p.sit = true; p.hipY = -26; p.lean = -.22; p.legF = [2.25, 1.85]; p.legB = [2.05, 1.65];
        if (a.pose === 'floorPhone') { p.armF = [.95, 1.55]; p.armB = [.85, 1.45]; p.nod = .16; p.prop = 'phone'; }
        else if (a.pose === 'floorSad') { p.armF = [1.25, 1.2]; p.armB = [1.15, 1.25]; p.nod = .34; p.lean = .05; }
        else { p.armF = [1.05, .8]; p.armB = [1.0, .8]; p.nod = .05; }
        break;
      }
    }
    if (a.poseFn) a.poseFn(p, t);
    return p;
  }

  /* ---------------- line-art helpers (anime / cel style) ---------------- */
  const LW = 2.6;
  function inkOf(col) { return shade(col, -.68); }
  function outline(c, col, w) { c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = w || LW; c.stroke(); }
  // tapered capsule from (x1,y1) width w1 to (x2,y2) width w2, with a cel shadow on the back side
  function capsulePath(c, x1, y1, x2, y2, w1, w2) {
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, a = Math.atan2(ny, nx);
    c.beginPath();
    c.moveTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); c.lineTo(x2 + nx * w2 / 2, y2 + ny * w2 / 2);
    c.arc(x2, y2, w2 / 2, a, a + Math.PI, true);
    c.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2);
    c.arc(x1, y1, w1 / 2, a + Math.PI, a, true);
    c.closePath();
    return [nx, ny];
  }
  function limb2(c, x1, y1, x2, y2, w1, w2, col, back) {
    const [nx, ny] = capsulePath(c, x1, y1, x2, y2, w1, w2);
    c.fillStyle = col; c.fill();
    c.save(); c.clip();
    // cel shadow: back half (the n side faces away from the light for a forward-facing figure)
    const sd = shade(col, back ? -.3 : -.2), k = .12;
    c.fillStyle = sd; c.beginPath();
    c.moveTo(x1 + nx * w1 * k, y1 + ny * w1 * k); c.lineTo(x2 + nx * w2 * k, y2 + ny * w2 * k);
    c.lineTo(x2 + nx * w2 * 2, y2 + ny * w2 * 2); c.lineTo(x1 + nx * w1 * 2, y1 + ny * w1 * 2); c.closePath(); c.fill();
    // soft rim light on the front edge
    c.strokeStyle = rgba(shade(col, .35), .5); c.lineWidth = 2.2; c.beginPath();
    c.moveTo(x1 - nx * (w1 / 2 - 2), y1 - ny * (w1 / 2 - 2)); c.lineTo(x2 - nx * (w2 / 2 - 2), y2 - ny * (w2 / 2 - 2)); c.stroke();
    c.restore();
    capsulePath(c, x1, y1, x2, y2, w1, w2); outline(c, inkOf(col), 2.4);
  }

  /* ---------------- limbs ---------------- */
  function seg(c, x, y, ang, len) { return [x + Math.sin(ang) * len, y + Math.cos(ang) * len]; }
  const THIGH = 100, SHIN = 98, UPARM = 76, FOREARM = 68;
  function drawLeg(c, L, hx, hy, leg, back, sitting) {
    const thighA = leg[0], shinA = leg[0] - leg[1], lf = sitting ? 1 : (L.legs || 1);
    const [kx, ky] = seg(c, hx, hy, thighA, THIGH * lf), [fx, fy] = seg(c, kx, ky, shinA, SHIN * lf);
    const dk = back ? -.14 : 0, w = L.w || 1;
    const pantsC = shade(L.bottomC || '#333', dk), skin = shade(L.skin, dk);
    const bt = L.bottom;
    const thighC = (bt === 'pants' || bt === 'shorts') ? pantsC : (bt === 'skirtLong' ? shade(L.bottomC, dk) : skin);
    const shinC = bt === 'pants' ? pantsC : skin;
    const tw = (bt === 'pants' ? 30 : 26) * w, kw = (bt === 'pants' ? 24 : 19) * w, aw = (bt === 'pants' ? 21 : 13) * w;
    limb2(c, hx, hy, kx, ky, tw, kw, thighC, back);
    limb2(c, kx, ky, fx, fy, kw, aw, shinC, back);
    if (bt === 'shorts') limb2(c, hx, hy, hx + (kx - hx) * .72, hy + (ky - hy) * .72, tw + 4, kw + 6, pantsC, back);
    if (bt === 'pants') { c.strokeStyle = rgba(inkOf(pantsC), .45); c.lineWidth = 1.6; c.beginPath(); c.moveTo(kx - 6, ky - 4); c.quadraticCurveTo(kx, ky + 4, kx + 7, ky - 2); c.stroke(); }
    if (L.socks) { const sx = kx + (fx - kx) * .5, sy = ky + (fy - ky) * .5; limb2(c, sx, sy, fx, fy, 15 * w, 14 * w, shade('#f4f4f4', dk), back); }
    // foot / shoe
    c.save(); c.translate(fx, fy);
    if (L.shoe === 'slippers') {
      c.beginPath(); c.ellipse(10, 4, 22, 5, 0, 0, TAU); c.fillStyle = shade('#3d78c9', dk); c.fill(); outline(c, inkOf('#3d78c9'), 2);
      c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(4, -12, 26, 0); c.closePath(); c.fillStyle = skin; c.fill(); outline(c, inkOf(L.skin), 2);
    } else {
      const sc = shade(L.shoe || '#151515', dk);
      c.beginPath(); c.moveTo(-10, -12); c.quadraticCurveTo(-12, 4, -6, 5); c.lineTo(28, 5); c.quadraticCurveTo(34, 4, 32, -2); c.quadraticCurveTo(26, -10, 8, -13); c.closePath();
      c.fillStyle = sc; c.fill(); outline(c, inkOf(sc === '#151515' ? '#333' : sc), 2.2);
      c.fillStyle = rgba('#ffffff', .18); c.beginPath(); c.ellipse(16, -6, 9, 2.5, -.1, 0, TAU); c.fill();
      c.fillStyle = shade(sc, -.35); c.fillRect(-9, 2, 40, 3);
    }
    c.restore();
    return [fx, fy];
  }
  function drawArm(c, L, sx, sy, arm, back, a, p) {
    const upA = arm[0], foA = arm[0] + arm[1];
    const [ex, ey] = seg(c, sx, sy, upA, UPARM), [hx, hy] = seg(c, ex, ey, foA, FOREARM);
    const dk = back ? -.14 : 0, sleeve = shade(L.topC || '#888', dk), skin = shade(L.skin, dk);
    const longSleeve = L.top === 'blouseL' || !!L.hoodie;
    const w = L.w || 1;
    const sleeve2 = L.hoodie ? shade(L.hoodie, dk) : sleeve;
    limb2(c, ex, ey, hx, hy, (L.hoodie ? 19 : 15) * w, (L.hoodie ? 15 : 11) * w, longSleeve ? sleeve2 : skin, back);
    if (L.hoodie) { limb2(c, sx, sy, ex, ey, 24 * w, 20 * w, sleeve2, back); const cx2 = ex + (hx - ex) * .86, cy2 = ey + (hy - ey) * .86; limb2(c, cx2, cy2, hx, hy, 16 * w, 15 * w, shade(sleeve2, -.1), back); }
    else if (L.top === 'daster') { limb2(c, sx, sy, ex, ey, 18 * w, 15 * w, skin, back); limb2(c, sx, sy, sx + (ex - sx) * .45, sy + (ey - sy) * .45, 27 * w, 26 * w, sleeve, back); }
    else { limb2(c, sx, sy, ex, ey, 19 * w, 15 * w, longSleeve ? sleeve : skin, back); limb2(c, sx, sy, sx + (ex - sx) * .6, sy + (ey - sy) * .6, 26 * w, 23 * w, sleeve, back); }
    // hand: small mitten with a thumb
    c.save(); c.translate(hx, hy); c.rotate(-foA);
    c.beginPath(); c.ellipse(0, 7, 7.5 * w, 10, 0, 0, TAU); c.fillStyle = skin; c.fill(); outline(c, inkOf(L.skin), 2);
    c.beginPath(); c.ellipse(5, 2, 3, 5.5, -.5, 0, TAU); c.fillStyle = skin; c.fill(); outline(c, inkOf(L.skin), 1.6);
    c.restore();
    return [hx, hy, foA];
  }

  /* ---------------- hair: natural cuts (low taper, crew, side part; long, ponytail, bob) ---------------- */
  // Each style is a solid mass that hugs the skull plus a soft fringe, so the silhouette reads like real hair,
  // never spikes. Boys' sides fade into the skin (low taper).
  const HAIR = {
    // [top of volume, fringe line y, fringe front tip y, back bottom y, fringe scallops (x,y pairs from front to temple), taper]
    taper:    { top: -66, front: [44, -44, 40, -20], fr: [[33, -27], [27, -17], [19, -27], [11, -15], [3, -26], [-4, -20]], back: 0, taper: 1, side: 'short' },
    taperLong:{ top: -67, front: [46, -42, 41, -12], fr: [[33, -20], [27, -8], [19, -20], [11, -6], [3, -18], [-4, -14]], back: 10, taper: .55, side: 'short' },
    crew:     { top: -59, front: [40, -48, 38, -34], fr: [[30, -37], [22, -32], [14, -37], [6, -31], [-4, -30]], back: -2, taper: 1, side: 'short' },
    sidepart: { top: -64, front: [46, -50, 44, -30], fr: [[36, -34], [28, -28], [18, -36], [8, -32], [-4, -28]], back: 0, taper: .8, side: 'short', part: true },
    crop:     { top: -61, front: [42, -46, 40, -26], fr: [[32, -27], [24, -24], [16, -27], [8, -23], [-2, -25], [-6, -22]], back: -2, taper: 1, side: 'short' },
    long:     { top: -64, front: [44, -42, 40, -12], fr: [[32, -18], [24, -8], [16, -18], [8, -10], [0, -18]], back: 60, side: 'frame' },
    longTied: { top: -62, front: [44, -42, 40, -14], fr: [[32, -20], [24, -10], [16, -20], [8, -12], [0, -20]], back: 10, side: 'frame' },
    pony:     { top: -62, front: [44, -44, 40, -18], fr: [[32, -22], [24, -12], [16, -22], [8, -14], [0, -22]], back: 0, side: 'wisp' },
    bob:      { top: -63, front: [44, -42, 40, -14], fr: [[32, -20], [24, -10], [16, -20], [8, -12], [0, -20]], back: 34, side: 'bob' },
    bobTeacher:{ top: -63, front: [46, -46, 44, -24], fr: [[34, -30], [20, -36], [6, -36], [-4, -30]], back: 34, side: 'bob' },
    bun:      { top: -60, front: [44, -46, 42, -28], fr: [[32, -34], [18, -38], [4, -36], [-4, -30]], back: 0, side: 'wisp' },
  };
  HAIR.messy = HAIR.taper; HAIR.messyLong = HAIR.taperLong; HAIR.neat = HAIR.sidepart; HAIR.spiky = HAIR.crop; HAIR.buzz = HAIR.crew; HAIR.short = HAIR.crew;
  function hairMass(c, H) {
    const f = H.front, fr = H.fr, last = fr[fr.length - 1];
    c.beginPath();
    c.moveTo(-28, H.back);
    c.quadraticCurveTo(-52, H.back - 18, -46, -40);
    c.quadraticCurveTo(-36, H.top, -2, H.top);
    c.quadraticCurveTo(f[0] - 14, H.top + 2, f[0], f[1]);
    c.quadraticCurveTo(f[0] + 3, (f[1] + f[3]) / 2, f[2], f[3]);
    // fringe edge: soft rounded clumps, all pointing down
    let px = f[2], py = f[3];
    fr.forEach(([x, y], i) => { const up = i % 2 === 0; c.quadraticCurveTo((px + x) / 2 + 1, up ? Math.min(py, y) - 2 : Math.max(py, y) + 3, x, y); px = x; py = y; });
    // temple, sideburn in front of the ear, over the ear, back to the nape
    c.quadraticCurveTo(last[0] - 3, last[1] + 8, -6, H.side === 'short' ? -2 : 6);
    c.lineTo(-9, H.side === 'short' ? 2 : 8);
    c.quadraticCurveTo(-16, -6, -24, -2);
    c.closePath();
  }
  function hairBack(c, L, t) {
    const h = L.hair, st = L.hairS, H = HAIR[st] || HAIR.crew, ink = inkOf(h), dk = shade(h, -.14);
    c.save();
    const strands = (x0, y0, x1, y1, n, sw) => { c.strokeStyle = rgba(shade(h, -.4), .5); c.lineWidth = 1.4; for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(x0 + i * 7, y0); c.quadraticCurveTo(x0 + i * 7 - 6 + sw, (y0 + y1) / 2, x1 + i * 6 + sw, y1 - 6); c.stroke(); } };
    if (st === 'long' || st === 'longTied') {
      const sw = Math.sin(t * 1.3) * 2, len = st === 'long' ? 120 : 0;
      if (st === 'long') {
        c.beginPath(); c.moveTo(-44, -36); c.quadraticCurveTo(-62, 30, -50 + sw, len); c.quadraticCurveTo(-30 + sw, len + 8, -6 + sw, len - 4); c.quadraticCurveTo(-4, 50, 6, 10); c.lineTo(10, -40); c.closePath();
        c.fillStyle = dk; c.fill(); outline(c, ink, 2.2); strands(-42, -10, -40, len, 5, sw);
      } else {
        // low ponytail falling behind the shoulder
        const s2 = Math.sin(t * 2.2) * 3;
        c.beginPath(); c.moveTo(-40, 14); c.quadraticCurveTo(-62 + s2, 40, -52 + s2, 96); c.quadraticCurveTo(-44 + s2, 104, -34 + s2, 94); c.quadraticCurveTo(-36, 50, -26, 16); c.closePath();
        c.fillStyle = dk; c.fill(); outline(c, ink, 2.2); strands(-46, 30, -46 + s2, 94, 2, s2);
        c.beginPath(); c.ellipse(-36, 16, 6, 8, .3, 0, TAU); c.fillStyle = L.clip || '#e66'; c.fill(); outline(c, inkOf(L.clip || '#e66'), 1.6);
      }
    }
    if (st === 'pony') {
      const sw = Math.sin(t * 3) * 5;
      c.beginPath(); c.moveTo(-38, -36); c.quadraticCurveTo(-80 + sw, -30, -72 + sw, 44); c.quadraticCurveTo(-64 + sw, 56, -56 + sw, 42); c.quadraticCurveTo(-56 + sw, 0, -34, -20); c.closePath();
      c.fillStyle = dk; c.fill(); outline(c, ink, 2.2); strands(-64, -20, -66 + sw, 44, 2, sw);
      c.beginPath(); c.ellipse(-40, -30, 7, 9, .2, 0, TAU); c.fillStyle = L.scrunchie || '#fc3'; c.fill(); outline(c, inkOf(L.scrunchie || '#fc3'), 1.8);
    }
    if (st === 'bun') { c.beginPath(); c.ellipse(-40, -34, 18, 16, 0, 0, TAU); c.fillStyle = dk; c.fill(); outline(c, ink, 2.2); c.strokeStyle = rgba(shade(h, .25), .5); c.lineWidth = 2; c.beginPath(); c.arc(-40, -34, 10, 3.6, 5.4); c.stroke(); }
    if (st === 'bob' || st === 'bobTeacher') { c.beginPath(); c.moveTo(-44, -30); c.quadraticCurveTo(-58, 14, -44, 38); c.quadraticCurveTo(-26, 44, -4, 36); c.lineTo(6, -20); c.closePath(); c.fillStyle = dk; c.fill(); outline(c, ink, 2.2); strands(-40, -6, -38, 36, 4, 0); }
    c.restore();
  }
  function hairFront(c, L, t) {
    const h = L.hair, st = L.hairS, H = HAIR[st] || HAIR.crew, ink = inkOf(h), hi = shade(h, .38);
    c.save();
    hairMass(c, H); c.fillStyle = h; c.fill();
    c.save(); hairMass(c, H); c.clip();
    // cel shadow at the back of the head
    c.fillStyle = shade(h, -.12); c.beginPath(); c.moveTo(-60, -80); c.quadraticCurveTo(-26, -50, -18, 20); c.lineTo(-60, 20); c.closePath(); c.fill();
    // strand lines flowing from the crown toward the fringe
    c.strokeStyle = rgba(shade(h, -.45), .55); c.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { const x = -20 + i * 10; c.beginPath(); c.moveTo(x - 14, H.top + 6); c.quadraticCurveTo(x + 4, H.top + 18, x + 8, H.fr[0][1] - 10 + (i % 2) * 6); c.stroke(); }
    // low taper: the sides fade into skin
    if (H.taper) {
      const g = c.createLinearGradient(0, -24, 0, 4); g.addColorStop(0, rgba(L.skin, 0)); g.addColorStop(.55, rgba(shade(L.skin, -.42), .55 * H.taper)); g.addColorStop(1, rgba(shade(L.skin, -.08), .95 * H.taper));
      c.fillStyle = g; c.beginPath(); c.moveTo(-60, -24); c.lineTo(-8, -24); c.lineTo(-8, 20); c.lineTo(-60, 20); c.closePath(); c.fill();
    }
    // angel-ring shine
    c.strokeStyle = rgba(hi, .6); c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-30, H.top + 22); c.quadraticCurveTo(-4, H.top + 9, 22, H.top + 14); c.stroke();
    c.lineWidth = 2.5; c.strokeStyle = rgba(hi, .35); c.beginPath(); c.moveTo(-24, H.top + 30); c.quadraticCurveTo(-2, H.top + 19, 18, H.top + 23); c.stroke();
    c.restore();
    hairMass(c, H); outline(c, ink, 2.4);
    if (H.part) { c.strokeStyle = rgba(shade(h, -.5), .8); c.lineWidth = 2; c.beginPath(); c.moveTo(-10, H.top + 2); c.quadraticCurveTo(4, H.top + 10, 20, H.top + 8); c.stroke(); }
    // face-framing locks for girls
    if (H.side === 'frame' || H.side === 'bob' || H.side === 'wisp') {
      const len = H.side === 'frame' ? 46 : H.side === 'bob' ? 36 : 14, sw = Math.sin(t * 1.5) * 1.2;
      // a slim lock that falls in front of the ear and curls toward the jaw
      c.beginPath(); c.moveTo(-4, -26); c.quadraticCurveTo(-1, 4, -6 + sw, len); c.quadraticCurveTo(-9 + sw, len - 2, -11, len - 12); c.quadraticCurveTo(-15, 6, -20, -22); c.closePath();
      c.fillStyle = h; c.fill(); outline(c, ink, 2);
      c.strokeStyle = rgba(shade(h, -.45), .45); c.lineWidth = 1.2; c.beginPath(); c.moveTo(-11, -14); c.quadraticCurveTo(-8, 12, -7 + sw, len - 6); c.stroke();
      c.strokeStyle = rgba(hi, .3); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-8, -18); c.quadraticCurveTo(-5, 0, -6, 14); c.stroke();
    }
    c.restore();
    if ((st === 'long' || st === 'longTied' || st === 'bob') && L.clip) { c.save(); c.translate(24, H.top + 22); c.rotate(-.25); fillRR(c, -8, -3, 16, 6, 3, L.clip); A.rr(c, -8, -3, 16, 6, 3); outline(c, inkOf(L.clip), 1.5); c.restore(); }
  }
  // the hair's shadow falling on the forehead
  function hairShadow(c, L) {
    const H = HAIR[L.hairS] || HAIR.crew;
    c.save(); c.translate(2, 7); c.fillStyle = rgba(shade(L.skin, -.35), .5); hairMass(c, H); c.fill(); c.restore();
  }

  /* ---------------- face ---------------- */
  const FACES = {
    default: [36, 16, 27, 32, 18, 46, 8, 45, -12, 40],
    sharp: [37, 13, 25, 35, 15, 49, 8, 49, -12, 41],
    soft: [37, 18, 28, 33, 19, 45, 8, 44, -12, 40],
    round: [40, 20, 30, 34, 21, 47, 7, 46, -16, 42],
  };
  function facePath(c, shape) {
    const f = FACES[shape] || FACES.default;
    c.beginPath(); c.moveTo(-32, 18); c.quadraticCurveTo(-44, -46, 2, -48); c.quadraticCurveTo(40, -46, 37, -6); c.quadraticCurveTo(f[0], f[1], f[2], f[3]); c.quadraticCurveTo(f[4], f[5], f[6], f[7]); c.quadraticCurveTo(f[8], f[9], -32, 18); c.closePath();
  }
  function drawHead(c, L, E, a, t) {
    const skin = L.skin, ink = inkOf(skin);
    // ear
    c.beginPath(); c.ellipse(-14, 8, 7, 10, -.2, 0, TAU); c.fillStyle = skin; c.fill(); outline(c, ink, 2);
    c.beginPath(); c.ellipse(-14, 8, 3, 5.5, -.2, 0, TAU); c.fillStyle = shade(skin, -.22); c.fill();
    // face
    facePath(c, L.face); c.fillStyle = skin; c.fill();
    c.save(); facePath(c, L.face); c.clip();
    // cel shadow on the far/back side of the face and under the jaw
    c.fillStyle = shade(skin, -.16); c.beginPath(); c.moveTo(-50, -60); c.lineTo(-10, -60); c.quadraticCurveTo(-18, 10, -2, 50); c.lineTo(-50, 50); c.closePath(); c.fill();
    hairShadow(c, L);
    // warm cheek light
    c.fillStyle = rgba(shade(skin, .25), .35); c.beginPath(); c.ellipse(24, 14, 12, 9, 0, 0, TAU); c.fill();
    c.restore();
    facePath(c, L.face); outline(c, ink, 2.4);
    drawFace(c, L, E, a, t);
  }
  function drawFace(c, L, E, a, t) {
    const skin = L.skin, ink = '#24150f';
    const blink = a._blink > 0;
    const eyes = blink ? 'closed' : E.eyes;
    const look = a.lookX || 0, iris = L.eye || '#5a3420';
    const ey = 4;
    const drawEye = (x, sx, near) => {
      c.save(); c.translate(x, ey); c.scale(sx, 1);
      switch (eyes) {
        case 'happy': c.strokeStyle = ink; c.lineWidth = 3.2; c.beginPath(); c.arc(0, 4, 7, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); break;
        case 'closed': case 'closedSad': c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.arc(0, -3, 7, Math.PI * .12, Math.PI * .88); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(6, 1); c.lineTo(9, 3); c.stroke(); break;
        default: {
          const ES = { sharp: [9.6, 7.6, 0], round: [11.6, 8, 0], sleepy: [10, 7.6, .3], narrow: [9, 7.4, .08], cat: [11, 7.8, 0], big: [12.4, 8.2, 0], soft: [11, 7.6, .12] }[L.eyeS] || [11, 7.6, 0];
          let ry = ES[0], rx = ES[1], ox = look * 1.4 + 1.2, oy = 1, lid = ES[2], ir = 1;
          if (eyes === 'wide') { ry = 11; rx = 7.6; ir = .78; }
          if (eyes === 'half') lid = Math.max(lid, .45); if (eyes === 'soft') lid = Math.max(lid, .22); if (eyes === 'down') { lid = Math.max(lid, .42); oy = 3; }
          if (eyes === 'side') { ox = -2.2; oy = 2; lid = .18; } if (eyes === 'up') { ox = 2; oy = -2.5; }
          // white
          c.beginPath(); c.moveTo(-rx, -2); c.quadraticCurveTo(-rx + 1, -ry, 1, -ry); c.quadraticCurveTo(rx + 1, -ry + 1, rx + 1, -1); c.quadraticCurveTo(rx, ry - 1, 0, ry); c.quadraticCurveTo(-rx, ry - 1, -rx, -2); c.closePath();
          c.fillStyle = '#fdfaf6'; c.fill();
          c.save(); c.clip();
          // iris with gradient, pupil, highlights
          const g = c.createLinearGradient(0, -ry, 0, ry); g.addColorStop(0, shade(iris, -.55)); g.addColorStop(.55, iris); g.addColorStop(1, shade(iris, .45));
          c.beginPath(); c.ellipse(ox, oy, rx * .82 * ir, ry * .86 * ir, 0, 0, TAU); c.fillStyle = g; c.fill();
          c.beginPath(); c.ellipse(ox, oy - 1, rx * .38 * ir, ry * .42 * ir, 0, 0, TAU); c.fillStyle = '#140b08'; c.fill();
          c.fillStyle = rgba(shade(iris, .55), .38); c.beginPath(); c.ellipse(ox, oy + ry * .5, rx * .5, ry * .24, 0, 0, TAU); c.fill();
          c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ox - 2.6, oy - ry * .45, 2.9, 3.6, -.3, 0, TAU); c.fill();
          c.beginPath(); c.ellipse(ox + 2.6, oy + 4.6, 1.3, 1.3, 0, 0, TAU); c.fill();
          c.fillStyle = rgba(shade(iris, -.6), .35); c.fillRect(-rx - 2, -ry - 2, rx * 2 + 4, ry * .45); // upper-lid shadow
          if (lid > 0) { c.fillStyle = skin; c.fillRect(-rx - 3, -ry - 3, rx * 2 + 6, (ry * 2 + 2) * lid + 1); }
          c.restore();
          // lashes (thick upper line with a flick), soft lower line
          const ly = -ry + (ry * 2) * lid;
          c.strokeStyle = ink; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-rx - 1, ly * .6 + (lid ? 2 : 1)); c.quadraticCurveTo(0, ly - 3, rx + 2, ly * .85 + 2); c.stroke();
          // outer-corner flick (the outer corner faces the ear, i.e. -x)
          // (near eye: the ear side, -x; far eye: past the nose, +x)
          { const d = near ? -1 : 1, fx = d * (rx + 1), fy = (near ? ly * .6 : ly * .85) + (lid ? 2 : 1), cat = L.eyeS === 'cat', k = L.fem ? 1.3 : .8;
            c.lineWidth = L.fem ? 2.6 : 2; c.beginPath(); c.moveTo(fx - d * 3, fy - 1.5); c.quadraticCurveTo(fx + d * 2 * k, fy - .5, fx + d * (cat ? 7 : 4) * k, fy - (cat ? 4 : 2.5) * k); c.stroke();
            if (L.fem && near) { c.lineWidth = 1.6; c.beginPath(); c.moveTo(fx - d * 4, fy - 3.5); c.quadraticCurveTo(fx, fy - 5, fx + d * 3, fy - 7.5); c.stroke(); } }
          c.lineWidth = 1.4; c.strokeStyle = rgba(ink, .55); c.beginPath(); c.moveTo(-rx * .6, ry - 1); c.quadraticCurveTo(0, ry + 1.5, rx * .7, ry - 2); c.stroke();
          if (L.cool && near && !lid) { c.lineWidth = 1.2; c.strokeStyle = rgba(ink, .45); c.beginPath(); c.moveTo(-rx + 1, -ry - 1); c.quadraticCurveTo(0, -ry - 5, rx + 1, -ry + 1); c.stroke(); }
        }
      }
      if (E.bags) { c.strokeStyle = 'rgba(90,50,70,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 9, 6, .25, Math.PI - .25); c.stroke(); }
      c.restore();
    };
    drawEye(4, 1, true); drawEye(26, .72, false);
    if (L.glasses) { c.strokeStyle = '#2a2a2e'; c.lineWidth = 2.2; A.rr(c, -6, -7, 21, 20, 5); c.stroke(); A.rr(c, 19, -7, 15, 19, 5); c.stroke(); line(c, 15, -1, 19, -1, 2, '#2a2a2e'); line(c, -6, -2, -14, 0, 2, '#2a2a2e'); c.fillStyle = 'rgba(210,235,255,0.12)'; c.fill(); line(c, -2, -3, 4, -6, 1.5, 'rgba(255,255,255,0.6)'); }
    // brows (thin, hair-coloured)
    const by = -12 - (E.brow || 0) * .6;
    c.strokeStyle = shade(L.hair, .05); c.lineWidth = L.cool ? 3.6 : 2.6; c.lineCap = 'round';
    const brow = (x, w, inner) => { c.beginPath(); let iy = by - 1.6, oy = by + .6; if (E.worried) { iy = by - 4; oy = by + 1; } if (E.angry) { iy = by + 4; oy = by - 2; } c.moveTo(x - w, inner === 'r' ? oy : iy); c.quadraticCurveTo(x, by - 2.5, x + w, inner === 'r' ? iy : oy); c.stroke(); };
    brow(4, 8, 'r');
    if (E.browUp) { c.beginPath(); c.moveTo(20, by - 4); c.quadraticCurveTo(26, by - 10, 32, by - 5); c.stroke(); } else brow(26, 5.5, 'l');
    // blush (soft + hatch)
    const bl = (E.blush || 0) + (a.blush || 0);
    if (bl > 0) { ell(c, 0, 18, 9, 4.5, `rgba(240,110,120,${.32 * bl})`); ell(c, 28, 18, 6, 4, `rgba(240,110,120,${.4 * bl})`); c.strokeStyle = `rgba(210,80,90,${.6 * bl})`; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-4 + i * 4, 21); c.lineTo(-1 + i * 4, 15); c.stroke(); } }
    if (E.tears) { c.fillStyle = 'rgba(170,220,255,0.9)'; c.beginPath(); c.ellipse(8, 18 + Math.sin(t * 2), 2.4, 5, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(140,200,255,0.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-4, 13); c.quadraticCurveTo(4, 15, 12, 12); c.stroke(); }
    // nose: a small tick
    c.strokeStyle = shade(skin, -.38); c.lineWidth = 1.8; c.beginPath(); c.moveTo(34, 12); c.lineTo(36, 18); c.lineTo(32, 19); c.stroke();
    // mouth
    if (!L.mask || a.maskDown) {
      let m = E.mouth;
      if (a.talking && Math.sin(t * 17 + (a.phase || 0)) > .1) m = (m === 'grin' || m === 'smile') ? 'openS' : 'open';
      const mx = 22, my = 31, mc = '#6a2a24';
      c.strokeStyle = mc; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath();
      switch (m) {
        case 'smile': c.moveTo(mx - 6, my - 2); c.quadraticCurveTo(mx, my + 4, mx + 6, my - 3); c.stroke(); break;
        case 'smileS': c.moveTo(mx - 4, my - 1); c.quadraticCurveTo(mx, my + 2, mx + 4, my - 2); c.stroke(); break;
        case 'soft': c.moveTo(mx - 4, my); c.quadraticCurveTo(mx, my + 1.5, mx + 4, my - 1); c.stroke(); break;
        case 'line': c.moveTo(mx - 4, my + 1); c.lineTo(mx + 4, my + 1); c.stroke(); break;
        case 'frown': c.moveTo(mx - 5, my + 3); c.quadraticCurveTo(mx, my - 2, mx + 5, my + 3); c.stroke(); break;
        case 'frownS': c.moveTo(mx - 3.5, my + 2); c.quadraticCurveTo(mx, my - .5, mx + 3.5, my + 2); c.stroke(); break;
        case 'wavy': c.moveTo(mx - 6, my + 1); c.quadraticCurveTo(mx - 3, my - 2, mx, my + 1); c.quadraticCurveTo(mx + 3, my + 3, mx + 6, my); c.stroke(); break;
        case 'smirk': case 'smirkS': c.moveTo(mx - 4, my + 2); c.quadraticCurveTo(mx + 2, my + 2, mx + 6, my - 3); c.stroke(); break;
        case 'o': c.beginPath(); c.ellipse(mx, my + 1, 3.2, 4.2, 0, 0, TAU); c.fillStyle = mc; c.fill(); break;
        case 'open': c.beginPath(); c.moveTo(mx - 5, my - 1); c.quadraticCurveTo(mx, my + 9, mx + 5, my - 1); c.closePath(); c.fillStyle = mc; c.fill(); c.beginPath(); c.ellipse(mx, my + 3.5, 3, 1.6, 0, 0, TAU); c.fillStyle = '#d06a6a'; c.fill(); break;
        case 'openS': case 'grin': case 'grinS': { const k = m === 'grinS' ? .8 : 1; c.beginPath(); c.moveTo(mx - 7 * k, my - 3); c.quadraticCurveTo(mx, my - 4, mx + 7 * k, my - 4); c.quadraticCurveTo(mx + 2, my + 10 * k, mx - 7 * k, my - 3); c.closePath(); c.fillStyle = mc; c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(mx - 8, my - 5, 16, 4); c.beginPath(); c.ellipse(mx, my + 6, 4, 2.5, 0, 0, TAU); c.fillStyle = '#d06a6a'; c.fill(); c.restore(); break; }
      }
    }
    if (E.sweat) { c.fillStyle = 'rgba(170,220,255,0.95)'; c.beginPath(); c.moveTo(-26, -30); c.quadraticCurveTo(-19, -18, -26, -14); c.quadraticCurveTo(-33, -18, -26, -30); c.fill(); outline(c, 'rgba(90,150,200,0.8)', 1.2); }
  }
  function drawMask(c, L) {
    const col = L.mask;
    c.beginPath(); c.moveTo(-6, 10); c.quadraticCurveTo(20, 4, 40, 10); c.quadraticCurveTo(44, 26, 34, 40); c.quadraticCurveTo(14, 50, -4, 36); c.closePath();
    c.fillStyle = col; c.fill(); c.save(); c.clip(); c.fillStyle = shade(col, -.12); c.fillRect(-10, 26, 60, 30); c.restore(); outline(c, inkOf(col === '#ffffff' ? '#cfd6dc' : col), 2);
    c.strokeStyle = shade(col, -.18); c.lineWidth = 1.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-2, 18 + i * 7); c.quadraticCurveTo(18, 14 + i * 7, 40, 18 + i * 7); c.stroke(); }
    c.strokeStyle = shade(col, -.3); c.lineWidth = 1.8; c.beginPath(); c.moveTo(-5, 14); c.quadraticCurveTo(-12, 4, -14, 2); c.stroke(); c.beginPath(); c.moveTo(-4, 34); c.quadraticCurveTo(-14, 22, -14, 12); c.stroke();
  }
  function drawShield(c) {
    c.fillStyle = 'rgba(210,235,255,0.16)'; c.strokeStyle = 'rgba(230,245,255,0.8)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(32, -34); c.quadraticCurveTo(56, 10, 48, 60); c.lineTo(22, 62); c.quadraticCurveTo(32, 10, 16, -34); c.closePath(); c.fill(); c.stroke();
    fillRR(c, -34, -40, 80, 9, 4, 'rgba(120,180,230,0.95)');
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 2; c.beginPath(); c.moveTo(40, -14); c.lineTo(44, 22); c.stroke();
  }

  /* ---------------- torso ---------------- */
  function torsoPath(c, w, top, p) {
    const waist = (top === 'daster' ? 34 : 22) * w, sh = 30 * w, hem = top === 'daster' ? (p.sit ? 30 : 108) : 14;
    c.beginPath(); c.moveTo(-waist - 3, hem); c.quadraticCurveTo(-waist - 6, -70, -sh, -128); c.quadraticCurveTo(-sh + 1, -150, -12, -154); c.lineTo(16, -154); c.quadraticCurveTo(sh + 4, -150, sh + 3, -126); c.quadraticCurveTo(waist + 4, -70, waist + 5, hem); c.closePath();
    return { waist, sh, hem };
  }
  function drawTorso(c, L, a, p) {
    const w = L.w || 1, col = L.topC || '#888', top = L.top, ink = inkOf(col === '#f6f6f2' || col === '#f8f8f4' ? '#b8bcc4' : col);
    c.save();
    const { waist, sh, hem } = torsoPath(c, w, top, p);
    c.fillStyle = col; c.fill();
    c.save(); torsoPath(c, w, top, p); c.clip();
    if (top === 'daster' && L.print) { for (let i = 0; i < 26; i++) { const px = -40 + (i * 37) % 80, py = -140 + (i * 53) % 250; ell(c, px, py, 6, 6, rgba(L.print, .6)); ell(c, px + 4, py + 4, 3, 3, rgba('#ffffff', .4)); } }
    // cel shadow (back side + under the arm) and fold lines
    c.fillStyle = shade(col, -.17); c.beginPath(); c.moveTo(-60, -160); c.lineTo(-8, -160); c.quadraticCurveTo(-20, -60, -6, 120); c.lineTo(-60, 120); c.closePath(); c.fill();
    c.strokeStyle = rgba(shade(col, -.35), .55); c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(-14, -100); c.quadraticCurveTo(-4, -70, -10, -30); c.stroke();
    c.beginPath(); c.moveTo(18, -70); c.quadraticCurveTo(12, -40, 20, -10); c.stroke();
    c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(6, -8, 20, 2); c.stroke();
    c.fillStyle = rgba(shade(col, .4), .35); c.fillRect(sh - 8, -150, 8, 150); // rim light
    if (top === 'tee' && L.print) { A.rr(c, -2, -118, 28, 24, 6); c.fillStyle = rgba(L.print, .8); c.fill(); }
    if (L.stains) { ell(c, 10, -60, 10, 6, 'rgba(40,30,20,0.25)'); ell(c, -14, -90, 6, 4, 'rgba(40,30,20,0.2)'); }
    if (top === 'guard') { rect(c, 14, -126, 14, 16, '#d9b13a'); rect(c, -32 * w, -152, 22, 8, '#d9b13a'); line(c, 4, -150, 4, 0, 2, 'rgba(0,0,0,0.25)'); }
    if (L.apron) { c.fillStyle = L.apron; c.beginPath(); c.moveTo(-14, -112); c.lineTo(28, -112); c.lineTo(34, 40); c.lineTo(-18, 40); c.closePath(); c.fill(); outline(c, inkOf('#c8bca0'), 1.6); line(c, -14, -112, -4, -152, 3, L.apron); line(c, 28, -112, 18, -152, 3, L.apron); }
    c.restore();
    torsoPath(c, w, top, p); outline(c, ink, 2.4);
    if (top === 'polo' || top === 'blouse' || top === 'blouseL') {
      const cc = shade(col, .04);
      c.beginPath(); c.moveTo(-12, -156); c.lineTo(4, -136); c.lineTo(-8, -128); c.lineTo(-20, -150); c.closePath(); c.fillStyle = cc; c.fill(); outline(c, ink, 1.8);
      c.beginPath(); c.moveTo(18, -156); c.lineTo(4, -136); c.lineTo(16, -128); c.lineTo(26, -150); c.closePath(); c.fillStyle = shade(col, -.06); c.fill(); outline(c, ink, 1.8);
      if (top === 'polo') { ell(c, 5, -118, 2.2, 2.2, '#bbb'); ell(c, 5, -100, 2.2, 2.2, '#bbb'); A.rr(c, 12, -112, 18, 20, 2); c.strokeStyle = rgba(ink, .6); c.lineWidth = 1.4; c.stroke(); ell(c, 21, -106, 5, 5, '#3a7d44'); ell(c, 21, -106, 2.5, 2.5, '#f2c933'); }
      if (top === 'blouse') { const bw = L.bow || '#2c4f8a'; c.beginPath(); c.moveTo(4, -138); c.lineTo(-10, -147); c.lineTo(-10, -128); c.closePath(); c.moveTo(4, -138); c.lineTo(18, -147); c.lineTo(18, -128); c.closePath(); c.fillStyle = bw; c.fill(); outline(c, inkOf(bw), 1.6); poly(c, [2, -136, -4, -110, 4, -114], bw); poly(c, [6, -136, 12, -110, 4, -114], shade(bw, -.1)); ell(c, 4, -138, 4, 4, shade(bw, -.25)); }
    }
    if (top === 'tee') { c.strokeStyle = ink; c.lineWidth = 2.2; c.beginPath(); c.arc(4, -157, 12, .25, Math.PI - .25); c.stroke(); }
    if (L.lace) { c.strokeStyle = L.lace; c.lineWidth = 4; c.beginPath(); c.moveTo(-12, -152); c.quadraticCurveTo(-4, -96, 6, -80); c.quadraticCurveTo(18, -100, 20, -152); c.stroke(); fillRR(c, -4, -82, 22, 30, 3, '#fafafa'); A.rr(c, -4, -82, 22, 30, 3); outline(c, '#8a96a4', 1.4); rect(c, 0, -76, 14, 10, '#b9c9d9'); rect(c, -4, -82, 22, 4, L.lace); }
    if (L.hoodie) drawHoodie(c, L, w, waist, sh, p);
    if (top !== 'daster' && L.bottom !== 'skirt' && !L.hoodie) { const bc = shade(L.bottomC || '#333', -.08); A.rr(c, -waist - 3, 6, waist * 2 + 9, 9, 2); c.fillStyle = bc; c.fill(); outline(c, inkOf(bc), 1.6); }
    c.restore();
  }
  // open zip-up hoodie worn over the uniform
  function drawHoodie(c, L, w, waist, sh, p) {
    const hc = L.hoodie, ink = inkOf(hc), dk = shade(hc, -.2), hem = 30;
    const panel = (side) => {
      c.beginPath();
      if (side < 0) { c.moveTo(-waist - 7, hem); c.quadraticCurveTo(-waist - 10, -70, -sh - 5, -130); c.quadraticCurveTo(-sh - 2, -156, -12, -158); c.quadraticCurveTo(-8, -120, -4, -60); c.lineTo(-2, hem); }
      else { c.moveTo(14, hem); c.lineTo(15, -70); c.quadraticCurveTo(16, -130, 20, -158); c.quadraticCurveTo(sh + 8, -154, sh + 7, -128); c.quadraticCurveTo(waist + 8, -70, waist + 9, hem); }
      c.closePath();
    };
    [-1, 1].forEach(sd => {
      panel(sd); c.fillStyle = sd < 0 ? dk : hc; c.fill();
      c.save(); panel(sd); c.clip();
      c.strokeStyle = rgba(shade(hc, -.4), .5); c.lineWidth = 1.6; c.beginPath(); c.moveTo(sd * 22, -96); c.quadraticCurveTo(sd * 26, -60, sd * 20, -24); c.stroke();
      if (sd > 0) { c.fillStyle = rgba(shade(hc, .35), .4); c.fillRect(sh, -150, 9, 180); }
      // kangaroo pocket edge + ribbed hem
      c.fillStyle = shade(hc, -.12); c.fillRect(-80, hem - 10, 160, 10);
      c.restore(); panel(sd); outline(c, ink, 2.2);
    });
    // zipper teeth
    c.strokeStyle = '#9aa3ad'; c.lineWidth = 2; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(-3, -150); c.lineTo(-2, hem - 4); c.moveTo(14, -150); c.lineTo(14, hem - 4); c.stroke(); c.setLineDash([]);
    // hood bunched around the neck
    c.beginPath(); c.moveTo(-26, -150); c.quadraticCurveTo(-30, -176, 2, -174); c.quadraticCurveTo(28, -172, 26, -152); c.quadraticCurveTo(12, -160, 2, -158); c.quadraticCurveTo(-12, -160, -26, -150); c.closePath();
    c.fillStyle = shade(hc, -.08); c.fill(); outline(c, ink, 2.2);
    c.strokeStyle = rgba(shade(hc, -.45), .6); c.lineWidth = 1.5; c.beginPath(); c.moveTo(-18, -162); c.quadraticCurveTo(2, -170, 20, -160); c.stroke();
    // drawstrings
    c.strokeStyle = '#eef0f2'; c.lineWidth = 2.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-6, -154); c.quadraticCurveTo(-9, -130, -7, -108); c.moveTo(18, -154); c.quadraticCurveTo(20, -132, 19, -114); c.stroke();
    ell(c, -7, -106, 2.6, 3.6, '#c9ced4'); ell(c, 19, -112, 2.6, 3.6, '#c9ced4');
  }
  function drawSkirt(c, L, p) {
    const col = L.bottomC, pl = L.plaid; const w = L.w || 1, ink = inkOf(col);
    const path = () => {
      c.beginPath();
      if (p.sit) { c.moveTo(-26 * w, p.hipY - 12); c.lineTo(26 * w, p.hipY - 14); c.lineTo(80, p.hipY + 2); c.lineTo(78, p.hipY + 24); c.lineTo(-28 * w, p.hipY + 22); }
      else { const len = L.bottom === 'skirtLong' ? 120 : 62; c.moveTo(-24 * w, p.hipY - 14); c.lineTo(26 * w, p.hipY - 14); c.lineTo(40 * w, p.hipY + len); c.lineTo(-38 * w, p.hipY + len); }
      c.closePath();
    };
    c.save(); path(); c.fillStyle = col; c.fill(); c.clip();
    if (pl) { c.globalAlpha = .45; for (let i = -6; i < 6; i++) line(c, i * 14, p.hipY - 20, i * 14 + 6, p.hipY + 130, 3, pl, 'butt'); for (let i = 0; i < 9; i++) line(c, -60, p.hipY - 8 + i * 14, 90, p.hipY - 8 + i * 14, 2, pl, 'butt'); c.globalAlpha = 1; }
    c.fillStyle = rgba(shade(col, -.4), .35); c.fillRect(-60, p.hipY - 20, 44, 160);
    if (!p.sit) { c.strokeStyle = rgba(ink, .5); c.lineWidth = 1.6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-14 + i * 12, p.hipY - 6); c.lineTo(-22 + i * 17, p.hipY + 58); c.stroke(); } }
    c.restore(); path(); outline(c, ink, 2.2);
    A.rr(c, -26 * w, p.hipY - 18, 54 * w, 8, 2); c.fillStyle = shade(col, -.18); c.fill();
  }

  /* ---------------- props ---------------- */
  function drawProp(c, kind, hx, hy, ang, a, t) {
    c.save(); c.translate(hx, hy); c.rotate(-ang + Math.PI);
    if (kind === 'phone') {
      fillRR(c, -11, -6, 22, 40, 4, '#16161a');
      if (a.phoneOn !== false) { fillRR(c, -9, -3, 18, 34, 3, '#cfe3ff'); }
    } else if (kind === 'spoon') { line(c, 0, 0, 0, 34, 3, '#ccc'); ell(c, 0, 36, 5, 7, '#ddd'); }
    else if (kind === 'cup') { fillRR(c, -10, 0, 22, 30, 4, '#f4f4f4'); rect(c, -10, 8, 22, 10, '#d84a3a'); }
    else if (kind === 'thermo') { fillRR(c, -6, -4, 14, 36, 4, '#f2f2f2'); fillRR(c, -10, 24, 22, 12, 4, '#f2f2f2'); rect(c, -4, 2, 10, 8, '#3c6'); }
    else if (kind === 'bag') { fillRR(c, -20, 0, 40, 46, 6, '#f2f2f2'); }
    c.restore();
  }

  /* ---------------- main draw ---------------- */
  const HEAD = 1.04, TS = .85;
  function draw(c, a, t) {
    const L = typeof a.look === 'string' ? (LOOKS[a.look] || LOOKS.migs18) : a.look;
    const E = EXPR[a.expr] || EXPR.neutral;
    const p = pose(a, t);
    const s = (a.s || 1) * (L.h || 1);
    c.save();
    c.globalAlpha = a.alpha == null ? 1 : a.alpha;
    c.translate(a.x, a.y);
    if (!a.noShadow) { const g = c.createRadialGradient(p.sit ? 20 * s : 0, 2, 2, p.sit ? 20 * s : 0, 2, 64 * s); g.addColorStop(0, 'rgba(0,0,0,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(p.sit ? 20 * s : 0, 2, (p.sit ? 74 : 58) * s * (L.w || 1), 11 * s, 0, 0, TAU); c.fill(); }
    c.scale(s * (a.facing || 1), s);
    if (a.dim) c.filter = `brightness(${a.dim})`;
    const hipY = p.hipY * (p.sit ? 1 : (L.legs || 1)) + p.bob;
    if (!a.hideLegs) {
      drawLeg(c, L, -6, hipY, p.legB, true, p.sit);
      drawLeg(c, L, 8, hipY, p.legF, false, p.sit);
      if (L.bottom === 'skirt' || L.bottom === 'skirtLong') drawSkirt(c, L, Object.assign({}, p, { hipY }));
    }
    c.save(); c.translate(0, hipY); c.rotate(p.lean);
    const w = L.w || 1;
    const shB = [-13 * w, -141 * TS], shF = [4 * w, -141 * TS];
    const hs = (L.head || 1) * HEAD;
    const headT = () => { c.translate(5, -156 * TS); c.rotate(p.tilt + p.nod); c.translate(0, -40 * hs); c.scale(hs, hs); };
    drawArm(c, L, shB[0], shB[1], [p.armB[0] - p.lean, p.armB[1]], true, a, p);
    if (['pony', 'long', 'longTied', 'bun', 'bob', 'bobTeacher'].includes(L.hairS)) { c.save(); headT(); hairBack(c, L, t); c.restore(); }
    c.save(); c.scale(1, TS); drawTorso(c, L, a, p); c.restore();
    // neck with the chin's shadow
    const sk = L.skin;
    c.beginPath(); c.moveTo(-2, -128); c.lineTo(-1, -158); c.lineTo(12, -158); c.lineTo(13, -128); c.closePath(); c.fillStyle = sk; c.fill();
    c.fillStyle = shade(sk, -.25); c.fillRect(-2, -158, 15, 12); outline(c, inkOf(sk), 2);
    c.save(); headT();
    drawHead(c, L, E, a, t);
    if (L.mask && !a.maskDown) drawMask(c, L);
    hairFront(c, L, t);
    if (L.cap) { c.beginPath(); c.moveTo(-42, -22); c.quadraticCurveTo(-38, -60, 4, -58); c.quadraticCurveTo(40, -56, 42, -24); c.closePath(); c.fillStyle = L.cap; c.fill(); outline(c, inkOf(L.cap), 2.2); A.rr(c, 20, -30, 38, 8, 3); c.fillStyle = shade(L.cap, -.2); c.fill(); outline(c, inkOf(L.cap), 1.8); }
    if (L.shield && !a.noShield) drawShield(c);
    c.restore();
    const af = drawArm(c, L, shF[0], shF[1], [p.armF[0] - p.lean, p.armF[1]], false, a, p);
    if (p.prop) drawProp(c, p.prop, af[0], af[1], af[2] - p.lean, a, t);
    c.restore();
    c.restore();
    a.handX = a.x + af[0] * s * (a.facing || 1); a.handY = a.y + (af[1] + hipY) * s;
    a.headX = a.x + 6 * s * (a.facing || 1); a.headY = a.y + (hipY - 196) * s;
  }

  function update(a, dt) {
    a._blinkTimer = (a._blinkTimer == null ? 1 + Math.random() * 3 : a._blinkTimer) - dt;
    if (a._blinkTimer < 0) { a._blink = .13; a._blinkTimer = 2.2 + Math.random() * 3.5; }
    if (a._blink > 0) a._blink -= dt;
    if (a.pose === 'walk' && a._lx != null) a.walkT = (a.walkT || 0) + Math.min(.2, Math.abs(a.x - a._lx) / 330 * 1.05) + (a.x === a._lx && a.treadmill ? dt * 1.05 : 0);
    a._lx = a.x;
  }

  return { CAST, LOOKS, EXPR, npc, draw, update };
})();
