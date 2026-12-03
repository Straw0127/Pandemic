'use strict';
/* ==========================================================================
   CHARACTERS — procedural, rigged 2D characters (original designs).
   Drawn in a warm, cel-shaded anime illustration style: soft ink outlines,
   one shadow tone, a rim light, chunky hair locks and big expressive eyes.

   Each actor: { look, x, y, s, facing, pose, expr, talking, alpha, ... }
   Coordinates: origin at the feet, facing right; mirrored by facing = -1.

   Every main character is built from a PERSON (face, hair, build, idle
   posture, body language) plus an OUTFIT, so the same person keeps the same
   face and proportions in every scene and year.
   ========================================================================== */
const Chars = (() => {
  const TAU = Math.PI * 2;
  const { shade, rgba, ell, line, poly, rect, fillRR, mix } = A;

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

  /* ---------------- people: who they are, not what they wear ----------------
     jaw:   face outline      eyeS: eye shape        brow/bw: brow style, thickness
     nose:  nose style        mw:   mouth width      ear: ear size
     idle:  default standing body language           gest: how much they talk with their hands */
  const PEOPLE = {
    // protagonist: tall, lean, sharp jaw, textured low-taper hair, quiet slouch with a hand in his pocket
    migs: { skin: '#c98f60', hair: '#141013', hairHi: '#4a4256', hairS: 'migsRef', eye: '#3a2418', h: 1.04, legs: 1.1, w: .92, head: 1.03,
      jaw: 'v', eyeS: 'anime', brow: 'straight', bw: 3.2, nose: 'bridge', mw: .95, ear: 1, idle: 'pocket', gest: .7 },
    // best friend: shorter, athletic, square jaw, big round eyes, thick brows, always moving
    caloy: { skin: '#8a5634', hair: '#0e0b0a', hairHi: '#4a3226', hairS: 'spikeUp', headband: '#e8442e', eye: '#2e1a10', h: .92, legs: .98, w: 1.05,
      jaw: 'square', eyeS: 'round', brow: 'thick', bw: 4.6, nose: 'button', mw: 1.25, ear: 1.15, idle: 'loose', gest: 1.25, band: '#e8442e' },
    // funny friend: big and soft, round face, sleepy eyes, bushy brows, chubby cheeks
    bogs: { skin: '#dcae84', hair: '#3a2418', hairHi: '#8a5a3a', hairS: 'curly', eye: '#4a2c18', h: 1.03, legs: .92, w: 1.4, head: 1.1, belly: 1.6,
      jaw: 'round', eyeS: 'sleepy', brow: 'bushy', bw: 5.2, nose: 'round', mw: 1.3, ear: 1.05, cheeks: true, idle: 'belly', gest: 1.1 },
    // quiet friend: tallest, slim, long face, glasses, narrow eyes, thin brows, arms folded
    lance: { skin: '#e0b48c', hair: '#1c1714', hairHi: '#5d4434', hairS: 'sidepart', eye: '#3a2a22', glasses: true, h: 1.0, legs: 1.07, w: .9,
      jaw: 'long', eyeS: 'narrow', brow: 'thin', bw: 2.5, nose: 'long', mw: .85, ear: .95, idle: 'cross', gest: .45, watch: true },
    // energetic classmate: petite, heart-shaped face, cat eyes, freckles, high ponytail, hand on hip
    trixie: { skin: '#d4a075', hair: '#2a1810', hairHi: '#7a4a2e', hairS: 'pony', scrunchie: '#ffcc33', eye: '#5a3418', h: .9, legs: 1.0, w: .88, fem: true,
      jaw: 'heart', eyeS: 'cat', brow: 'angled', bw: 2.9, nose: 'tick', mw: 1.05, ear: .9, freckles: true, idle: 'hip', gest: 1.3 },
    // the crush: soft features, big gentle eyes, long hair with a clip, a beauty mark, hands clasped in front
    bea: { skin: '#ddaf86', hair: '#2e1c14', hairHi: '#86563a', hairS: 'long', clip: '#ff9fb2', eye: '#6a3e22', h: .97, legs: 1.06, w: .86, fem: true,
      jaw: 'soft', eyeS: 'big', brow: 'soft', bw: 2.5, nose: 'tick', mw: .85, ear: .9, mole: true, idle: 'clasp', gest: .55 },
    mama: { skin: '#c78f66', hair: '#1d1612', hairHi: '#5a4030', hairS: 'bun', eye: '#3e2618', h: .95, w: 1.04, fem: true,
      jaw: 'soft', eyeS: 'soft', brow: 'soft', bw: 2.7, nose: 'button', mw: 1, ear: 1, lines: true, idle: 'clasp', gest: .8 },
    dizon: { skin: '#d6a37a', hair: '#1b1410', hairHi: '#4f3a2c', hairS: 'bobTeacher', eye: '#3a2618', glasses: true, h: .97, w: .95, fem: true,
      jaw: 'long', eyeS: 'soft', brow: 'thin', bw: 2.4, nose: 'long', mw: .9, ear: .95, lines: true, idle: 'clasp', gest: .9 },
    weng: { skin: '#c48a5f', hair: '#1c1512', hairHi: '#5a4030', hairS: 'bun', eye: '#3e2618', h: .95, w: 1.1, fem: true,
      jaw: 'round', eyeS: 'soft', brow: 'soft', bw: 3, nose: 'round', mw: 1.15, ear: 1, cheeks: true, idle: 'loose', gest: 1 },
  };
  const person = (id, extra) => Object.assign({ who: id }, PEOPLE[id], extra || {});

  /* ---------------- outfits ---------------- */
  const uniBoy = { top: 'polo', topC: '#f6f6f2', bottom: 'pants', bottomC: '#232b3a', shoe: '#151515', lace: '#2d63b8' };
  const uniGirl = { top: 'blouse', topC: '#f8f8f4', bottom: 'skirt', bottomC: '#2c4f8a', plaid: '#7aa0d8', socks: true, shoe: '#151515', lace: '#2d63b8', bow: '#2c4f8a' };
  const shsBoy = Object.assign({}, uniBoy, { lace: '#7b2b3f', bottomC: '#2a2a2e' });
  const shsGirl = Object.assign({}, uniGirl, { lace: '#7b2b3f', bottomC: '#5b2333', plaid: '#a85068', bow: '#5b2333' });
  const o = (...xs) => Object.assign({}, ...xs);
  // ages: 15 in 2018, 17 in 2020, 19 in 2022 — he grows taller and his face gets longer
  const AGE15 = { h: .97, legs: 1.06, head: 1.08, w: .9 }, AGE17 = { h: 1.04, legs: 1.1, head: 1.03 }, AGE19 = { h: 1.08, legs: 1.12, head: 1.0, w: .95 };
  const SIG = { top: 'hoodieP', topC: '#2b2c33', collar: '#f2f2ef', underHem: '#f2f2ef', bottom: 'pants', bottomC: '#1b1c21', shoe: '#ededea' };
  const LOOKS = {
    // Migs — 2018: the charcoal hoodie already over his uniform; 2020: whatever he picks from his cabinet; 2022: SHS
    migs18: o(uniBoy, person('migs', AGE15), { hoodie: '#2b2c33' }),
    migs18nohood: o(uniBoy, person('migs', AGE15)),
    migsFri: o(person('migs', AGE17), SIG, { backpack: '#1d1e24' }),
    migs22: o(shsBoy, person('migs', AGE19), { mask: '#e8eef2' }),
    migs22nomask: o(shsBoy, person('migs', AGE19)),
    migs22casual: o(person('migs', AGE19), SIG),
    // Friday wash day: everyone in their own clothes
    caloyFri: o(person('caloy'), { top: 'tank', topC: '#d8402c', trim: '#f4f1ea', bottom: 'shorts', bottomC: '#1e1f26', shoe: '#c8372b' }),
    bogsFri: o(person('bogs'), { top: 'oversized', topC: '#e9b93c', print: '#4b3a8a', bottom: 'baggy', bottomC: '#5c604c', shoe: '#e6e2d8' }),
    lanceFri: o(person('lance'), { top: 'tee', topC: '#f4f4f0', over: '#2f4466', overPlaid: '#a33a3a', bottom: 'pants', bottomC: '#3b4f72', shoe: '#f0f0ec' }),
    trixieFri: o(person('trixie'), { top: 'oversized', topC: '#b9a3e3', print: '#ffffff', bottom: 'baggy', bottomC: '#6b86b5', shoe: '#f4f4f0', bracelet: '#ff6fa0' }),
    beaFri: o(person('bea'), { top: 'tee', topC: '#fbf8f2', cardigan: '#f2c4cf', bottom: 'skirtLong', bottomC: '#5a6d92', shoe: '#efe9de' }),
    caloy22: o(person('caloy', { h: 1.0 }), { top: 'oversized', topC: '#1f2026', print: '#e8442e', bottom: 'joggers', bottomC: '#6a6e78', shoe: '#c8372b', cap: null }),
    // Caloy — sleeves pushed up, red sweatband, red sneakers
    caloy18: o(uniBoy, person('caloy'), { shoe: '#c8372b', untuck: true }),
    // Bogs — untucked polo; 2022: working in the fields
    bogs18: o(uniBoy, person('bogs'), { untuck: true }),
    bogs22: o(person('bogs', { hairS: 'buzz', w: 1.16, h: 1.07 }), { top: 'tee', topC: '#5f6468', print: '#4a4e52', stains: true, bottom: 'pants', bottomC: '#3e4a5c', shoe: '#3b3026', band: null }),
    // Lance — tucked in, belt, wristwatch; tall by 2022
    lance18: o(uniBoy, person('lance')),
    lance22: o(shsBoy, person('lance', { h: 1.12, legs: 1.1 }), { mask: '#2b2f36' }),
    lance22nomask: o(shsBoy, person('lance', { h: 1.12, legs: 1.1 })),
    // Trixie — yellow scrunchie, bracelet; bob cut by 2022
    trixie18: o(uniGirl, person('trixie'), { bracelet: '#ff6fa0' }),
    trixie22: o(shsGirl, person('trixie', { hairS: 'bob', h: .93 }), { mask: '#f4c6d6', bracelet: '#ff6fa0' }),
    trixie22nomask: o(shsGirl, person('trixie', { hairS: 'bob', h: .93 }), { bracelet: '#ff6fa0' }),
    // Bea — cream cardigan in 2018; hair tied low by 2022
    bea18: o(uniGirl, person('bea'), { cardigan: '#efe3cf' }),
    bea22: o(shsGirl, person('bea', { hairS: 'longTied', h: .98 }), { mask: '#ffffff' }),
    bea22nomask: o(shsGirl, person('bea', { hairS: 'longTied', h: .98 })),
    mama: o(person('mama'), { top: 'daster', topC: '#b8577a', print: '#f6d6e2', bottom: 'none', shoe: 'slippers' }),
    dizon: o(person('dizon'), { top: 'blouseL', topC: '#e9e2f4', bottom: 'skirtLong', bottomC: '#3c3f58', shoe: '#2a2a2a' }),
    dizon22: o(person('dizon', { hair: '#3a3230' }), { top: 'blouseL', topC: '#d8ecf0', bottom: 'skirtLong', bottomC: '#3c3f58', shoe: '#2a2a2a', mask: '#a9d3e6' }),
    weng: o(person('weng'), { top: 'tee', topC: '#d8643a', apron: '#f2e7d0', bottom: 'pants', bottomC: '#3a3a40', shoe: 'slippers' }),
    weng20: o(person('weng'), { top: 'tee', topC: '#d8643a', apron: '#f2e7d0', bottom: 'pants', bottomC: '#3a3a40', shoe: 'slippers', mask: '#ffffff', shield: true }),
    guard: { skin: '#b67f55', hair: '#151110', hairS: 'buzz', top: 'guard', topC: '#2f3f5f', bottom: 'pants', bottomC: '#1f2533', shoe: '#111', mask: '#3a5070', cap: '#1f2a40', w: 1.05, jaw: 'square', eyeS: 'narrow', brow: 'thick', bw: 4, nose: 'round', idle: 'behind' },
    // everyday drivers: a tricycle driver in a faded tee and towel, a jeepney driver in a sando
    tricyDriver: { skin: '#9c6640', hair: '#151110', hairS: 'crop', top: 'tee', topC: '#c8553d', bottom: 'shorts', bottomC: '#3d4450', shoe: 'slippers', cap: '#2a3a52', w: 1.02, h: 1, jaw: 'long', eyeS: 'narrow', brow: 'straight', bw: 3.4, nose: 'bridge', idle: 'loose', lines: true },
    tricyDriverMask: { skin: '#a8714a', hair: '#151110', hairS: 'buzz', top: 'tee', topC: '#4f7d9a', bottom: 'pants', bottomC: '#2c2f38', shoe: 'slippers', cap: '#7a2a2a', mask: '#9fd2ea', w: 1, jaw: 'square', eyeS: 'sleepy', brow: 'thick', bw: 3.8, nose: 'round', idle: 'loose' },
    npcW: { skin: '#c48857', hair: '#171210', hairS: 'longTied', top: 'blouse', topC: '#e6a1b8', bottom: 'pants', bottomC: '#3b4a6b', shoe: 'slippers', fem: true, w: .92, h: .92, jaw: 'soft', eyeS: 'soft', brow: 'soft', bw: 2.6, nose: 'button', idle: 'clasp' },
    npcMaskW: { skin: '#d2a07a', hair: '#171210', hairS: 'pony', scrunchie: '#2a6fb0', top: 'blouse', topC: '#9cc7e8', bottom: 'pants', bottomC: '#2c2f38', shoe: 'slippers', mask: '#ffffff', fem: true, w: .9, h: .92, jaw: 'heart', eyeS: 'big', brow: 'thin', bw: 2.4, nose: 'tick', idle: 'clasp' },
    jeepDriver: { skin: '#a06a42', hair: '#1a1411', hairS: 'crew', top: 'tee', topC: '#eeeeea', bottom: 'pants', bottomC: '#30343c', shoe: '#222', w: 1.08, jaw: 'round', eyeS: 'sleepy', brow: 'bushy', bw: 4.2, nose: 'round', idle: 'belly', lines: true },
    tanod: { skin: '#a87048', hair: '#151110', hairS: 'buzz', top: 'tee', topC: '#d9b13a', print: '#1d3f8a', bottom: 'pants', bottomC: '#2c2f38', shoe: '#222', mask: '#9fd2ea', cap: '#1d3f8a', w: 1.08, jaw: 'round', eyeS: 'sleepy', brow: 'bushy', bw: 4.4, nose: 'round', idle: 'belly' },
    cashier: { skin: '#d2a07a', hair: '#221814', hairS: 'pony', scrunchie: '#2a6fb0', top: 'polo', topC: '#2a6fb0', bottom: 'pants', bottomC: '#222', shoe: '#111', mask: '#ffffff', shield: true, w: .92, h: .95, fem: true, jaw: 'soft', eyeS: 'soft', brow: 'soft', bw: 2.6, nose: 'tick', idle: 'clasp' },
  };

  let OUTFIT = { top: 'hoodieP', topC: '#2b2c33', bottom: 'pants', bottomC: '#1b1c21' };
  const OCACHE = {};
  function outfitLook(extra) {
    const key = JSON.stringify([OUTFIT, extra]);
    if (OCACHE[key]) return OCACHE[key];
    const O = Object.assign({}, OUTFIT);
    if (O.top === 'hoodieP') Object.assign(O, { collar: '#f2f2ef', underHem: '#f2f2ef' });
    return (OCACHE[key] = o(person('migs', Object.assign({ hairS: 'migsRefLong' }, AGE17)), O, extra));
  }
  Object.defineProperty(LOOKS, 'migs20', { enumerable: true, get: () => outfitLook({ shoe: 'slippers' }) });
  Object.defineProperty(LOOKS, 'migs20out', { enumerable: true, get: () => outfitLook({ shoe: '#ededea', mask: '#9fd2ea', shield: true }) });
  Object.defineProperty(LOOKS, 'migs20mask', { enumerable: true, get: () => outfitLook({ shoe: '#ededea', mask: '#9fd2ea' }) });
  Object.defineProperty(LOOKS, 'migs20street', { enumerable: true, get: () => outfitLook({ shoe: '#ededea' }) });
  function setOutfit(x) { OUTFIT = Object.assign({}, x); }
  function previewLook(x, extra) { const keep = OUTFIT; OUTFIT = Object.assign({}, x); const L = outfitLook(extra || { shoe: '#ededea' }); OUTFIT = keep; return L; }

  /* random students / townspeople: every seed gives a different face and build */
  function npc(seed, opt) {
    opt = opt || {}; const r = U.rng(seed * 9973 + 17), pick = a => a[Math.floor(r() * a.length)];
    const girl = opt.girl != null ? opt.girl : r() < .5;
    const L = {
      skin: pick(['#c98f60', '#b07a4e', '#d8a77c', '#a86f47', '#e0b48c', '#c48857', '#9c6640']), hair: pick(['#171210', '#171210', '#211611', '#2e1d14', '#3b2a20', '#4e3322', '#5e3c26']),
      hairS: girl ? pick(['long', 'pony', 'bob', 'longTied', 'bun', 'bob', 'curly']) : pick(['crew', 'migs', 'sidepart', 'crop', 'buzz', 'migsLong', 'crew']),
      w: (girl ? .82 : .88) + r() * .34, h: (girl ? .84 : .9) + r() * .2, legs: .93 + r() * .14, head: .95 + r() * .13, fem: girl,
      jaw: pick(girl ? ['soft', 'heart', 'round', 'long'] : ['v', 'square', 'round', 'long']),
      eyeS: pick(girl ? ['big', 'cat', 'soft', 'round'] : ['round', 'sharp', 'sleepy', 'narrow']),
      brow: pick(girl ? ['soft', 'thin', 'angled'] : ['straight', 'thick', 'thin', 'bushy']), bw: girl ? 2.4 + r() : 3 + r() * 1.8,
      nose: pick(['tick', 'button', 'round', 'bridge']), mw: .85 + r() * .4, ear: .9 + r() * .25,
      eye: pick(['#3e2414', '#4a2a1a', '#5a3418', '#2e1c12']), idle: pick(girl ? ['clasp', 'loose', 'hip', 'strap'] : ['loose', 'pocket', 'pocket2', 'strap', 'behind']),
      gest: .5 + r() * .7, freckles: r() < .12, cheeks: r() < .2,
    };
    if (opt.uniform) Object.assign(L, opt.era === 2022 ? (girl ? shsGirl : shsBoy) : (girl ? uniGirl : uniBoy));
    else {
      const tops = ['#c94a3a', '#3a6fb0', '#f0f0ea', '#2e8b6a', '#e0a030', '#6b4c9a', '#444b55', '#e86f8a'];
      const top = pick(girl ? ['tee', 'blouseL', 'oversized', 'tee', 'tank', 'blouse'] : ['tee', 'tee', 'oversized', 'tank', 'polo', 'hoodieP']);
      Object.assign(L, { top, topC: pick(tops), print: r() < .45 && top !== 'polo' ? pick(['#ffffff', '#222222', '#f2c94c']) : null,
        bottom: girl && r() < .35 ? 'skirtLong' : pick(['shorts', 'pants', 'baggy', 'joggers', 'pants']), bottomC: pick(['#2c3440', '#4a5a6a', '#5a4535', '#222', '#3b4f72', '#6b6f78', '#7a6a52']), shoe: r() < .35 ? 'slippers' : pick(['#ddd', '#222', '#c8372b', '#f2f2ee']) });
      if (top === 'hoodieP') L.topC = pick(['#2b2c33', '#5a6370', '#7a2f35', '#2f4a3a']);
      if (r() < .15 && top === 'tee') { L.over = pick(['#7a2f2f', '#2f4466', '#4a5a3a']); L.overPlaid = '#1c1c22'; }
      if (r() < .18) L.cap = pick(['#1f2a40', '#c8372b', '#eeeeee', '#2f3a2a']);
      if (r() < .25 && !girl) L.backpack = pick(['#2a2d36', '#7a2f35', '#3b4f72']);
    }
    if (opt.mask) L.mask = pick(['#9fd2ea', '#ffffff', '#2b2f36', '#f4c6d6', '#a9e0c0']);
    if (opt.shield) L.shield = true;
    if (girl && r() < .5) L.clip = pick(['#ff9fb2', '#ffd24d', '#9fd7ff']);
    if (girl && L.hairS === 'pony') L.scrunchie = pick(['#ffcc33', '#ff7aa8', '#7ac8ff']);
    if (r() < .18) L.glasses = true;
    if (L.w > 1.12 && r() < .6) { L.belly = .6 + r() * .8; L.cheeks = true; }
    if (r() < .3) L.hairHi = shade(L.hair, .3 + r() * .25);
    if (!girl && r() < .3) L.untuck = true;
    return L;
  }

  /* ---------------- expressions ----------------
     eyes: eye state     bi/bo: inner/outer brow lift (negative = up)     mouth: mouth shape
     tilt/nod: head angle that goes with the feeling                       extras: blush, sweat, tears, bags */
  const EXPR = {
    neutral: { eyes: 'open', bi: 0, bo: 0, mouth: 'soft' },
    happy: { eyes: 'open', bi: -2, bo: -1.5, mouth: 'smile', nod: -.03 },
    smile: { eyes: 'soft', bi: -1.5, bo: -.5, mouth: 'smile', tilt: .03 },
    laugh: { eyes: 'happy', bi: -3.5, bo: -2, mouth: 'grin', blush: .3, nod: -.05 },
    embarrassed: { eyes: 'side', bi: -4, bo: 1.5, mouth: 'wavy', blush: .75, sweat: true, nod: .07, tilt: .04 },
    confused: { eyes: 'open', bi: 1.5, bo: 0, raise: true, mouth: 'wavy', sweat: true, tilt: .1 },
    sad: { eyes: 'half', bi: -5, bo: 2.5, mouth: 'frown', nod: .12 },
    tired: { eyes: 'half', bi: 0, bo: 2, mouth: 'line', bags: true, nod: .06 },
    disappointed: { eyes: 'down', bi: -3.5, bo: 2.5, mouth: 'frownS', nod: .16 },
    exhausted: { eyes: 'closedSad', bi: -3, bo: 3, mouth: 'slack', bags: true, nod: .18 },
    drained: { eyes: 'drained', bi: -2, bo: 3, mouth: 'slack', bags: true, nod: .2, tilt: .04 },
    surprised: { eyes: 'wide', bi: -6.5, bo: -5.5, mouth: 'o', nod: -.05 },
    shocked: { eyes: 'shock', bi: -7, bo: -6, mouth: 'gasp', nod: -.07, sweat: true },
    smirk: { eyes: 'soft', bi: 0, bo: 0, raise: true, mouth: 'smirk', tilt: -.04 },
    teasing: { eyes: 'happy', bi: -2.5, bo: -1, mouth: 'grinS', blush: .15, tilt: .05 },
    annoyed: { eyes: 'half', bi: 3, bo: -1, mouth: 'line', tilt: -.03 },
    angry: { eyes: 'angry', bi: 5, bo: -3, mouth: 'teeth', nod: .04 },
    thinking: { eyes: 'up', bi: -1, bo: 0, raise: true, mouth: 'smirkS', tilt: .08 },
    teary: { eyes: 'half', bi: -5, bo: 2.5, mouth: 'frownS', tears: true, nod: .1 },
    softsad: { eyes: 'soft', bi: -3.5, bo: 1.5, mouth: 'smileS', nod: .05 },
    determined: { eyes: 'open', bi: 3, bo: -1.5, mouth: 'smile', nod: -.02 },
    shy: { eyes: 'down', bi: -2.5, bo: .5, mouth: 'smileS', blush: .6, nod: .12, tilt: .05 },
    closed: { eyes: 'closedSad', bi: 0, bo: 0, mouth: 'soft' },
    depressed: { eyes: 'drained', bi: -3, bo: 3, mouth: 'line', bags: true, dull: true, nod: .22, tilt: .03 },
    crying: { eyes: 'closedSad', bi: -6, bo: 3, mouth: 'wavy', tears: true, cry: true, blush: .35, nod: .14 },
    sob: { eyes: 'closedSad', bi: -7, bo: 3.5, mouth: 'gasp', tears: true, cry: true, blush: .45, nod: .2 },
    watery: { eyes: 'half', bi: -4.5, bo: 2, mouth: 'frownS', watery: true, nod: .08 },
    worried: { eyes: 'open', bi: -5, bo: 2, mouth: 'wavy', nod: .04 },
    sleepy: { eyes: 'drained', bi: 0, bo: 1, mouth: 'soft', bags: true, nod: .1 },
    hiding: { eyes: 'soft', bi: -4, bo: 2, mouth: 'smileS', watery: true, nod: .06 },
  };

  /* ---------------- poses ----------------
     Returns rig parameters. Arm/leg angles: 0 = straight down, + = forward (facing direction).
     arm = [upper-arm angle, elbow bend]; leg = [thigh angle, knee bend].
     hands: relax | open | point | fist | hold | pocket | flat | hip | hidden */
  const sn = (t, f, ph) => Math.sin(t * f + ph);
  // smooth, non-repeating wobble in [-1, 1] (sum of incommensurate sines)
  const wob = (t, ph) => (Math.sin(t * 1.13 + ph) * .55 + Math.sin(t * 2.71 + ph * 1.7) * .3 + Math.sin(t * .47 + ph * .3) * .15);
  function idle(p, L, a, t, ph) {
    const sway = wob(t * .5, ph), br = sn(t, 1.6, ph);
    p.lean = -.012 + sway * .012; p.legB = [-.05 - sway * .02, .03]; p.legF = [.06 + sway * .02, .04];
    const R = (sd, x, y) => reach(p, sd, x, y, L);
    switch (L.idle) {
      case 'pocket': // one hand in the side pocket, weight on the back leg, a slight slouch
        p.lean = .01 + sway * .01; p.tilt = -.03; p.legF = [.12, .1];
        if (L.top === 'hoodieP') { p.lean = .025 + sway * .01; p.nod = .04; R('F', 24, 4 + br * .6); p.handF = 'pocket'; R('B', 14, 2 + br * .6); p.handB = 'hidden'; if (a.away) { p.armFBehind = true; p.handF = 'hidden'; } break; }
        R('F', 10, 14 + br * .6); p.handF = 'pocket'; R('B', -16, 64 + br); p.handB = 'relax'; break;
      case 'pocket2':
        p.lean = .005; R('F', 10, 14); p.handF = 'pocket'; R('B', -20, 12); p.handB = 'pocket'; break;
      case 'cross': // arms folded, upright
        p.lean = -.02; p.tilt = -.02; foldArms(p, br); break;
      case 'hip': // hand on the hip, chin up, weight on one leg
        p.armF = [-.55, 1.28]; p.handF = 'hip'; p.lean = -.03 + sway * .015; p.tilt = -.06; p.legF = [.16, .05]; p.legB = [-.08, .04]; R('B', -12, 66 + br); break;
      case 'clasp': // hands together in front of the hips
        p.lean = -.005; p.tilt = .04; p.legF = [.03, .02]; p.legB = [-.02, .02]; R('F', 22, 16 + br * .5); R('B', 18, 18 + br * .5); p.handF = 'relax'; p.handB = 'relax'; break;
      case 'belly': // big guy, arms a little out, leaning back
        p.lean = -.04 + sway * .01; p.legF = [.09, .03]; p.legB = [-.09, .03]; R('F', 0 + br * .5, 64); R('B', -18, 60); break;
      case 'strap': // holding a backpack strap at the chest
        R('F', 14, -84); p.handF = 'fist'; R('B', -14, 62); p.bag = true; break;
      case 'behind':
        p.armF = [-.28, .22]; p.handF = 'hidden'; p.armFBehind = true; p.armB = [-.3, .3]; p.handB = 'hidden'; p.lean = -.025; break;
      default: // loose: arms hang beside the thighs, a little restless
        R('F', -1 + sway * 3, 67 + br); R('B', -16 - sway * 3, 63 + br);
    }
  }
  // arms folded across the chest, seen from the side: the near upper arm hangs by the ribs, its forearm
  // runs level across the front of the chest (the hand tucked under the far arm); the far forearm lies
  // on top of it and its fingers hold the near upper arm (drawn in draw(), p.crossHand)
  function foldArms(p, br) {
    p.armF = [.13 + p.lean, 1.72 + br * .01]; p.foreF = .44; p.handF = 'hidden';
    p.armB = [.1 + p.lean, 1.6]; p.foreB = .6; p.handB = 'hidden'; p.crossHand = true;
  }
  // two-bone IK for an arm: angles that put the hand at (dx, dy) from the shoulder, elbow bending down
  function ik(dx, dy) {
    const A1 = 77, A2 = 68, d = U.clamp(Math.hypot(dx, dy), 12, A1 + A2 - .5);
    const base = Math.atan2(dx, dy), inner = Math.acos(U.clamp((A1 * A1 + A2 * A2 - d * d) / (2 * A1 * A2), -1, 1));
    const off = Math.asin(U.clamp(A2 * Math.sin(inner) / d, -1, 1));
    return [base - off, Math.PI - inner];
  }
  // put a hand at (x, y) measured from the hip; the elbow bends down/back like a real arm
  function reach(p, side, x, y, L) {
    const w = (L && L.w) || 1, sx = side === 'F' ? 4 * w : -13 * w, sy = -127 + SHD;
    const r = Math.hypot(x - sx, y - sy);
    // a hand held close to the body (phone, mug, strap, folded arms): the elbow stays down by the side
    // and the forearm comes toward the camera, so it is drawn shorter, instead of the elbow flaring out behind
    const u0 = U.clamp(Math.atan2(x - sx, y - sy) * .3, -.25, .4), exx = sx + Math.sin(u0) * 77, eyy = sy + Math.cos(u0) * 77;
    const vx = x - exx, vy = y - eyy, lv = Math.hypot(vx, vy);
    if (lv < 66 && y < eyy + 10) {
      p['arm' + side] = [u0 + p.lean, Math.atan2(vx, vy) - u0];
      const f = Math.max(.32, lv / 68); if (side === 'F') p.foreF = f; else p.foreB = f;
      return r;
    }
    const [u, b] = ik(x - sx, y - sy);
    p['arm' + side] = [u + p.lean, b];
    if (side === 'F') p.foreF = 1; else p.foreB = 1;
    return r;
  }
  function pose(a, t, L) {
    a._eatM = null; a._spoonIn = false;
    const p = { hipY: -200, hipX: 0, lean: 0, bob: 0, legB: [-.04, 0], legF: [.05, 0], armB: [-.08, .15], armF: [.1, .2], tilt: 0, nod: 0, prop: null, sit: false, lie: 0, handF: 'relax', handB: 'relax' };
    const ph = (a.phase || 0), br = sn(t, 1.6, ph);
    p.bob = br * 1.1;
    switch (a.pose) {
      case 'stand': default: idle(p, L, a, t, ph); break;
      case 'pocket': L = Object.assign({}, L, { idle: 'pocket' }); idle(p, L, a, t, ph); break;
      case 'clasp': L = Object.assign({}, L, { idle: 'clasp' }); idle(p, L, a, t, ph); break;
      case 'walk': {
        const w = (a.walkT || 0) * 7, s = Math.sin(w);
        p.legF = [s * .4, Math.max(0, -Math.sin(w + .9)) * .75 + .06]; p.legB = [-s * .4, Math.max(0, Math.sin(w + .9)) * .75 + .06];
        p.armF = [-s * .32, .28 + Math.max(0, -s) * .2]; p.armB = [s * .32, .28 + Math.max(0, s) * .2];
        p.bob = -Math.abs(Math.cos(w)) * 5 + 2; p.lean = .035; p.tilt = Math.sin(w * 2) * .01;
        if (L.idle === 'pocket') { if (L.top === 'hoodieP') { reach(p, 'F', 14, -12, L); p.armF[0] += p.lean; reach(p, 'B', 8, -14, L); p.handB = 'hidden'; } else p.armF = [-.1, .46]; p.handF = 'pocket'; }
        break;
      }
      case 'run': {
        const w = (a.walkT || 0) * 6.2, s = Math.sin(w);
        p.legF = [s * .78, Math.max(0, -Math.sin(w + .9)) * 1.45 + .22]; p.legB = [-s * .78, Math.max(0, Math.sin(w + .9)) * 1.45 + .22];
        p.armF = [-s * .75, 1.55]; p.armB = [s * .75, 1.55]; p.handF = p.handB = 'fist';
        p.bob = -Math.abs(Math.cos(w)) * 11 + 5; p.lean = .17; p.tilt = -.04; break;
      }
      case 'lookUp': idle(p, L, a, t, ph); p.tilt = -.3; p.nod = -.12; p.lean = -.04; break;
      case 'lookDown': idle(p, L, a, t, ph); p.nod = .32; p.lean = .03; p.tilt = .04; break;
      case 'drink': p.tilt = -.12; reach(p, 'F', 42, -124, L); p.handF = 'hold'; p.prop = 'mugLip'; reach(p, 'B', -16, 62, L); break;
      case 'mug': p.nod = .08; reach(p, 'F', 34, -64, L); p.handF = 'hold'; p.prop = 'mug'; reach(p, 'B', 26, -60, L); p.handB = 'relax'; break;
      case 'cook': p.nod = .2; p.lean = .05; reach(p, 'F', 62 + sn(t, 3.2, ph) * 8, -14 + sn(t, 3.2, ph + 1.4) * 5, L); p.handF = 'hold'; p.prop = a.prop || 'spatula'; reach(p, 'B', 52, -8, L); p.handB = 'fist'; break;
      case 'wash': p.nod = .24; p.lean = .07; reach(p, 'F', 54, -10, L); p.handF = 'hold'; p.prop = 'plate'; reach(p, 'B', 62 + sn(t, 5, ph) * 7, -2 + sn(t, 5, ph + 1) * 4, L); p.handB = 'open'; break;
      case 'sweep': p.nod = .16; p.lean = .08; { const k = sn(t, 3.6, ph) * 10; reach(p, 'F', 16 + k * .5, -74, L); reach(p, 'B', 40 + k, -4, L); } p.handF = p.handB = 'hold'; p.prop = 'broom'; break;
      case 'type': p.nod = .3; p.lean = .03; reach(p, 'F', 34, -76 + sn(t, 14, ph) * 1.2, L); reach(p, 'B', 29, -68 + sn(t, 12.5, ph + 1) * 1.2, L); p.handF = p.handB = 'hold'; p.prop = 'phoneH'; break;
      case 'photo': p.tilt = -.04; reach(p, 'F', 74, -150, L); reach(p, 'B', 66, -146, L); p.handF = p.handB = 'hold'; p.prop = 'phoneUp'; break;
      case 'hug': p.lean = .07; p.nod = .12; p.tilt = .08; reach(p, 'F', 56, -96, L); reach(p, 'B', 48, -90, L); p.handF = p.handB = 'relax'; break;
      case 'wave': p.armF = [1.62 + sn(t, 6, ph) * .05, 1.12 + sn(t, 6, ph + .6) * .3]; p.handF = 'open'; p.armB = [-.05, .2]; p.tilt = -.06; p.lean = -.02; break;
      case 'laugh': { // bend forward a little, shoulders shaking, hand on the belly
        const k = Math.abs(sn(t, 8.5, ph)); p.lean = .09 + sn(t, 4.2, ph) * .025; p.bob = k * -3; reach(p, 'F', 24, -38 + k * 2, L); p.handF = 'relax'; p.armB = [-.06, .4]; p.tilt = -.1; p.nod = -.08; p.legB = [-.08, .06]; p.legF = [.1, .05]; break;
      }
      case 'point': p.armF = [1.45, .05]; p.handF = 'point'; p.armB = [-.06, .2]; p.lean = .03; break;
      case 'cross': p.lean = -.02; foldArms(p, br); break;
      case 'hips': p.armF = [-.55, 1.28]; p.handF = 'hip'; p.armB = [-.5, 1.2]; p.handB = 'hip'; p.lean = -.035; p.tilt = -.05; p.legF = [.12, .03]; p.legB = [-.12, .03]; break;
      case 'think': p.armF = [.42, 2.62]; p.handF = 'fist'; reach(p, 'B', 30, -60, L); p.handB = 'hidden'; p.tilt = .09; p.nod = -.04; break;
      case 'scratch': p.armF = [2.45, 2.25 + sn(t, 9, ph) * .12]; p.handF = 'open'; p.armB = [-.05, .2]; p.tilt = .1; p.nod = .06; break;
      case 'shy': p.armF = [.16, .5]; p.armB = [.24, .58]; p.nod = .14; p.tilt = .07; p.legF = [.02, .06]; p.legB = [.01, .06]; break;
      case 'sad': p.nod = .24; p.lean = .05; p.armF = [.03, .06]; p.armB = [-.02, .05]; p.bob = br * .5; p.tilt = .03; break;
      case 'tired': p.nod = .14; p.lean = .07; p.armF = [.02, .1]; p.armB = [-.02, .1]; break;
      case 'raise': p.armF = [3.0, .1]; p.handF = 'open'; break;
      case 'cheer': p.armF = [2.05 + sn(t, 8, ph) * .06, .8]; p.armB = [2.0 + sn(t, 8, ph + 1) * .07, .85]; // fists pumped up in front of the face, never across it
        p.handF = p.handB = 'fist'; p.bob = Math.abs(sn(t, 8, ph)) * -6; p.tilt = -.08; break;
      case 'hold': p.armF = [.3, 1.55]; p.handF = 'hold'; p.armB = [-.06, .2]; p.prop = a.prop || 'cup'; break;
      case 'phone': p.nod = .3; p.lean = .03; reach(p, 'F', 34, -76, L); p.handF = 'hold'; p.prop = 'phoneH'; reach(p, 'B', 29, -68, L); p.handB = 'hold'; break;
      case 'thermo': p.armF = [1.35, .15]; p.handF = 'hold'; p.prop = 'thermo'; break;
      case 'stretch': p.armF = [2.9, .2]; p.armB = [2.8, .2]; p.handF = p.handB = 'open'; p.tilt = -.15; p.lean = -.05; break;
      case 'dance': case 'danceWrong': {
        const bpm = 122, beat = (a.beatT != null ? a.beatT : t) * bpm / 60 + (a.pose === 'danceWrong' ? .5 : 0);
        const move = Math.floor(beat / 4) % 4, b = beat % 1, sw = Math.sin(beat * Math.PI);
        p.bob = -Math.abs(Math.sin(beat * Math.PI)) * 9; p.handF = p.handB = 'open';
        if (move === 0) { p.armF = [Math.floor(beat) % 2 ? 2.7 : .3, .3]; p.armB = [Math.floor(beat) % 2 ? .3 : 2.7, .3]; p.legF = [sw * .2, 0]; p.legB = [-sw * .2, 0]; }
        else if (move === 1) { p.armF = [1.5 + sw * .3, .1]; p.armB = [-1.3 - sw * .3, -.1]; p.lean = sw * .08; p.legF = [.25, .1]; p.legB = [-.25, 0]; p.handF = 'point'; }
        else if (move === 2) { const up = b < .5; p.armF = [up ? 2.9 : 2.4, up ? .1 : .9]; p.armB = [up ? 2.8 : 2.3, up ? .1 : .9]; p.legF = [.12, 0]; p.legB = [-.12, 0]; }
        else { p.armF = [2.2, .1]; p.armB = [-.4, .6]; p.lean = .06; p.tilt = -.1; p.legF = [.35 * sw, .3]; p.legB = [-.1, 0]; p.handF = 'fist'; }
        break;
      }
      // riding a motorcycle / driving: seated, hands reach a point (a.reach = [dx, dy] from the shoulder)
      case 'ride': case 'drive': case 'passenger': {
        p.sit = true; p.hipY = -(a.seat || 104);
        p.lean = a.pose === 'ride' ? .1 : .04;
        p.legF = a.pose === 'ride' ? [1.25, 1.05] : [1.45, 1.35]; p.legB = a.pose === 'ride' ? [1.15, 1.0] : [1.4, 1.3];
        if (a.pose === 'passenger') { p.lean = .02; p.armF = [.35, .95]; p.armB = [.25, .9]; p.handF = p.handB = 'relax'; p.tilt = Math.sin(t * .7 + ph) * .03; break; }
        const [rx, ry] = a.reach || [100, 40], [u, b] = ik(rx, ry);
        p.armF = [u + p.lean, b]; p.armB = [u + p.lean + .06, b - .05]; p.handF = p.handB = 'fist';
        p.bob = Math.sin(t * 13 + ph) * .8; p.tilt = Math.sin(t * .6 + ph) * .02;
        break;
      }
      case 'sit': case 'sitTable': case 'eat': case 'phoneSit': case 'sitSad': case 'sitTired': case 'sitLaugh': case 'sitHappy':
      case 'sitDrink': case 'sitMug': case 'laptop': case 'typeSit': case 'sitTalk': case 'sitLookDown': case 'sitCry': {
        p.sit = true; p.hipY = -(a.seat || 104); p.legF = [1.5, 1.42]; p.legB = [1.42, 1.38];
        p.lean = .03; reach(p, 'F', 58, -14, L); reach(p, 'B', 44, -16, L); p.handF = p.handB = 'flat';
        const TY = -(a.table || 44); // forearms rest on the table top
        if (a.pose === 'sitTable') { p.lean = .06; reach(p, 'F', 50, TY - 4, L); reach(p, 'B', 42, TY - 2, L); p.handF = 'flat'; p.handB = 'relax'; }
        if (a.pose === 'eat') { // scoop from the plate, carry it up in an arc, the spoon turns toward the lips, the bowl goes in, lips close, chew on the way down
          const cy = (t * .45 + ph * .1) % 1, E2 = U.ease.inOut;
          const k = cy < .32 ? E2(cy / .32) : cy < .5 ? 1 : cy < .78 ? 1 - E2((cy - .5) / .28) : 0;
          p.lean = .1 + k * .025; p.nod = .16 - k * .1; p.tilt = -k * .03;
          // the lips, with the same head transform the drawing uses
          const hs = (L.head || 1) * HEAD, ang = p.tilt + p.nod + (a._et || 0) + (a._en || 0), ca = Math.cos(ang), sa = Math.sin(ang);
          const lx = 28 * hs, ly = -8 * hs, mx = 5 + ca * lx - sa * ly, my = -156 * TS + sa * lx + ca * ly;
          // spoon direction from the grip to the bowl: down into the plate at rest, back toward the lips at the top
          const SL = 31, phiM = .3 + ang, dM = [-Math.cos(phiM), -Math.sin(phiM) * .9], dP = [.42, .9];
          // turn the spoon by its angle (0 = up, + = forward): down into the plate -> forward -> up -> back toward the lips,
          // never through the wrist
          const kd = U.ease.inOut(U.clamp((k - .15) / .75, 0, 1)), thP = Math.atan2(dP[0], -dP[1]), thM = Math.atan2(dM[0], -dM[1]), th = thP + (thM - thP) * kd;
          a._spoonD = [Math.sin(th), -Math.cos(th)];
          const gk = (L.fem ? 1.08 : 1.24) * Math.pow(L.w || 1, .35);
          const gxM = mx - dM[0] / Math.hypot(dM[0], dM[1]) * SL, gyM = my - dM[1] / Math.hypot(dM[0], dM[1]) * SL; // grip when the bowl is at the lips
          let hx = gxM, hy = gyM;
          for (let i = 0; i < 3; i++) { reach(p, 'F', hx, hy, L); const foA = p.armF[0] - p.lean + p.armF[1]; hx = gxM - 15 * gk * Math.sin(foA); hy = gyM - 15 * gk * Math.cos(foA); }
          const px = 50, py = TY - 30 + (cy > .8 ? Math.sin((cy - .8) / .2 * Math.PI) * 4 : 0); // over the plate, the bowl dipping in
          const arc = Math.sin(k * Math.PI) * 9;
          reach(p, 'F', px + (hx - px) * k + arc, py + (hy - py) * k - arc * .4, L); p.handF = 'hold'; p.prop = 'spoonH';
          reach(p, 'B', 46, TY - 2, L); p.handB = 'hold';
          a._spoonFood = cy > .86 || cy < .42; a._spoonIn = k > .97 && cy > .3 && cy < .52;
          const masked = L.mask && !a.maskDown;
          a._eatM = masked ? null : cy > .2 && cy < .31 ? 'o' : cy >= .52 && cy < .92 ? (Math.sin((cy - .52) * 50) > 0 ? 'soft' : 'line') : null;
        }
        if (a.pose === 'phoneSit') { p.lean = .1; p.nod = .26; reach(p, 'F', 38, -76, L); p.handF = 'hold'; p.prop = 'phoneH'; reach(p, 'B', 33, -66, L); p.handB = 'hold'; }
        if (a.pose === 'sitSad') { p.nod = .3; p.lean = .16; reach(p, 'F', 52, -14, L); reach(p, 'B', 44, -12, L); p.handF = 'relax'; p.handB = 'relax'; } // hands limp on the thighs
        if (a.pose === 'sitTired') { p.nod = .12; p.lean = -.05; p.armF = [.4, .5]; p.handF = 'flat'; }
        if (a.pose === 'sitLaugh') { p.lean = .08 + sn(t, 4.5, ph) * .04; reach(p, 'F', 28, -40, L); p.handF = 'relax'; p.tilt = -.1; p.nod = -.06; p.bob = -Math.abs(sn(t, 9, ph)) * 3; }
        if (a.pose === 'sitDrink') { p.tilt = -.12; reach(p, 'F', 42, -124, L); p.handF = 'hold'; p.prop = 'mugLip'; }
        if (a.pose === 'sitMug') { p.nod = .08; reach(p, 'F', 46, -40, L); p.handF = 'hold'; p.prop = 'mug'; reach(p, 'B', 38, -38, L); p.handB = 'relax'; }
        if (a.pose === 'laptop') { p.nod = .16; p.lean = .07; reach(p, 'F', 64, -30 + sn(t, 11, ph) * 1.5, L); reach(p, 'B', 52, -28 + sn(t, 9.5, ph + 2) * 1.5, L); p.handF = p.handB = 'flat'; p.lapProp = 'laptop'; }
        if (a.pose === 'typeSit') { p.lean = .1; p.nod = .28; reach(p, 'F', 38, -76 + sn(t, 14, ph) * 1.2, L); reach(p, 'B', 32, -74 + sn(t, 12.5, ph + 1) * 1.2, L); p.handF = p.handB = 'hold'; p.prop = 'phoneH'; }
        if (a.pose === 'sitTalk') { const n1 = (wob(t * 1.4, ph) + 1) / 2; reach(p, 'F', 52 + n1 * 14, -56 - n1 * 26, L); p.handF = 'open'; }
        if (a.pose === 'sitLookDown') { p.nod = .3; p.lean = .1; reach(p, 'F', 50, -12, L); reach(p, 'B', 46, -10, L); p.handF = p.handB = 'relax'; }
        if (a.pose === 'sitCry') { p.nod = .26; p.lean = .2; p.bob = sn(t, 3.4, ph) * 1.4; reach(p, 'F', 40, -168, L); p.handF = 'flat'; reach(p, 'B', 44, -12, L); }
        if (a.pose === 'sitHappy') { p.lean = .05; reach(p, 'F', 50, -(a.table || 44) - 4, L); reach(p, 'B', 42, -(a.table || 44) - 2, L); p.handF = 'flat'; p.handB = 'relax'; p.tilt = Math.sin(t * 1.3 + ph) * .04; }
        break;
      }
      case 'floorPhone': case 'floor': case 'floorSad': {
        p.sit = true; p.hipY = -26; p.lean = -.22; p.legF = [2.25, 1.85]; p.legB = [2.05, 1.65];
        if (a.pose === 'floorPhone') { p.armF = [.95, 1.55]; p.armB = [.85, 1.45]; p.handF = 'hold'; p.nod = .16; p.prop = 'phone'; }
        else if (a.pose === 'floorSad') { p.armF = [1.25, 1.2]; p.armB = [1.15, 1.25]; p.nod = .34; p.lean = .05; }
        else { p.armF = [1.05, .8]; p.armB = [1.0, .8]; p.handF = p.handB = 'flat'; p.nod = .05; }
        break;
      }
      // lying on the back on a bed (a.bed = mattress height above the floor). The body is rotated
      // so the chest faces the ceiling; the head rests on the pillow, one knee up.
      case 'lie': case 'liePhone': case 'lieSad': case 'sleep': case 'pillow': {
        p.lie = 1; p.sit = true; p.hipY = -(a.bed || 182) - 24; p.hipX = 0; p.bob = br * .8 * .4;
        p.legB = [.02, .04]; p.legF = [.3, .5]; p.lean = 0; p.nod = .32; p.tilt = 0;
        if (a.pose === 'liePhone') { p.nod = .34; p.legF = [.38, .66]; reach(p, 'F', 84 + br * .6, -138, L); reach(p, 'B', 80 + br * .6, -152, L); p.handF = p.handB = 'hold'; p.prop = 'phoneLie'; }
        else if (a.pose === 'sleep') { const sb = Math.sin(t * .95 + ph); p.armF = [-.06, .1]; p.handF = 'relax'; p.armB = [-.1, .08]; p.handB = 'relax'; p.legF = [.07, .12]; p.legB = [.02, .05]; p.nod = .3 + sb * .012; p.bob = sb * .9; }
        else if (a.pose === 'pillow') { p.armF = [2.75 + sn(t, 2.2, ph) * .08, 1.9]; p.handF = 'open'; p.armB = [.1, .25]; p.nod = .3; }
        else if (a.pose === 'lieSad') { p.armF = [.9, 2.1]; p.handF = 'relax'; p.armB = [.18, .2]; p.legF = [.1, .1]; p.nod = .2; p.tilt = .12; }
        else { p.armF = [.02, .38]; p.handF = 'relax'; p.armB = [-.04, .12]; p.handB = 'relax'; p.legF = [.16, .26]; } // hand resting on the stomach
        break;
      }
    }
    // talking: hands join in, depending on the person
    const g = L.gest == null ? .8 : L.gest;
    if (a.talking && g > 0 && !p.sit && ['stand', 'pocket', 'clasp', 'hips', 'shy'].includes(a.pose || 'stand')) {
      const n1 = (wob(t * 1.6, ph) + 1) / 2, n2 = (wob(t * 2.3, ph + 2) + 1) / 2;
      p.armF = [.25 + n1 * .45 * g, 1.1 + n2 * .55 * g]; p.handF = 'open';
      if (g > 1.1) { p.armB = [.1 + n2 * .3, .5 + n1 * .5]; p.handB = 'open'; }
      p.nod += Math.sin(t * 5.3 + ph) * .025 * g;
    } else if (a.talking && p.sit) { p.nod += Math.sin(t * 5.3 + ph) * .02; }
    if (a.poseFn) a.poseFn(p, t);
    return p;
  }

  /* blend from one pose into the next (sit up, stand up, turn to talk) instead of snapping */
  const RIGK = ['hipY', 'hipX', 'lean', 'bob', 'tilt', 'nod', 'lie'], RIGA = ['legB', 'legF', 'armB', 'armF'];
  function snap(p) { const q = Object.assign({}, p); RIGA.forEach(k => q[k] = p[k].slice()); return q; }
  function blend(a, p, t) {
    if (!a._rig || t < (a._lt || 0) - .5) { a._rig = snap(p); a._lt = t; a._pk = a.pose; a._from = null; return p; }
    const dt = U.clamp(t - a._lt, 0, .1); a._lt = t;
    if (a._pk !== a.pose) {
      const big = (a._rig.lie > .5) !== (p.lie > .5) || a._rig.sit !== p.sit;
      a._from = snap(a._rig); a._bw = 0; a._bd = big ? ((a._rig.lie > .5) !== (p.lie > .5) ? 1.5 : .95) : (a.pose === 'walk' || a._pk === 'walk' ? .22 : .38); a._pk = a.pose;
    }
    if (a._from) {
      a._bw += dt / a._bd;
      if (a._bw >= 1) a._from = null;
      else {
        const E2 = U.ease.inOut, bw = a._bw, f = a._from, q = Object.assign({}, p);
        const k = E2(bw);
        const rising = f.lie > .5 && p.lie <= .5, lying = f.lie <= .5 && p.lie > .5;
        // body (torso) and legs can move on their own schedule
        const kB = rising ? E2(U.clamp(bw / .65, 0, 1)) : lying ? E2(U.clamp((bw - .25) / .75, 0, 1)) : k;
        const kL = rising ? E2(U.clamp((bw - .45) / .55, 0, 1)) : lying ? E2(U.clamp(bw / .55, 0, 1)) : k;
        RIGK.forEach(n => q[n] = f[n] + (p[n] - f[n]) * kB);
        RIGA.forEach(n => {
          if ((rising || lying) && (n === 'legB' || n === 'legF')) {
            // the thighs stay flat on the mattress while the torso turns (undo the body's turn),
            // then the legs swing over the edge (or up onto the bed)
            const comp = (f.lie - q.lie) * Math.PI / 2;
            q[n] = [(f[n][0] + comp) + (p[n][0] - (f[n][0] + comp)) * kL, f[n][1] + (p[n][1] - f[n][1]) * kL];
          } else { const kk = n === 'legB' || n === 'legF' ? kL : kB; q[n] = [f[n][0] + (p[n][0] - f[n][0]) * kk, f[n][1] + (p[n][1] - f[n][1]) * kk]; }
        });
        // getting up off a chair (or sitting down): weight forward over the feet, then up
        if (!rising && !lying && f.sit !== p.sit && f.lie < .5 && p.lie < .5) { const bump = Math.sin(Math.PI * k); q.lean += bump * .3; q.nod += bump * .12; q.armF = [q.armF[0] + bump * .35, q.armF[1]]; }
        if (k < .5) { q.handF = f.handF; q.handB = f.handB; q.sit = f.sit; q.prop = f.prop; q.armFBehind = f.armFBehind; }
        p = q;
      }
    }
    a._rig = snap(p);
    return p;
  }

  /* ---------------- line-art helpers (anime / cel style) ---------------- */
  const LW = 2.6;
  function inkOf(col) { return shade(col, -.68); }
  function outline(c, col, w) { c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = w || LW; c.stroke(); }
  // tapered capsule from (x1,y1) width w1 to (x2,y2) width w2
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
  // limb outline with muscle contours: bb bulges the back side, bf the front, peaking at 'at' (0..1 along the limb)
  function musclePath(c, x1, y1, x2, y2, w1, w2, m) {
    if (!m) return capsulePath(c, x1, y1, x2, y2, w1, w2);
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, a = Math.atan2(ny, nx);
    const side = (sg, bulge, at) => { const wm = (w1 + (w2 - w1) * at) / 2 + bulge, mx = x1 + dx * at + sg * nx * wm, my = y1 + dy * at + sg * ny * wm, ax = x1 + sg * nx * w1 / 2, ay = y1 + sg * ny * w1 / 2, bx = x2 + sg * nx * w2 / 2, by = y2 + sg * ny * w2 / 2; return [ax, ay, 2 * mx - (ax + bx) / 2, 2 * my - (ay + by) / 2, bx, by]; };
    const B = side(1, m.bb || 0, m.ab || .4), F = side(-1, m.bf || 0, m.af || .45);
    c.beginPath();
    c.moveTo(B[0], B[1]); c.quadraticCurveTo(B[2], B[3], B[4], B[5]);
    c.arc(x2, y2, w2 / 2, a, a + Math.PI, true);
    c.quadraticCurveTo(F[2], F[3], F[0], F[1]);
    if (m.open) return [nx, ny]; // leave the top open: a sleeve grows out of the shoulder seamlessly
    c.arc(x1, y1, w1 / 2, a + Math.PI, a, true);
    c.closePath();
    return [nx, ny];
  }
  // cel shading for a limb piece: shadow along the back edge, soft rim light along the front
  let LOD = 0; // 1 = background extra: skip the fine shading nobody can see at that size
  function softForm(c, x1, y1, x2, y2, w1, w2, nx, ny) {
    if (LOD) return;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, W = Math.max(w1, w2) * .62;
    const g = c.createLinearGradient(mx - nx * W, my - ny * W, mx + nx * W, my + ny * W);
    g.addColorStop(0, 'rgba(255,250,240,0.13)'); g.addColorStop(.38, 'rgba(255,250,240,0)'); g.addColorStop(.6, 'rgba(0,0,10,0)'); g.addColorStop(1, 'rgba(0,0,10,0.14)');
    c.fillStyle = g; c.fillRect(Math.min(x1, x2) - W * 2, Math.min(y1, y2) - W * 2, Math.abs(x2 - x1) + W * 4, Math.abs(y2 - y1) + W * 4);
  }
  function limbShade(c, x1, y1, x2, y2, w1, w2, col, back, nx, ny) {
    softForm(c, x1, y1, x2, y2, w1, w2, nx, ny);
    const sd = shade(col, back ? -.3 : -.2), k = .12;
    c.fillStyle = sd; c.beginPath();
    c.moveTo(x1 + nx * w1 * k, y1 + ny * w1 * k); c.lineTo(x2 + nx * w2 * k, y2 + ny * w2 * k);
    c.lineTo(x2 + nx * w2 * 2, y2 + ny * w2 * 2); c.lineTo(x1 + nx * w1 * 2, y1 + ny * w1 * 2); c.closePath(); c.fill();
    c.strokeStyle = rgba(shade(col, .35), .45); c.lineWidth = 2.2; c.beginPath();
    c.moveTo(x1 - nx * (w1 / 2 - 2.4), y1 - ny * (w1 / 2 - 2.4)); c.lineTo(x2 - nx * (w2 / 2 - 2.4), y2 - ny * (w2 / 2 - 2.4)); c.stroke();
  }
  // two limb pieces (upper + lower) drawn as one shape: one outline around the union, no seam at the joint
  function limbU(c, parts, back) {
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const q of parts) { musclePath(c, q[0], q[1], q[2], q[3], q[4], q[5], q[7]); c.strokeStyle = inkOf(q[6]); c.lineWidth = 2.3 * 2; c.stroke(); }
    for (const q of parts) {
      const [nx, ny] = musclePath(c, q[0], q[1], q[2], q[3], q[4], q[5], q[7]); c.fillStyle = q[6]; c.fill();
      c.save(); c.clip(); limbShade(c, q[0], q[1], q[2], q[3], q[4], q[5], q[6], back, nx, ny); c.restore();
    }
  }
  // filled limb with a cel shadow on the back side and a rim light on the front
  function limb2(c, x1, y1, x2, y2, w1, w2, col, back, m) {
    if (m) { const [nx, ny] = musclePath(c, x1, y1, x2, y2, w1, w2, Object.assign({}, m, { open: false })); c.fillStyle = col; c.fill(); c.save(); c.clip(); limbShade(c, x1, y1, x2, y2, w1, w2, col, back, nx, ny); c.restore(); musclePath(c, x1, y1, x2, y2, w1, w2, m); outline(c, inkOf(col), 2.3); return; }
    const [nx, ny] = capsulePath(c, x1, y1, x2, y2, w1, w2);
    c.fillStyle = col; c.fill();
    c.save(); c.clip();
    const sd = shade(col, back ? -.3 : -.2), k = .12;
    c.fillStyle = sd; c.beginPath();
    c.moveTo(x1 + nx * w1 * k, y1 + ny * w1 * k); c.lineTo(x2 + nx * w2 * k, y2 + ny * w2 * k);
    c.lineTo(x2 + nx * w2 * 2, y2 + ny * w2 * 2); c.lineTo(x1 + nx * w1 * 2, y1 + ny * w1 * 2); c.closePath(); c.fill();
    c.strokeStyle = rgba(shade(col, .35), .5); c.lineWidth = 2.2; c.beginPath();
    c.moveTo(x1 - nx * (w1 / 2 - 2), y1 - ny * (w1 / 2 - 2)); c.lineTo(x2 - nx * (w2 / 2 - 2), y2 - ny * (w2 / 2 - 2)); c.stroke();
    softForm(c, x1, y1, x2, y2, w1, w2, nx, ny);
    c.restore();
    capsulePath(c, x1, y1, x2, y2, w1, w2); outline(c, inkOf(col), 2.3);
  }
  function seg(x, y, ang, len) { return [x + Math.sin(ang) * len, y + Math.cos(ang) * len]; }

  /* ---------------- legs ---------------- */
  const THIGH = 102, SHIN = 100, UPARM = 77, FOREARM = 68;
  function drawLeg(c, L, hx, hy, leg, back, sitting) {
    const thighA = leg[0], shinA = leg[0] - leg[1], lf = sitting ? 1 : (L.legs || 1);
    const [kx, ky] = seg(hx, hy, thighA, THIGH * lf), [fx, fy] = seg(kx, ky, shinA, SHIN * lf);
    const dk = back ? -.14 : 0, w = L.w || 1, lw = Math.pow(w, .7);
    const pantsC = shade(L.bottomC || '#333', dk), skin = shade(L.skin, dk);
    const bt = L.bottom;
    const pants = bt === 'pants' || bt === 'baggy' || bt === 'joggers', baggy = bt === 'baggy', jog = bt === 'joggers';
    const thighC = (pants || bt === 'shorts') ? pantsC : (bt === 'skirtLong' ? shade(L.bottomC, dk) : skin);
    const shinC = pants ? pantsC : skin;
    const tw = (baggy ? 40 : pants ? 31 : 26) * lw, kw = (baggy ? 36 : jog ? 26 : pants ? 24 : 18) * lw, aw = (baggy ? 35 : jog ? 17 : pants ? 21 : 12.5) * lw;
    const fm = L.fem ? .7 : 1;
    limbU(c, [
      [hx, hy, kx, ky, tw, kw, thighC, { bf: 2.6 * fm * lw, af: .38, bb: (L.fem ? 2.4 : 1.6) * lw, ab: .3 }],
      [kx, ky, fx, fy, kw, aw, shinC, pants ? { bf: .4, af: .5, bb: 1.4 * lw, ab: .3 } : { bf: .8, af: .3, bb: 4.2 * fm * lw, ab: .28 }],
    ], back);
    if (bt === 'shorts') limb2(c, hx, hy, hx + (kx - hx) * .72, hy + (ky - hy) * .72, tw + 4, kw + 6, pantsC, back);
    if (jog) limb2(c, kx + (fx - kx) * .86, ky + (fy - ky) * .86, fx, fy - 6, 19 * lw, 18 * lw, shade(pantsC, -.12), back);
    if (baggy) { c.strokeStyle = rgba(inkOf(pantsC), .4); c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const yy = ky + (fy - ky) * (.62 + i * .12); c.beginPath(); c.moveTo(fx - 16, yy); c.quadraticCurveTo(fx - 2, yy + 5, fx + 14, yy - 1); c.stroke(); } }
    if (pants) { c.strokeStyle = rgba(inkOf(pantsC), .45); c.lineWidth = 1.6; c.beginPath(); c.moveTo(kx - 6, ky - 4); c.quadraticCurveTo(kx, ky + 4, kx + 7, ky - 2); c.stroke(); }
    if (!pants) { c.strokeStyle = rgba(shade(L.skin, -.4), .45); c.lineWidth = 1.4; c.beginPath(); c.arc(kx + 3, ky, 5, -.6, .9); c.stroke(); } // knee
    if (L.socks) { const sx = kx + (fx - kx) * .5, sy = ky + (fy - ky) * .5; limb2(c, sx, sy, fx, fy, 14.5 * lw, 13.5 * lw, shade('#f4f4f4', dk), back); }
    // foot / shoe, angled with the shin but kept flat on the floor when standing
    c.save(); c.translate(fx, fy); if (sitting) c.rotate(-(shinA) * .25);
    if (L.shoe === 'slippers') {
      c.beginPath(); c.ellipse(10, 4, 22, 5, 0, 0, TAU); c.fillStyle = shade('#3d78c9', dk); c.fill(); outline(c, inkOf('#3d78c9'), 2);
      c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(2, -13, 22, -4); c.quadraticCurveTo(30, -1, 28, 2); c.lineTo(-8, 2); c.closePath(); c.fillStyle = skin; c.fill(); outline(c, inkOf(L.skin), 2);
      c.strokeStyle = shade('#3d78c9', -.2 + dk); c.lineWidth = 3; c.beginPath(); c.moveTo(4, -6); c.lineTo(12, 1); c.stroke();
    } else {
      const sc = shade(L.shoe || '#151515', dk), dark = sc === '#151515' || sc === '#111111';
      c.beginPath(); c.moveTo(-10, -13); c.quadraticCurveTo(-13, 4, -6, 5); c.lineTo(28, 5); c.quadraticCurveTo(35, 4, 33, -3); c.quadraticCurveTo(27, -11, 8, -14); c.closePath();
      c.fillStyle = sc; c.fill(); outline(c, inkOf(dark ? '#333' : sc), 2.2);
      c.fillStyle = rgba('#ffffff', dark ? .16 : .3); c.beginPath(); c.ellipse(16, -7, 9, 2.5, -.1, 0, TAU); c.fill();
      c.fillStyle = dark ? '#3a3a3a' : shade(sc, -.35); c.fillRect(-9, 1.5, 41, 3.5); // sole
    }
    c.restore();
    return [fx, fy];
  }

  /* ---------------- hands ----------------
     Local frame: wrist at the origin, the hand continues along +y, the thumb side is +x. */
  /* Hands in profile. Each hand is ONE silhouette (palm + fingers + thumb), stroked thick and then filled,
     so only its outer edge is inked; finger gaps, knuckles and the thumb's inner edge are thin lines on top.
     Local frame: origin at the wrist, +y down the forearm, +x toward the side he faces (thumb side). */
  function handPaths(kind, k) {
    const all = new Path2D(), ln = new Path2D(), th = new Path2D();
    const W = 7.4 * k, P = 14.5 * k;            // half palm width, palm length (wrist -> knuckles)
    const cap = (x0, y0, ang, len, w0, w1) => { // a tapered finger/thumb with a round tip
      const ux = Math.sin(ang), uy = Math.cos(ang), nx = uy, ny = -ux, ex = x0 + ux * len, ey = y0 + uy * len;
      all.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); all.lineTo(ex + nx * w1 / 2, ey + ny * w1 / 2);
      all.arc(ex, ey, w1 / 2, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI); all.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); all.closePath();
      return [ex, ey];
    };
    const thumbLine = (x0, y0, x1, y1) => { th.moveTo(x0, y0); th.quadraticCurveTo((x0 + x1) / 2 - 1.5 * k, (y0 + y1) / 2, x1, y1); };
    if (kind === 'open') { // a wave / reaching: fingers apart a little, thumb out
      all.moveTo(-W + 1, 0); all.quadraticCurveTo(-W - 1.5, P * .55, -W + .5, P + 1); all.lineTo(W - .5, P + 1); all.quadraticCurveTo(W + 1.5, P * .5, W - 1, 0); all.closePath();
      [[-.22, 13], [-.07, 16], [.08, 15.5], [.23, 12.5]].forEach(([a, l], i) => cap(-W + 2.3 + i * (2 * W - 4.6) / 3, P - 1, a, l * k, 4.8 * k, 4.2 * k));
      cap(W - 1.5, 5 * k, .95, 11 * k, 5.4 * k, 4.6 * k); thumbLine(W - 2, 5 * k, W - 3, 10 * k);
    } else if (kind === 'point') {
      all.moveTo(-W, 0); all.quadraticCurveTo(-W - 2, P * .8, -W + 2, P + 5 * k); all.quadraticCurveTo(0, P + 8.5 * k, W, P + 2 * k); all.quadraticCurveTo(W + 2, P * .5, W - 1, 0); all.closePath();
      cap(W - 3 * k, P - 1, .1, 17 * k, 4.8 * k, 4.2 * k);
      cap(W - 1, 5 * k, .55, 9 * k, 5.2 * k, 4.6 * k); thumbLine(W - 2, 6 * k, W - 1, 11 * k);
      ln.moveTo(-W + 3, P + 1); ln.lineTo(W - 6 * k, P + 3 * k);
    } else if (kind === 'fist' || kind === 'hip' || kind === 'hold') {
      all.moveTo(-W, 0); all.quadraticCurveTo(-W - 2.5, P * .7, -W + 1, P + 4 * k); all.quadraticCurveTo(0, P + 9.5 * k, W + 1, P + 3 * k); all.quadraticCurveTo(W + 3, P * .5, W - 1, 0); all.closePath();
      for (let i = 1; i < 4; i++) { const x = -W + i * (2 * W) / 4; ln.moveTo(x, P - .5); ln.quadraticCurveTo(x + 1.5, P + 3 * k, x + 1, P + 6 * k); }
      thumbLine(W - 1, 4 * k, W - 5 * k, P + 2 * k); th.moveTo(W - 5 * k, P + 2 * k); th.quadraticCurveTo(W - 7 * k, P + 1.5 * k, W - 6 * k, P * .7);
    } else if (kind === 'flat') { // lying flat (table, belly): fingers straight and together, thumb tucked along the side
      all.moveTo(-W + 1, 0); all.quadraticCurveTo(-W - 1, P * .6, -W + .5, P); all.lineTo(-W + 1.2, P + 12 * k);
      all.quadraticCurveTo(-W + 2, P + 16.5 * k, 0, P + 17 * k); all.quadraticCurveTo(W - 1, P + 16.5 * k, W - .8, P + 11 * k); all.lineTo(W - .5, P); all.quadraticCurveTo(W + 1, P * .5, W - 1, 0); all.closePath();
      cap(W - 1.2, 3.5 * k, .2, 11.5 * k, 5.4 * k, 4.6 * k); thumbLine(W - 2.6, 4 * k, W - 1.2, 13 * k);
      for (let i = 1; i < 4; i++) { const x = -W + i * (2 * W) / 4; ln.moveTo(x, P + 2 * k); ln.lineTo(x + .3, P + 14 * k); }
      ln.moveTo(-W + 1.5, P); ln.quadraticCurveTo(0, P + 1.5 * k, W - 1.5, P - .5);
    } else { // relax: the fingers fall together and curl a little forward, the thumb rests in front of them
      all.moveTo(-W + 1, 0); all.quadraticCurveTo(-W - 1.5, P * .55, -W + .3, P);
      all.quadraticCurveTo(-W, P + 9 * k, -W + 3.6 * k, P + 13.5 * k); all.quadraticCurveTo(-W + 6.5 * k, P + 16.5 * k, W * .55, P + 13.5 * k);
      all.quadraticCurveTo(W + 1, P + 9.5 * k, W - .5, P + 4 * k); all.quadraticCurveTo(W + 1.5, P * .45, W - 1, 0); all.closePath();
      cap(W - 1.4, 3.5 * k, .3, 12 * k, 5.4 * k, 4.6 * k); thumbLine(W - 2.6, 4 * k, W - .2, 13 * k);
      for (let i = 1; i < 4; i++) { const x = -W + i * (2 * W) / 4; ln.moveTo(x, P + 1.5 * k); ln.quadraticCurveTo(x + .8 * k, P + 7 * k, x + 2.4 * k, P + 11 * k); }
      ln.moveTo(-W + 1.5, P - .5); ln.quadraticCurveTo(0, P + 1.2 * k, W - 2, P - 1);
    }
    return { all, ln, th };
  }
  const HANDC = {};
  function drawHand(c, L, hx, hy, foA, kind, dk) {
    if (kind === 'hidden' || kind === 'pocket') return;
    const k = (L.fem ? 1.08 : 1.24) * Math.pow(L.w || 1, .35), key = kind + k.toFixed(2);
    const H = HANDC[key] || (HANDC[key] = handPaths(kind, k));
    const skin = shade(L.skin, dk), ink = inkOf(L.skin);
    c.save(); c.translate(hx, hy); c.rotate(-foA);
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = ink; c.lineWidth = 3.4; c.stroke(H.all);   // outer edge only: the fill covers the inner strokes
    c.fillStyle = skin; c.fill(H.all, 'nonzero');
    c.save(); c.clip(H.all, 'nonzero');
    const g = c.createLinearGradient(-10 * k, 0, 10 * k, 0); g.addColorStop(0, rgba(shade(L.skin, -.3), .4)); g.addColorStop(.6, rgba(L.skin, 0)); g.addColorStop(1, rgba(shade(L.skin, .2), .25));
    c.fillStyle = g; c.fillRect(-20 * k, -2, 40 * k, 40 * k);
    c.restore();
    c.strokeStyle = rgba(ink, .5); c.lineWidth = 1.15; c.stroke(H.ln);
    c.strokeStyle = rgba(ink, .8); c.lineWidth = 1.4; c.stroke(H.th);
    c.restore();
  }
  function drawWristThing(c, ex, ey, hx, hy, col, w, kind) {
    const t = .88, x = ex + (hx - ex) * t, y = ey + (hy - ey) * t;
    if (kind === 'watch') { limb2(c, ex + (hx - ex) * .84, ey + (hy - ey) * .84, x, y, 12.5 * w, 12.5 * w, '#2b2b30', false); ell(c, (x + ex + (hx - ex) * .84) / 2, (y + ey + (hy - ey) * .84) / 2, 3.4, 3.4, '#cfd8e0'); }
    else limb2(c, ex + (hx - ex) * .8, ey + (hy - ey) * .8, x, y, 13 * w, 12.5 * w, col, false);
  }

  /* ---------------- arms ---------------- */
  function drawArm(c, L, sx, sy, arm, back, hand, p) {
    const upA = arm[0], foA = arm[0] + arm[1];
    const [ex, ey] = seg(sx, sy, upA, UPARM), [hx, hy] = seg(ex, ey, foA, FOREARM * ((back ? p.foreB : p.foreF) || 1));
    const dk = back ? -.14 : 0, sleeve = shade(L.topC || '#888', dk), skin = shade(L.skin, dk);
    const jacket = L.hoodie || L.cardigan || L.over || (L.top === 'hoodieP' ? L.topC : null);
    const longSleeve = L.top === 'blouseL' || !!jacket;
    const w = Math.pow(L.w || 1, 1.05) * (L.fem ? .9 : 1.06); // fuller arms; big builds get big arms
    const jc = jacket ? shade(jacket, dk) : sleeve;
    // upper arm + forearm as one shape (no seam at the elbow), then sleeves on top
    const fm = L.fem ? .65 : 1;
    const MU = { bf: 2.4 * fm * w, af: .42, bb: 2.2 * fm * w, ab: .35 }, MF = { bf: 2.2 * fm * w, af: .22, bb: 1.6 * fm * w, ab: .2 };
    const upC = jacket ? jc : (L.top === 'daster' ? skin : (longSleeve ? sleeve : skin));
    limbU(c, [
      [sx, sy, ex, ey, (jacket ? 23 : 18.5) * w, (jacket ? 19.5 : 15.5) * w, upC, jacket ? { bf: 1, af: .5, bb: 1, ab: .5 } : MU],
      [ex, ey, hx, hy, (jacket ? 18.5 : 14.8) * w, (jacket ? 15 : 10.6) * w, longSleeve ? jc : skin, jacket ? { bf: .6, af: .4, bb: .6, ab: .4 } : MF],
    ], back);
    if (!jacket && !longSleeve) { c.strokeStyle = rgba(inkOf(skin), .35); c.lineWidth = 1.3; c.beginPath(); c.arc(ex, ey, 4.5 * w, upA + 1.2, upA + 2.4); c.stroke(); } // elbow
    if (jacket) {
      const cx2 = ex + (hx - ex) * .84, cy2 = ey + (hy - ey) * .84; limb2(c, cx2, cy2, hx, hy, 15.5 * w, 14.5 * w, shade(jc, -.1), back);
      c.strokeStyle = rgba(inkOf(jc), .4); c.lineWidth = 1.4; c.beginPath(); c.moveTo(ex - 5, ey - 4); c.quadraticCurveTo(ex, ey + 5, ex + 6, ey - 3); c.stroke(); // elbow crease
    } else if (L.top === 'daster') {
      limb2(c, sx, sy, sx + (ex - sx) * .45, sy + (ey - sy) * .45, 27 * w, 26 * w, sleeve, back, { bf: 1.5, af: .5, bb: 1.5, ab: .5, open: !back });
    } else if (L.top === 'tank') {
      // bare shoulder: a little deltoid shading where the strap ends
      c.fillStyle = rgba(shade(L.skin, -.25), .35); c.beginPath(); c.ellipse(sx + 2, sy + 8, 9 * w, 13 * w, upA, 0, TAU); c.fill();
    } else {
      const ov = L.top === 'oversized', sl = ov ? .9 : .56, sw = ov ? 1.18 : 1;
      limb2(c, sx, sy, sx + (ex - sx) * sl, sy + (ey - sy) * sl, 19.5 * w * sw, 17.5 * w * sw, sleeve, back, { bf: 1.6, af: .5, bb: 1.2, ab: .45, open: !back });
      if (L.top === 'polo' || L.top === 'blouse') { const mx = sx + (ex - sx) * .58, my = sy + (ey - sy) * .58; c.strokeStyle = rgba(inkOf(sleeve), .35); c.lineWidth = 1.3; c.beginPath(); c.moveTo(mx - 9 * w, my - 3); c.lineTo(mx + 9 * w, my + 2); c.stroke(); }
    }
    // the top of the arm grows out of the shoulder: inside the torso's outline, hide the sleeve cap's
    // round top edge so it does not read as a ball stuck onto the body
    if (!back && p && p._torsoClip && upA > -.9 && upA < 1.2) {
      const capC = L.top === 'tank' ? skin : (jacket ? jc : (L.top === 'daster' ? sleeve : sleeve));
      const rr = (jacket ? 11.5 : L.top === 'tank' ? 9.25 : L.top === 'daster' ? 13.5 : 9.75) * w * (L.top === 'oversized' ? 1.18 : 1);
      c.save(); c.scale(1, TS); c.clip(p._torsoClip); c.scale(1, 1 / TS);
      c.strokeStyle = capC; c.lineWidth = 3.6; c.lineCap = 'round';
      c.beginPath(); c.arc(sx, sy, rr, upA + Math.PI * .5 + .25, upA + Math.PI * 1.5 - .25, false); c.stroke(); // the top of the cap (away from the hand)
      c.restore();
    }
    if (!back && L.band) drawWristThing(c, ex, ey, hx, hy, L.band, w);
    if (!back && L.bracelet) drawWristThing(c, ex, ey, hx, hy, L.bracelet, w * .9);
    if (back && L.watch) drawWristThing(c, ex, ey, hx, hy, null, w, 'watch');
    drawHand(c, L, hx, hy, foA, hand, dk);
    // a hand in the pocket disappears behind the pocket's edge
    if (hand === 'pocket' && L.bottom !== 'none' && L.top !== 'hoodieP') {
      const pc = shade(L.top === 'hoodieP' ? L.topC : (L.bottom === 'skirt' || L.bottom === 'skirtLong' || (jacket && L.hoodie) ? (L.hoodie || L.bottomC) : (L.bottomC || '#333')), dk);
      c.save(); c.translate(hx, hy); c.rotate(-foA * .4);
      c.beginPath(); c.moveTo(-11 * w, -4); c.quadraticCurveTo(0, -9, 11 * w, -6); c.lineTo(10 * w, 14); c.lineTo(-10 * w, 14); c.closePath();
      c.fillStyle = pc; c.fill();
      c.strokeStyle = inkOf(pc); c.lineWidth = 2; c.beginPath(); c.moveTo(-11 * w, -4); c.quadraticCurveTo(0, -9, 11 * w, -6); c.stroke();
      c.restore();
    }
    return [hx, hy, foA];
  }

  // the far forearm folded over the near one: it crosses the front of the chest and its fingers wrap
  // the near upper arm just under the sleeve
  function foldedOver(c, L, shF, p) {
    const w = Math.pow(L.w || 1, .8), ua = p.armF[0] - p.lean, ex = shF[0] + Math.sin(ua) * UPARM, ey = shF[1] + Math.cos(ua) * UPARM;
    const jacket = L.hoodie || L.cardigan || L.over || (L.top === 'hoodieP' ? L.topC : null), longS = L.top === 'blouseL' || !!jacket;
    const skin = shade(L.skin, -.06), fc = longS ? shade(jacket || L.topC, -.08) : skin, ink = inkOf(fc);
    const fy = ey - 17 * w, bx = shF[0] + Math.sin(ua) * (ey - shF[1] - 17 * w) / Math.cos(ua); // where it meets the near upper arm
    const x0 = 39 * w, x1 = bx + 9 * w, r0 = (longS ? 9 : 6.6) * w, r1 = (longS ? 8.4 : 6) * w;
    // the forearm, from the front of the chest back to the near arm
    c.save(); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x0, fy - r0); c.quadraticCurveTo((x0 + x1) / 2, fy - r0 - 1.5, x1, fy - r1); c.lineTo(x1, fy + r1); c.quadraticCurveTo((x0 + x1) / 2, fy + r0 + 1, x0, fy + r0); c.arc(x0, fy, r0, Math.PI / 2, -Math.PI / 2, true); c.closePath();
    c.fillStyle = fc; c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke();
    c.fillStyle = rgba(shade(fc, -.3), .35); c.fillRect(x1, fy + r1 * .2, x0 - x1, r1 * .8);
    if (longS) { c.strokeStyle = rgba(inkOf(fc), .45); c.lineWidth = 1.3; c.beginPath(); c.moveTo(x1 + 7, fy - r1); c.lineTo(x1 + 5, fy + r1); c.stroke(); }
    // the back of the hand and four fingers over the near upper arm (pointing back)
    const hs = (L.fem ? 1 : 1.12) * Math.pow(L.w || 1, .3), sk = L.skin, sink = inkOf(sk), hx = x1 + 2, hy = fy - 1;
    c.beginPath(); c.ellipse(hx + 1, hy, 7 * hs, 9.5 * hs, .1, 0, TAU); c.fillStyle = sk; c.fill(); c.strokeStyle = sink; c.lineWidth = 1.8; c.stroke();
    for (let i = 0; i < 4; i++) {
      const y = hy - 7.5 * hs + i * 4.8 * hs, l = (i === 0 || i === 3 ? 9 : 11) * hs;
      c.beginPath(); c.moveTo(hx, y - 2.2 * hs); c.lineTo(hx - l, y - 2 * hs); c.arc(hx - l, y, 2.2 * hs, -Math.PI / 2, Math.PI / 2, true); c.lineTo(hx, y + 2.2 * hs);
      c.fillStyle = sk; c.fill(); c.strokeStyle = sink; c.lineWidth = 1.4; c.stroke();
    }
    c.fillStyle = sk; c.beginPath(); c.ellipse(hx + 1.5, hy, 5 * hs, 8.5 * hs, .1, 0, TAU); c.fill();
    c.strokeStyle = rgba(sink, .4); c.lineWidth = 1; c.beginPath(); c.moveTo(hx + 3, hy - 6); c.quadraticCurveTo(hx + 5, hy, hx + 3, hy + 6); c.stroke();
    c.restore();
  }

  /* ---------------- torso ---------------- */
  const LOOSE = { hoodieP: 1, oversized: 1, tank: 1 };
  function torsoPath(c, w, top, p, L, tankCut) {
    const big = top === 'oversized' ? 1.16 : top === 'hoodieP' ? 1.08 : 1;
    const waist = (top === 'daster' ? 34 : 22) * w * big, sh = 30 * w * (top === 'oversized' ? 1.12 : big);
    const hem = top === 'daster' ? (p.sit ? 30 : 108) : top === 'hoodieP' ? 22 : top === 'oversized' ? 44 : top === 'tank' ? 26 : (L.untuck ? 34 : 14);
    c.beginPath(); c.moveTo(-waist - 3, hem);
    if (tankCut) { // sando: deep armholes, thin straps, a scooped neck
      c.quadraticCurveTo(-waist - 6, -70, -sh + 4, -104); c.quadraticCurveTo(-sh + 14, -112, -16, -152); c.lineTo(-7, -152); c.quadraticCurveTo(2, -126, 12, -152); c.lineTo(20, -152); c.quadraticCurveTo(sh - 8, -112, sh - 1, -102); c.quadraticCurveTo(waist + 4, -70, waist + 5, hem);
    } else { c.quadraticCurveTo(-waist - 6, -70, -sh, -128); c.quadraticCurveTo(-sh + 1, -150, -12, -154); c.lineTo(16, -154); c.quadraticCurveTo(sh + 4, -150, sh + 3, -126); if (L.belly) { const bl = L.belly; c.bezierCurveTo(sh + 6, -92, waist + 8 + bl * 20, -40, waist + 5 + bl * 8, hem); } else c.quadraticCurveTo(waist + 4, -70, waist + 5, hem); }
    if ((L.untuck || LOOSE[top]) && top !== 'daster') c.quadraticCurveTo(4, hem + 4, -waist - 3, hem);
    c.closePath();
    return { waist, sh, hem };
  }
  // the hoodie's front pocket (also redrawn over a forearm whose hand is tucked inside it)
  function kangaroo(c, L) {
    const col = L.topC || '#888', w = L.w || 1;
    c.beginPath(); c.moveTo(-12, -40); c.lineTo(22, -40); c.quadraticCurveTo(28, -18, 33 * w, 8); c.lineTo(-18, 8); c.quadraticCurveTo(-18, -18, -12, -40); c.closePath();
    c.fillStyle = shade(col, -.04); c.fill(); c.strokeStyle = rgba(inkOf(col), .7); c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = rgba(shade(col, .25), .35); c.beginPath(); c.moveTo(-10, -37); c.lineTo(20, -37); c.stroke();
    c.strokeStyle = rgba(shade(col, -.35), .45); c.lineWidth = 1.3; c.beginPath(); c.moveTo(18, -26); c.quadraticCurveTo(8, -14, 22, -2); c.stroke(); // the bulge of a hand inside
  }
  function drawTorso(c, L, a, p) {
    const w = L.w || 1, col = L.topC || '#888', top = L.top, light = col === '#f6f6f2' || col === '#f8f8f4' || col === '#f0f0ea' || col === '#f4f4f0' || col === '#fbf8f2';
    const ink = inkOf(light ? '#b8bcc4' : col), away = !!a.away, tank = top === 'tank';
    c.save();
    if (tank) { torsoPath(c, w, 'tee', p, L); c.fillStyle = L.skin; c.fill(); outline(c, inkOf(L.skin), 2.2); c.save(); torsoPath(c, w, 'tee', p, L); c.clip(); c.fillStyle = rgba(shade(L.skin, -.2), .5); c.fillRect(-60, -160, 46, 160); c.restore(); }
    if (L.underHem && !p.sit) { const b = torsoPath(c, w, top, p, L); c.save(); c.translate(0, 7); torsoPath(c, w, top, p, L); c.fillStyle = L.underHem; c.fill(); outline(c, inkOf('#c8c8c4'), 1.8); c.restore(); }
    const { waist, sh, hem } = torsoPath(c, w, top, p, L, tank);
    c.fillStyle = col; c.fill();
    c.save(); torsoPath(c, w, top, p, L, tank); c.clip();
    if (top === 'daster' && L.print) { for (let i = 0; i < 26; i++) { const px = -40 + (i * 37) % 80, py = -140 + (i * 53) % 250; ell(c, px, py, 6, 6, rgba(L.print, .6)); ell(c, px + 4, py + 4, 3, 3, rgba('#ffffff', .4)); } }
    // cel shadow (back side + under the arm) and fold lines
    c.fillStyle = shade(col, light ? -.1 : -.17); c.beginPath(); c.moveTo(-60, -160); c.lineTo(-8, -160); c.quadraticCurveTo(-20, -60, -6, 120); c.lineTo(-60, 120); c.closePath(); c.fill();
    c.strokeStyle = rgba(shade(col, -.35), .5); c.lineWidth = 1.7;
    c.beginPath(); c.moveTo(-14, -100); c.quadraticCurveTo(-4, -70, -10, -30); c.stroke();
    c.beginPath(); c.moveTo(18, -70); c.quadraticCurveTo(12, -40, 20, -10); c.stroke();
    c.beginPath(); c.moveTo(-6, hem - 14); c.quadraticCurveTo(6, hem - 22, 20, hem - 12); c.stroke();
    c.fillStyle = rgba(shade(col, .4), .35); c.fillRect(sh - 8, -150, 8, 150); // rim light
    if (!LOD) { const g = c.createLinearGradient(-sh, 0, sh, 0); g.addColorStop(0, 'rgba(0,0,10,0.12)'); g.addColorStop(.45, 'rgba(0,0,10,0)'); g.addColorStop(.75, 'rgba(255,250,240,0.10)'); g.addColorStop(1, 'rgba(255,250,240,0)');
      c.fillStyle = g; c.fillRect(-sh - 10, -170, sh * 2 + 20, hem + 190);
      const v = c.createLinearGradient(0, -160, 0, hem); v.addColorStop(0, 'rgba(255,250,240,0.08)'); v.addColorStop(.35, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,10,0.12)');
      c.fillStyle = v; c.fillRect(-sh - 10, -170, sh * 2 + 20, hem + 190); }
    if ((top === 'tee' || top === 'oversized') && L.print && !away) { A.rr(c, -2, top === 'oversized' ? -112 : -118, 30, 26, 6); c.fillStyle = rgba(L.print, .8); c.fill(); }
    if (tank && L.trim) { c.strokeStyle = L.trim; c.lineWidth = 3; c.beginPath(); c.moveTo(-waist - 3, hem - 3); c.lineTo(waist + 5, hem - 3); c.stroke(); if (!away) { c.font = 'bold 30px sans-serif'; c.fillStyle = L.trim; c.fillText('23', -6, -64); } }
    if (top === 'hoodieP') {
      c.fillStyle = shade(col, -.12); c.fillRect(-80, hem - 11, 170, 11); // ribbed waistband
      c.strokeStyle = rgba(shade(col, -.35), .5); c.lineWidth = 1; for (let x = -waist; x < waist + 6; x += 5) { c.beginPath(); c.moveTo(x, hem - 10); c.lineTo(x, hem); c.stroke(); }
      if (!away) kangaroo(c, L); else { c.strokeStyle = rgba(shade(col, -.3), .4); c.lineWidth = 1.4; c.beginPath(); c.moveTo(4, -146); c.lineTo(4, hem - 12); c.stroke(); }
    }
    if (L.stains) { ell(c, 10, -60, 10, 6, 'rgba(40,30,20,0.25)'); ell(c, -14, -90, 6, 4, 'rgba(40,30,20,0.2)'); }
    if (top === 'guard') { rect(c, 14, -126, 14, 16, '#d9b13a'); rect(c, -32 * w, -152, 22, 8, '#d9b13a'); line(c, 4, -150, 4, 0, 2, 'rgba(0,0,0,0.25)'); }
    if (L.apron) { c.fillStyle = L.apron; c.beginPath(); c.moveTo(-14, -112); c.lineTo(28, -112); c.lineTo(34, 40); c.lineTo(-18, 40); c.closePath(); c.fill(); outline(c, inkOf('#c8bca0'), 1.6); line(c, -14, -112, -4, -152, 3, L.apron); line(c, 28, -112, 18, -152, 3, L.apron); }
    c.restore();
    torsoPath(c, w, top, p, L); outline(c, ink, 2.4);
    if ((top === 'polo' || top === 'blouse' || top === 'blouseL') && !away) {
      const cc = shade(col, .04);
      c.beginPath(); c.moveTo(-12, -156); c.lineTo(4, -136); c.lineTo(-8, -128); c.lineTo(-20, -150); c.closePath(); c.fillStyle = cc; c.fill(); outline(c, ink, 1.8);
      c.beginPath(); c.moveTo(18, -156); c.lineTo(4, -136); c.lineTo(16, -128); c.lineTo(26, -150); c.closePath(); c.fillStyle = shade(col, -.06); c.fill(); outline(c, ink, 1.8);
      if (top === 'polo') { ell(c, 5, -118, 2.2, 2.2, '#bbb'); ell(c, 5, -100, 2.2, 2.2, '#bbb'); A.rr(c, 12, -112, 18, 20, 2); c.strokeStyle = rgba(ink, .6); c.lineWidth = 1.4; c.stroke(); ell(c, 21, -106, 5, 5, '#3a7d44'); ell(c, 21, -106, 2.5, 2.5, '#f2c933'); }
      if (top === 'blouse') { const bw = L.bow || '#2c4f8a'; c.beginPath(); c.moveTo(4, -138); c.lineTo(-10, -147); c.lineTo(-10, -128); c.closePath(); c.moveTo(4, -138); c.lineTo(18, -147); c.lineTo(18, -128); c.closePath(); c.fillStyle = bw; c.fill(); outline(c, inkOf(bw), 1.6); poly(c, [2, -136, -4, -110, 4, -114], bw); poly(c, [6, -136, 12, -110, 4, -114], shade(bw, -.1)); ell(c, 4, -138, 4, 4, shade(bw, -.25)); }
    }
    if ((top === 'tee' || top === 'oversized') && !away) { c.strokeStyle = ink; c.lineWidth = 2.2; c.beginPath(); c.arc(4, -157, 12, .25, Math.PI - .25); c.stroke(); }
    if (top === 'hoodieP') {
      // hood bunched behind the neck, the white collar of the shirt underneath, two drawstrings
      c.beginPath(); c.moveTo(-30, -146); c.quadraticCurveTo(-34, -178, 0, -176); c.quadraticCurveTo(26, -174, 24, -152); c.quadraticCurveTo(10, -162, 0, -160); c.quadraticCurveTo(-14, -160, -30, -146); c.closePath();
      c.fillStyle = shade(col, -.1); c.fill(); outline(c, ink, 2.2);
      c.strokeStyle = rgba(shade(col, -.45), .6); c.lineWidth = 1.5; c.beginPath(); c.moveTo(-22, -162); c.quadraticCurveTo(0, -172, 18, -160); c.stroke();
      if (!away) {
        const cc = L.collar || '#f2f2ef';
        c.beginPath(); c.moveTo(-8, -158); c.lineTo(4, -142); c.lineTo(-4, -136); c.lineTo(-14, -152); c.closePath(); c.fillStyle = cc; c.fill(); outline(c, '#9a9a96', 1.4);
        c.beginPath(); c.moveTo(16, -158); c.lineTo(4, -142); c.lineTo(13, -136); c.lineTo(22, -152); c.closePath(); c.fillStyle = shade(cc, -.06); c.fill(); outline(c, '#9a9a96', 1.4);
        c.strokeStyle = '#e9e9e6'; c.lineWidth = 2.4; c.lineCap = 'round';
        const sw = Math.sin((a.walkT || 0) * 7) * 2;
        c.beginPath(); c.moveTo(-2, -150); c.quadraticCurveTo(-4 + sw, -128, -3 + sw, -104); c.moveTo(12, -150); c.quadraticCurveTo(13 + sw, -130, 13 + sw, -110); c.stroke();
        ell(c, -3 + sw, -101, 2.2, 3.6, '#b9bdc2'); ell(c, 13 + sw, -107, 2.2, 3.6, '#b9bdc2');
      }
    }
    if (L.lace && !away) { // in profile: one strap from the side of the neck down the chest, the ID hanging at the front, turned almost edge-on
      const fx = sh + 1;
      c.strokeStyle = shade(L.lace, -.25); c.lineWidth = 3.2; c.beginPath(); c.moveTo(-4, -153); c.quadraticCurveTo(2, -150, 6, -153); c.stroke(); // over the far shoulder, mostly behind the collar
      c.strokeStyle = L.lace; c.lineWidth = 3.6; c.beginPath(); c.moveTo(8, -153); c.quadraticCurveTo(fx - 6, -132, fx - 2, -98); c.stroke();
      c.save(); c.translate(fx - 1, -97); c.rotate(.04);
      rect(c, -2, -1, 5, 6, '#9aa6b2'); // clip
      fillRR(c, -4, 4, 9, 30, 2, '#fafafa'); A.rr(c, -4, 4, 9, 30, 2); outline(c, '#8a96a4', 1.3);
      rect(c, -2, 9, 5, 9, '#b9c9d9'); rect(c, -4, 4, 9, 3, L.lace);
      c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-4, 4, 3, 30); // its far edge in shade
      c.restore(); }
    if (L.hoodie) drawJacket(c, L.hoodie, w, waist, sh, true);
    else if (L.cardigan) drawJacket(c, L.cardigan, w, waist, sh, false);
    else if (L.over) drawJacket(c, L.over, w, waist, sh, false, L.overPlaid);
    if (L.backpack) { // straps over the shoulders
      const bc = shade(L.backpack, -.05); c.lineCap = 'butt';
      c.strokeStyle = inkOf(bc); c.lineWidth = 10; c.beginPath(); c.moveTo(-16 * w, -154); c.quadraticCurveTo(away ? -20 : -4, -110, away ? -22 : -14 * w, -64); c.stroke();
      c.strokeStyle = bc; c.lineWidth = 7; c.stroke(); line(c, away ? -22 : -14 * w, -72, away ? -22 : -14 * w, -62, 4, '#8a8f99', 'butt');
    }
    if (p.bag) { c.strokeStyle = '#3b4252'; c.lineWidth = 7; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-18 * w, -150); c.quadraticCurveTo(-6, -110, -16 * w, -60); c.stroke(); c.strokeStyle = '#555e70'; c.lineWidth = 2; c.stroke(); }
    if (top !== 'daster' && L.bottom !== 'skirt' && !L.hoodie && !L.cardigan && !L.over && !L.untuck && !LOOSE[top]) { const bc = shade(L.bottomC || '#333', -.08); A.rr(c, -waist - 3, 6, waist * 2 + 9, 9, 2); c.fillStyle = bc; c.fill(); outline(c, inkOf(bc), 1.6); if (L.who === 'lance') { fillRR(c, 6, 6, 9, 9, 1.5, '#b9a26a'); } }
    c.restore();
  }
  // open zip-up hoodie (with hood) or a soft cardigan (buttons, no hood) worn over the uniform
  function drawJacket(c, hc, w, waist, sh, hood, plaid) {
    const ink = inkOf(hc), dk = shade(hc, -.18), hem = hood ? 30 : 22;
    const panel = (side) => {
      c.beginPath();
      if (side < 0) { c.moveTo(-waist - 7, hem); c.quadraticCurveTo(-waist - 10, -70, -sh - 5, -130); c.quadraticCurveTo(-sh - 2, -156, -12, -158); c.quadraticCurveTo(-8, -120, -4, -60); c.lineTo(-2, hem); }
      else { c.moveTo(14, hem); c.lineTo(15, -70); c.quadraticCurveTo(hood ? 16 : 12, -130, hood ? 20 : 16, -158); c.quadraticCurveTo(sh + 8, -154, sh + 7, -128); c.quadraticCurveTo(waist + 8, -70, waist + 9, hem); }
      c.closePath();
    };
    [-1, 1].forEach(sd => {
      panel(sd); c.fillStyle = sd < 0 ? dk : hc; c.fill();
      c.save(); panel(sd); c.clip();
      c.strokeStyle = rgba(shade(hc, -.4), .45); c.lineWidth = 1.6; c.beginPath(); c.moveTo(sd * 22, -96); c.quadraticCurveTo(sd * 26, -60, sd * 20, -24); c.stroke();
      if (plaid) { c.globalAlpha = .38; for (let i = -6; i < 7; i++) { line(c, i * 13, -170, i * 13, 40, 2.4, plaid, 'butt'); line(c, -80, -150 + i * 16, 80, -150 + i * 16, 2.4, plaid, 'butt'); } c.globalAlpha = 1; }
      if (sd > 0) { c.fillStyle = rgba(shade(hc, .35), .4); c.fillRect(sh, -150, 9, 180); }
      c.fillStyle = shade(hc, -.12); c.fillRect(-80, hem - 10, 160, 10);
      c.restore(); panel(sd); outline(c, ink, 2.2);
    });
    if (hood) {
      c.strokeStyle = '#9aa3ad'; c.lineWidth = 2; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(-3, -150); c.lineTo(-2, hem - 4); c.moveTo(14, -150); c.lineTo(14, hem - 4); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(-26, -150); c.quadraticCurveTo(-30, -176, 2, -174); c.quadraticCurveTo(28, -172, 26, -152); c.quadraticCurveTo(12, -160, 2, -158); c.quadraticCurveTo(-12, -160, -26, -150); c.closePath();
      c.fillStyle = shade(hc, -.08); c.fill(); outline(c, ink, 2.2);
      c.strokeStyle = rgba(shade(hc, -.45), .6); c.lineWidth = 1.5; c.beginPath(); c.moveTo(-18, -162); c.quadraticCurveTo(2, -170, 20, -160); c.stroke();
      c.strokeStyle = '#eef0f2'; c.lineWidth = 2.6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-6, -154); c.quadraticCurveTo(-9, -130, -7, -108); c.moveTo(18, -154); c.quadraticCurveTo(20, -132, 19, -114); c.stroke();
      ell(c, -7, -106, 2.6, 3.6, '#c9ced4'); ell(c, 19, -112, 2.6, 3.6, '#c9ced4');
    } else {
      for (let i = 0; i < 4; i++) { ell(c, 17, -128 + i * 30, 2.6, 2.6, shade(hc, -.35)); }
      c.strokeStyle = rgba(shade(hc, -.3), .5); c.lineWidth = 1.2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-waist - 4 + i * 4, hem - 9); c.lineTo(-waist - 4 + i * 4, hem); c.stroke(); }
    }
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

  /* ---------------- hair ----------------
     A hairstyle is a set of soft clumps: a skull mass plus locks that hang over the forehead, the
     temples and the back of the head. All clumps are stroked thick first and then filled on top,
     so only the OUTER silhouette keeps an ink line (like a clean illustration), and thin strand
     lines are added inside to separate the locks. Paths are built once per style and cached.
     Head-local frame: face toward +x, ear at (-14, 8), forehead from y≈-48 to the brows at y≈-13. */
  // a lock: rounded root (hidden in the hair mass) tapering to a soft tip
  function clump(p, rx, ry, tx, ty, w, bend) {
    // wound clockwise, like the skull mass, so overlapping clumps merge instead of cutting holes
    const dx = tx - rx, dy = ty - ry, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, b = bend || 0;
    const r = w / 2, mx = rx + dx * .52 + nx * b, my = ry + dy * .52 + ny * b;
    p.moveTo(rx - nx * r, ry - ny * r);
    p.quadraticCurveTo(mx - nx * r * .75, my - ny * r * .75, tx - ux * 1.5 - nx * 1.2, ty - uy * 1.5 - ny * 1.2);
    p.quadraticCurveTo(tx + ux * 1.2, ty + uy * 1.2, tx - ux * 1.5 + nx * 1.2, ty - uy * 1.5 + ny * 1.2);
    p.quadraticCurveTo(mx + nx * r * 1.05, my + ny * r * 1.05, rx + nx * r, ry + ny * r);
    p.arc(rx, ry, r, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
    p.closePath();
  }
  // the skull mass: crown, back of the head, and the hairline edge
  function mass(p, top, front, nape, side) {
    p.moveTo(-24, nape);
    p.bezierCurveTo(-56, nape - 6, -62, -40, -40, top + 12);
    p.bezierCurveTo(-24, top - 4, 18, top - 5, 36, top + 17);
    p.bezierCurveTo(46, top + 28, 47, front - 8, 42, front);
    p.quadraticCurveTo(26, front - 8, 12, front - 6);
    p.quadraticCurveTo(-1, side - 20, -4, side);
    p.quadraticCurveTo(-10, side + 6, -12, side + 2);
    p.quadraticCurveTo(-18, side - 6, -26, side - 2);
    p.closePath();
  }
  /* style: m = [top, hairline y at the front, nape y, sideburn y]
            l = locks [rootX, rootY, tipX, tipY, width, bend]; s = locks drawn after the face (in front of the ear) */
  const STYLES = {
    // Migs: soft textured fringe falling forward to the brows, short low-taper sides
    migs: { m: [-68, -36, 2, -10], taper: 1, l: [[-34, -46, -48, -20, 18, -3], [-22, -48, -34, -8, 16, -2], [-16, -42, -12, -24, 21, 2], [-3, -46, 3, -11, 21, 4], [12, -46, 17, -17, 19, 2], [22, -42, 33, -9, 18, 4], [32, -36, 42, -21, 12, 1], [-6, -60, 20, -64, 16, -4]] },
    // Migs (reference sheet): messy layered mop — spiky crown, pointed locks at the back, fringe falling to the eyes
    migsRef: { m: [-70, -36, 6, -6], taper: .25, l: [
      [-40, -54, -66, -50, 22, -6], [-30, -62, -50, -78, 22, 6], [-14, -66, -24, -84, 22, -6], [2, -66, 10, -82, 20, 6], [16, -62, 34, -70, 18, -4],
      [-44, -40, -66, -24, 21, -4], [-42, -26, -58, 2, 19, 3], [-34, -16, -42, 16, 15, -2],
      [-24, -50, -27, -16, 21, -4], [-12, -52, -7, -4, 21, 3], [2, -52, 10, 2, 19, -3], [14, -50, 23, -5, 18, 3], [25, -46, 36, -7, 15, -2], [34, -40, 44, -17, 12, 2]] },
    migsRefLong: { m: [-70, -34, 12, 2], taper: .15, l: [
      [-40, -54, -68, -48, 22, -6], [-30, -62, -52, -76, 22, 6], [-14, -66, -26, -82, 22, -6], [2, -66, 9, -80, 20, 6], [16, -62, 34, -68, 18, -4],
      [-44, -40, -68, -16, 22, -4], [-42, -24, -60, 12, 20, 3], [-34, -14, -45, 24, 16, -2],
      [-24, -50, -28, -10, 21, -4], [-12, -52, -8, 3, 21, 3], [2, -52, 9, 7, 19, -3], [14, -50, 23, 0, 18, 3], [25, -46, 36, -3, 15, -2], [34, -40, 45, -13, 12, 2]],
      s: [[-6, -26, -9, 16, 8, 2]] },
    // grown out over the quarantine: longer, heavier, covers the ears and the nape
    migsLong: { m: [-67, -34, 12, 2], taper: .3, l: [[-36, -40, -50, 4, 20, -4], [-26, -36, -36, 18, 18, -3], [-18, -38, -14, -6, 22, 2], [-6, -42, 2, -2, 23, 4], [8, -42, 18, 2, 22, 4], [20, -38, 32, -4, 19, 3], [30, -32, 42, -13, 14, 2]], s: [[-8, -26, -9, 10, 13, 2]] },
    // Caloy: short crew cut, clean hairline, a small front tuft
    crew: { m: [-60, -33, -2, -14], taper: 1, edge: true, l: [[22, -46, 40, -36, 14, -2], [-36, -42, -46, -26, 14, -2]] },
    // Bogs: blunt crop with a straight short fringe
    crop: { m: [-61, -32, 0, -12], taper: 1, l: [[-36, -44, -48, -22, 16, -2], [-12, -42, -8, -27, 22, 1], [2, -44, 8, -24, 22, 1], [16, -43, 23, -23, 21, 1], [29, -38, 38, -26, 15, 0]] },
    buzz: { m: [-57, -36, -2, -16], taper: 1, buzz: true, edge: true, l: [] },
    // Caloy (new): short spiky top pushed up under a sweatband, faded sides
    spikeUp: { m: [-62, -34, -2, -14], taper: 1, l: [[-40, -50, -60, -66, 15, -3], [-28, -56, -38, -84, 15, 3], [-12, -58, -12, -88, 15, -3], [4, -56, 14, -86, 14, 3], [18, -52, 32, -78, 13, -3], [30, -44, 48, -60, 11, 2], [36, -38, 50, -42, 9, 1]] },
    // Bogs (new): a soft mop of curls, round fringe over the forehead
    curly: { m: [-68, -30, 0, -6], taper: .5, curly: true, l: [
      [-44, -52, -58, -60, 24, 10], [-30, -62, -38, -76, 24, -10], [-12, -66, -13, -80, 24, 10], [6, -64, 13, -78, 23, -10], [22, -58, 33, -66, 21, 9],
      [-52, -38, -66, -34, 23, -10], [-50, -20, -63, -10, 21, 9], [-42, -6, -52, 6, 17, -7],
      [-14, -48, -12, -28, 20, 9], [2, -50, 5, -29, 20, -9], [18, -48, 23, -30, 19, 9], [32, -42, 38, -30, 16, -7]] },
  };
  STYLES.messy = STYLES.migs; STYLES.taper = STYLES.migs; STYLES.messyLong = STYLES.migsLong; STYLES.taperLong = STYLES.migsLong;
  STYLES.neat = STYLES.sidepart; STYLES.spiky = STYLES.crop; STYLES.short = STYLES.crew;
  const HAIRC = {};
  function hairOf(st) {
    if (HAIRC[st]) return HAIRC[st];
    const S = STYLES[st] || STYLES.crew;
    const all = new Path2D(), side = new Path2D(), lines = new Path2D();
    mass(all, ...S.m);
    S.l.forEach(l => clump(all, ...l));
    (S.s || []).forEach(l => clump(side, ...l));
    // strand lines: one along each lock, from its middle toward the tip
    S.l.concat(S.s || []).forEach(([rx, ry, tx, ty, w, b]) => { const k = .45, x0 = rx + (tx - rx) * k, y0 = ry + (ty - ry) * k; lines.moveTo(x0 + w * .12, y0); lines.quadraticCurveTo((x0 + tx) / 2 + (b || 0) * .4, (y0 + ty) / 2, tx - (tx - rx) * .08, ty - (ty - ry) * .08); });
    return (HAIRC[st] = Object.assign({}, S, { top: S.m[0], all, side, lines, hasSide: !!(S.s && S.s.length) }));
  }
  function hairBack(c, L, t) {
    const h = L.hair, st = L.hairS, ink = inkOf(h), dk = shade(h, -.16);
    c.save();
    const strands = (x0, y0, x1, y1, n, sw) => { c.strokeStyle = rgba(shade(h, -.4), .5); c.lineWidth = 1.4; for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(x0 + i * 7, y0); c.quadraticCurveTo(x0 + i * 7 - 6 + sw, (y0 + y1) / 2, x1 + i * 6 + sw, y1 - 6); c.stroke(); } };
    const hi = (x0, y0, x1, y1) => { c.strokeStyle = rgba(L.hairHi || shade(h, .35), .45); c.lineWidth = 2.2; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 - 4, (y0 + y1) / 2, x1, y1); c.stroke(); };
    const fillInk = () => { c.strokeStyle = ink; c.lineWidth = 4.4; c.lineJoin = 'round'; c.stroke(); c.fillStyle = dk; c.fill(); };
    if (st === 'long') {
      // one heavy fall of hair from the crown, over the back of the skull and down past the shoulders,
      // ending in soft layered points; the inner edge tucks in along the nape so it reads as one mass
      const sw = Math.sin(t * 1.3) * 2, len = 132;
      c.beginPath(); c.moveTo(-30, -62); c.bezierCurveTo(-58, -54, -66, -10, -64 + sw * .5, 40);
      c.quadraticCurveTo(-66 + sw, 92, -58 + sw, len - 4);
      c.quadraticCurveTo(-52 + sw, len + 8, -46 + sw, len - 6); c.quadraticCurveTo(-38 + sw, len + 10, -31 + sw, len - 3);
      c.quadraticCurveTo(-23 + sw, len + 6, -17 + sw, len - 12); c.quadraticCurveTo(-14 + sw, 80, -16, 46);
      c.quadraticCurveTo(-18, 22, -8, 10); c.lineTo(14, -40); c.closePath();
      fillInk();
      c.save(); c.clip();
      const g = c.createLinearGradient(-60, 0, -12, 0); g.addColorStop(0, rgba(shade(h, -.12), .9)); g.addColorStop(1, rgba(shade(h, -.3), .9));
      c.fillStyle = g; c.fillRect(-80, -70, 90, len + 90);
      c.restore();
      strands(-54, 0, -52, len, 5, sw); hi(-56, -10, -54, 80);
    }
    if (st === 'longTied') {
      const s2 = Math.sin(t * 2.2) * 3;
      c.beginPath(); c.moveTo(-40, 14); c.quadraticCurveTo(-64 + s2, 44, -54 + s2, 102); c.quadraticCurveTo(-46 + s2, 112, -34 + s2, 100); c.quadraticCurveTo(-36, 54, -26, 16); c.closePath();
      fillInk(); strands(-48, 30, -48 + s2, 98, 2, s2);
      c.beginPath(); c.ellipse(-36, 16, 6.5, 8.5, .3, 0, TAU); c.fillStyle = L.clip || '#e66'; c.fill(); outline(c, inkOf(L.clip || '#e66'), 1.6);
    }
    if (st === 'pony') {
      const sw = Math.sin(t * 2.6) * 5;
      c.beginPath(); c.moveTo(-40, -46); c.quadraticCurveTo(-90 + sw, -42, -80 + sw, 28); c.quadraticCurveTo(-76 + sw, 58, -62 + sw, 50); c.quadraticCurveTo(-68 + sw, 30, -60 + sw, 10); c.quadraticCurveTo(-54, -14, -34, -28); c.closePath();
      fillInk(); strands(-70, -26, -72 + sw, 44, 2, sw); hi(-64, -34, -72 + sw, 10);
      c.beginPath(); c.ellipse(-42, -40, 8, 10, .2, 0, TAU); c.fillStyle = L.scrunchie || '#fc3'; c.fill(); outline(c, inkOf(L.scrunchie || '#fc3'), 1.8);
      c.strokeStyle = rgba(shade(L.scrunchie || '#fc3', -.3), .7); c.lineWidth = 1.2; c.beginPath(); c.moveTo(-46, -48); c.lineTo(-40, -32); c.moveTo(-38, -49); c.lineTo(-44, -32); c.stroke();
    }
    if (st === 'bun') { c.beginPath(); c.ellipse(-42, -40, 19, 17, 0, 0, TAU); fillInk(); c.strokeStyle = rgba(shade(h, .25), .5); c.lineWidth = 2; c.beginPath(); c.arc(-42, -40, 10, 3.6, 5.4); c.stroke(); }
    if (st === 'bob' || st === 'bobTeacher') { c.beginPath(); c.moveTo(-46, -34); c.quadraticCurveTo(-66, 14, -50, 40); c.quadraticCurveTo(-28, 50, -4, 40); c.lineTo(6, -20); c.closePath(); fillInk(); strands(-42, -6, -40, 38, 4, 0); }
    c.restore();
  }
  function hairFront(c, L, t) {
    const h = L.hair, H = hairOf(L.hairS), ink = inkOf(h), hi = L.hairHi || shade(h, .38);
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    // silhouette: thick ink stroke under a flat fill = an outline on the outside only
    c.strokeStyle = ink; c.lineWidth = 4.6; c.stroke(H.all);
    c.fillStyle = h; c.fill(H.all);
    c.save(); c.clip(H.all);
    if (!LOD) { const g = c.createLinearGradient(0, H.top, 0, H.top + 150); g.addColorStop(0, rgba(shade(h, .22), .55)); g.addColorStop(.35, rgba(h, 0)); g.addColorStop(1, rgba(shade(h, -.3), .5));
      c.fillStyle = g; c.fillRect(-90, H.top - 10, 180, 220);
      c.strokeStyle = rgba(shade(h, .3), .16); c.lineWidth = .9;
      for (let i = 0; i < 14; i++) { const x = -44 + i * 7; c.beginPath(); c.moveTo(x - 6, H.top + 6 + (i % 3) * 4); c.quadraticCurveTo(x + 4, H.top + 30, x + 2 + (i % 2) * 4, H.top + 62 + (i % 4) * 6); c.stroke(); } }
    if (H.buzz) { c.fillStyle = rgba(L.skin, .3); c.fillRect(-70, -80, 140, 120); }
    // cel shadow toward the back and under the crown
    c.fillStyle = shade(h, -.14); c.beginPath(); c.moveTo(-64, -84); c.quadraticCurveTo(-24, -54, -18, 26); c.lineTo(-64, 26); c.closePath(); c.fill();
    c.fillStyle = rgba(shade(h, -.3), .35); c.beginPath(); c.ellipse(14, -22, 40, 9, 0, 0, TAU); c.fill();
    // low taper: the short sides fade into the skin above the ear
    if (H.taper) {
      const g = c.createLinearGradient(0, -24, 0, 6); g.addColorStop(0, rgba(L.skin, 0)); g.addColorStop(.6, rgba(shade(L.skin, -.4), .45 * H.taper)); g.addColorStop(1, rgba(shade(L.skin, -.05), .95 * H.taper));
      c.fillStyle = g; c.beginPath(); c.moveTo(-30, -24); c.lineTo(-6, -24); c.lineTo(-6, 26); c.lineTo(-30, 26); c.closePath(); c.fill();
    }
    // warm strand highlights + the angel ring
    c.strokeStyle = rgba(hi, .5); c.lineWidth = 2;
    for (let i = 0; i < 5; i++) { const x = -18 + i * 11; c.beginPath(); c.moveTo(x - 10, H.top + 12); c.quadraticCurveTo(x + 4, H.top + 22, x + 7, H.top + 34 + (i % 2) * 5); c.stroke(); }
    c.strokeStyle = rgba(hi, .45); c.lineWidth = 5;
    c.beginPath(); c.moveTo(-30, H.top + 20); c.quadraticCurveTo(-4, H.top + 8, 24, H.top + 14); c.stroke();
    c.restore();
    // lock separations
    c.strokeStyle = rgba(ink, .7); c.lineWidth = 1.5; c.stroke(H.lines);
    if (H.edge) { c.strokeStyle = rgba(ink, .45); c.lineWidth = 1.1; for (let i = 0; i < 6; i++) { const x = 12 + i * 5; c.beginPath(); c.moveTo(x, -50 + i); c.lineTo(x + 3, -38 + i * .6); c.stroke(); } }
    if (H.curly) { c.strokeStyle = rgba(shade(h, -.55), .7); c.lineWidth = 1.5;
      [[-40, -60], [-24, -72], [-6, -76], [12, -70], [26, -60], [-52, -40], [-50, -20], [-30, -46], [-10, -40], [8, -38], [24, -36], [-38, -26], [-56, 0]].forEach(([x, y], i) => { c.beginPath(); c.arc(x, y, 5.5, i % 2 ? .6 : 3.6, (i % 2 ? .6 : 3.6) + 3.6); c.stroke(); });
      c.strokeStyle = rgba(L.hairHi || shade(h, .38), .55); c.lineWidth = 1.6;
      [[-34, -66], [-14, -78], [6, -74], [-46, -50], [-20, -54]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 4, 3.8, 5.6); c.stroke(); }); }
    if (H.part) { c.strokeStyle = rgba(shade(h, -.5), .85); c.lineWidth = 2; c.beginPath(); c.moveTo(-16, H.top + 4); c.quadraticCurveTo(-8, H.top + 12, 4, H.top + 13); c.stroke(); }
    c.restore();
  }
  // locks that fall in front of the ear / onto the shoulder (drawn after the face)
  function hairSide(c, L, t) {
    const H = hairOf(L.hairS); if (!H.hasSide) return;
    const h = L.hair, ink = inkOf(h);
    c.save(); c.rotate(Math.sin(t * 1.4) * .012); c.lineJoin = 'round';
    c.strokeStyle = ink; c.lineWidth = 4; c.stroke(H.side); c.fillStyle = shade(h, -.02); c.fill(H.side);
    c.save(); c.clip(H.side); c.strokeStyle = rgba(L.hairHi || shade(h, .35), .45); c.lineWidth = 1.8; c.beginPath(); c.moveTo(-7, -20); c.quadraticCurveTo(-4, 20, -7, 60); c.stroke(); c.restore();
    c.restore();
    if ((L.hairS === 'long' || L.hairS === 'longTied' || L.hairS === 'bob') && L.clip) { c.save(); c.translate(24, -40); c.rotate(-.25); fillRR(c, -9, -3, 18, 6, 3, L.clip); A.rr(c, -9, -3, 18, 6, 3); outline(c, inkOf(L.clip), 1.5); c.restore(); }
  }
  // a sporty terry sweatband round the forehead, the knot of stripes at the back
  function headband(c, L) {
    const hb = L.headband, ink = inkOf(hb);
    c.save(); c.lineJoin = 'round';
    const p = new Path2D(); p.moveTo(-52, -40); p.quadraticCurveTo(-8, -60, 40, -46); p.lineTo(42, -33); p.quadraticCurveTo(-6, -47, -50, -27); p.closePath();
    c.fillStyle = hb; c.fill(p); c.strokeStyle = ink; c.lineWidth = 2.4; c.stroke(p);
    c.save(); c.clip(p); c.fillStyle = '#f4f1ea'; c.beginPath(); c.moveTo(-54, -35); c.quadraticCurveTo(-8, -54, 44, -41); c.lineTo(44, -38); c.quadraticCurveTo(-8, -51, -54, -32); c.closePath(); c.fill();
    c.strokeStyle = rgba(shade(hb, -.35), .45); c.lineWidth = 1; for (let x = -54; x < 40; x += 6) { c.beginPath(); c.moveTo(x, -60); c.lineTo(x + 2, -26); c.stroke(); } c.restore();
    c.restore();
  }
  // the hair's shadow falling on the forehead
  function hairShadow(c, L) {
    const H = hairOf(L.hairS);
    c.save(); c.translate(2, 6); c.fillStyle = rgba(shade(L.skin, -.38), .45); c.fill(H.all); c.restore();
  }

  function drawBackOfHead(c, L, t) {
    const skin = L.skin, h = L.hair, H = hairOf(L.hairS), ink = inkOf(h), fp = facePathOf(L.jaw || 'soft');
    c.fillStyle = shade(skin, -.08); c.fill(fp); c.strokeStyle = inkOf(skin); c.lineWidth = 2.4; c.stroke(fp);
    c.save(); c.translate(-14, 8); c.beginPath(); c.ellipse(0, 0, 7, 10.5, -.2, 0, TAU); c.fillStyle = skin; c.fill(); outline(c, inkOf(skin), 2); c.restore();
    if (L.mask) { c.strokeStyle = '#eee'; c.lineWidth = 2; c.beginPath(); c.moveTo(-18, 0); c.quadraticCurveTo(10, 6, 34, 16); c.stroke(); }
    // back of the skull covered in hair, down to the nape; long styles keep falling past it
    const back = new Path2D(); back.addPath(H.all);
    back.moveTo(-40, 14); back.bezierCurveTo(-58, -20, -44, H.top + 4, 2, H.top + 2); back.bezierCurveTo(44, H.top + 6, 50, -20, 40, 6); back.quadraticCurveTo(20, 22, -4, 22); back.quadraticCurveTo(-26, 24, -40, 14); back.closePath();
    c.lineJoin = 'round'; c.strokeStyle = ink; c.lineWidth = 4.6; c.stroke(back); c.fillStyle = h; c.fill(back);
    c.save(); c.clip(back);
    c.fillStyle = shade(h, -.16); c.beginPath(); c.ellipse(-24, 0, 36, 60, 0, 0, TAU); c.fill();
    c.strokeStyle = rgba(L.hairHi || shade(h, .38), .45); c.lineWidth = 4; c.beginPath(); c.moveTo(-24, H.top + 18); c.quadraticCurveTo(4, H.top + 6, 30, H.top + 16); c.stroke();
    c.strokeStyle = rgba(shade(h, -.45), .6); c.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) { const x = -34 + i * 11; c.beginPath(); c.moveTo(x + 4, H.top + 14); c.quadraticCurveTo(x - 2, -10, x + (i - 3) * 1.5, 16); c.stroke(); }
    c.restore();
    if (['pony', 'long', 'longTied', 'bun', 'bob', 'bobTeacher'].includes(L.hairS)) { c.save(); c.scale(-1, 1); c.translate(-10, 0); hairBack(c, L, t); c.restore(); }
    if (L.cap) { c.beginPath(); c.moveTo(-42, -22); c.quadraticCurveTo(-38, -60, 4, -58); c.quadraticCurveTo(40, -56, 42, -24); c.closePath(); c.fillStyle = L.cap; c.fill(); outline(c, inkOf(L.cap), 2.2); }
  }

  /* ---------------- face ---------------- */
  // cheek, jaw and chin control points per face shape
  const JAW = {
    v: [37, 13, 26, 35, 15, 50, 7, 50, -12, 41],          // Migs: slim, pointed chin
    square: [40, 17, 31, 37, 24, 48, 10, 49, -11, 46],    // Caloy: wide jaw, strong chin
    round: [42, 22, 32, 39, 22, 51, 6, 50, -18, 46],      // Bogs: full cheeks
    long: [36, 17, 27, 41, 17, 55, 7, 54, -12, 45],       // Lance: longer face
    heart: [38, 11, 26, 33, 13, 47, 8, 47, -12, 38],      // Trixie: wide cheekbones, small chin
    soft: [37, 18, 28, 34, 19, 46, 8, 45, -12, 40],       // Bea: soft and gentle
  };
  const FPC = {};
  function facePathOf(jaw) {
    if (FPC[jaw]) return FPC[jaw];
    const f = JAW[jaw] || JAW.soft, p = new Path2D();
    p.moveTo(-32, 18); p.quadraticCurveTo(-44, -46, 2, -48); p.quadraticCurveTo(40, -46, 37, -6); p.quadraticCurveTo(f[0], f[1], f[2], f[3]); p.quadraticCurveTo(f[4], f[5], f[6], f[7]); p.quadraticCurveTo(f[8], f[9], -32, 18); p.closePath();
    return (FPC[jaw] = p);
  }
  function drawHead(c, L, E, a, t) {
    const skin = L.skin, ink = inkOf(skin), fp = facePathOf(L.jaw || L.face), es = L.ear || 1;
    // ear
    c.save(); c.translate(-14, 8); c.scale(es, es);
    c.beginPath(); c.ellipse(0, 0, 7, 10.5, -.2, 0, TAU); c.fillStyle = skin; c.fill(); outline(c, ink, 2);
    c.beginPath(); c.ellipse(.5, 0, 3, 5.5, -.2, 0, TAU); c.fillStyle = shade(skin, -.22); c.fill();
    c.restore();
    // face
    c.fillStyle = skin; c.fill(fp);
    c.save(); c.clip(fp);
    c.fillStyle = shade(skin, -.15); c.beginPath(); c.moveTo(-50, -60); c.lineTo(-10, -60); c.quadraticCurveTo(-18, 10, -2, 56); c.lineTo(-50, 56); c.closePath(); c.fill();
    hairShadow(c, L);
    c.fillStyle = rgba(shade(skin, .25), .35); c.beginPath(); c.ellipse(24, 14, 12, 9, 0, 0, TAU); c.fill();
    if (L.fem || L.cheeks) { c.fillStyle = rgba('#f08a8a', L.cheeks ? .2 : .14); c.beginPath(); c.ellipse(6, 20, 10, 5.5, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(31, 19, 6, 4.5, 0, 0, TAU); c.fill(); }
    // chin / jaw shadow under the mouth
    c.fillStyle = rgba(shade(skin, -.3), .18); c.beginPath(); c.ellipse(16, 44, 14, 5, -.2, 0, TAU); c.fill();
    c.restore();
    c.strokeStyle = ink; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke(fp);
    if (L.cheeks) { c.strokeStyle = rgba(ink, .35); c.lineWidth = 1.3; c.beginPath(); c.arc(30, 24, 9, -.2, 1.1); c.stroke(); }
    drawFace(c, L, E, a, t);
  }
  // eye shapes: [height, width, resting lid, outer-corner lift]
  const EYES = { anime: [11.6, 8.3, .1, .5], sharp: [9.4, 7.4, .07, .6], round: [11.6, 8.1, 0, 0], sleepy: [10, 7.6, .34, 0], narrow: [8.4, 7.2, .14, .3], cat: [10.8, 7.8, 0, 1.8], big: [12.6, 8.4, 0, 0], soft: [11, 7.6, .12, 0] };
  function drawFace(c, L, E, a, t) {
    const skin = L.skin, ink = '#24150f', iris = L.eye || '#5a3420';
    const blink = a._blink > 0;
    let eyes = blink ? 'closed' : E.eyes;
    const look = (a.lookX || 0) + (a._gz || 0) * .9, ey = 4;
    const drawEye = (x, sx, near) => {
      c.save(); c.translate(x, ey); c.scale(sx, 1);
      const dir = near ? -1 : 1; // outer corner side
      switch (eyes) {
        case 'happy': c.strokeStyle = ink; c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath(); c.arc(0, 5, 7.5, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); break;
        case 'closed': case 'closedSad': c.strokeStyle = ink; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(0, -3, 7.5, Math.PI * .12, Math.PI * .88); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(dir * 7, 1); c.lineTo(dir * 10, 3); c.stroke(); break;
        default: {
          const ES = EYES[L.eyeS] || EYES.soft;
          let ry = ES[0], rx = ES[1], ox = look * 1.5 + 1.2, oy = 1, lid = ES[2], ir = 1, glint = 1, lift = ES[3], angry = 0;
          if (eyes === 'wide') { ry += 1.6; ir = .8; lid = 0; }
          if (eyes === 'shock') { ry += 2; ir = .58; lid = 0; glint = .5; }
          if (eyes === 'half') lid = Math.max(lid, .45);
          if (eyes === 'soft') lid = Math.max(lid, .22);
          if (eyes === 'down') { lid = Math.max(lid, .42); oy = 3; }
          if (eyes === 'drained') { lid = Math.max(lid, .52); oy = 2.5; glint = 0; }
          if (eyes === 'side') { ox = -2.4; oy = 2; lid = Math.max(lid, .16); }
          if (eyes === 'up') { ox = 2; oy = -2.6; }
          if (eyes === 'angry') { angry = 1; lid = Math.max(lid, .12); }
          if (E.dull) glint = 0;
          const top = -ry, oT = -ry + 1 - lift;  // outer-corner top lifts for cat eyes
          // eye white
          const shape = new Path2D();
          shape.moveTo(-rx, -2 - (dir < 0 ? lift * .5 : 0)); shape.quadraticCurveTo(-rx + 1, dir < 0 ? oT : top, 1, top); shape.quadraticCurveTo(rx + 1, dir > 0 ? oT : top + 1, rx + 1, -1 - (dir > 0 ? lift * .5 : 0));
          shape.quadraticCurveTo(rx, ry - 1, 0, ry); shape.quadraticCurveTo(-rx, ry - 1, -rx, -2); shape.closePath();
          c.fillStyle = '#fdfaf6'; c.fill(shape);
          c.save(); c.clip(shape);
          const g = c.createLinearGradient(0, -ry, 0, ry); g.addColorStop(0, shade(iris, -.55)); g.addColorStop(.55, iris); g.addColorStop(1, shade(iris, .45));
          c.beginPath(); c.ellipse(ox, oy, rx * .82 * ir, ry * .86 * ir, 0, 0, TAU); c.fillStyle = g; c.fill();
          c.beginPath(); c.ellipse(ox, oy - 1, rx * .38 * ir, ry * .42 * ir, 0, 0, TAU); c.fillStyle = '#140b08'; c.fill();
          c.fillStyle = rgba(shade(iris, .55), .35 * (glint ? 1 : .5)); c.beginPath(); c.ellipse(ox, oy + ry * .5, rx * .5, ry * .24, 0, 0, TAU); c.fill();
          if (glint) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ox - 2.6, oy - ry * .45, 2.9 * glint, 3.6 * glint, -.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(ox + 2.6, oy + 4.6, 1.3, 1.3, 0, 0, TAU); c.fill(); }
          c.fillStyle = rgba(shade(iris, -.6), .32); c.fillRect(-rx - 2, -ry - 2, rx * 2 + 4, ry * .45);
          if (E.watery || E.tears) { const sh = .75 + Math.sin(t * 3.1) * .15; c.strokeStyle = `rgba(255,255,255,${sh})`; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-rx * .75, ry * .5); c.quadraticCurveTo(0, ry * .9, rx * .75, ry * .45); c.stroke(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(ox + 3, oy + 2, 1.8, 1.8, 0, 0, TAU); c.fill(); }
          if (lid > 0) { c.fillStyle = skin; c.fillRect(-rx - 3, -ry - 3, rx * 2 + 6, (ry * 2 + 2) * lid + 1); }
          if (angry) { c.fillStyle = skin; c.beginPath(); c.moveTo(-dir * (rx + 3), -ry - 3); c.lineTo(-dir * (rx + 3), -ry + 7); c.lineTo(dir * (rx + 3), -ry - 2); c.closePath(); c.fill(); }
          c.restore();
          // upper lash line, outer flick, lower lash
          const ly = -ry + (ry * 2) * lid;
          c.strokeStyle = ink; c.lineWidth = 3.4; c.lineCap = 'round';
          c.beginPath();
          if (angry) { c.moveTo(-dir * (rx + 1), ly + 6); c.lineTo(dir * (rx + 2), ly + 1); }
          else { c.moveTo(-rx - 1, ly * .6 + (lid ? 2 : 1) - (dir < 0 ? lift : 0)); c.quadraticCurveTo(0, ly - 3, rx + 2, ly * .85 + 2 - (dir > 0 ? lift : 0)); }
          c.stroke();
          { const fx = dir * (rx + 1), fy = (dir < 0 ? ly * .6 : ly * .85) + (lid ? 2 : 1) - lift, k = L.fem ? 1.3 : .8;
            c.lineWidth = L.fem ? 2.6 : 2; c.beginPath(); c.moveTo(fx - dir * 3, fy - 1.5); c.quadraticCurveTo(fx + dir * 2 * k, fy - .5, fx + dir * (lift > 1 ? 7 : 4) * k, fy - (lift > 1 ? 4 : 2.5) * k); c.stroke();
            if (L.fem && near) { c.lineWidth = 1.6; c.beginPath(); c.moveTo(fx - dir * 4, fy - 3.5); c.quadraticCurveTo(fx, fy - 5, fx + dir * 3, fy - 7.5); c.stroke(); } }
          c.lineWidth = 1.4; c.strokeStyle = rgba(ink, .5); c.beginPath(); c.moveTo(-rx * .6, ry - 1); c.quadraticCurveTo(0, ry + 1.5, rx * .7, ry - 2); c.stroke();
          if ((L.eyeS === 'sharp' || L.eyeS === 'narrow') && near && !lid) { c.lineWidth = 1.1; c.strokeStyle = rgba(ink, .4); c.beginPath(); c.moveTo(-rx + 1, -ry - 1.5); c.quadraticCurveTo(0, -ry - 5, rx + 1, -ry + 1); c.stroke(); }
          if (eyes === 'soft' || eyes === 'happy') { c.lineWidth = 1.2; c.strokeStyle = rgba(ink, .3); c.beginPath(); c.moveTo(-rx * .5, ry + 3); c.quadraticCurveTo(0, ry + 1.5, rx * .6, ry + 2.5); c.stroke(); }
        }
      }
      if (E.bags) { c.strokeStyle = 'rgba(90,50,70,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 9, 6.5, .25, Math.PI - .25); c.stroke(); }
      c.restore();
    };
    drawEye(4, 1, true); drawEye(26, .72, false);
    // freckles, beauty mark, smile lines
    if (L.freckles) { c.fillStyle = rgba(shade(skin, -.4), .55); [[0, 17], [4, 20], [8, 16], [27, 17], [31, 20]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 1.1, 0, TAU); c.fill(); }); }
    if (L.mole) { c.fillStyle = '#3a2418'; c.beginPath(); c.arc(31, 16, 1.3, 0, TAU); c.fill(); }
    if (L.lines) { c.strokeStyle = rgba(shade(skin, -.4), .45); c.lineWidth = 1.2; c.beginPath(); c.moveTo(30, 24); c.quadraticCurveTo(33, 30, 31, 35); c.stroke(); c.beginPath(); c.arc(4, 12, 6, .5, Math.PI - .5); c.stroke(); }
    // blush (soft + hatch)
    const bl = (E.blush || 0) + (a.blush || 0);
    if (bl > 0) { ell(c, 3, 19, 9, 4.5, `rgba(240,110,120,${.32 * bl})`); ell(c, 29, 19, 6, 4, `rgba(240,110,120,${.4 * bl})`); c.strokeStyle = `rgba(210,80,90,${.6 * bl})`; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-2 + i * 4, 22); c.lineTo(1 + i * 4, 16); c.stroke(); } }
    if (E.tears) {
      // a wet line along the lower lid, a shiny streak down the cheek, and drops that slide and fall
      const ph = a.phase || 0, streak = (x0, x1) => { c.strokeStyle = 'rgba(170,215,255,0.55)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x0, 12); c.quadraticCurveTo(x0 - 3, 24, x1, 38); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = .9; c.stroke(); };
      streak(6, 4); if (E.cry) streak(27, 26);
      const n = E.cry ? 3 : 1;
      for (let i = 0; i < n; i++) for (const x0 of (E.cry ? [6, 27] : [6])) {
        const k = (t * .42 + i / n + ph * .13 + (x0 > 10 ? .37 : 0)) % 1, y = 12 + k * 30, x = x0 - 2 * k - (x0 > 10 ? -1 * k : 0);
        c.fillStyle = `rgba(185,225,255,${.95 * (1 - k * .5)})`; c.beginPath(); c.ellipse(x, y, 2 + k * .4, 3.2 + k * 1.6, 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x - .6, y - 1.2, .8, 0, TAU); c.fill();
      }
    }
    // nose
    const ns = shade(skin, -.38);
    c.strokeStyle = ns; c.lineWidth = 1.8; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    switch (L.nose) {
      case 'bridge': c.moveTo(33, 2); c.quadraticCurveTo(37, 12, 37, 18); c.lineTo(32.5, 19.5); break;
      case 'long': c.moveTo(32, -2); c.quadraticCurveTo(37, 12, 38, 20); c.lineTo(33, 21); break;
      case 'button': c.moveTo(35, 13); c.quadraticCurveTo(39, 17, 35, 19.5); c.moveTo(31, 18.5); c.lineTo(32, 19); break;
      case 'round': c.moveTo(34, 11); c.quadraticCurveTo(41, 17, 35, 21); c.quadraticCurveTo(31, 21, 30, 18.5); break;
      default: c.moveTo(34, 13); c.lineTo(36, 18); c.lineTo(32.5, 19);
    }
    c.stroke();
    c.fillStyle = rgba('#ffffff', .35); c.beginPath(); c.ellipse(35, 12, 1.4, 2.6, -.3, 0, TAU); c.fill();
    // mouth
    if (!L.mask || a.maskDown) {
      let m = a._eatM || E.mouth;
      if (a.talking) { const v = (Math.sin(t * 13.1 + (a.phase || 0)) * .6 + Math.sin(t * 7.7 + (a.phase || 0) * 2) * .4); if (v > .05) m = (m === 'grin' || m === 'smile' || m === 'grinS' || m === 'smileS') ? 'openS' : (v > .55 ? 'open' : 'openSm'); }
      const mx = 22, my = 32, mc = '#6a2a24', k = L.mw || 1;
      // the face is turned: the mouth is foreshortened, a short curve toward the front of the face, not a full front-on mouth
      c.save(); c.translate(mx + 4, my); c.scale(.58, 1); c.translate(-mx, -my);
      c.strokeStyle = mc; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath();
      switch (m) {
        case 'smile': c.moveTo(mx - 6 * k, my - 2); c.quadraticCurveTo(mx, my + 4, mx + 6 * k, my - 3); c.stroke(); break;
        case 'smileS': c.moveTo(mx - 4 * k, my - 1); c.quadraticCurveTo(mx, my + 2, mx + 4 * k, my - 2); c.stroke(); break;
        case 'soft': c.moveTo(mx - 4 * k, my); c.quadraticCurveTo(mx, my + 1.5, mx + 4 * k, my - 1); c.stroke(); break;
        case 'line': c.moveTo(mx - 4.5 * k, my + 1); c.lineTo(mx + 4.5 * k, my + 1); c.stroke(); break;
        case 'frown': c.moveTo(mx - 5 * k, my + 3); c.quadraticCurveTo(mx, my - 2, mx + 5 * k, my + 3); c.stroke(); break;
        case 'frownS': c.moveTo(mx - 3.5 * k, my + 2); c.quadraticCurveTo(mx, my - .5, mx + 3.5 * k, my + 2); c.stroke(); break;
        case 'wavy': c.moveTo(mx - 6 * k, my + 1); c.quadraticCurveTo(mx - 3, my - 2, mx, my + 1); c.quadraticCurveTo(mx + 3, my + 3, mx + 6 * k, my); c.stroke(); break;
        case 'smirk': case 'smirkS': c.moveTo(mx - 4 * k, my + 2); c.quadraticCurveTo(mx + 2, my + 2, mx + 6 * k, my - 3); c.stroke(); break;
        case 'slack': c.beginPath(); c.ellipse(mx, my + 1.5, 3 * k, 2, 0, 0, TAU); c.fillStyle = mc; c.fill(); break;
        case 'o': c.beginPath(); c.ellipse(mx, my + 1, 3.2, 4.2, 0, 0, TAU); c.fillStyle = mc; c.fill(); break;
        case 'gasp': c.beginPath(); c.ellipse(mx, my + 2, 4.5, 6, 0, 0, TAU); c.fillStyle = mc; c.fill(); c.beginPath(); c.ellipse(mx, my + 5, 2.6, 1.8, 0, 0, TAU); c.fillStyle = '#d06a6a'; c.fill(); break;
        case 'teeth': c.beginPath(); c.moveTo(mx - 6 * k, my - 1); c.lineTo(mx + 6 * k, my - 2); c.lineTo(mx + 5 * k, my + 4); c.lineTo(mx - 5 * k, my + 4); c.closePath(); c.fillStyle = '#fff'; c.fill(); outline(c, mc, 1.8); c.beginPath(); c.moveTo(mx - 5 * k, my + 1.5); c.lineTo(mx + 5 * k, my + 1); c.strokeStyle = rgba(mc, .6); c.lineWidth = 1; c.stroke(); break;
        case 'openSm': c.beginPath(); c.ellipse(mx, my + 1, 3.6 * k, 2.6, 0, 0, TAU); c.fillStyle = mc; c.fill(); break;
        case 'open': c.beginPath(); c.moveTo(mx - 5 * k, my - 1); c.quadraticCurveTo(mx, my + 9, mx + 5 * k, my - 1); c.closePath(); c.fillStyle = mc; c.fill(); c.beginPath(); c.ellipse(mx, my + 3.5, 3, 1.6, 0, 0, TAU); c.fillStyle = '#d06a6a'; c.fill(); break;
        case 'openS': case 'grin': case 'grinS': { const kk = (m === 'grinS' ? .8 : 1) * k; c.beginPath(); c.moveTo(mx - 7 * kk, my - 3); c.quadraticCurveTo(mx, my - 4, mx + 7 * kk, my - 4); c.quadraticCurveTo(mx + 2, my + 10 * Math.min(kk, 1.1), mx - 7 * kk, my - 3); c.closePath(); c.fillStyle = mc; c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(mx - 9 * kk, my - 5, 18 * kk, 4); c.beginPath(); c.ellipse(mx, my + 6, 4, 2.5, 0, 0, TAU); c.fillStyle = '#d06a6a'; c.fill(); c.restore(); break; }
      }
      // lower lip hint
      c.strokeStyle = rgba(shade(skin, -.3), .4); c.lineWidth = 1.2; c.beginPath(); c.moveTo(mx - 2.5, my + 7.5); c.lineTo(mx + 3, my + 7); c.stroke();
      c.restore();
    }
    if (E.sweat) { c.fillStyle = 'rgba(170,220,255,0.95)'; c.beginPath(); c.moveTo(-26, -30); c.quadraticCurveTo(-19, -18, -26, -14); c.quadraticCurveTo(-33, -18, -26, -30); c.fill(); outline(c, 'rgba(90,150,200,0.8)', 1.2); }
  }
  // eyebrows sit on top of the fringe (anime convention) so the feeling always reads
  function drawBrows(c, L, E, a) {
    const by = L.fem ? -16 : -15, bw = L.bw || 3, col = shade(L.hair, .06), st = L.brow || 'straight', soft = (st === 'soft' || st === 'thin') ? -1.2 : 0;
    const shapeArch = { straight: 1.2, thick: 2.4, bushy: 1.6, thin: .6, angled: 3, soft: 2.6 }[st] || 1.5;
    const one = (cx, half, inner, far) => {
      // inner end is toward the nose: +x for the near brow, -x for the far brow
      const ix = cx + inner * half, ox = cx - inner * half;
      const iy = by + soft + (E.bi || 0) * (far ? .8 : 1), oy = by + 1.2 + (E.bo || 0) * (far ? .8 : 1) - (far && E.raise ? 5 : 0);
      const mx = (ix + ox) / 2 + (st === 'angled' ? -inner * half * .3 : 0), my = Math.min(iy, oy) - shapeArch;
      c.beginPath(); c.moveTo(ix, iy - bw * .5); c.quadraticCurveTo(mx, my - bw * .55, ox, oy - bw * .15); c.quadraticCurveTo(mx, my + bw * .4, ix, iy + bw * .55); c.closePath();
      c.fillStyle = col; c.fill(); c.strokeStyle = rgba(inkOf(L.hair), .6); c.lineWidth = 1; c.stroke();
      if (st === 'bushy') { c.strokeStyle = col; c.lineWidth = 1.4; for (let i = 0; i < 4; i++) { const x = ox + (ix - ox) * (i / 4); c.beginPath(); c.moveTo(x, my + 2); c.lineTo(x - inner * 2, my - 2.5); c.stroke(); } }
    };
    c.save(); c.globalAlpha *= .95;
    one(3, 9, 1, false); one(26, 6, -1, true);
    c.restore();
  }
  function drawGlasses(c) {
    c.strokeStyle = '#2a2a2e'; c.lineWidth = 2.2; A.rr(c, -6, -7, 21, 20, 5); c.stroke(); A.rr(c, 19, -7, 15, 19, 5); c.stroke();
    line(c, 15, -1, 19, -1, 2, '#2a2a2e'); line(c, -6, -2, -14, 0, 2, '#2a2a2e');
    c.fillStyle = 'rgba(210,235,255,0.12)'; A.rr(c, -6, -7, 21, 20, 5); c.fill(); A.rr(c, 19, -7, 15, 19, 5); c.fill();
    line(c, -2, -3, 4, -6, 1.5, 'rgba(255,255,255,0.6)'); line(c, 22, -3, 26, -5, 1.3, 'rgba(255,255,255,0.5)');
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

  /* ---------------- props ---------------- */
  function drawProp(c, kind, hx, hy, ang, a, t) {
    c.save(); c.translate(hx, hy); c.rotate(-ang + Math.PI);
    if (kind === 'phone') {
      c.translate(0, -16);
      fillRR(c, -12, -6, 24, 44, 5, '#16161a'); A.rr(c, -12, -6, 24, 44, 5); outline(c, '#000', 1.5);
      if (a.phoneOn !== false) { fillRR(c, -10, -3, 20, 38, 3, '#cfe3ff'); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-7, 2, 14, 3); c.fillRect(-7, 9, 10, 3); }
    } else if (kind === 'mug' || kind === 'phoneUp' || kind === 'plate' || kind === 'spatula' || kind === 'broom') {
      // these are drawn upright in the world, not along the forearm
      c.rotate(ang - Math.PI);
      if (kind === 'mug') { c.translate(6, -14); fillRR(c, -10, -6, 22, 26, 4, '#f3efe6'); A.rr(c, -10, -6, 22, 26, 4); outline(c, '#8a857c', 1.6); rect(c, -10, 2, 22, 7, '#c0503c'); c.strokeStyle = '#8a857c'; c.lineWidth = 3; c.beginPath(); c.arc(-12, 6, 6, 1.6, 4.7); c.stroke(); if (a.steam !== false) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 2; i++) { const q = (t * .6 + i * .5) % 1; c.beginPath(); c.moveTo(-2 + i * 7, -10 - q * 20); c.quadraticCurveTo(4 + i * 7 + Math.sin(t * 3 + i) * 4, -18 - q * 20, i * 7, -28 - q * 20); c.stroke(); } } }
      else if (kind === 'phoneUp') { c.translate(4, -30); fillRR(c, -14, -24, 28, 48, 5, '#16161a'); A.rr(c, -14, -24, 28, 48, 5); outline(c, '#000', 1.5); ell(c, -6, -16, 3, 3, '#333'); }
      else if (kind === 'plate') { c.translate(16, -4); ell(c, 0, 0, 20, 6, '#f2f2f2'); c.strokeStyle = '#9aa'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, 0, 20, 6, 0, 0, TAU); c.stroke(); ell(c, 4, -2, 6, 3, 'rgba(255,255,255,.8)'); }
      else if (kind === 'spatula') { const r = .5 + Math.sin(t * 3.2) * .2; c.rotate(r); line(c, 0, 0, 34, 30, 4, '#6b4a2a'); c.translate(36, 32); c.rotate(.75); fillRR(c, -8, -2, 16, 18, 2, '#9aa3ad'); }
      else if (kind === 'broom') { c.rotate(.25); line(c, 0, -60, 0, 140, 5, '#a4793f'); c.beginPath(); c.moveTo(-6, 130); c.lineTo(6, 130); c.lineTo(26, 196); c.lineTo(-26, 196); c.closePath(); c.fillStyle = '#c9a85a'; c.fill(); c.strokeStyle = '#8a6a2a'; c.lineWidth = 1.2; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 1.5, 134); c.lineTo(i * 6, 194); c.stroke(); } }
    } else if (kind === 'spoon') { line(c, 0, 0, 0, 34, 3, '#ccc'); ell(c, 0, 36, 5, 7, '#ddd'); }
    else if (kind === 'cup') { c.translate(0, -12); fillRR(c, -11, 0, 24, 32, 4, '#f4f4f4'); rect(c, -11, 9, 24, 10, '#d84a3a'); A.rr(c, -11, 0, 24, 32, 4); outline(c, '#8a8a8a', 1.4); }
    else if (kind === 'thermo') { fillRR(c, -6, -4, 14, 36, 4, '#f2f2f2'); fillRR(c, -10, 24, 22, 12, 4, '#f2f2f2'); rect(c, -4, 2, 10, 8, '#3c6'); }
    else if (kind === 'bag') { fillRR(c, -20, 0, 40, 46, 6, '#f2f2f2'); }
    c.restore();
  }

  // things held IN the grip: drawn upright around the fist's centre, then the fingers close over them
  function gripC(h, L) { const k = (L.fem ? 1.08 : 1.24) * Math.pow(L.w || 1, .35); return [h[0] + Math.sin(h[2]) * 15 * k, h[1] + Math.cos(h[2]) * 15 * k]; }
  function drawHeld(c, kind, af, ab, L, a, t) {
    const [gx, gy] = gripC(af, L);
    c.save(); c.translate(gx, gy); c.lineJoin = 'round';
    if (kind === 'mugLip') { // tipped toward the lips, handle on the far side
      c.translate(4, -4); c.rotate(-.95);
      fillRR(c, -11, -15, 23, 28, 4, '#f3efe6'); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-11, -15, 6, 28);
      rect(c, -11, -5, 23, 7, '#c0503c'); A.rr(c, -11, -15, 23, 28, 4); outline(c, '#8a857c', 1.6);
      ell(c, .5, -15, 11.5, 3.2, '#e6e0d4'); c.strokeStyle = '#8a857c'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(.5, -15, 11.5, 3.2, 0, 0, TAU); c.stroke();
      ell(c, .5, -14.4, 9, 2, '#5a3a24');
    } else if (kind === 'phoneLie') { // lying on the back, held up over the face in both hands: seen edge-on, screen turned down to him
      c.translate(6, -10);
      // the screen's light on his face comes from the scene's phone light (a.phoneLit)
      fillRR(c, -5, -28, 10, 54, 3, '#1a1a20'); A.rr(c, -5, -28, 10, 54, 3); outline(c, '#000', 1.4);
      rect(c, -5, -26, 3, 50, a.phoneOn !== false ? '#d4e6ff' : '#2a2c33');
      rect(c, 1, -24, 2, 7, '#3a3c44');
    } else if (kind === 'phoneH') { // held low in front of the chest, top tipped away, screen up toward the face
      c.rotate(.55); c.translate(0, -18);
      const glow = c.createRadialGradient(-6, -4, 2, -6, -4, 60); glow.addColorStop(0, 'rgba(190,220,255,.28)'); glow.addColorStop(1, 'rgba(190,220,255,0)');
      if (a.phoneOn !== false) { c.save(); c.rotate(-.55); c.fillStyle = glow; c.beginPath(); c.ellipse(-16, -20, 46, 34, -.5, 0, TAU); c.fill(); c.restore(); }
      fillRR(c, -5, -25, 10, 50, 3, '#1a1a20'); A.rr(c, -5, -25, 10, 50, 3); outline(c, '#000', 1.4);
      rect(c, -5, -23, 3, 46, a.phoneOn !== false ? '#d4e6ff' : '#2a2c33');
      rect(c, 1, -21, 2, 6, '#3a3c44'); // camera bump on the back
    } else if (kind === 'plate') { // gripped by the rim, tipped toward the faucet
      c.translate(16, 0); c.rotate(-.45);
      ell(c, 0, 0, 22, 7, '#f2f2f2'); c.strokeStyle = '#8f9aa0'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, 0, 22, 7, 0, 0, TAU); c.stroke();
      ell(c, 0, -1, 13, 3.6, '#e2e6e8'); ell(c, 6, -2, 5, 1.6, 'rgba(255,255,255,.9)');
      c.fillStyle = 'rgba(255,255,255,.75)'; [[-8, -6], [3, -9], [12, -5]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); }); // suds
    } else if (kind === 'spoonH') { // drawn over the fist (see draw): the handle lies across the curled fingers, the thumb presses it
      const d = a._spoonD || [-.95, -.3], th = Math.atan2(d[0], -d[1]); c.rotate(th);
      const up = -Math.sin(th); // how much the bowl's open side (local +x) faces up: the wrist keeps it level, so it flips sides as the spoon turns
      c.lineCap = 'round';
      // handle: a tail past the fist, then the neck toward the bowl
      c.beginPath(); c.moveTo(-1.6, 11); c.quadraticCurveTo(-2, -6, -1, -22); c.lineTo(1, -22); c.quadraticCurveTo(2, -6, 1.6, 11); c.closePath();
      c.fillStyle = '#cfd5db'; c.fill(); c.strokeStyle = '#6f7780'; c.lineWidth = 1.1; c.stroke();
      line(c, -.4, 8, -.2, -20, .9, 'rgba(255,255,255,.75)');
      // the bowl seen from the side: a shallow cup (back curved, rim nearly flat), its inside showing as it tips toward us
      const k = up >= 0 ? 1 : -1, dep = 3.2 + Math.abs(up) * 1.8;
      c.beginPath(); c.moveTo(0, -21); c.bezierCurveTo(-k * dep * 1.25, -24, -k * dep * 1.25, -33, 0, -36); c.quadraticCurveTo(k * 1.6, -29, 0, -21); c.closePath();
      c.fillStyle = '#dfe4e9'; c.fill(); c.strokeStyle = '#6f7780'; c.lineWidth = 1.1; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-k * 1.4, -25); c.quadraticCurveTo(-k * 2.6, -29, -k * 1.2, -33); c.stroke();
      if (a._spoonFood) { // a little heap of rice on the open side
        c.beginPath(); c.moveTo(0, -22.5); c.bezierCurveTo(k * 4.2, -24, k * 4.6, -32, 0, -34.5); c.closePath(); c.fillStyle = '#f4eedc'; c.fill(); c.strokeStyle = 'rgba(150,130,100,.6)'; c.lineWidth = .9; c.stroke();
        c.fillStyle = 'rgba(150,110,70,.55)'; c.beginPath(); c.arc(k * 1.8, -27, .9, 0, TAU); c.arc(k * 2.4, -31, .8, 0, TAU); c.fill();
      }
    } else if (kind === 'broom' && ab) { // the stick runs through both fists
      const [bx, by] = gripC(ab, L); let dx = bx - gx, dy = by - gy; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const ang = Math.atan2(dx, dy);
      c.rotate(-ang);
      line(c, 0, -40, 0, 150, 5, '#a4793f'); line(c, 1.5, -40, 1.5, 150, 1.2, 'rgba(255,255,255,.25)');
      c.beginPath(); c.moveTo(-6, 146); c.lineTo(6, 146); c.lineTo(24, 214); c.quadraticCurveTo(0, 220, -24, 214); c.closePath(); c.fillStyle = '#c9a85a'; c.fill(); outline(c, '#8a6a2a', 1.6);
      c.strokeStyle = '#8a6a2a'; c.lineWidth = 1.1; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 1.4, 150); c.lineTo(i * 5.6, 212); c.stroke(); }
      rect(c, -7, 142, 14, 8, '#c0503c');
    }
    c.restore();
  }
  // laptop resting on the thighs: keyboard deck near the belly, lid up at the far end, glow on the face
  function drawLap(c, p, a, t) {
    c.save(); c.lineJoin = 'round';
    const y = -15, x0 = 14, x1 = 98;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x0, y + 4, x1 - x0, 5);
    c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y - 2); c.lineTo(x1, y + 5); c.lineTo(x0 + 2, y + 6); c.closePath(); c.fillStyle = '#a9afb8'; c.fill(); outline(c, '#4c5260', 1.6);
    line(c, x0 + 4, y + 1, x1 - 6, y - 1, 1.2, 'rgba(255,255,255,.6)');
    // lid: back of the screen faces us, the lit panel faces him
    c.save(); c.translate(x1 - 2, y - 2); c.rotate(-.24);
    if (a.phoneOn !== false) { const g = c.createLinearGradient(-6, -40, -70, -40); g.addColorStop(0, 'rgba(190,215,255,.3)'); g.addColorStop(1, 'rgba(190,215,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-4, 0); c.lineTo(-4, -86); c.lineTo(-80, -110); c.lineTo(-80, 10); c.closePath(); c.fill(); }
    fillRR(c, -5, -86, 7, 88, 2.5, '#8d939e'); A.rr(c, -5, -86, 7, 88, 2.5); outline(c, '#3e4350', 1.6);
    rect(c, -5, -82, 2, 80, a.phoneOn !== false ? '#cfe0ff' : '#2a2c33');
    c.restore(); c.restore();
  }

  /* ---------------- main draw ---------------- */
  const HEAD = .84, TS = .9;
  // the shoulder joint sits a little below the top of the shirt, so the round top of the arm stays inside the body
  const SHD = 12;
  const HOLD_OVER = { cup: 1, thermo: 1, spoon: 1, bag: 1, mug: 1, phoneUp: 1, spatula: 1, broom: 1, mugLip: 1, phoneH: 1, plate: 1, spoonH: 1 };
  /* ---------------- seated at a desk, seen from behind ----------------
     The camera is behind the chair: his back faces us, the chair's backrest (part of the
     room plate, cut out as an occluder) hides his lower back, his shins and heels show
     under the seat. Origin = the floor line under the chair's back legs.
     deskPhone: phone held in front of the chest, head bowed to it, thumbs tapping
     deskWrite: writing on the desk, right elbow out and sliding; deskIdle: leaning back a little
     deskLook: head up (looking at the wall / window above the desk) */
  const DESK = { deskPhone: { bow: .7, el: [10, 8] }, deskWrite: { bow: .85, el: [6, 18] }, deskIdle: { bow: .25, el: [4, 4] }, deskLook: { bow: -.25, el: [4, 4] } };
  function backHair(L) {
    const st = L.hairS || '';
    const p = new Path2D();
    if (['long', 'longTied', 'pony', 'bob', 'bobTeacher', 'bun'].includes(st)) {
      const len = st === 'bob' || st === 'bobTeacher' ? 40 : st === 'bun' || st === 'pony' || st === 'longTied' ? 30 : 92;
      p.moveTo(-44, 18); p.bezierCurveTo(-56, -40, -30, -62, 0, -62); p.bezierCurveTo(30, -62, 56, -40, 44, 18);
      p.quadraticCurveTo(46, len - 6, 34, len); p.quadraticCurveTo(0, len + 10, -34, len); p.quadraticCurveTo(-46, len - 6, -44, 18); p.closePath();
      return p;
    }
    // short, messy, layered (Migs): a rounded crown, locks falling down at the sides and the nape
    const T = [[-50, -24], [-46, -44], [-30, -59], [-12, -66], [6, -66], [24, -61], [40, -48], [50, -26]];
    const J = [[53, -10], [47, -6], [53, 7], [45, 9], [47, 22], [39, 19], [36, 33], [28, 26], [22, 43], [14, 32], [6, 47], [-2, 34], [-10, 46], [-17, 32], [-24, 42], [-30, 26], [-37, 32], [-40, 18], [-48, 21], [-45, 8], [-53, 5], [-47, -7], [-52, -12]];
    p.moveTo(-52, -12); p.quadraticCurveTo(-53, -18, T[0][0], T[0][1]);
    for (let i = 1; i < T.length; i++) { const m = T[i - 1], q = T[i]; p.quadraticCurveTo(m[0] + (q[0] - m[0]) * .5 + (m[0] + q[0]) * .03, m[1] + (q[1] - m[1]) * .5 - 5, q[0], q[1]); }
    for (const q of J) p.lineTo(q[0], q[1]);
    p.closePath();
    return p;
  }
  function drawDeskBack(c, a, L, t) {
    const D = DESK[a.pose], E = EXPR[a.expr] || EXPR.neutral, ph = a.phase || 0;
    const s = (a.s || 1) * (L.h || 1), w = L.w || 1, col = L.topC || '#555', pc = L.bottomC || '#333', sk = L.skin, ink = inkOf(col);
    const br = Math.sin(t * 1.6 + ph);
    // the bow eases between poses so a change of pose never snaps the head
    const bowT = D.bow + (E.nod || 0) * 1.4 + (a.talking ? -.15 : 0);
    a._bow = a._bow == null ? bowT : a._bow + (bowT - a._bow) * .08; const bow = a._bow;
    const typing = a.pose === 'deskPhone' ? (a.typing ? 1 : .2) : 0;
    const tapL = Math.max(0, Math.sin(t * 10 + ph)) * typing, tapR = Math.max(0, Math.sin(t * 10 + ph + 2.2)) * typing;
    const wr = a.pose === 'deskWrite' ? Math.sin(t * 1.7 + ph) * .5 + Math.sin(t * 7.3 + ph) * .15 : 0;
    const shY = -232 + bow * 9 - br * .9, hipY = -108;
    c.save(); c.globalAlpha = a.alpha == null ? 1 : a.alpha;
    c.translate(a.x, a.y); c.scale(s, s);
    if (a.dim) c.filter = `brightness(${a.dim})`;
    // contact shadow of the feet under the desk
    { const g = c.createRadialGradient(0, -14, 2, 0, -14, 56); g.addColorStop(0, 'rgba(0,0,0,0.32)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -14, 56, 9, 0, 0, TAU); c.fill(); }
    // shins (under the desk, in its shade) and heels
    const shin = (x, foot, lift) => {
      const top = -100, bot = -20 + foot;
      c.beginPath(); c.moveTo(x - 10, top); c.quadraticCurveTo(x - 12.5, (top + bot) / 2 - 8, x - 7, bot); c.lineTo(x + 7, bot); c.quadraticCurveTo(x + 12, (top + bot) / 2 - 8, x + 10, top); c.closePath();
      const g = c.createLinearGradient(x - 12, 0, x + 12, 0); g.addColorStop(0, shade(pc, -.5)); g.addColorStop(.5, shade(pc, -.3)); g.addColorStop(1, shade(pc, -.5));
      c.fillStyle = g; c.fill(); outline(c, inkOf(pc), 1.8);
      if (L.shoe === 'slippers') {
        c.beginPath(); c.ellipse(x, bot + 4 - lift, 8.5, 6.5, 0, 0, TAU); c.fillStyle = shade(sk, -.25); c.fill(); outline(c, inkOf(sk), 1.6);   // heel
        c.fillStyle = shade(sk, -.05); c.beginPath(); c.ellipse(x - 2, bot + 2 - lift, 3.5, 3, 0, 0, TAU); c.fill();
        fillRR(c, x - 11, bot + 9, 22, 5, 2.5, '#2f5fa8'); A.rr(c, x - 11, bot + 9, 22, 5, 2.5); outline(c, inkOf('#2f5fa8'), 1.4);       // slipper sole
      } else {
        const sc = L.shoe || '#ddd'; fillRR(c, x - 10, bot - 1 - lift, 20, 15, 6, shade(sc, -.15)); A.rr(c, x - 10, bot - 1 - lift, 20, 15, 6); outline(c, inkOf(sc), 1.6);
        rect(c, x - 9, bot + 10 - lift, 18, 3, shade(sc, -.4));
      }
    };
    shin(-16 * w, 2, 0); shin(14 * w, -3, 6);
    // the seat of the trousers on the chair (mostly hidden by the backrest)
    fillRR(c, -36 * w, hipY - 16, 72 * w, 22, 10, shade(pc, -.2));
    // elbows: from behind only the upper arms show, bent forward toward the phone / desk
    const elbow = sd => { // sd = -1 his left (screen left), +1 his right
      const ex = sd * (38 * w + (sd > 0 ? D.el[1] + wr * 6 : D.el[0])), ey = shY + 72 + (sd < 0 ? -tapL : -tapR) * 1.4 + (sd > 0 ? -wr * 2 : 0);
      return [ex, ey];
    };
    const torso = new Path2D();
    torso.moveTo(-33 * w, hipY + 4); torso.quadraticCurveTo(-31 * w, -150, -36 * w, shY + 34); torso.quadraticCurveTo(-42 * w, shY + 2, -26 * w, shY - 4);
    torso.quadraticCurveTo(-14, shY - 8, 0, shY - 8); torso.quadraticCurveTo(14, shY - 8, 26 * w, shY - 4); torso.quadraticCurveTo(42 * w, shY + 2, 36 * w, shY + 34);
    torso.quadraticCurveTo(31 * w, -150, 33 * w, hipY + 4); torso.closePath();
    c.fillStyle = col; c.fill(torso); c.strokeStyle = ink; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke(torso);
    c.save(); c.clip(torso);
    { const g = c.createLinearGradient(-44, 0, 44, 0); g.addColorStop(0, 'rgba(0,0,10,0.22)'); g.addColorStop(.3, 'rgba(0,0,10,0.02)'); g.addColorStop(.62, 'rgba(255,250,240,0.07)'); g.addColorStop(1, 'rgba(0,0,10,0.2)'); c.fillStyle = g; c.fillRect(-60, shY - 20, 120, 160); }
    { const g = c.createLinearGradient(0, shY, 0, hipY); g.addColorStop(0, 'rgba(255,250,240,0.06)'); g.addColorStop(1, 'rgba(0,0,10,0.25)'); c.fillStyle = g; c.fillRect(-60, shY - 20, 120, 160); }
    // shoulder blades and the spine groove, folds where the hoodie bunches at the waist
    c.fillStyle = rgba(shade(col, .25), .18); ell(c, -17 * w, shY + 34, 15, 20); ell(c, 17 * w, shY + 34, 15, 20);
    c.strokeStyle = rgba(shade(col, -.4), .45); c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(1, shY + 30); c.quadraticCurveTo(-1, shY + 70, 1, hipY); c.stroke();
    [[-28, -138, -6, -132], [8, -134, 28, -140], [-20, -124, 18, -122]].forEach(([x0, y0, x1, y1]) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 + 6, x1, y1); c.stroke(); });
    c.restore();
    // upper arms (sleeves) with the elbow pointing back at us
    for (const sd of [-1, 1]) {
      const [ex, ey] = elbow(sd), sx = sd * 34 * w, sy = shY + 12;
      const nx = (ey - sy), ny = -(ex - sx), nl = Math.hypot(nx, ny) || 1, r0 = 11, r1 = 9.5;
      const arm = new Path2D();
      arm.moveTo(sx + nx / nl * r0, sy + ny / nl * r0); arm.lineTo(ex + nx / nl * r1, ey + ny / nl * r1);
      arm.arc(ex, ey, r1, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI * (sd > 0 ? -1 : 1), sd > 0);
      arm.lineTo(sx - nx / nl * r0, sy - ny / nl * r0); arm.closePath();
      c.fillStyle = shade(col, sd < 0 ? -.16 : -.08); c.fill(arm); c.strokeStyle = ink; c.lineWidth = 2.2; c.stroke(arm);
      c.save(); c.clip(arm); const ga = c.createLinearGradient(sx, 0, sx + sd * 22, 0); ga.addColorStop(0, 'rgba(0,0,10,0.3)'); ga.addColorStop(.5, 'rgba(0,0,0,0)'); ga.addColorStop(1, 'rgba(255,250,240,0.08)'); c.fillStyle = ga; c.fillRect(sx - 30, sy - 20, 60, 120); c.restore();
      c.save(); c.clip(arm); c.fillStyle = rgba(shade(col, -.4), .35); c.beginPath(); c.ellipse(ex + sd * 5, ey, 8, 12, 0, 0, TAU); c.fill();
      c.strokeStyle = rgba(shade(col, -.45), .5); c.lineWidth = 1.3; c.beginPath(); c.moveTo(ex - 8, ey - 14); c.quadraticCurveTo(ex, ey - 9, ex + 8, ey - 15); c.stroke(); c.restore();
    }
    // the hood lying on the upper back, or a collar
    if (L.top === 'hoodieP') {
      const hood = new Path2D(); hood.moveTo(-27, shY - 4); hood.bezierCurveTo(-34, shY + 22, -14, shY + 46, 0, shY + 48); hood.bezierCurveTo(14, shY + 46, 34, shY + 22, 27, shY - 4); hood.quadraticCurveTo(0, shY + 4, -27, shY - 4); hood.closePath();
      c.fillStyle = shade(col, -.05); c.fill(hood); c.strokeStyle = ink; c.lineWidth = 2; c.stroke(hood);
      c.save(); c.clip(hood); c.fillStyle = rgba(shade(col, -.5), .5); c.beginPath(); c.ellipse(0, shY - 2, 22, 10, 0, 0, TAU); c.fill();
      c.strokeStyle = rgba(shade(col, -.4), .5); c.lineWidth = 1.4; c.beginPath(); c.moveTo(-18, shY + 12); c.quadraticCurveTo(-4, shY + 34, 0, shY + 46); c.stroke(); c.beginPath(); c.moveTo(18, shY + 12); c.quadraticCurveTo(6, shY + 30, 4, shY + 44); c.stroke(); c.restore();
    } else { c.strokeStyle = shade(col, -.3); c.lineWidth = 3; c.beginPath(); c.moveTo(-14, shY - 6); c.quadraticCurveTo(0, shY - 1, 14, shY - 6); c.stroke(); }
    // neck: more of the nape shows as the head bows
    const nTop = shY - 14 - Math.max(0, bow) * 7;
    c.beginPath(); c.moveTo(-10, shY - 3); c.lineTo(-9, nTop); c.lineTo(9, nTop); c.lineTo(10, shY - 3); c.closePath(); c.fillStyle = shade(sk, -.1); c.fill(); outline(c, inkOf(sk), 1.8);
    c.fillStyle = rgba(shade(sk, -.4), .4); c.fillRect(-9, nTop, 18, 6);
    // head from behind, bowing forward (the back of the skull tips toward us and drops)
    const hs = (L.head || 1) * HEAD, look = (a._gz || 0) * .05;
    c.save(); c.translate(0, nTop - 34 * hs + Math.max(0, bow) * 8); c.rotate(look + (E.tilt || 0) * .6); c.scale(hs, hs * (1 - Math.max(0, bow) * .07));
    for (const sd of [-1, 1]) { c.save(); c.translate(sd * 39, 10); c.beginPath(); c.ellipse(0, 0, 6.5, 11, sd * .2, 0, TAU); c.fillStyle = sk; c.fill(); outline(c, inkOf(sk), 2); c.beginPath(); c.ellipse(sd * -1.5, 1, 2.6, 6, sd * .2, 0, TAU); c.fillStyle = shade(sk, -.25); c.fill(); c.restore(); }
    c.beginPath(); c.ellipse(0, 4, 38, 42, 0, 0, TAU); c.fillStyle = shade(sk, -.08); c.fill();
    const h = L.hair || '#1a1411', hp = backHair(L);
    c.lineJoin = 'round'; c.strokeStyle = inkOf(h); c.lineWidth = 4.4; c.stroke(hp); c.fillStyle = h; c.fill(hp);
    c.save(); c.clip(hp);
    { const g = c.createLinearGradient(0, -70, 0, 50); g.addColorStop(0, rgba(L.hairHi || shade(h, .35), .3)); g.addColorStop(.45, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); c.fillStyle = g; c.fillRect(-60, -80, 120, 140); }
    // strands run from the crown down into each lock; a soft sheen across the top
    c.lineCap = 'round'; c.strokeStyle = rgba(shade(h, -.55), .55); c.lineWidth = 1.5;
    [[-50, -8], [-46, 20], [-36, 32], [-22, 42], [-8, 46], [6, 47], [20, 43], [34, 33], [46, 22], [52, -6]].forEach(([x, y]) => { const x0 = x * .3, y0 = -48 + Math.abs(x) * .2; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x * .75, (y0 + y) / 2 - 6, x * .9, y - 6); c.stroke(); });
    c.strokeStyle = rgba(L.hairHi || shade(h, .45), .3); c.lineWidth = 4; c.beginPath(); c.moveTo(-34, -42); c.quadraticCurveTo(-4, -60, 30, -44); c.stroke();
    c.restore();
    c.restore();
    // the phone's glow wraps round his silhouette (it is in his hands, in front of his chest)
    const lit = a.pose === 'deskPhone' && a.phoneOn !== false; a.phoneBack = true;
    const m = c.getTransform(); c.restore();
    const base = c.getTransform().inverse().multiply(m);
    const hp2 = base.transformPoint(new DOMPoint(0, nTop - 40)), hd = base.transformPoint(new DOMPoint(0, shY + 40));
    a.headX = hp2.x; a.headY = hp2.y; a.handX = hd.x; a.handY = hd.y; a.phoneLit = lit;
  }
  /* the thumb of the hand holding a phone (side view): it rests on the screen, scrolls slowly,
     and taps quickly while he types (a._tapT is stamped by each typed key) */
  function phoneThumb(c, af, L, a, t) {
    const [gx, gy] = gripC(af, L), sk = L.skin, ink = inkOf(sk), ph = a.phase || 0;
    const typing = a._tapT != null && G.t - a._tapT < .6;
    const tapK = typing ? Math.max(0, Math.sin(t * 17 + ph)) : 0;
    const scroll = typing ? 0 : (Math.sin(t * .9 + ph) * .5 + .5);
    const tipY = typing ? 6 + Math.sin(t * 5.3 + ph) * 4 : 9 - scroll * 6, lift = typing ? tapK * 2.6 : (Math.sin(t * .9 + ph) > .9 ? 1.2 : 0);
    c.save(); c.translate(gx, gy); c.rotate(.55); c.translate(0, -18);
    const bx = -14, by = 22, tx = -7 - lift, ty = tipY;
    const ang = Math.atan2(tx - bx, -(ty - by));
    c.save(); c.translate(bx, by); c.rotate(ang);
    const len = Math.hypot(tx - bx, ty - by);
    c.beginPath(); c.moveTo(-4.4, 0); c.quadraticCurveTo(-4.8, -len * .55, -3.2, -len + 1); c.arc(0, -len + 1, 3.2, Math.PI, 0); c.quadraticCurveTo(4.4, -len * .55, 4.2, 0); c.closePath();
    c.fillStyle = sk; c.fill(); c.strokeStyle = ink; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = shade(sk, .16); c.beginPath(); c.ellipse(-1, -len + 2.5, 1.8, 2.6, 0, 0, TAU); c.fill(); // nail
    c.strokeStyle = rgba(ink, .5); c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -len * .5); c.quadraticCurveTo(0, -len * .5 + 1.5, 3, -len * .5); c.stroke(); // knuckle
    c.restore();
    if (tapK > .85 && a.phoneOn !== false) { c.fillStyle = 'rgba(220,235,255,.6)'; c.beginPath(); c.arc(tx + 1.5, ty, 2.2, 0, TAU); c.fill(); } // the key lights under the thumb
    c.restore();
  }
  // the thumb lying along the spoon's handle, pressing it onto the curled index finger
  function spoonThumb(c, af, L, a) {
    const [gx, gy] = gripC(af, L), d = a._spoonD || [-.95, -.3], k = (L.fem ? 1.08 : 1.24) * Math.pow(L.w || 1, .35);
    const sk = L.skin, ink = inkOf(sk), th = Math.atan2(d[0], -d[1]);
    c.save(); c.translate(gx, gy); c.rotate(th);
    const side = -Math.sin(th) >= 0 ? -1 : 1; // the thumb sits on the handle's top side
    c.translate(side * 2.6 * k, 0);
    c.beginPath(); c.moveTo(-3.6 * k, 8 * k); c.quadraticCurveTo(-4.2 * k, -2 * k, -2.6 * k, -9 * k); c.arc(0, -9 * k, 2.6 * k, Math.PI, 0); c.quadraticCurveTo(4 * k, -2 * k, 3.8 * k, 8 * k); c.closePath();
    c.fillStyle = sk; c.fill(); c.strokeStyle = ink; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = shade(sk, .2); c.beginPath(); c.ellipse(side * -.6, -8.6 * k, 1.5 * k, 2.2 * k, 0, 0, TAU); c.fill(); // nail
    c.strokeStyle = rgba(ink, .45); c.lineWidth = 1; c.beginPath(); c.moveTo(-2.6 * k, -1 * k); c.quadraticCurveTo(0, .4 * k, 2.6 * k, -1 * k); c.stroke(); // knuckle
    c.restore();
  }
  addEventListener('phone-typing', () => { const m = typeof G !== 'undefined' && G.actors && G.actors.migs; if (m) m._tapT = G.t; });
  const away0 = a => !!a.away;
  const HELD = { mugLip: 1, phoneH: 1, phoneLie: 1, plate: 1, broom: 1, spoonH: 1 };
  function draw(c, a, t) {
    LOD = a._crowd ? 1 : 0;
    const L = typeof a.look === 'string' ? (LOOKS[a.look] || LOOKS.migs18) : a.look;
    if (DESK[a.pose]) return drawDeskBack(c, a, L, t);
    const E = EXPR[a.expr] || EXPR.neutral;
    const p = blend(a, pose(a, t, L), t);
    const s = (a.s || 1) * (L.h || 1), ph = a.phase || 0;
    // turning: the body narrows through the turn instead of snapping to the other side
    let f = a.facing || 1; if (a._f != null && Math.abs(a._f - f) > .02) f = (a._f >= 0 ? 1 : -1) * Math.max(.3, Math.abs(a._f));
    const base = c.getTransform();
    c.save();
    c.globalAlpha = a.alpha == null ? 1 : a.alpha;
    c.translate(a.x, a.y);
    if (!a.noShadow && p.lie < .5) { const sx = p.sit ? 20 * s : 0, g = c.createRadialGradient(sx, 2, 2, sx, 2, 64 * s); g.addColorStop(0, `rgba(0,0,0,${.3 * (1 - p.lie * 2)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(sx, 2, (p.sit ? 74 : 58) * s * (L.w || 1), 11 * s, 0, 0, TAU); c.fill(); }
    c.scale(s * f, s);
    if (a.dim) c.filter = `brightness(${a.dim})`;
    const sitting = p.sit;
    const hipY = p.hipY * (sitting ? 1 : (L.legs || 1)) + p.bob;
    c.translate(p.hipX || 0, hipY);
    if (p.lie) {
      c.rotate(-p.lie * Math.PI / 2);
      // contact shadow where the back presses into the mattress
      if (!a.noShadow && p.lie > .5) { c.save(); c.globalAlpha *= (p.lie - .5) * 2; const g = c.createLinearGradient(-44, 0, -20, 0); g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(-32, -80, 16, 190, 0, 0, TAU); c.fill(); c.restore(); }
    }
    // in profile the far arm hangs on the far side of the body: drawn before the legs, so a hand
    // hanging at the hip is hidden behind the near leg instead of showing on top of the trousers
    let ab = null, farFirst = !a.away && !p.lapProp;
    if (farFirst) {
      const w0 = L.w || 1, sy0 = -141 * TS + SHD - Math.sin(t * 1.6 + ph) * .9 * (1 - p.lie);
      c.save(); c.rotate(p.lean);
      if (p.armFBehind) drawArm(c, L, 4 * w0 - 6, sy0, [p.armF[0] - p.lean, p.armF[1]], true, p.handF, p);
      ab = drawArm(c, L, -13 * w0, sy0, [p.armB[0] - p.lean, p.armB[1]], true, p.handB, p);
      c.restore();
    }
    if (!a.hideLegs) {
      drawLeg(c, L, -6, 0, p.legB, true, sitting);
      drawLeg(c, L, 8, 0, p.legF, false, sitting);
      if (L.bottom === 'skirt' || L.bottom === 'skirtLong') drawSkirt(c, L, Object.assign({}, p, { hipY: 0 }));
    }
    if (p.lapProp && !away0(a)) drawLap(c, p, a, t);
    c.rotate(p.lean);
    const w = L.w || 1, br = Math.sin(t * 1.6 + ph);
    const shY = -141 * TS + SHD - br * .9 * (1 - p.lie);
    const shB = [-13 * w, shY], shF = [4 * w, shY];
    const hs = (L.head || 1) * HEAD;
    const tilt = p.tilt + (a._et || 0) + (a._gz || 0) * .035, nod = p.nod + (a._en || 0);
    const headT = () => { c.translate(5, -156 * TS); c.rotate(tilt + nod); c.translate(0, -40 * hs); c.scale(hs * (a.headBack ? -1 : 1), hs); };
    const away = !!a.away;
    // a backpack hangs behind the shoulders (seen whole from behind)
    const pack = () => { if (!L.backpack) return; const bc = L.backpack; c.save(); c.scale(1, TS); c.translate(away ? -2 : -38 * w, -150); fillRR(c, -22, 6, 44, 80, 12, bc); A.rr(c, -22, 6, 44, 80, 12); outline(c, inkOf(bc), 2.2); fillRR(c, -16, 46, 32, 32, 8, shade(bc, -.12)); A.rr(c, -16, 46, 32, 32, 8); outline(c, inkOf(bc), 1.4); line(c, -14, 50, 14, 50, 1.6, '#8a8f99'); c.fillStyle = rgba(shade(bc, .4), .35); c.fillRect(14, 6, 8, 70); c.restore(); };
    if (!farFirst) {
      if (p.armFBehind) drawArm(c, L, shF[0] - 6, shF[1], [p.armF[0] - p.lean, p.armF[1]], true, p.handF, p);
      ab = drawArm(c, L, shB[0], shB[1], [p.armB[0] - p.lean, p.armB[1]], true, p.handB, p);
    }
    if (['pony', 'long', 'longTied', 'bun', 'bob', 'bobTeacher'].includes(L.hairS) && !away) { c.save(); headT(); hairBack(c, L, t); c.restore(); }
    if (!away) pack();
    c.save(); c.scale(1, TS * (1 + br * .005)); drawTorso(c, L, a, p); c.restore();
    if (!away) { const pp = new Path2D(), cx0 = { beginPath() { }, moveTo: (...v) => pp.moveTo(...v), lineTo: (...v) => pp.lineTo(...v), quadraticCurveTo: (...v) => pp.quadraticCurveTo(...v), bezierCurveTo: (...v) => pp.bezierCurveTo(...v), closePath: () => pp.closePath() }; torsoPath(cx0, w, L.top, p, L, L.top === 'tank'); p._torsoClip = pp; }
    if (away) pack();
    // neck with the chin's shadow
    const sk = L.skin, nw = L.fem ? 12 : 14;
    c.beginPath(); c.moveTo(-1, -130); c.lineTo(0, -162); c.lineTo(nw, -162); c.lineTo(nw + 1, -130); c.closePath(); c.fillStyle = sk; c.fill();
    c.fillStyle = shade(sk, -.25); c.fillRect(0, -162, nw, 13); outline(c, inkOf(sk), 2);
    c.save(); headT(); const headM = c.getTransform();
    if (away) drawBackOfHead(c, L, t);
    else {
      drawHead(c, L, E, a, t);
      if (L.mask && !a.maskDown) drawMask(c, L);
      hairFront(c, L, t);
      if (L.headband) headband(c, L);
      hairSide(c, L, t);
      if (!L.cap) drawBrows(c, L, E, a);
      if (L.glasses) drawGlasses(c);
    }
    if (L.cap) { c.beginPath(); c.moveTo(-42, -22); c.quadraticCurveTo(-38, -60, 4, -58); c.quadraticCurveTo(40, -56, 42, -24); c.closePath(); c.fillStyle = L.cap; c.fill(); outline(c, inkOf(L.cap), 2.2); A.rr(c, 20, -30, 38, 8, 3); c.fillStyle = shade(L.cap, -.2); c.fill(); outline(c, inkOf(L.cap), 1.8); }
    if (L.shield && !a.noShield) drawShield(c);
    const hm = base.inverse().multiply(c.getTransform()).transformPoint(new DOMPoint(10, 0));
    c.restore();
    let af = [0, 0, 0];
    if (!p.armFBehind) {
      af = drawArm(c, L, shF[0], shF[1], [p.armF[0] - p.lean, p.armF[1]], false, p.handF, p);
      if (p.crossHand && !away) foldedOver(c, L, shF, p);
      if (p.handF === 'pocket' && L.top === 'hoodieP' && !away) { c.save(); c.scale(1, TS); kangaroo(c, L); c.restore(); }
      if (p.prop && HELD[p.prop]) {
        if (p.prop === 'spoonH') { drawHand(c, L, af[0], af[1], af[2], 'hold', 0); drawHeld(c, p.prop, af, ab, L, a, t); spoonThumb(c, af, L, a); }
        else {
        drawHeld(c, p.prop, af, ab, L, a, t);
        if (p.prop === 'broom' && ab) drawHand(c, L, ab[0], ab[1], ab[2], 'hold', -.14);
        if (p.handF === 'hold' || p.prop === 'broom') drawHand(c, L, af[0], af[1], af[2], 'hold', 0);
        }
        if (p.prop === 'spoonH' && a._spoonIn && !away) { // the bowl is inside: the lips close over it
          c.save(); c.setTransform(headM); const sk = L.skin;
          c.beginPath(); c.ellipse(27.5, 32.5, 4.6, 5.2, 0, 0, TAU); c.fillStyle = shade(sk, -.04); c.fill();
          c.strokeStyle = '#6a2a24'; c.lineWidth = 2; c.lineCap = 'round';
          c.beginPath(); c.moveTo(23.5, 31); c.quadraticCurveTo(27, 29.6, 30.5, 31.2); c.stroke();
          c.strokeStyle = rgba(shade(sk, -.35), .7); c.lineWidth = 1.4; c.beginPath(); c.moveTo(24, 35); c.quadraticCurveTo(27.5, 36.8, 30.5, 35); c.stroke();
          c.restore(); }
        if (p.prop === 'phoneH' && p.handF === 'hold') phoneThumb(c, af, L, a, t);
      } else if (p.prop) { drawProp(c, p.prop, af[0], af[1], af[2] - p.lean, a, t); if (p.handF === 'hold' && HOLD_OVER[p.prop]) drawHand(c, L, af[0], af[1], af[2], 'hold', 0); }
    }
    if (a.blanket && p.lie > .4) { // a thin kumot pulled up to the chest, soft folds, rising with each breath
      const bc = a.blanket, bA = U.clamp((p.lie - .72) / .26, 0, 1), sb = Math.sin(t * .95 + ph) * 2.2, kn = Math.max(0, (p.legF[1] || 0) - .2) * 40;
      c.save(); c.globalAlpha *= bA;
      c.beginPath();
      c.moveTo(-30, -104);
      c.bezierCurveTo(4, -112, 30 + sb, -100, 34 + sb, -70);          // over the chest
      c.bezierCurveTo(40 + sb * .6, -30, 34, -6, 30, 20);              // belly → hips
      c.bezierCurveTo(26 + kn * .3, 70, 22 + kn, 120, 22 + kn * .6, 160); // thighs, knee
      c.bezierCurveTo(22, 196, 30, 214, 24, 232);                       // shins → toes
      c.quadraticCurveTo(14, 246, -6, 246);
      c.lineTo(-44, 250); c.quadraticCurveTo(-58, 200, -62, 120);       // hangs over the mattress edge
      c.quadraticCurveTo(-56, 40, -62, -30); c.quadraticCurveTo(-58, -80, -46, -104);
      c.closePath();
      const gB = c.createLinearGradient(40, 0, -62, 0); gB.addColorStop(0, shade(bc, .12)); gB.addColorStop(.45, bc); gB.addColorStop(1, shade(bc, -.22));
      c.fillStyle = gB; c.fill(); outline(c, inkOf(bc), 2);
      c.save(); c.clip();
      c.strokeStyle = rgba(shade(bc, -.3), .45); c.lineWidth = 2.2;
      [[-40, -60, 20, -30], [-50, 30, 18, 80], [-44, 150, 16, 190], [-54, 200, -20, 238]].forEach(([x0, y0, x1, y1]) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + 10, (y0 + y1) / 2 - 14, x1, y1); c.stroke(); });
      c.strokeStyle = rgba(shade(bc, .3), .35); c.lineWidth = 3; c.beginPath(); c.moveTo(24 + sb, -70); c.quadraticCurveTo(28, 0, 20, 60); c.stroke();
      c.fillStyle = rgba(shade(bc, -.35), .35); c.fillRect(-70, -110, 14, 370); // the folded edge in shadow
      if (a.blanketPrint) { c.fillStyle = rgba(a.blanketPrint, .5); for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(-40 + (i * 37) % 70, -80 + (i * 61) % 310, 5, 0, TAU); c.fill(); } }
      c.restore();
      c.restore();
    }
    const pm = base.inverse().multiply(c.getTransform()).transformPoint(new DOMPoint(af[0], af[1]));
    c.restore();
    a.handX = pm.x; a.handY = pm.y; a.headX = hm.x; a.headY = hm.y;
    a.phoneBack = false;
    a.phoneLit = (p.prop === 'phone' || p.prop === 'phoneH' || p.prop === 'phoneLie' || p.lapProp === 'laptop') && a.phoneOn !== false;
  }

  /* blinking, glancing around, easing the head into each expression */
  function update(a, dt) {
    const tf = a.facing || 1; if (a._f == null) a._f = tf; a._f += (tf - a._f) * Math.min(1, dt * 13); if (Math.abs(tf - a._f) < .02) a._f = tf;
    a._blinkTimer = (a._blinkTimer == null ? 1 + Math.random() * 3 : a._blinkTimer) - dt;
    if (a._blinkTimer < 0) { a._blink = .12; a._blinkTimer = Math.random() < .18 ? .22 : 2.2 + Math.random() * 3.8; }
    if (a._blink > 0) a._blink -= dt;
    if ((a.pose === 'walk' || a.pose === 'run') && a._lx != null) a.walkT = (a.walkT || 0) + Math.min(.2, Math.abs(a.x - a._lx) / 330 * 1.05) + (a.x === a._lx && a.treadmill ? dt * 1.05 : 0);
    a._lx = a.x;
    // idle glances: now and then look a little to the side, then back
    const idleish = !a.talking && ['stand', 'pocket', 'clasp', 'cross', 'hips', 'sit', 'sitTable', 'sitHappy', 'sitTired'].includes(a.pose || 'stand');
    a._gzT = (a._gzT == null ? Math.random() * 3 : a._gzT) - dt;
    if (a._gzT < 0) { a._gzT = 2 + Math.random() * 4; a._gzTo = idleish && Math.random() < .6 ? (Math.random() * 2 - 1) * .8 : 0; }
    if (!idleish) a._gzTo = 0;
    a._gz = (a._gz || 0) + ((a._gzTo || 0) - (a._gz || 0)) * Math.min(1, dt * 3.5);
    const E = EXPR[a.expr] || EXPR.neutral;
    a._et = (a._et || 0) + ((E.tilt || 0) - (a._et || 0)) * Math.min(1, dt * 5);
    a._en = (a._en || 0) + ((E.nod || 0) - (a._en || 0)) * Math.min(1, dt * 5);
  }

  return { CAST, LOOKS, EXPR, PEOPLE, npc, draw, update, setOutfit, previewLook, get outfit() { return Object.assign({}, OUTFIT); } };
})();
