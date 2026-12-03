'use strict';
/* ==========================================================================
   WEATHER — layered rain drawn over the world.
   Outdoors: three depths of streaks (far = thin and slow-looking, near = long,
   bright and fast), splashes where drops hit the ground line, rings in puddles,
   and a cold wash over everything. Indoors (a rainy house): only the sound of it
   on the roof, now and then lightning through the windows and the thunder after.
   Story code: Weather.set({ rain: 0..1, thunder: true }) / Weather.clear().
   A scene opened with { time: 'rain' } turns on the indoor mode by itself.
   ========================================================================== */
const Weather = (() => {
  let cfg = null, flash = 0, nextBolt = 0, rumbleAt = 0;
  const N = 220, drops = [];
  for (let i = 0; i < N; i++) drops.push({ x: Math.random(), y: Math.random(), d: i % 3, s: .7 + Math.random() * .6 });
  const SPL = [];
  function set(o) { cfg = Object.assign({ rain: 1, thunder: false, indoor: false }, o || {}); nextBolt = 0; }
  function clear() { cfg = null; flash = 0; SPL.length = 0; }
  function mode() {
    if (cfg) return cfg;
    const o = G.sceneOpts || {};
    if (o.time === 'rain') return { rain: .6, thunder: true, indoor: true };
    return null;
  }
  function bolt(t) {
    flash = 1;
    rumbleAt = t + .8 + Math.random() * 1.6;
    nextBolt = t + 9 + Math.random() * 14;
  }
  function draw(c, t, vw, vh, dt) {
    const m = mode(); if (!m) { flash = 0; return; }
    if (m.thunder) {
      if (!nextBolt) nextBolt = t + 4 + Math.random() * 6;
      if (t > nextBolt) bolt(t);
      if (rumbleAt && t > rumbleAt) { rumbleAt = 0; if (typeof Sound !== 'undefined') { Sound.sfx('thunder'); } }
    }
    if (!m.indoor && m.rain > 0) {
      const z = G.cam.z, floorY = G.scene ? G.scene.floor : 820;
      const fy = (floorY - G.cam.cy) * z + vh / 2;
      // cold wash
      c.fillStyle = `rgba(40,58,82,${.18 * m.rain})`; c.fillRect(0, 0, vw, vh);
      const n = Math.floor(N * m.rain);
      for (let i = 0; i < n; i++) {
        const p = drops[i], depth = [.45, .75, 1.15][p.d], sp = (1.6 + p.d * .9) * p.s;
        const x = ((p.x * vw + t * 60 * depth + (G.cam.cx * z * .2 * depth)) % (vw + 60) + vw + 60) % (vw + 60) - 30;
        const y = ((p.y + t * sp) % 1.1) * vh - 40, len = 14 + p.d * 16;
        c.strokeStyle = `rgba(200,215,235,${[.18, .3, .5][p.d] * m.rain})`; c.lineWidth = [1, 1.4, 2.1][p.d];
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - len * .18, y + len); c.stroke();
        // near drops that reach the ground splash
        if (p.d === 2 && y + len > fy - 6 && y < fy && Math.random() < .5 && SPL.length < 60) SPL.push({ x, y: fy - Math.random() * 10, t });
      }
      // splashes + puddle rings at the ground line
      for (let i = SPL.length - 1; i >= 0; i--) {
        const s = SPL[i], a = (t - s.t) / .35; if (a > 1) { SPL.splice(i, 1); continue; }
        c.strokeStyle = `rgba(215,228,245,${(1 - a) * .55 * m.rain})`; c.lineWidth = 1.2;
        c.beginPath(); c.ellipse(s.x, s.y, 3 + a * 12, 1 + a * 3, 0, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.moveTo(s.x - 2, s.y); c.lineTo(s.x - 6 - a * 4, s.y - 8 * (1 - a)); c.moveTo(s.x + 2, s.y); c.lineTo(s.x + 6 + a * 4, s.y - 8 * (1 - a)); c.stroke();
      }
      // wet ground sheen
      if (fy < vh) { const g = c.createLinearGradient(0, fy, 0, vh); g.addColorStop(0, `rgba(170,190,215,${.12 * m.rain})`); g.addColorStop(1, 'rgba(170,190,215,0)'); c.fillStyle = g; c.fillRect(0, fy, vw, vh - fy); }
    }
    if (flash > 0) {
      const f = flash > .7 ? 1 : flash / .7, a = (m.indoor ? .32 : .55) * f * (Math.sin(t * 60) > -.3 ? 1 : .4);
      c.fillStyle = `rgba(225,232,255,${a})`; c.fillRect(0, 0, vw, vh);
      flash = Math.max(0, flash - (dt || 1 / 60) * 2.4);
    }
  }
  // true while rain is falling outdoors (the crowd goes home)
  function active() { const m = mode(); return !!(m && !m.indoor && m.rain > 0); }
  return { set, clear, draw, active, bolt: () => bolt(G.t) };
})();
