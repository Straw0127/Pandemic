'use strict';
/* ==========================================================================
   CROWD — townspeople and students who live in the background of a scene.
   They walk across on a back lane (smaller, a little hazier: farther away), or
   stand and idle. In 2020 everyone outdoors wears a mask and keeps apart; in
   2018 the plaza is busy; in 2022 masks are a mix. Story code never has to place
   them: setScene asks Crowd.attach(scene, name, opts). Pass { crowd: false } to a
   scene to keep it empty, or { crowd: n } to change how many walk by.
   ========================================================================== */
const Crowd = (() => {
  // where the back lane is on each plate, how big people are there, and who's around
  const SPEC = {
    plaza: e => ({ y: -46, s: .8, walk: e === 2020 ? 1 : 6, stand: e === 2020 ? 0 : 3, mask: e === 2020 ? 1 : e === 2022 ? .4 : 0, shield: e === 2020 ? .5 : 0, speed: e === 2020 ? 70 : 82 }),
    octagon: e => ({ y: -70, s: .74, walk: e === 2020 ? 1 : 3, stand: 0, mask: e === 2020 ? 1 : e === 2022 ? .3 : 0, speed: 66 }),
    street: () => ({ y: -38, s: .84, walk: 3, stand: 1, mask: 1, shield: .4, speed: 74 }),
    gate: () => ({ y: -40, s: .84, walk: 4, stand: 2, mask: .9, uniform: 2022, speed: 78 }),
    corridor: e => ({ y: -34, s: .86, walk: 3, stand: 2, mask: e === 2022 ? .9 : 0, uniform: e, speed: 72, spots: e === 2022 ? [520, 1500, 2400] : [480, 1420, 2350] }),
  };
  const ERA = { street: 2020, gate: 2022 };

  function people(n, sp, seed, era) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const r = U.rng(seed * 131 + i * 977 + 7);
      const mask = r() < (sp.mask || 0);
      const look = Chars.npc(seed * 17 + i * 31 + 5, { mask, shield: mask && r() < (sp.shield || 0), uniform: !!sp.uniform, era: sp.uniform || era });
      out.push({ look, r });
    }
    return out;
  }

  function attach(sc, name, o) {
    o = o || {};
    if (o.crowd === false || !SPEC[name]) return;
    const era = o.era || ERA[name] || 2018;
    const sp = SPEC[name](era);
    if (typeof o.crowd === 'number') sp.walk = o.crowd;
    const seed = (name.length * 13 + era) | 0;
    const laneY = sc.floor + sp.y, W = sc.w;
    const walkers = people(sp.walk, sp, seed, era).map((p, i) => {
      // people going the same way share a pace and start evenly spaced, so nobody walks
      // through anybody (and in 2020 they keep their distance)
      const dir = i % 2 ? -1 : 1, speed = sp.speed * (dir > 0 ? 1 : 1.12) * (.97 + p.r() * .06);
      const span = W + 500, same = Math.ceil(sp.walk / 2), off = (Math.floor(i / 2) + p.r() * .3) * span / same + (dir < 0 ? span * .37 : 0);
      // 2020: people keep apart, so they're spread evenly and never bunch up
      const a = { id: 'crowd' + i, look: p.look, x: 0, y: laneY + (i % 2 ? 8 : 0), s: sp.s * (.94 + p.r() * .1), facing: dir, pose: 'walk',
        expr: 'neutral', alpha: 1, z: -1, phase: p.r() * 6, hidden: false, _crowd: true };
      return { a, dir, speed, span, off };
    });
    const stands = people(sp.stand, sp, seed + 99, era).map((p, i) => {
      const xs = sp.spots || [W * .18, W * .5, W * .82, W * .35];
      const x = xs[i % xs.length] + (p.r() - .5) * 120;
      const pose = ['phone', 'stand', 'cross', 'hips'][(i + seed) % 4];
      return { _crowd: true, id: 'crowdS' + i, look: p.look, x, y: laneY - 6, s: sp.s * .97, facing: p.r() < .5 ? 1 : -1, pose, expr: 'neutral', alpha: 1, z: -1, phase: p.r() * 6, hidden: false };
    });
    const old = sc.sprites; let lastT = null;
    sc.sprites = t => {
      const dt = lastT == null ? 1 / 60 : U.clamp(t - lastT, 0, .1); lastT = t;
      const list = old ? old(t) : [];
      // nobody strolls through a downpour
      const raining = typeof Weather !== 'undefined' && Weather.active && Weather.active();
      if (!raining) for (const w of walkers) {
        const d = (t * w.speed + w.off) % w.span, x = w.dir > 0 ? -250 + d : W + 250 - d;
        const a = w.a; if (a._lx == null || Math.abs(a._lx - x) > 200) a._lx = x; // wrapped around: no giant stride
        a.x = x; Chars.update(a, dt);
        list.push({ y: a.y, z: -1, draw: (c, t2) => Chars.draw(c, a, t2) });
      }
      for (const a of stands) { Chars.update(a, dt); list.push({ y: a.y, z: -1, draw: (c, t2) => Chars.draw(c, a, t2) }); }
      return list;
    };
  }
  return { attach };
})();
