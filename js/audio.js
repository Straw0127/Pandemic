'use strict';
/* ==========================================================================
   AUDIO — every note and sound in PANDEMIC is synthesized live with the
   Web Audio API (original compositions, no external files, no licensing).
   ========================================================================== */
const Sound = (() => {
  let ctx = null, master, comp, musicBus, sfxBus, ambBus, revIn, noiseBuf, brownBuf;
  const settings = { music: 0.7, sfx: 0.8, amb: 0.8, muted: false };
  const tracks = [];          // active music players (crossfading)
  let curName = null;
  const ambs = {};            // active ambiences
  let schedTimer = null;

  /* ---------- helpers ---------- */
  const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  const QUAL = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], sus2: [0, 2, 7], sus4: [0, 5, 7], add9: [0, 4, 7, 14], '6': [0, 4, 7, 9], m9: [0, 3, 7, 10, 14] };
  function chord(name) {
    const m = /^([A-G][#b]?)([a-z0-9]*)(?:\/([A-G][#b]?))?$/.exec(name);
    const root = NOTE[m[1]], q = QUAL[m[2]] || QUAL[''];
    return { root, tones: q.map(i => root + i), bass: m[3] != null ? NOTE[m[3]] : root };
  }
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  /* place pitch class pc nearest above base midi */
  const up = (pc, base) => { let n = base + ((pc - base) % 12 + 12) % 12; return n; };

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = settings.muted ? 0 : 1;
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .25;
    master.connect(comp); comp.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = settings.music * .55; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = settings.sfx; sfxBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = settings.amb; ambBus.connect(master);
    // reverb
    const conv = ctx.createConvolver(); conv.buffer = impulse(3.2, 2.6);
    revIn = ctx.createGain(); revIn.gain.value = .9; revIn.connect(conv);
    const revOut = ctx.createGain(); revOut.gain.value = .55; conv.connect(revOut); revOut.connect(master);
    // noise buffers
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    brownBuf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const b = brownBuf.getChannelData(0); let last = 0;
    for (let i = 0; i < b.length; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; b[i] = last * 3.5; }
    schedTimer = setInterval(tick, 40);
    document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
  }
  function impulse(sec, decay) {
    const len = Math.floor(ctx.sampleRate * sec), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return buf;
  }
  function applyVolumes() {
    if (!ctx) return;
    const t = ctx.currentTime;
    master.gain.setTargetAtTime(settings.muted ? 0 : 1, t, .05);
    musicBus.gain.setTargetAtTime(settings.music * .55, t, .05);
    sfxBus.gain.setTargetAtTime(settings.sfx, t, .05);
    ambBus.gain.setTargetAtTime(settings.amb, t, .05);
  }

  /* ---------- instruments ---------- */
  function env(g, t, a, peak, d, sus, rel, end) {
    end = Math.max(end, t + a + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(peak * sus, .0002), t + a + d);
    g.gain.setValueAtTime(Math.max(peak * sus, .0002), end);
    g.gain.exponentialRampToValueAtTime(.0001, end + rel);
  }
  function osc(type, f, t, stop, dest, detune) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (detune) o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(stop); return o;
  }
  const INST = {
    piano(dest, t, m, dur, v) {
      const f = mtof(m), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 7), t); lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.6), t + dur + .6);
      lp.connect(g); g.connect(dest);
      const end = t + dur;
      env(g, t, .004, v * .5, .35, .35, .8, end);
      osc('triangle', f, t, end + 1.3, lp);
      const g2 = ctx.createGain(); g2.gain.value = .32; g2.connect(lp); osc('sine', f * 2, t, end + 1.3, g2, 3);
      const g3 = ctx.createGain(); g3.gain.value = .08; g3.connect(lp); osc('sine', f * 3, t, end + .6, g3, -4);
    },
    keys(dest, t, m, dur, v) { // soft lo-fi electric piano
      const f = mtof(m), g = ctx.createGain(); g.connect(dest);
      env(g, t, .01, v * .4, .5, .45, .7, t + dur);
      osc('sine', f, t, t + dur + .8, g);
      const g2 = ctx.createGain(); g2.gain.value = .18; g2.connect(g); osc('triangle', f * 2, t, t + dur + .8, g2, 6);
      const trem = ctx.createOscillator(), tg = ctx.createGain(); trem.frequency.value = 4.5; tg.gain.value = v * .06; trem.connect(tg); tg.connect(g.gain); trem.start(t); trem.stop(t + dur + .8);
    },
    pluck(dest, t, m, dur, v) {
      const src = ctx.createBufferSource(); src.buffer = ks(mtof(m), .996);
      const g = ctx.createGain(); g.gain.value = v * .9; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800;
      src.connect(lp); lp.connect(g); g.connect(dest); src.start(t); src.stop(t + Math.min(1.6, dur + 1.2));
      g.gain.setValueAtTime(v * .9, t + Math.max(.05, dur + .6)); g.gain.exponentialRampToValueAtTime(.0001, t + Math.min(1.6, dur + 1.15));
    },
    uke(dest, t, m, dur, v) {
      const src = ctx.createBufferSource(); src.buffer = ks(mtof(m), .993);
      const g = ctx.createGain(); g.gain.value = v * .8; const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 220;
      src.connect(hp); hp.connect(g); g.connect(dest); src.start(t); src.stop(t + 1.2);
    },
    pad(dest, t, m, dur, v) {
      const f = mtof(m), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = .3;
      lp.connect(g); g.connect(dest);
      const a = Math.min(1.4, dur * .4);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * .16, t + a); g.gain.setValueAtTime(v * .16, t + dur); g.gain.linearRampToValueAtTime(.0001, t + dur + 1.6);
      osc('sawtooth', f, t, t + dur + 1.7, lp, -7); osc('sawtooth', f, t, t + dur + 1.7, lp, 7);
    },
    strings(dest, t, m, dur, v) {
      const f = mtof(m), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1700;
      lp.connect(g); g.connect(dest);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * .13, t + .45); g.gain.setValueAtTime(v * .13, t + dur); g.gain.linearRampToValueAtTime(.0001, t + dur + .9);
      const o1 = osc('sawtooth', f, t, t + dur + 1, lp, -5), o2 = osc('sawtooth', f, t, t + dur + 1, lp, 6);
      const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5.2; vg.gain.value = f * .004; vib.connect(vg); vg.connect(o1.frequency); vg.connect(o2.frequency); vib.start(t); vib.stop(t + dur + 1);
    },
    bass(dest, t, m, dur, v) {
      const f = mtof(m), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600;
      lp.connect(g); g.connect(dest); env(g, t, .01, v * .55, .2, .6, .15, t + dur);
      osc('triangle', f, t, t + dur + .2, lp); const g2 = ctx.createGain(); g2.gain.value = .5; g2.connect(lp); osc('sine', f / 2, t, t + dur + .2, g2);
    },
    bell(dest, t, m, dur, v) {
      const f = mtof(m), g = ctx.createGain(); g.connect(dest); env(g, t, .003, v * .25, 1.4, .01, .3, t + 1.5);
      osc('sine', f, t, t + 2, g); const g2 = ctx.createGain(); g2.gain.value = .35; g2.connect(g); osc('sine', f * 2.76, t, t + 1, g2);
    },
    lead(dest, t, m, dur, v) {
      const f = mtof(m), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
      lp.connect(g); g.connect(dest); env(g, t, .005, v * .16, .1, .7, .08, t + dur);
      osc('square', f, t, t + dur + .1, lp);
    },
    whistle(dest, t, m, dur, v) {
      const f = mtof(m), g = ctx.createGain(); g.connect(dest); env(g, t, .04, v * .22, .1, .8, .12, t + dur);
      const o = osc('sine', f, t, t + dur + .2, g); const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5.5; vg.gain.value = f * .012; vib.connect(vg); vg.connect(o.frequency); vib.start(t); vib.stop(t + dur + .2);
    },
    stab(dest, t, m, dur, v) {
      const f = mtof(m), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3000, t); lp.frequency.exponentialRampToValueAtTime(400, t + .25);
      lp.connect(g); g.connect(dest); env(g, t, .005, v * .14, .15, .2, .1, t + dur);
      osc('sawtooth', f, t, t + dur + .15, lp, -8); osc('sawtooth', f, t, t + dur + .15, lp, 8);
    },
    kick(dest, t, v) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
      g.gain.setValueAtTime(v * .9, t); g.gain.exponentialRampToValueAtTime(.001, t + .32); o.connect(g); g.connect(dest); o.start(t); o.stop(t + .35);
    },
    snare(dest, t, v) { noise(dest, t, .16, v * .45, 'bandpass', 1900, 0.8); const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 190; g.gain.setValueAtTime(v * .25, t); g.gain.exponentialRampToValueAtTime(.001, t + .09); o.connect(g); g.connect(dest); o.start(t); o.stop(t + .1); },
    rim(dest, t, v) { noise(dest, t, .03, v * .35, 'bandpass', 2600, 4); },
    hat(dest, t, v) { noise(dest, t, .045, v * .22, 'highpass', 7500, .7); },
    shaker(dest, t, v) { noise(dest, t, .07, v * .16, 'highpass', 5200, .7, .02); },
    clap(dest, t, v) { for (let i = 0; i < 3; i++) noise(dest, t + i * .011, i === 2 ? .16 : .02, v * .35, 'bandpass', 1250, 1.2); },
  };
  const ksCache = {};
  function ks(f, damp) {
    const key = Math.round(f) + '_' + damp; if (ksCache[key]) return ksCache[key];
    const sr = ctx.sampleRate, len = Math.floor(sr * 1.6), buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    const N = Math.max(2, Math.round(sr / f)), ring = new Float32Array(N);
    for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
    let idx = 0;
    for (let i = 0; i < len; i++) { const a = ring[idx], b2 = ring[(idx + 1) % N]; d[i] = a * .5; ring[idx] = (a + b2) * .5 * damp; idx = (idx + 1) % N; }
    return (ksCache[key] = buf);
  }
  function noise(dest, t, dur, v, ftype, freq, q, attack) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = ftype; f.frequency.value = freq; if (q) f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (attack || .002)); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + dur + .05);
  }

  /* ---------- songs ---------- */
  // melody helper: per-bar arrays of [step, midi, lenSteps]
  function mel(tr, inst, list, bar, step, t, spb, v, transpose) {
    const notes = list[bar % list.length]; if (!notes) return;
    for (const n of notes) if (n[0] === step) inst(tr.out, t, n[1] + (transpose || 0), n[2] * spb, v);
  }
  function voicing(ch, base) { return ch.tones.map(pc => up(pc, base)).sort((a, b) => a - b); }

  /* The PANDEMIC motif: a five-note piano phrase (A–C–E… D–C, then B–A) that every
     quiet moment of the soundtrack comes back to. Two bars, written over Am → F. */
  const MOTIF = [[[0, 69, 2], [2, 72, 2], [4, 76, 6], [10, 74, 2], [12, 72, 4]], [[0, 71, 4], [4, 69, 12]]];
  const SONGS = {
    // main theme: felt piano, a slow pad and the motif; opens bare, then the left hand and strings join
    theme: { bpm: 66, bars: ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm7', 'E'],
      play(tr, bar, s, t, spb, ch) {
        const v = voicing(ch, 57), pat = [0, 1, 2, 1, 3 % v.length, 2, 1, 2];
        if (s % 2 === 0) INST.piano(tr.out, t, v[pat[s / 2] % v.length], spb * 3, .16 + (s === 0 ? .06 : 0));
        if (s === 0) { INST.piano(tr.out, t, up(ch.bass, 33), spb * 16, .32); INST.pad(tr.out, t, up(ch.root, 45), spb * 16, .42); }
        if (tr.loop > 0 && s === 0) voicing(ch, 60).forEach(n => INST.strings(tr.out, t, n, spb * 15, .32));
        if (bar % 4 < 2) mel(tr, INST.piano, MOTIF, bar % 4, s, t, spb, .4, tr.loop % 2 ? 12 : 0);
        else if (bar % 4 === 3 && s === 12) INST.bell(tr.out, t, 88, 1.2, .25);
      } },
    intro: { bpm: 58, bars: ['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'E'], play(tr, bar, s, t, spb, ch) {
      if (s === 0) voicing(ch, 52).forEach(n => INST.pad(tr.out, t, n, spb * 16, .8));
      if (s === 0) INST.bass(tr.out, t, up(ch.bass, 36), spb * 14, .5);
      const arp = voicing(ch, 69); const pat = { 0: 0, 6: 1, 10: 2 };
      if (pat[s] != null) INST.piano(tr.out, t, arp[pat[s]], spb * 4, .35);
      if (bar % 4 === 3 && s === 12) INST.bell(tr.out, t, arp[2] + 12, 1, .4);
      if (bar >= 4 && bar < 6) mel(tr, INST.bell, MOTIF, bar - 4, s, t, spb, .3, 12);
    } },
    menu: { bpm: 70, swing: .12, bars: ['Fmaj7', 'Em7', 'Dm7', 'Cmaj7'], mel: [[[4, 81, 2], [6, 79, 2], [8, 76, 6]], [[4, 79, 2], [6, 76, 2], [8, 74, 6]], [[4, 77, 2], [6, 76, 2], [8, 72, 4], [12, 74, 4]], [[0, 76, 10]]],
      play(tr, bar, s, t, spb, ch) {
        const v = voicing(ch, 57);
        if (s === 0 || s === 10) v.forEach((n, i) => INST.keys(tr.out, t + i * .012, n, spb * (s ? 5 : 8), .45));
        if (s === 0 || s === 8 || s === 11) INST.bass(tr.out, t, up(ch.root, 36), spb * 3, .55);
        if (s === 0 || s === 7 || s === 10) INST.kick(tr.out, t, .45);
        if (s === 4 || s === 12) INST.rim(tr.out, t, .6);
        if (s % 2 === 0) INST.hat(tr.out, t, s % 4 ? .25 : .4);
        if (tr.loop > 0) mel(tr, INST.piano, this.mel, bar, s, t, spb, .32);
      } },
    scroll: { bpm: 82, swing: .14, bars: ['Cmaj7', 'Am7', 'Dm7', 'G7'], mel: [[[2, 76, 2], [4, 79, 4], [10, 76, 2], [12, 74, 4]], [[2, 72, 2], [4, 76, 4], [10, 72, 2], [12, 71, 4]], [[2, 74, 2], [4, 77, 4], [10, 81, 2], [12, 79, 4]], [[0, 77, 4], [6, 74, 2], [8, 71, 8]]],
      play(tr, bar, s, t, spb, ch) {
        const v = voicing(ch, 55);
        if (s === 0 || s === 7) v.forEach((n, i) => INST.keys(tr.out, t + i * .015, n, spb * 6, .4));
        if (s === 0 || s === 10) INST.bass(tr.out, t, up(ch.root, 36), spb * 4, .5);
        if (s === 0 || s === 9) INST.kick(tr.out, t, .4);
        if (s === 4 || s === 12) INST.snare(tr.out, t, .35);
        if (s % 2 === 0) INST.hat(tr.out, t, .22);
        if (tr.loop % 2 === 1) mel(tr, INST.pluck, this.mel, bar, s, t, spb, .45);
      } },
    race: { bpm: 150, bars: ['Em', 'C', 'G', 'D'], play(tr, bar, s, t, spb, ch) {
      const v = voicing(ch, 64); const arp = [v[0], v[1], v[2], v[0] + 12, v[2], v[1]];
      INST.lead(tr.out, t, arp[s % 6] + (s >= 8 ? 12 : 0), spb * .9, .55);
      if (s % 2 === 0) INST.bass(tr.out, t, up(ch.root, 40) + (s % 4 ? 12 : 0), spb * 1.6, .55);
      if (s % 4 === 0) INST.kick(tr.out, t, .7);
      if (s === 4 || s === 12) INST.snare(tr.out, t, .5);
      if (s % 2 === 1) INST.hat(tr.out, t, .3);
    } },
    reflect: { bpm: 62, bars: ['Am', 'F', 'C', 'E'], mel: [[[0, 72, 4], [4, 71, 4], [8, 69, 8]], [[0, 65, 4], [4, 69, 4], [8, 72, 8]], [[0, 76, 6], [6, 74, 2], [8, 72, 8]], [[0, 71, 8], [8, 68, 8]]],
      play(tr, bar, s, t, spb, ch) {
        if (s === 0) { INST.piano(tr.out, t, up(ch.root, 45), spb * 8, .4); INST.pad(tr.out, t, up(ch.root, 57), spb * 16, .5); }
        if (s === 8) INST.piano(tr.out, t, up(ch.tones[2], 52), spb * 8, .3);
        if (s === 4 || s === 12) INST.piano(tr.out, t, up(ch.tones[1], 60), spb * 4, .22);
        if (tr.loop % 2 === 1 && bar < 2) mel(tr, INST.piano, MOTIF, bar, s, t, spb, .42);
        else mel(tr, INST.piano, this.mel, bar, s, t, spb, .42);
      } },
    school: { bpm: 104, bars: ['D', 'A', 'Bm', 'G', 'D', 'A', 'Bm', 'G'],
      mel: [[[0, 78, 2], [2, 81, 2], [4, 78, 2], [6, 76, 2], [8, 74, 4], [12, 76, 2], [14, 78, 2]], [[0, 76, 4], [4, 73, 2], [6, 76, 2], [8, 81, 6], [14, 78, 2]], [[0, 74, 2], [2, 78, 2], [4, 83, 4], [8, 81, 2], [10, 78, 2], [12, 76, 4]], [[0, 74, 6], [6, 71, 2], [8, 74, 4], [12, 76, 4]],
        [[0, 81, 2], [2, 83, 2], [4, 81, 2], [6, 78, 2], [8, 81, 4], [12, 78, 4]], [[0, 76, 2], [2, 78, 2], [4, 76, 2], [6, 73, 2], [8, 76, 8]], [[0, 78, 4], [4, 74, 2], [6, 78, 2], [8, 83, 4], [12, 81, 4]], [[0, 79, 4], [4, 78, 4], [8, 76, 4], [12, 74, 4]]],
      play(tr, bar, s, t, spb, ch) {
        const v = voicing(ch, 55);
        if ([0, 3, 6, 8, 10, 12, 14].includes(s)) v.forEach((n, i) => INST.pluck(tr.out, t + i * .018, n, spb * 2, s === 0 ? .5 : .32));
        if (s === 0 || s === 6 || s === 8) INST.bass(tr.out, t, up(ch.bass, 38), spb * 2, .5);
        if (s % 2 === 0) INST.shaker(tr.out, t, s % 4 ? .5 : .7);
        if (s === 0 || s === 8) INST.kick(tr.out, t, .35);
        if (s === 4 || s === 12) INST.clap(tr.out, t, .35);
        if (tr.loop > 0 || bar >= 4) mel(tr, INST.piano, this.mel, bar, s, t, spb, .38);
      } },
    barkada: { bpm: 116, bars: ['G', 'Em', 'C', 'D'],
      mel: [[[0, 79, 3], [4, 83, 2], [6, 81, 2], [8, 79, 4], [12, 74, 4]], [[0, 76, 3], [4, 79, 2], [6, 78, 2], [8, 76, 6], [14, 74, 2]], [[0, 76, 2], [2, 79, 2], [4, 84, 4], [8, 83, 2], [10, 81, 2], [12, 79, 4]], [[0, 78, 3], [4, 81, 2], [6, 79, 2], [8, 78, 4], [12, 74, 4]]],
      play(tr, bar, s, t, spb, ch) {
        const v = voicing(ch, 60);
        if (s % 4 === 2 || s === 0) v.forEach((n, i) => INST.uke(tr.out, t + i * .012, n, spb, .4));
        if (s === 0 || s === 8) INST.bass(tr.out, t, up(ch.root, 40), spb * 3, .5);
        if (s === 6 || s === 14) INST.bass(tr.out, t, up(ch.tones[2], 40), spb * 2, .4);
        if (s === 4 || s === 12) INST.clap(tr.out, t, .45);
        if (s === 0 || s === 10) INST.kick(tr.out, t, .4);
        if (s % 2 === 1) INST.shaker(tr.out, t, .5);
        if (tr.loop % 2 === 1) mel(tr, INST.whistle, this.mel, bar, s, t, spb, .55);
        else mel(tr, INST.pluck, this.mel, bar, s, t, spb, .5);
      } },
    home: { bpm: 70, bars: ['Cmaj7', 'G/B', 'Am7', 'Fmaj7'], play(tr, bar, s, t, spb, ch) {
      const v = voicing(ch, 60); const order = [0, 1, 2, 3, 2, 1, 2, 1];
      if (s % 2 === 0) INST.piano(tr.out, t, v[order[s / 2] % v.length], spb * 3, .26);
      if (s === 0) { INST.piano(tr.out, t, up(ch.bass, 43), spb * 12, .35); INST.pad(tr.out, t, up(ch.tones[1], 64), spb * 16, .35); }
      if (bar % 2 === 1 && s === 12) INST.bell(tr.out, t, v[v.length - 1] + 12, 1, .25);
    } },
    outside: { bpm: 78, bars: ['Dm', 'Bb', 'Gm', 'A'], play(tr, bar, s, t, spb, ch) {
      if (s % 2 === 0) INST.keys(tr.out, t, up(ch.root, 50) + (s % 4 ? 7 : 0), spb * 1.6, .28);
      if (s === 0) { voicing(ch, 57).forEach(n => INST.pad(tr.out, t, n, spb * 16, .45)); INST.bass(tr.out, t, up(ch.root, 38), spb * 14, .35); }
      if (s === 10 && bar % 2 === 0) INST.bell(tr.out, t, up(ch.tones[1], 76), 1, .22);
    } },
    chat: { bpm: 86, swing: .14, bars: ['Ebmaj7', 'Cm7', 'Fm7', 'Bb7'], mel: [[[4, 79, 2], [6, 82, 2], [8, 79, 4]], [[4, 75, 2], [6, 79, 2], [8, 77, 4]], [[4, 77, 2], [6, 80, 2], [8, 79, 2], [10, 77, 4]], [[0, 74, 8]]],
      play(tr, bar, s, t, spb, ch) {
        const v = voicing(ch, 56);
        if (s === 0 || s === 6 || s === 11) v.forEach((n, i) => INST.pluck(tr.out, t + i * .02, n, spb * 2, .3));
        if (s === 0 || s === 10) INST.bass(tr.out, t, up(ch.root, 36), spb * 4, .5);
        if (s === 0 || s === 7 || s === 10) INST.kick(tr.out, t, .38);
        if (s === 4 || s === 12) INST.rim(tr.out, t, .55);
        if (s % 2 === 0) INST.hat(tr.out, t, .2);
        if (tr.loop > 0) mel(tr, INST.keys, this.mel, bar, s, t, spb, .4);
      } },
    dance: { bpm: 122, bars: ['C', 'G', 'Am', 'F'],
      mel: [[[0, 72, 1], [2, 72, 1], [3, 74, 1], [6, 76, 2], [10, 79, 2], [12, 76, 2]], [[0, 74, 1], [2, 74, 1], [3, 76, 1], [6, 79, 2], [10, 74, 2], [12, 71, 2]], [[0, 72, 1], [2, 72, 1], [3, 74, 1], [6, 76, 2], [10, 81, 2], [12, 79, 2]], [[0, 77, 2], [4, 76, 2], [8, 74, 2], [10, 72, 2], [12, 74, 4]]],
      play(tr, bar, s, t, spb, ch) {
        if (s % 4 === 0) INST.kick(tr.out, t, .75);
        if (s === 4 || s === 12) INST.clap(tr.out, t, .55);
        if (s % 4 === 2) INST.hat(tr.out, t, .45);
        if (s % 2 === 1) INST.shaker(tr.out, t, .3);
        if (s % 4 === 2) INST.bass(tr.out, t, up(ch.root, 36) + 12, spb * 1.5, .55);
        if (s === 0) INST.bass(tr.out, t, up(ch.root, 36), spb * 1.5, .6);
        if ([3, 6, 11].includes(s)) voicing(ch, 60).forEach(n => INST.stab(tr.out, t, n, spb, .6));
        mel(tr, INST.lead, this.mel, bar, s, t, spb, .7, 0);
      } },
    silence: { bpm: 50, bars: ['Am', 'Fmaj7', 'C', 'G', 'Am', 'Fmaj7', 'Dm7', 'E'],
      mel: [[[0, 76, 8], [10, 72, 6]], [[4, 69, 12]], [[0, 67, 8], [8, 64, 8]], [[6, 71, 10]], [[0, 72, 6], [8, 71, 4], [12, 69, 4]], [[2, 65, 14]], [[0, 69, 8], [8, 65, 8]], [[0, 68, 16]]],
      play(tr, bar, s, t, spb, ch) {
        if (s === 0) { INST.pad(tr.out, t, up(ch.root, 45), spb * 16, .55); INST.piano(tr.out, t, up(ch.bass, 40), spb * 16, .3); }
        mel(tr, INST.piano, this.mel, bar, s, t, spb, .33);
      } },
    after: { bpm: 90, bars: ['F', 'C', 'Dm', 'Bb'],
      mel: [[[0, 81, 4], [4, 79, 2], [6, 77, 2], [8, 77, 8]], [[0, 79, 4], [4, 77, 2], [6, 76, 2], [8, 76, 8]], [[0, 77, 4], [4, 76, 2], [6, 74, 2], [8, 74, 4], [12, 72, 4]], [[0, 74, 8], [8, 72, 4], [12, 70, 4]]],
      play(tr, bar, s, t, spb, ch) {
        const v = voicing(ch, 57); const pat = [0, 2, 1, 2];
        if (s % 2 === 0) INST.piano(tr.out, t, v[pat[(s / 2) % 4]] + (s >= 8 ? 12 : 0), spb * 2, .26);
        if (s === 0) { INST.bass(tr.out, t, up(ch.root, 36), spb * 14, .45); voicing(ch, 60).forEach(n => INST.strings(tr.out, t, n, spb * 15, .55)); }
        if (tr.loop > 0) { if (s === 0 || s === 8) INST.kick(tr.out, t, .3); if (s === 4 || s === 12) INST.rim(tr.out, t, .35); }
        if (tr.loop % 2 === 1) mel(tr, INST.piano, this.mel, bar, s, t, spb, .38);
      } },
    ending: { bpm: 74, bars: ['C', 'G/B', 'Am', 'Em/G', 'F', 'C/E', 'Dm7', 'G'],
      mel: [[[0, 76, 6], [6, 74, 2], [8, 72, 4], [12, 79, 4]], [[0, 79, 6], [6, 77, 2], [8, 76, 4], [12, 74, 4]], [[0, 72, 6], [6, 71, 2], [8, 72, 4], [12, 76, 4]], [[0, 71, 12], [12, 72, 2], [14, 74, 2]],
        [[0, 77, 6], [6, 76, 2], [8, 77, 4], [12, 81, 4]], [[0, 79, 6], [6, 77, 2], [8, 76, 4], [12, 72, 4]], [[0, 74, 4], [4, 77, 4], [8, 76, 4], [12, 74, 4]], [[0, 74, 8], [8, 71, 4], [12, 74, 4]]],
      play(tr, bar, s, t, spb, ch) {
        const v = voicing(ch, 55);
        if (s % 2 === 0) INST.piano(tr.out, t, v[[0, 1, 2, 1, 3 % v.length, 2, 1, 2][s / 2] % v.length] + 12, spb * 2, .22);
        if (s === 0) { INST.piano(tr.out, t, up(ch.bass, 36), spb * 14, .4); if (tr.loop > 0) voicing(ch, 60).forEach(n => INST.strings(tr.out, t, n, spb * 15, .6)); }
        mel(tr, INST.piano, this.mel, bar, s, t, spb, .45, tr.loop > 1 ? 12 : 0);
      } },
    credits: { bpm: 70, bars: ['C', 'G/B', 'Am', 'Em/G', 'F', 'C/E', 'Dm7', 'G'], play(tr, bar, s, t, spb, ch) {
      const v = voicing(ch, 55);
      if ([0, 3, 6, 8, 11, 14].includes(s)) INST.pluck(tr.out, t, v[[0, 1, 2, 3, 2, 1][[0, 3, 6, 8, 11, 14].indexOf(s)] % v.length] + 12, spb * 3, .45);
      if (s === 0) { INST.bass(tr.out, t, up(ch.bass, 36), spb * 14, .4); voicing(ch, 60).forEach(n => INST.pad(tr.out, t, n, spb * 16, .4)); }
      if (bar === 2 || bar === 3) mel(tr, INST.bell, MOTIF, bar - 2, s, t, spb, .22, 12);
      else mel(tr, INST.piano, SONGS.ending.mel, bar, s, t, spb, .32, 0);
    } },
  };

  function tick() {
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = tracks.length - 1; i >= 0; i--) {
      const tr = tracks[i];
      if (tr.dead && now > tr.deadAt) { try { tr.out.disconnect(); } catch (e) { } tracks.splice(i, 1); continue; }
      if (tr.dead) continue;
      if (tr.next < now - .2) tr.next = now + .05; // tab was asleep: don't burst
      const song = tr.song, spb = 60 / song.bpm / 4;
      while (tr.next < now + .25) {
        const ch = tr.chords[tr.bar];
        const sw = (tr.step % 2 === 1) ? spb * (song.swing || 0) : 0;
        try { song.play(tr, tr.bar, tr.step, tr.next + sw, spb, ch); } catch (e) { console.warn(e); }
        tr.next += spb; tr.step++;
        if (tr.step >= 16) { tr.step = 0; tr.bar++; if (tr.bar >= song.bars.length) { tr.bar = 0; tr.loop++; } }
      }
    }
  }

  function music(name, fade) {
    if (fade == null) fade = 2.2;
    if (!ctx) { curName = name; return; }
    if (name === curName && tracks.some(t => !t.dead)) return;
    curName = name;
    const now = ctx.currentTime;
    for (const tr of tracks) if (!tr.dead) { tr.dead = true; tr.deadAt = now + fade + 2.5; tr.out.gain.cancelScheduledValues(now); tr.out.gain.setValueAtTime(tr.out.gain.value, now); tr.out.gain.linearRampToValueAtTime(0.0001, now + fade); }
    if (!name || !SONGS[name]) return;
    const song = SONGS[name], out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now); out.gain.linearRampToValueAtTime(1, now + Math.max(.3, fade * .8));
    out.connect(musicBus); const send = ctx.createGain(); send.gain.value = .35; out.connect(send); send.connect(revIn);
    tracks.push({ name, song, out, chords: song.bars.map(chord), bar: 0, step: 0, loop: 0, next: now + .08, dead: false });
  }

  /* ---------- SFX ---------- */
  function sweep(type, f0, f1, t, dur, v, dest) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .05);
  }
  function tone(f, t, dur, v, dest, type) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .02); }
  function rev(node, amt) { const s = ctx.createGain(); s.gain.value = amt; node.connect(s); s.connect(revIn); }
  const SFX = {
    click(t, d) { tone(1400, t, .04, .12, d); },
    hover(t, d) { tone(2200, t, .025, .04, d); },
    notif(t, d) { tone(1318, t, .14, .22, d); tone(1760, t + .09, .22, .2, d); },
    buzz(t, d) { for (let i = 0; i < 2; i++) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = 95; g.gain.setValueAtTime(.0001, t + i * .28); g.gain.linearRampToValueAtTime(.05, t + i * .28 + .02); g.gain.setValueAtTime(.05, t + i * .28 + .18); g.gain.linearRampToValueAtTime(.0001, t + i * .28 + .2); o.connect(g); g.connect(d); o.start(t + i * .28); o.stop(t + i * .28 + .22); } },
    send(t, d) { sweep('sine', 500, 1100, t, .12, .18, d); },
    recv(t, d) { tone(880, t, .1, .12, d); tone(1175, t + .06, .14, .1, d); },
    type(t, d) { noise(d, t, .025, .12 + Math.random() * .06, 'bandpass', 3000 + Math.random() * 1500, 1.5); },
    lock(t, d) { noise(d, t, .03, .3, 'bandpass', 2200, 3); noise(d, t + .05, .04, .2, 'bandpass', 1500, 3); },
    unlock(t, d) { tone(1046, t, .06, .1, d); tone(1568, t + .05, .08, .08, d); },
    impact(t, d) {
      sweep('sine', 120, 28, t, 2.2, .9, d); noise(d, t, 1.4, .5, 'lowpass', 900, .5);
      const g = ctx.createGain(); g.gain.value = 1; g.connect(d); rev(g, 1.2); sweep('triangle', 220, 55, t, 1.5, .35, g); noise(g, t, 2.5, .25, 'bandpass', 400, .6);
    },
    riser(t, d) {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2.5;
      f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(7000, t + 2.8);
      const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.45, t + 2.8); g.gain.linearRampToValueAtTime(.0001, t + 2.95);
      s.connect(f); f.connect(g); g.connect(d); rev(g, .8); s.start(t); s.stop(t + 3);
      const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(80, t); o.frequency.exponentialRampToValueAtTime(640, t + 2.8);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1200; og.gain.setValueAtTime(.0001, t); og.gain.exponentialRampToValueAtTime(.12, t + 2.8); og.gain.linearRampToValueAtTime(.0001, t + 2.95);
      o.connect(lp); lp.connect(og); og.connect(d); o.start(t); o.stop(t + 3);
    },
    whoosh(t, d) {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
      f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2500, t + .45); f.frequency.exponentialRampToValueAtTime(400, t + .9);
      const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.35, t + .45); g.gain.exponentialRampToValueAtTime(.0001, t + .95);
      s.connect(f); f.connect(g); g.connect(d); rev(g, .5); s.start(t); s.stop(t + 1);
    },
    chime(t, d) { const g = ctx.createGain(); g.gain.value = 1; g.connect(d); rev(g, .8);[1568, 1976, 2349, 3136].forEach((f, i) => tone(f, t + i * .07, 1.4, .07, g)); },
    door(t, d) { sweep('sine', 90, 50, t + .35, .25, .5, d); noise(d, t + .35, .2, .3, 'lowpass', 500); sweep('sawtooth', 300, 520, t, .35, .03, d); },
    cabinet(t, d) { sweep('sawtooth', 420, 260, t, .3, .03, d); noise(d, t + .3, .12, .25, 'lowpass', 900); },
    step(t, d) { noise(d, t, .07, .12, 'lowpass', 400 + Math.random() * 200); },
    storebell(t, d) { const g = ctx.createGain(); g.connect(d); rev(g, .6); tone(1318, t, .6, .18, g); tone(1046, t + .25, .9, .18, g); },
    beep(t, d) { tone(2000, t, .12, .12, d, 'square'); },
    cash(t, d) { tone(1800, t, .07, .1, d, 'square'); tone(1800, t + .12, .07, .1, d, 'square'); noise(d, t + .25, .2, .2, 'highpass', 3000); },
    spray(t, d) { noise(d, t, .35, .25, 'highpass', 4000, .5, .03); },
    pour(t, d) { noise(d, t, 1.1, .12, 'bandpass', 1800, 2, .08); noise(d, t + .2, .8, .08, 'bandpass', 2600, 3, .1); },
    thunder(t, d) { const g = ctx.createGain(); g.connect(d); rev(g, 1.4); noise(g, t, 2.6, .5, 'lowpass', 160, .7, .05); noise(g, t + .15, 1.8, .35, 'lowpass', 320, .8, .02); noise(g, t + .6, 2.2, .25, 'lowpass', 120, .6, .3); },
    thud(t, d) { tone(90, t, .18, .3, d); noise(d, t, .08, .2, 'lowpass', 400, 1); },
    pickup(t, d) { tone(880, t, .08, .12, d); tone(1320, t + .06, .12, .12, d); },
    bell(t, d) { const g = ctx.createGain(); g.connect(d); rev(g, .9); for (let i = 0; i < 6; i++) { tone(1046, t + i * .22, .2, .2, g, 'square'); } },
    shutter(t, d) { noise(d, t, .05, .5, 'highpass', 2000); noise(d, t + .08, .07, .4, 'bandpass', 1500, 2); },
    laugh(t, d) { // crowd laughter: bursts of formant-ish noise
      for (let i = 0; i < 14; i++) { const tt = t + i * .09 + Math.random() * .05; noise(d, tt, .09, .07 + Math.random() * .05, 'bandpass', 700 + Math.random() * 900, 4); }
    },
    coin(t, d) { tone(988, t, .06, .12, d, 'square'); tone(1319, t + .06, .15, .12, d, 'square'); },
    crash(t, d) { noise(d, t, .45, .5, 'lowpass', 1200); sweep('sawtooth', 200, 40, t, .3, .2, d); },
    count(t, d) { tone(660, t, .2, .2, d, 'square'); },
    go(t, d) { tone(1320, t, .5, .22, d, 'square'); },
    win(t, d) { [784, 988, 1175, 1568].forEach((f, i) => tone(f, t + i * .11, .3, .14, d, 'square')); },
    lose(t, d) { [523, 466, 415, 349].forEach((f, i) => tone(f, t + i * .16, .3, .12, d, 'triangle')); },
    heart(t, d) { sweep('sine', 70, 40, t, .18, .5, d); sweep('sine', 70, 40, t + .22, .18, .35, d); },
    thermo(t, d) { tone(2400, t, .09, .1, d, 'square'); tone(2400, t + .14, .09, .1, d, 'square'); },
    pop(t, d) { sweep('sine', 300, 900, t, .08, .15, d); },
    shutter(t, d) { noise(d, t, .03, .35, 'highpass', 2500, 1); noise(d, t + .07, .04, .25, 'bandpass', 1800, 2); },
    paper(t, d) { noise(d, t, .25, .15, 'highpass', 2500, .5, .05); },
  };
  function sfx(name, delay) {
    if (!ctx || !SFX[name]) return;
    try { SFX[name](ctx.currentTime + (delay || 0) + .01, sfxBus); } catch (e) { console.warn(e); }
  }

  /* ---------- ambience ---------- */
  function loopNoise(buf, dest) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = 0; s.connect(dest); s.start(ctx.currentTime, Math.random()); return s; }
  function filt(type, f, q) { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q) n.Q.value = q; return n; }
  const AMB = {
    birds(o) { const iv = setInterval(() => { if (Math.random() < .45) { const t = ctx.currentTime + Math.random() * .3, base = 2500 + Math.random() * 2500, n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) { const f0 = base * (1 + Math.random() * .2); sweep('sine', f0, f0 * (Math.random() < .5 ? 1.35 : .75), t + i * .11, .08, .05, o); } } }, 700); return () => clearInterval(iv); },
    crickets(o) { const iv = setInterval(() => { const t = ctx.currentTime; for (let k = 0; k < 2; k++) { const f = 4300 + k * 600 + Math.random() * 200; for (let i = 0; i < 3; i++) tone(f, t + k * .37 + i * .05, .035, .025, o); } }, 650); return () => clearInterval(iv); },
    traffic(o) {
      const f = filt('lowpass', 380), g = ctx.createGain(); g.gain.value = .5; const s = loopNoise(brownBuf, f); f.connect(g); g.connect(o);
      const iv = setInterval(() => { if (Math.random() < .3) { const t = ctx.currentTime, d = 3.5, oo = ctx.createOscillator(), og = ctx.createGain(), lp = filt('lowpass', 500); oo.type = 'sawtooth'; oo.frequency.setValueAtTime(38 + Math.random() * 12, t); oo.frequency.linearRampToValueAtTime(30, t + d); og.gain.setValueAtTime(.0001, t); og.gain.linearRampToValueAtTime(.08, t + d * .5); og.gain.linearRampToValueAtTime(.0001, t + d); oo.connect(lp); lp.connect(og); og.connect(o); oo.start(t); oo.stop(t + d + .1); } }, 2500);
      return () => { clearInterval(iv); s.stop(); };
    },
    murmur(o) {
      const nodes = []; for (let i = 0; i < 5; i++) { const f = filt('bandpass', 350 + i * 230, 3), g = ctx.createGain(); g.gain.value = 0; const s = loopNoise(noiseBuf, f); f.connect(g); g.connect(o); nodes.push({ s, g }); }
      const iv = setInterval(() => { const t = ctx.currentTime; nodes.forEach(n => n.g.gain.setTargetAtTime(Math.random() < .55 ? .12 + Math.random() * .2 : .02, t, .06)); }, 140);
      return () => { clearInterval(iv); nodes.forEach(n => n.s.stop()); };
    },
    fan(o) { const f = filt('lowpass', 520), g = ctx.createGain(); g.gain.value = .22; const s = loopNoise(noiseBuf, f); f.connect(g); g.connect(o); const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 9; lg.gain.value = .04; l.connect(lg); lg.connect(g.gain); l.start(); return () => { s.stop(); l.stop(); }; },
    rain(o) { const f = filt('highpass', 900), f2 = filt('lowpass', 7000), g = ctx.createGain(); g.gain.value = .35; const s = loopNoise(noiseBuf, f); f.connect(f2); f2.connect(g); g.connect(o);
      const iv = setInterval(() => { for (let i = 0; i < 3; i++) if (Math.random() < .6) noise(o, ctx.currentTime + Math.random() * .2, .03, .08, 'bandpass', 2000 + Math.random() * 3000, 3); }, 120); return () => { clearInterval(iv); s.stop(); }; },
    wind(o) { const f = filt('bandpass', 500, .7), g = ctx.createGain(); g.gain.value = .18; const s = loopNoise(brownBuf, f); f.connect(g); g.connect(o); const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = .12; lg.gain.value = 300; l.connect(lg); lg.connect(f.frequency); l.start(); return () => { s.stop(); l.stop(); }; },
    hum(o) { const g = ctx.createGain(); g.gain.value = .05; g.connect(o); const a = ctx.createOscillator(); a.frequency.value = 120; a.connect(g); a.start(); const f = filt('lowpass', 900), g2 = ctx.createGain(); g2.gain.value = .08; const s = loopNoise(noiseBuf, f); f.connect(g2); g2.connect(o); return () => { a.stop(); s.stop(); }; },
    sizzle(o) { const f = filt('highpass', 3000), g = ctx.createGain(); g.gain.value = .09; const s = loopNoise(noiseBuf, f); f.connect(g); g.connect(o); const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 3.3; lg.gain.value = .04; l.connect(lg); lg.connect(g.gain); l.start(); return () => { s.stop(); l.stop(); }; },
    water(o) { const f = filt('bandpass', 1400, .8), g = ctx.createGain(); g.gain.value = .16; const s = loopNoise(noiseBuf, f); f.connect(g); g.connect(o); return () => s.stop(); },
    rooster(o) { const iv = setInterval(() => { if (Math.random() < .35) { const t = ctx.currentTime; sweep('sawtooth', 520, 880, t, .18, .015, o); sweep('sawtooth', 880, 700, t + .18, .5, .015, o); sweep('sawtooth', 700, 420, t + .68, .3, .012, o); } }, 4200); return () => clearInterval(iv); },
    room(o) { const f = filt('lowpass', 250), g = ctx.createGain(); g.gain.value = .12; const s = loopNoise(brownBuf, f); f.connect(g); g.connect(o); return () => s.stop(); },
    clock(o) { const iv = setInterval(() => noise(o, ctx.currentTime, .02, .06, 'bandpass', 3500, 5), 1000); return () => clearInterval(iv); },
    kids(o) { const iv = setInterval(() => { if (Math.random() < .25) { const t = ctx.currentTime; const f = 500 + Math.random() * 400; sweep('triangle', f, f * 1.4, t, .25, .02, o); sweep('triangle', f * 1.3, f, t + .25, .3, .02, o); } }, 900); return () => clearInterval(iv); },
  };
  function amb(list, fade) {
    list = list || []; if (fade == null) fade = 1.5;
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const k of Object.keys(ambs)) if (!list.includes(k)) {
      const a = ambs[k]; delete ambs[k];
      a.g.gain.cancelScheduledValues(now); a.g.gain.setValueAtTime(a.g.gain.value, now); a.g.gain.linearRampToValueAtTime(.0001, now + fade);
      setTimeout(() => { try { a.stop(); a.g.disconnect(); } catch (e) { } }, fade * 1000 + 200);
    }
    for (const k of list) if (!ambs[k] && AMB[k]) {
      const g = ctx.createGain(); g.gain.setValueAtTime(.0001, now); g.gain.linearRampToValueAtTime(1, now + fade); g.connect(ambBus);
      ambs[k] = { g, stop: AMB[k](g) };
    }
  }

  /* ---------- race engine sound ---------- */
  let eng = null;
  function engine(on, speed) {
    if (!ctx) return;
    if (on && !eng) {
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = filt('lowpass', 700);
      o.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = 12; o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(sfxBus); g.gain.value = 0; o.start(); o2.start(); eng = { o, o2, g };
    }
    if (!on && eng) { const e = eng; eng = null; e.g.gain.setTargetAtTime(0, ctx.currentTime, .1); setTimeout(() => { try { e.o.stop(); e.o2.stop(); } catch (x) { } }, 500); return; }
    if (eng) { const f = 45 + speed * 110; eng.o.frequency.setTargetAtTime(f, ctx.currentTime, .05); eng.o2.frequency.setTargetAtTime(f * .5, ctx.currentTime, .05); eng.g.gain.setTargetAtTime(.05 + speed * .05, ctx.currentTime, .05); }
  }

  return {
    init, music, sfx, amb, engine, settings, applyVolumes,
    get ready() { return !!ctx; },
    get current() { return curName; },
    duck(v, sec) { if (!ctx) return; musicBus.gain.setTargetAtTime(settings.music * .55 * v, ctx.currentTime, sec || .5); },
  };
})();
