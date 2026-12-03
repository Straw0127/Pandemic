'use strict';
/* ==========================================================================
   STORY — part 3: the long-form structure.
   PRESENT (Sept 2020) → PAST (2018 → March 13, 2020) → PRESENT (late 2020–21)
   → FUTURE (2022). Every chapter is split into Parts.
   · DAY.morning     — a whole ordinary quarantine morning, played by hand
   · PAST.*          — the memories, now lived in order instead of as flashes
   · Hoops           — one-on-one shooting with Caloy (tap/Space when the arc is right)
   · SHIFT.*         — the time jumps (clock → past, forward montage, future reveal)
   ========================================================================== */

/* ---------------- a Part card inside a chapter ---------------- */
SX.part = async function (n, fil, en) {
  E.clearText(); E.fadeNow(1, '#000');
  await E.card([`IKA-${n} NA BAHAGI`, `PART ${n}`], [fil, en], 2600);
};

/* ---------------- Hoops: shoot when the power arc is in the green ---------------- */
const Hoops = (() => {
  function play(o) {
    o = Object.assign({ shots: 5, who: ['Caloy', 'Caloy'] }, o);
    return new Promise(done => {
      let made = 0, taken = 0, them = 0, raf = 0, t0 = performance.now(), flying = null, msg = '';
      const html = `<h2>${U.esc(L(['ONE-ON-ONE KAY CALOY', 'ONE-ON-ONE WITH CALOY']))}</h2>
        <canvas class="hp-cv" width="760" height="420" style="width:100%;max-width:760px;border-radius:12px;background:#1d2633"></canvas>
        <p class="wd-note">${U.esc(L(['Pindutin ang TIRA (o Space/Enter) pag nasa berde ang palaso.', 'Press SHOOT (or Space/Enter) when the arrow is in the green.']))}</p>
        <div class="btns"><button class="btn" data-shoot="1">${U.esc(L(['TIRA', 'SHOOT']))}</button></div>`;
      const p = Panel.show(html, () => { cancelAnimationFrame(raf); done({ made, them }); });
      const cv = p.querySelector('canvas'), c = cv.getContext('2d');
      const zone = () => { const w = .2 - taken * .02; return [.5 - w / 2, .5 + w / 2]; };
      const draw = now => {
        const t = (now - t0) / 1000, k = (Math.sin(t * (2.4 + taken * .35)) + 1) / 2;
        c.clearRect(0, 0, 760, 420);
        // court, hoop
        c.fillStyle = '#3a4a5c'; c.fillRect(0, 330, 760, 90); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); c.arc(640, 420, 230, Math.PI, Math.PI * 1.5); c.stroke();
        c.fillStyle = '#e9e9e9'; c.fillRect(660, 70, 10, 260); c.fillStyle = '#fafafa'; c.fillRect(600, 60, 90, 60); c.strokeStyle = '#d33'; c.strokeRect(625, 80, 40, 30);
        c.strokeStyle = '#e0662a'; c.lineWidth = 5; c.beginPath(); c.ellipse(615, 125, 26, 6, 0, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(592 + i * 12, 128); c.lineTo(600 + i * 8, 160); c.stroke(); }
        // meter
        const [a, b] = zone();
        c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(60, 380, 420, 16); c.fillStyle = '#4caf50'; c.fillRect(60 + a * 420, 380, (b - a) * 420, 16);
        if (!flying) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(60 + k * 420, 376); c.lineTo(52 + k * 420, 362); c.lineTo(68 + k * 420, 362); c.fill(); }
        draw.k = k;
        // ball
        if (flying) {
          const u = Math.min(1, (now - flying.t) / 900), x = 140 + (615 - 140) * u, y = 300 - Math.sin(u * Math.PI) * 260 + (125 - 300) * u + (flying.ok ? 0 : (flying.miss * u * u));
          c.fillStyle = '#e0662a'; c.beginPath(); c.arc(flying.ok || u < .8 ? x : x + (u - .8) * 200 * Math.sign(flying.miss), y, 16, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#7a2e0e'; c.lineWidth = 1.5; c.stroke();
          if (u >= 1 && !flying.done) { flying.done = true; Sound.sfx(flying.ok ? 'chime' : 'thud'); setTimeout(next, 700); }
        } else { c.fillStyle = '#e0662a'; c.beginPath(); c.arc(140, 300, 16, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = '#fff'; c.font = '600 22px system-ui, sans-serif'; c.fillText(`${L(['Ikaw', 'You'])} ${made}  ·  ${L(o.who)} ${them}`, 24, 36);
        c.font = '18px system-ui, sans-serif'; c.fillStyle = '#ffe08a'; c.fillText(msg, 24, 66);
        raf = requestAnimationFrame(draw);
      };
      const next = () => {
        flying = null;
        if (taken >= o.shots) { cancelAnimationFrame(raf); const cl = Panel.close; done({ made, them }); cl(); return; }
      };
      p.querySelector('[data-shoot]').onclick = () => {
        if (flying || taken >= o.shots) return;
        const k = draw.k || 0, [a, b] = zone(), ok = k >= a && k <= b;
        taken++; if (ok) made++;
        // Caloy shoots back after each of yours; he's good but not perfect
        if ((taken * 7 + 3) % 5 !== 0) them++;
        msg = ok ? L(['Pasok! Swish.', 'In! Swish.']) : L([k < a ? 'Kulang sa lakas…' : 'Sobrang lakas…', k < a ? 'Too soft…' : 'Too hard…']);
        flying = { t: performance.now(), ok, miss: k < a ? 60 : -60 };
        Sound.sfx('whoosh');
      };
      raf = requestAnimationFrame(draw);
    });
  }
  return { play };
})();

/* ==========================================================================
   DAY — an ordinary quarantine morning (Sept 16, 2020). Played, not watched.
   ========================================================================== */
const DAY = {
  async morning() {
    const { say, think, wait, scene, put, act, walk, cam, ex, pick, music, amb, explore, done, obj, close, closeEnd, cex } = SX;
    E.grade('y2020', 0);
    scene('house', { time: 'day', state: {} }, { cx: 1180, cy: 470, z: 1.3 });
    put('migs', 'migs20', 1250, { pose: 'sleep', seat: 150, facing: -1, expr: 'closed', blanket: '#9db8d6' });
    put('mama', 'mama', 3230, { facing: 1, pose: 'cook', expr: 'neutral' });
    amb(['fan', 'birds'], 1.5); music(null, 1);
    await E.fade(0, 2400);
    E.loc(['Bahay', 'Home'], ['Setyembre 16, 2020 · 7:02 AM', 'September 16, 2020 · 7:02 AM']);
    Sound.sfx('beep'); await wait(500); Sound.sfx('beep'); await wait(500); Sound.sfx('beep');
    await think("…Alarm. Para saan pa? Wala namang pasok.", '…An alarm. What for? There\'s no school.');
    await think("Pero sabi ni Ma'am sa GC, \"gumising pa rin nang maaga para di masira ang body clock.\"", "But Ma'am said in the GC, \"keep waking up early so your body clock doesn't break.\"");
    ex('migs', 'sleepy', 'sitTired'); act('migs').blanket = null;
    await wait(900);
    await think("Sige na nga.", 'Fine.');
    await cam({ cx: 900, z: 1.05, cy: 450 }, 1600);
    const S = { dressed: false, coffee: false, cooked: false, ate: false, washed: false, tv: false };
    const upd = () => obj([
      ["Magbihis (aparador)", 'Get dressed (cabinet)', S.dressed],
      ['Magtimpla ng kape sa kusina', 'Make coffee in the kitchen', S.coffee],
      ['Tulungan si Mama magluto', 'Help Mom cook', S.cooked],
      ['Mag-almusal kasama si Mama', 'Have breakfast with Mom', S.ate],
      ['Maghugas ng pinggan', 'Wash the dishes', S.washed],
    ], false);
    upd();
    const sp = G.scene.spots;
    await explore({
      minX: 70, maxX: 3640,
      hotspots: [
        { x: sp.cabinet, y: 520, w: 220, h: 380, label: ['Aparador', 'Cabinet'], goal: () => !S.dressed, async act() {
          Sound.sfx('cabinet');
          const changed = await Wardrobe.open();
          E.actor('migs').look = 'migs20';
          if (changed) await think(L(Wardrobe.comment()), L(Wardrobe.comment()));
          else await think("Ito na lang ulit. Wala rin namang makakakita.", "Same as always. Nobody's going to see me anyway.");
          S.dressed = true; upd();
        } },
        { x: sp.window, y: 400, w: 220, h: 260, label: ['Bintana', 'Window'], async act() { ex('migs', 'neutral', 'lookUp'); await think("May nagwawalis sa kabila. May tricycle na dumaan, walang sakay.", "Someone's sweeping next door. A tricycle passes, empty."); ex('migs', 'neutral', 'stand'); } },
        { x: sp.table, y: 560, w: 200, h: 260, label: ['Mesa', 'Desk'], async act() { await think("Module 1. Di ko pa nabubuksan. Bukas na lang. …Sabi ko rin 'yan kahapon.", "Module 1. Haven't opened it. Tomorrow. …I said that yesterday too."); } },
        { x: sp.stove - 120, y: 540, w: 160, h: 260, label: ['Kape', 'Coffee'], enabled: () => !S.coffee, goal: () => S.dressed && !S.coffee, async act() {
          if (!S.dressed) { await think("Magbihis muna. Baka mapagalitan ako ni Mama na naka-pantulog pa rin hanggang tanghali.", "Get dressed first. Mom'll scold me if I'm still in sleepwear by noon."); return; }
          const m = act('migs'); m.facing = 1;
          const k = await pick('coffee', ["Anong kape?", 'Which coffee?'], [["3-in-1. Classic.", '3-in-1. Classic.'], ["Barako ni Lolo, walang asukal.", "Lolo's barako, no sugar."], ['Gatas na lang. Bata pa \'ko.', "Just milk. I'm still a kid."]]);
          m.pose = 'mug'; Sound.sfx('pour'); await wait(1400);
          m.pose = 'drink'; await wait(1300); m.pose = 'mug';
          await think(['Tamis. Parang umaga dati.', 'Pait. Gising na gising.', 'Mainit na gatas. Parang Grade 3 ulit.'][k], ['Sweet. Like mornings used to be.', 'Bitter. Very awake now.', 'Warm milk. Like Grade 3 again.'][k]);
          m.pose = 'stand'; S.coffee = true; upd();
        } },
        { x: sp.stove, y: 540, w: 200, h: 300, label: ['Kausapin si Mama', 'Talk to Mom'], enabled: () => !S.cooked, goal: () => S.coffee && !S.cooked, async act() {
          if (!S.coffee) { await say('mama', 'smile', "Kape ka muna, 'nak. Mukha kang zombie.", 'Coffee first, anak. You look like a zombie.'); return; }
          await DAY.cook();
          S.cooked = true; upd();
        } },
        { x: sp.dining, y: 560, w: 200, h: 300, label: ['Hapag', 'Dining table'], enabled: () => S.cooked && !S.ate, goal: () => S.cooked && !S.ate, async act() { await DAY.breakfast(); S.ate = true; upd(); } },
        { x: sp.stove - 260, y: 560, w: 160, h: 260, label: ['Lababo', 'Sink'], enabled: () => S.ate && !S.washed, goal: () => S.ate && !S.washed, async act() {
          const m = act('migs'); m.x = sp.stove - 250; m.facing = 1; m.pose = 'wash';
          (G.furn || []).forEach(f => { if (f.kind === 'dtable') f.dishes = []; }); // the plates went to the sink Sound.amb(['fan', 'birds', 'water'], .5);
          await think("Tatlong plato, dalawang baso, isang kawali. Dati, anim na plato pag Linggo.", 'Three plates, two glasses, one pan. On Sundays it used to be six.');
          await wait(1800); m.pose = 'stand'; Sound.amb(['fan', 'birds'], .5);
          await think("Tapos. Ang bilis pala pag dalawa lang kayo.", 'Done. Goes fast when it\'s just the two of you.');
          S.washed = true; upd(); done();
        } },
        { x: sp.tv, y: 540, w: 260, h: 220, label: ['TV', 'TV'], async act() { S.tv = true; await think("Mamaya na. Pagkatapos ng gawain.", 'Later. After the chores.'); } },
      ],
    });
    obj(null);
    /* the sofa, the news, the long middle of the day */
    await E.fade(1, 900);
    scene('house', { time: 'day', state: { tvOn: true } }, { cx: 1960, cy: 470, z: 1.2 });
    // on the sofa itself: back against it, feet at its front edge (the coffee table in front of Migs)
    put('migs', 'migs20', 1712, { pose: 'sitMug', y: 728, s: .96, seat: 150, facing: 1, expr: 'tired' });
    put('mama', 'mama', 1890, { pose: 'sit', y: 728, s: .96, seat: 150, facing: 1, expr: 'neutral' });
    await E.fade(0, 1400);
    E.loc(['Sala', 'Living room'], ['9:15 AM', '9:15 AM']);
    await say('tv', '', "…patuloy pa rin ang GCQ sa lalawigan hanggang katapusan ng buwan. Paalala ng DOH: mask, hugas-kamay, at iwas-siksikan…", "…the province stays under GCQ until the end of the month. The DOH reminds everyone: masks, handwashing, and no crowds…", { name: ['Balita sa TV', 'TV news'] });
    await say('mama', 'tired', "Paulit-ulit na lang. Sana may magandang balita naman minsan.", 'Same thing every day. I wish they\'d have good news for once.');
    const i = await pick('tv', null, [['"Ma, ilipat ko sa teleserye?"', '"Ma, should I switch to the teleserye?"'], ['"Malapit na rin \'to, Ma."', '"It\'ll be over soon, Ma."'], ['(Isandal ang ulo sa balikat ni Mama.)', "(Rest your head on Mom's shoulder.)"]]);
    if (i === 0) { await say('migs', 'smile', "Ma, teleserye na lang. Rerun pero at least may happy ending.", "Ma, let's watch the teleserye. It's a rerun, but at least it has a happy ending."); await say('mama', 'laugh', "Sige. Alam ko na rin naman ending. Pero iiyak pa rin ako.", "Fine. I know the ending already. I'll still cry."); }
    else if (i === 1) { await say('migs', 'neutral', "Malapit na rin 'to, Ma. Siguro.", "It'll be over soon, Ma. Probably."); await say('mama', 'softsad', "Sana nga, 'nak. Para makauwi na si Papa mo.", "I hope so, anak. So your Papa can come home."); }
    else { ex('migs', 'closed'); await wait(1200); await say('mama', 'smile', "Ang laki mo na para d'yan. …Pero sige lang.", "You're too big for that now. …But go ahead."); }
    await close({ who: 'mama', look: 'mama', expr: 'softsad', shot: 'medium', light: 'window', side: 1, hold: 600 });
    await say('mama', 'softsad', "Alam mo, 'nak… okay lang ma-bored. Okay lang malungkot. Basta sabihin mo lang sa'kin, ha.", "You know, anak… it's okay to be bored. It's okay to be sad. Just tell me, okay?");
    cex('smile');
    await say('mama', 'smile', "Di mo kailangang magpanggap na okay ka para sa'kin.", "You don't have to pretend you're fine for my sake.");
    await closeEnd(900);
    await think("Tumango lang ako. Di ko alam kung bakit ang bigat bigla ng lalamunan ko.", "I just nodded. I don't know why my throat suddenly felt so heavy.");
    E.clearText();
    await cam({ cx: 1960, z: 1.45, cy: 520 }, 2600);
    ex('migs', 'sleepy', 'sitTired');
    await think("Tapos 'yung araw, gaya ng dati. Mahaba. Tahimik. Tulog ulit sa sofa.", 'Then the day, like always. Long. Quiet. Another nap on the sofa.');
    await E.fade(1, 1800);
  },

  /* cooking: watch the egg, flip at the right time */
  async cook() {
    const { say, think, wait, act, pick, ex } = SX;
    const m = act('migs'), sp = G.scene.spots;
    await say('mama', 'smile|cook', "O, gising na pala. Ikaw na sa itlog, ako sa sinangag. Bawal ang sunog.", "Oh, you're up. You do the eggs, I'll do the garlic rice. Nothing burnt.");
    m.x = sp.stove - 40; m.facing = 1; m.pose = 'cook'; act('mama').x = sp.stove + 120; act('mama').facing = -1; act('mama').pose = 'cook';
    Sound.amb(['fan', 'birds', 'sizzle'], .5);
    const looks = [['Malinaw pa \'yung puti. Naglalangis pa.', 'The white is still clear. Still oily.'], ["Puti na 'yung gilid, medyo golden.", 'The edges are white now, a little golden.'], ['Kayumanggi na sa ilalim. Umuusok.', "It's brown underneath. Smoking a bit."]];
    let flipped = -1;
    for (let r = 0; r < 3 && flipped < 0; r++) {
      await think(looks[r][0], looks[r][1]);
      const k = await pick('egg' + r, null, [['Ibaliktad na', 'Flip it now'], ['Hintay pa', 'Wait a bit']]);
      if (k === 0) flipped = r;
    }
    if (flipped < 0) flipped = 3;
    Sound.sfx('pop');
    if (flipped === 1) { ex('migs', 'happy'); await say('mama', 'happy', "Ayan! Perfect. Saan mo natutunan 'yan?", 'There! Perfect. Where\'d you learn that?'); await say('migs', 'smirk', "YouTube, Ma. Day 120 ng quarantine.", 'YouTube, Ma. Quarantine day 120.'); }
    else if (flipped === 0) { ex('migs', 'embarrassed'); await say('mama', 'laugh', "Scrambled na 'yan, 'nak. Okay lang. Scrambled din naman ang 2020.", "That's scrambled now, anak. That's okay. 2020's scrambled too."); }
    else { ex('migs', 'embarrassed'); await say('mama', 'teasing', "Crispy! Ganyan gusto ng Papa mo. Itatabi ko na lang.", "Crispy! That's how your Papa likes it. I'll set it aside."); }
    G.flags.egg = flipped;
    m.pose = 'stand'; act('mama').pose = 'stand'; Sound.amb(['fan', 'birds'], .5);
  },

  /* breakfast at the table: sitting, eating, talking */
  async breakfast() {
    const { say, think, wait, act, pick, ex, cam, close, closeEnd, cex } = SX;
    const m = act('migs'), ma = act('mama'), sp = G.scene.spots;
    await E.fade(1, 600);
    // a small table set out in the kitchen, a wooden chair at each end
    const TX = 3440;
    const tbl = E.furn('dtable', TX, { w: 250, top: 652, dishes: [{ k: 'rice', x: TX - 62 }, { k: 'egg', x: TX - 10 }, { k: 'tuyo', x: TX + 46 }, { k: 'mug', x: TX + 96 }] });
    m.x = TX - 150; m.facing = 1; m.pose = 'eat'; m.seat = 104; m.y = G.scene.floor; m._chair = null;
    ma.x = TX + 150; ma.facing = -1; ma.pose = 'sitTable'; ma.seat = 104; ma.y = G.scene.floor; ma._chair = null;
    Object.assign(G.cam, { cx: TX, cy: 520, z: 1.3 });
    await E.fade(0, 800);
    await say('mama', 'smile|sitTable', "Kain na. Sinangag, itlog, tuyo. Almusal ng mga kampeon.", 'Eat. Garlic rice, egg, dried fish. Breakfast of champions.');
    await wait(1200);
    await say('mama', 'neutral', "Tumawag si Papa mo kagabi. Tinanong kung kumakain ka raw ba nang maayos.", "Your Papa called last night. He asked if you're eating properly.");
    const k = await pick('papa', null, [['"Sabihin mo, oo."', '"Tell him yes."'], ['"Bakit di na lang niya ako tanungin?"', '"Why doesn\'t he just ask me?"'], ['"Kumusta siya, Ma?"', '"How is he, Ma?"']]);
    if (k === 0) { await say('migs', 'neutral|eat', 'Sabihin mo, oo. Tatlong beses pa.', 'Tell him yes. Three times a day.'); await say('mama', 'smile', "Sasabihin ko, lima.", "I'll tell him five."); }
    else if (k === 1) { ex('migs', 'annoyed'); await say('migs', 'annoyed|sitTable', "Bakit di na lang niya 'ko tanungin? Lagi naman siyang naka-video call.", 'Why doesn\'t he just ask me? He\'s on video call all the time.'); await say('mama', 'softsad', "Nahihiya siya, 'nak. Ayaw niyang makita mong pagod siya.", "He's shy, anak. He doesn't want you to see how tired he is."); }
    else { await say('migs', 'softsad|sitTable', 'Kumusta siya, Ma?', 'How is he, Ma?'); await say('mama', 'softsad', "Okay naman daw. Pero ang tagal na niyang di nakakalabas ng dorm. Parang tayo rin.", "He says he's okay. But he hasn't left the dorm in ages. Same as us."); }
    m.pose = 'eat';
    await close({ who: 'migs', look: 'migs20', expr: 'softsad', shot: 'close', light: 'window', hold: 500 });
    await think("Si Papa, sa Qatar. Si Kuya Jun, sa barko. Kami ni Mama, dito. Lahat naka-lockdown sa magkakaibang lugar.", 'Papa in Qatar. Kuya Jun on a ship. Mom and me, here. All of us locked down in different places.');
    await closeEnd(800);
    await say('mama', 'smile', "Mamaya, may iuutos ako sa'yo sa bayan. Kaya mo na 'yon, binata ka na.", "Later I'll send you on an errand to town. You can handle it, you're a young man now.");
    await say('migs', 'surprised', "Sa bayan? Lalabas ako?", 'Town? I get to go out?');
    await say('mama', 'teasing', "Wag kang masyadong excited. Sardinas lang 'yon.", "Don't get too excited. It's just sardines.");
    m.pose = 'sitTable';
    await wait(600);
  },
};

/* ==========================================================================
   PAST — memories as Parts of their own chapter
   ========================================================================== */
const PAST = {
  /* August 2018 — the Octagon with all six */
  async octagon() {
    const { say, think, wait, scene, put, cam, ex, pick, music, amb } = SX;
    E.grade('y2018', 0);
    scene('octagon', { era: 2018, food: [{ k: 'pancit', x: 560 }, { k: 'siopao', x: 740 }, { k: 'lomi', x: 920 }, { k: 'halo', x: 1110 }, { k: 'turon', x: 1290 }, { k: 'drink', x: 1460 }], seats: [] }, { cx: 800 });
    put('caloy', 'caloy18', 500, { pose: 'eat', facing: 1, expr: 'happy' });
    put('migs', 'migs18', 690, { pose: 'sitHappy', facing: 1, expr: 'happy' });
    put('bogs', 'bogs18', 880, { pose: 'eat', facing: 1, expr: 'happy' });
    put('lance', 'lance18', 1090, { pose: 'sitTable', facing: -1, expr: 'annoyed' });
    put('trixie', 'trixie18', 1280, { pose: 'sitHappy', facing: -1, expr: 'teasing' });
    put('bea', 'bea18', 1460, { pose: 'sitHappy', facing: -1, expr: 'smile' });
    put('weng', 'weng', 170, { facing: 1, pose: 'hips', expr: 'smile' });
    music('barkada', 1); amb(['murmur', 'birds'], 1);
    await E.fade(0, 1600);
    E.loc(['Ang Octagon · Plaza ng Maligaya', 'The Octagon · Maligaya Town Plaza'], ['Agosto 2018', 'August 2018']);
    await say('weng', 'hips', "O, mga anak! Lomi, pancit, siopao, halo-halo, turon. Sino'ng magbabayad?", "Here you go, kids! Lomi, pancit, siopao, halo-halo, turon. Who's paying?");
    await say('all', 'laugh', 'SI LANCE PO!', 'LANCE IS!', { name: ['Lahat', 'Everyone'] });
    Sound.sfx('laugh'); ['caloy', 'bogs', 'trixie', 'bea', 'migs'].forEach(id => ex(id, 'laugh', 'sitLaugh'));
    await say('lance', 'annoyed|sitTable', "Bakit ako na naman?! Ako rin last week ah!", "Why me again?! I paid last week too!");
    await say('caloy', 'teasing|eat', "Kasi ikaw pinakamatalino. Investment mo kami. Pag yumaman kami, babayaran ka namin.", "Because you're the smartest. We're your investment. When we get rich, we'll pay you back.");
    await say('lance', 'thinking', "Ilang percent interest?", "What's the interest rate?");
    await say('bogs', 'laugh|sitLaugh', "Libreng kain forever sa karinderya ko someday!", 'Free food for life at my future carinderia!');
    ['caloy', 'bogs', 'trixie', 'bea', 'migs'].forEach(id => ex(id, 'happy', 'sitHappy'));
    ex('migs', 'happy', 'eat');
    await say('trixie', 'happy', "Okay, okay, seryoso na. Practice ulit bukas sa gilid ng simbahan, 4 PM. Bawal late. Lalo ka na, Caloy.", 'Okay, okay, seriously. Practice again tomorrow beside the church, 4 PM. No one\'s late. Especially you, Caloy.');
    await say('caloy', 'surprised', 'Bakit ako na naman?!', 'Why is it always me?!');
    await say('bea', 'teasing', "Kasi ikaw lagi late. Tsaka si Migs, mali-mali step.", "Because you're always late. And Migs keeps messing up the steps.");
    ex('migs', 'embarrassed', 'sitTable');
    const i6 = await pick('octa18', null, [['"Grabe kayo. Pinapraktis ko naman sa bahay…"', '"Wow, harsh. I practice at home…"'], ["\"Sinadya ko 'yon. Freestyle.\"", '"That\'s on purpose. It\'s freestyle."']]);
    if (i6 === 0) { await say('migs', 'embarrassed', 'Grabe kayo. Pinapraktis ko naman sa bahay, sa harap ng electric fan…', "Wow, harsh. I practice at home, in front of the electric fan…"); await say('bea', 'smile', 'Alam ko. Gumagaling ka na nga eh.', "I know. You're actually getting better."); }
    else { await say('migs', 'smirk', "Sinadya ko 'yon. Freestyle. Artistic choice.", "That's on purpose. Freestyle. Artistic choice."); await say('trixie', 'annoyed', 'Artistic choice mo mukha mo.', "Your face is an artistic choice."); Sound.sfx('laugh'); }
    await say('bogs', 'happy', "Basta, kahit ano'ng mangyari, dito tayo kakain after ng Foundation Day. Panalo man o talo.", "Anyway, whatever happens, we eat here after Foundation Day. Win or lose.");
    await say('lance', 'smile', "Tapos after graduation ng Grade 10. Tapos Grade 12.", 'And after Grade 10 graduation. And Grade 12.');
    await say('caloy', 'happy|cheer', "Tapos after college graduation! Dito pa rin! Octagon forever!", 'And after college graduation! Still here! Octagon forever!');
    await say('weng', 'smile', 'Sige, basta bayad muna kayo ngayon.', 'Sure, as long as you pay for today first.');
    Sound.sfx('laugh');
    await say('all', 'laugh', 'OCTAGON FOREVER!', 'OCTAGON FOREVER!', { name: ['Lahat', 'Everyone'] });
    E.clearText();
    await SX.close({ who: 'caloy', look: 'caloy18', expr: 'laugh', shot: 'medium', light: 'sunset', side: -1, hold: 1600 });
    await SX.closeEnd(900);
    await cam({ cx: 690, cy: 520, z: 1.5 }, 2600);
    await think('Octagon forever. Sinabi namin \'yon na parang madali.', 'Octagon forever. We said it like it was easy.');
    await E.fade(1, 1800);
  },

  /* the dance practice beside the church */
  async practice() {
    const { say, think, wait, scene, put, act, cam, face, look, ex, pick, music, amb } = SX;
    E.grade('sunset', 0);
    scene('court', {}, { cx: 800 });
    const D = [['trixie', 'trixie18', 420], ['bea', 'bea18', 620], ['migs', 'migs18', 820], ['caloy', 'caloy18', 1020], ['bogs', 'bogs18', 1180]];
    D.forEach(([id, lk, x]) => put(id, lk, x, { facing: 1, expr: 'happy' }));
    put('lance', 'lance18', 1440, { facing: -1, pose: 'hold', expr: 'smile' });
    amb(['birds', 'murmur'], 1); music(null, 1);
    await E.fade(0, 1600);
    E.loc(['Plaza sa gilid ng Parokya ni San Lucas', 'The plaza beside St. Luke Parish'], ['Agosto 2018 · 4:30 PM', 'August 2018 · 4:30 PM']);
    await say('trixie', 'hips', "Okay! From the top. Lance, play mo na!", 'Okay! From the top. Lance, hit play!');
    await say('lance', 'smile|hold', "Ako sound system. Di ako sasayaw. Napag-usapan na natin 'yan.", "I'm the sound system. I'm not dancing. We talked about this.");
    await say('trixie', 'annoyed', 'Sasayaw ka sa Foundation Day. Ngayon, play mo na.', "You're dancing on Foundation Day. Now hit play.");
    music('dance', .3);
    D.forEach(([id]) => { const a = act(id); a.pose = 'dance'; a.beatT = 0; });
    const tStart = G.t;
    const iv = setInterval(() => D.forEach(([id]) => { const a = act(id); if (a) a.beatT = G.t - tStart; }), 30);
    try {
      act('migs').pose = 'danceWrong'; act('migs').expr = 'embarrassed';
      await say('bea', 'happy|dance', "Migs! Right muna, tapos left! Sundan mo 'ko!", 'Migs! Right first, then left! Follow me!');
      E.clearText();
      let streak = 0;
      const acc = await Rhythm.play({ count: 16, onHit(ok) { const m = act('migs'); if (!m) return; if (ok) { streak++; if (streak >= 2) { m.pose = 'dance'; m.expr = 'happy'; } } else { streak = 0; m.pose = 'danceWrong'; m.expr = 'embarrassed'; } } });
      G.flags.dance = acc;
      act('migs').pose = 'dance'; act('migs').expr = 'laugh';
      await wait(1500);
    } finally { clearInterval(iv); }
    D.forEach(([id]) => { const a = act(id); a.pose = 'stand'; });
    music('barkada', 1.5);
    ex('trixie', 'cheer', 'cheer'); ex('caloy', 'laugh', 'laugh'); ex('bogs', 'laugh', 'laugh');
    if ((G.flags.dance || 0) > .6) await say('trixie', 'cheer', 'AYAN! Ayan na! Marunong na si Migs!!', "THERE! There it is! Migs finally gets it!!");
    else await say('trixie', 'laugh', "Okay… mas okay na 'yan kesa kahapon. Konti.", "Okay… that's better than yesterday. A little.");
    await say('caloy', 'laugh|laugh', "Pre, 'yung mukha mo pag sumasayaw. Parang nagso-solve ng math problem.", "Bro, your face when you dance. Like you're solving a math problem.");
    face('bea', 1); look('migs', 'bea'); look('bea', 'migs');
    ex('bea', 'smile', 'stand');
    await say('bea', 'smile', "Okay lang 'yan. Basta 'wag kang bibitaw sa gitna ng kanta. 'Yun lang importante, sabi ni Ma'am.", "It's fine. Just don't quit in the middle of the song. That's all that matters, Ma'am said.");
    const c2 = await pick('bea2', null, [["\"Di ako bibitaw.\"", '"I won\'t quit."'], ["\"Basta ikaw katabi ko.\"", '"As long as you\'re next to me."'], ['(Ngumiti lang.)', '(Just smile.)']]);
    if (c2 === 0) await say('migs', 'determined', "Di ako bibitaw. Promise.", "I won't quit. Promise.");
    else if (c2 === 1) { await say('migs', 'shy', "Basta… ikaw katabi ko. Para may sinusundan ako.", "As long as… you're next to me. So I have someone to follow."); ex('bea', 'shy'); await say('trixie', 'teasing', 'AYIIIIEEEE.', 'OOOOOHHH.'); }
    else { ex('migs', 'shy'); await wait(1200); ex('bea', 'shy'); }
    await say('bogs', 'happy|stand', "Tara na, Octagon! Gutom na 'ko! Kanina pa 'ko sumasayaw nang walang laman tiyan ko!", "Let's go, Octagon! I'm starving! I've been dancing on an empty stomach!");
    await say('lance', 'annoyed', "Kumain ka ng tatlong turon bago tayo nag-start.", 'You ate three turon before we started.');
    await say('bogs', 'laugh', 'Kaya nga. Kanina pa \'yon.', "Exactly. That was ages ago.");
    Sound.sfx('laugh');
    E.clearText();
    await cam({ cx: 820, cy: 500, z: 1.4 }, 2400);
    await think("Second place kami sa Foundation Day. Tinalo kami ng 8-Rosal. Isang linggong nagreklamo si Trixie.", 'We got second place on Foundation Day. 8-Rosal beat us. Trixie complained for a week.');
    await think("Pero kumain pa rin kami sa Octagon. Panalo man o talo.", 'But we still ate at the Octagon. Win or lose.');
    await E.fade(1, 1800);
  },

  /* March 13, 2020 — the last normal Friday. Wash day: no uniforms. */
  async lastFriday() {
    const { say, think, wait, scene, put, act, walk, walkBg, cam, face, look, ex, pick, music, amb, explore, done, obj, close, closeEnd, cex } = SX;
    E.grade('y2018', 0);
    scene('classroom', { era: 2018, chairs: [], board: ['Marso 13, 2020', 'MATH 9 · QUIZ #4', 'LINEAR EQUATIONS', '— walang kodigo!'] });
    G.scene.chairs = [{ x: 690 }, { x: 860 }, { x: 1030 }, { x: 1200 }, { x: 1370 }, { x: 1540 }].map(c => ({ x: c.x, ground: 846, s: 1 }));
    const seat = (id, look, x, e, p) => put(id, look, x + 12, { pose: p || 'sit', seat: 112, facing: -1, expr: e || 'neutral' });
    seat('lance', 'lanceFri', 690, 'thinking', 'sitTable'); seat('bea', 'beaFri', 860, 'smile'); seat('migs', 'migsFri', 1030, 'tired'); seat('caloy', 'caloyFri', 1200, 'sleepy', 'sitTired'); seat('trixie', 'trixieFri', 1370, 'happy', 'phoneSit'); seat('bogs', 'bogsFri', 1540, 'happy', 'eat');
    music('school', 2); amb(['murmur', 'fan', 'birds'], 1.5);
    await E.fade(0, 1800);
    E.loc(['9-Sampaguita', '9-Sampaguita'], ['Biyernes, Marso 13, 2020 · 7:20 AM', 'Friday, March 13, 2020 · 7:20 AM']);
    await think("Wash day. Walang uniform tuwing Biyernes. Kaya mukha kaming barkadang papunta sa mall, hindi sa Math quiz.", "Wash day. No uniforms on Fridays. So we look like a group headed to the mall, not to a Math quiz.");
    await say('trixie', 'teasing|phoneSit', "Uy, may nag-post na naman ng balita. May lockdown daw sa Maynila simula Linggo.", "Hey, someone posted the news again. They're saying Manila goes on lockdown starting Sunday.");
    await say('lance', 'thinking|sitTable', "Community quarantine. Hindi lockdown. Iba 'yon. …Siguro.", "Community quarantine. Not lockdown. That's different. …I think.");
    await say('bogs', 'happy|eat', "Malayo naman Maynila. Dito sa'tin, puro palay at kalabaw. Anong virus pupunta dito?", "Manila's far. Out here it's all rice and carabaos. What virus is coming here?");
    await say('caloy', 'sleepy|sitTired', "Sana ma-suspend 'yung quiz. 'Yun lang hiling ko.", "I just hope the quiz gets suspended. That's my only wish.");
    E.clearText();
    /* Part of the morning: reviewing with Bea */
    ex('bea', 'smile', 'sitTalk'); look('bea', 'migs'); look('migs', 'bea');
    await say('bea', 'smile|sitTalk', "Migs, review tayo? Tatlong tanong lang. Pag nakatatlo ka, libre kita ng turon.", "Migs, quick review? Three questions. Get all three and I'll buy you turon.");
    const Q = [
      [['Kung 2x + 6 = 14, ano ang x?', 'If 2x + 6 = 14, what is x?'], [['4', '4'], ['10', '10'], ['8', '8']], 0],
      [['Ano ang slope ng y = 3x − 5?', 'What is the slope of y = 3x − 5?'], [['−5', '−5'], ['3', '3'], ['5', '5']], 1],
      [['√81 + 2² = ?', '√81 + 2² = ?'], [['13', '13'], ['11', '11'], ['85', '85']], 0],
    ];
    let right = 0;
    for (let q = 0; q < Q.length; q++) {
      const k = await E.choice(Q[q][0], Q[q][1]);
      if (k === Q[q][2]) { right++; Sound.sfx('chime'); ex('bea', 'happy'); await say('bea', 'happy', ['Tama!', 'Yup, kuha mo.', 'Ang galing!'][q], ['Correct!', 'Yep, you got it.', 'Nice!'][q]); }
      else { Sound.sfx('thud'); ex('bea', 'teasing'); await say('bea', 'teasing', ['Hmm, balikan mo. Ilipat mo muna \'yung 6.', 'Hindi. \'Yung kasama ng x ang slope.', 'Malapit na. √81 ay 9.'][q], ['Hmm, check again. Move the 6 over first.', "No. The slope is the number with the x.", 'Close. √81 is 9.'][q]); }
    }
    G.flags.quiz = right;
    if (right === 3) { await say('bea', 'happy', "Three out of three! Turon mo mamaya, promise.", 'Three for three! Your turon\'s on me later, promise.'); await say('migs', 'smile', 'Bukas na lang. Sabay tayo mag-Octagon.', "Tomorrow. Let's go to the Octagon together."); }
    else { await say('bea', 'smile', `${right} out of 3. Pwede na. Libre pa rin kita, pero half lang.`, `${right} out of 3. Not bad. I'll still treat you, but just half.`); await say('migs', 'embarrassed', "Half na turon? Grabe.", 'Half a turon? Harsh.'); }
    ex('bea', 'smile', 'sit');
    Sound.sfx('bell');
    put('dizon', 'dizon', 330, { facing: 1, expr: 'neutral' });
    await say('dizon', 'neutral', "Okay, class, makinig muna. May memo galing sa division office.", 'Okay, class, listen for a moment. There\'s a memo from the division office.');
    await say('dizon', 'softsad', "Simula Lunes, walang pasok muna. Habang inaalam pa nila ang sitwasyon. Mga isa o dalawang linggo raw.", "Starting Monday, no classes for now. While they figure out the situation. One or two weeks, they say.");
    ex('caloy', 'laugh', 'sitLaugh'); ex('bogs', 'happy', 'sitHappy');
    await say('caloy', 'laugh', "YESSS! Two weeks na bakasyon!", 'YESSS! Two weeks of vacation!');
    await say('dizon', 'neutral', "Hindi bakasyon, Carlo. Mag-ingat kayo. Maghugas ng kamay. Dalhin n'yo pauwi ang mga gamit n'yo sa locker, just in case.", "It's not a vacation, Carlo. Be careful. Wash your hands. Take your things home from the lockers, just in case.");
    ex('migs', 'neutral');
    await think("Just in case. Di ko pinansin 'yon nun.", "Just in case. I didn't think anything of it then.");
    await think("Iniwan ko pa nga 'yung sketchbook ko sa ilalim ng desk. Babalikan ko naman sa Lunes, sabi ko.", "I even left my sketchbook under the desk. I'd get it Monday, I told myself.");
    E.clearText();
    await E.fade(1, 1200);

    /* the corridor and the gate: the guard who knew everyone's name */
    scene('corridor', { era: 2018 }, { cx: 1500 });
    put('migs', 'migsFri', 1300, { facing: 1, expr: 'happy' });
    put('caloy', 'caloyFri', 1420, { facing: -1, expr: 'happy' });
    put('guard', 'guard', 2160, { facing: -1, expr: 'smile' });
    for (let i = 0; i < 5; i++) put('st' + i, Chars.npc(140 + i, { era: 2018 }), 500 + i * 420 + (i % 2) * 60, { facing: i % 2 ? -1 : 1, pose: ['stand', 'laugh', 'phone', 'cross', 'stand'][i], expr: ['smile', 'laugh', 'neutral', 'smirk', 'happy'][i] });
    amb(['murmur', 'birds'], 1); music('barkada', 2);
    await E.fade(0, 1400);
    E.loc(['Corridor', 'Corridor'], ['4:05 PM', '4:05 PM']);
    await say('caloy', 'happy|hips', "Pre, court tayo. One-on-one. Huling laro bago ang two weeks na bakasyon.", "Bro, court. One-on-one. Last game before our two-week vacation.");
    await say('migs', 'smirk', "Huling talo mo bago ang two weeks, ibig mong sabihin.", 'Your last loss before two weeks, you mean.');
    G.follow = 'migs';
    walkBg('caloy', 2050, 230);
    await walk('migs', 1980, 220);
    look('guard', 'migs');
    await say('guard', 'smile|stand', "O, Miguel, Carlo. Uwi na? Ingat kayo, ha. Walang pasok daw Lunes.", 'Oh, Miguel, Carlo. Heading home? Take care. No classes Monday, they said.');
    await say('caloy', 'laugh', "Opo, Mang Celso! Kita tayo after two weeks!", 'Yes, Mang Celso! See you in two weeks!');
    await say('guard', 'smile', "Sige. Ako bahala sa gate. Andito lang ako.", "Alright. I'll watch the gate. I'll be right here.");
    E.clearText();
    await E.fade(1, 1000);

    /* the court: one-on-one */
    E.grade('sunset', 0);
    scene('court', {}, { cx: 900 });
    put('migs', 'migsFri', 760, { facing: 1, expr: 'determined' });
    put('caloy', 'caloyFri', 1060, { facing: -1, expr: 'smirk', pose: 'hips' });
    music('outside', 2); amb(['birds', 'wind'], 1.5);
    await E.fade(0, 1400);
    E.loc(['Court ng San Roque', 'San Roque court'], ['5:12 PM', '5:12 PM']);
    await say('caloy', 'smirk|hips', "Lima'ng tira bawat isa. Talo, libre ng ice candy kay Aling Mely.", "Five shots each. Loser buys ice candy at Aling Mely's.");
    const res = await Hoops.play({ shots: 5 });
    G.flags.hoops = res;
    if (res.made > res.them) { ex('migs', 'laugh', 'cheer'); ex('caloy', 'annoyed', 'stand'); await say('migs', 'laugh|cheer', `${res.made}-${res.them}! Sino'ng nagsabi na lagi mo 'kong tinatalo?`, `${res.made}-${res.them}! Who said you always beat me?`); await say('caloy', 'annoyed', "Swerte lang 'yan. Rematch. Bukas.", 'That was luck. Rematch. Tomorrow.'); }
    else if (res.made === res.them) { ex('migs', 'smile'); await say('caloy', 'laugh', `Tabla, ${res.made}-${res.them}. Kaya bukas, tie-breaker.`, `Tie, ${res.made}-${res.them}. So tomorrow, tie-breaker.`); }
    else { ex('migs', 'annoyed'); ex('caloy', 'laugh', 'cheer'); await say('caloy', 'laugh|cheer', `${res.them}-${res.made}! Ice candy ko, pre. 'Yung ube.`, `${res.them}-${res.made}! My ice candy, bro. The ube one.`); await say('migs', 'annoyed', "Rematch. Bukas.", 'Rematch. Tomorrow.'); }
    ex('caloy', 'happy', 'stand'); ex('migs', 'happy', 'stand');
    await say('caloy', 'happy', "Bukas ulit, ha. Same time. Dito.", "Tomorrow again, okay. Same time. Right here.");
    const k = await pick('bukas', null, [['"Bukas ulit."', '"Tomorrow again."'], ['"Pag di ka late."', '"If you\'re not late."'], ['(Ibato ang bola sa kanya.)', '(Toss him the ball.)']]);
    if (k === 0) await say('migs', 'smile', 'Bukas ulit.', 'Tomorrow again.');
    else if (k === 1) { await say('migs', 'smirk', "Pag di ka late.", "If you're not late."); await say('caloy', 'laugh', "Kailan ba 'ko na-late?", 'When have I ever been late?'); }
    else { Sound.sfx('thud'); ex('caloy', 'laugh', 'hold'); await say('caloy', 'laugh', "Sa'kin muna 'tong bola. Para siguradong babalik ka.", "I'm keeping the ball. So you're sure to come back."); }
    E.clearText();
    await close({ who: 'caloy', look: 'caloyFri', expr: 'laugh', shot: 'medium', light: 'sunset', side: -1, hold: 1400 });
    await think("Hindi na kami nakabalik bukas.", 'We never made it back the next day.');
    await think("O sa sumunod na linggo. O sa sumunod na taon.", 'Or the week after. Or the year after.');
    await closeEnd(1200);
    await cam({ cx: 900, cy: 430, z: 1.25 }, 2800);
    await E.fade(1, 2000, '#fff');
  },
};

/* ==========================================================================
   SHIFT — the time jumps
   ========================================================================== */
const SHIFT = {
  /* present → past: the room loosens, the clock comes into focus, "two years ago" */
  async toPast() {
    await TimeShift.clock({ time: [12, 2, 10], caption: ['DALAWANG TAON ANG NAKARAAN', 'TWO YEARS AGO'], sub: ['Hulyo 2018', 'July 2018'], toward: 'white' });
  },
  /* past → present: time runs FORWARD through what happened in between */
  async forward() {
    const F = [
      { bg: 'classroom', opts: { era: 2018, chairs: [], board: ['Marso 13, 2020', '', 'WALANG PASOK', 'hanggang sa susunod na abiso'] }, actors: [], cam: { cx: 1030, cy: 520, z: 1.2 }, grade: 'y2018', date: ['MARSO 16, 2020', 'MARCH 16, 2020'], ms: 2000 },
      { bg: 'plaza', opts: { era: 2020 }, actors: [{ look: Chars.npc(60, { mask: true }), x: 900, pose: 'walk', facing: 1 }], cam: { cx: 900, cy: 470, z: 1 }, grade: 'y2020', date: ['ABRIL 2020', 'APRIL 2020'], ms: 1900 },
      { bg: 'street', opts: {}, actors: [{ look: 'tanod', x: 2690, pose: 'thermo', facing: -1 }], cam: { cx: 2600, cy: 470, z: 1.1 }, grade: 'y2020', date: ['MAYO 2020', 'MAY 2020'], ms: 1800 },
      { bg: 'house', opts: { time: 'night', state: {} }, actors: [{ look: 'migs20', x: 1250, pose: 'liePhone', seat: 150, facing: -1, expr: 'tired' }], cam: { cx: 1250, cy: 520, z: 1.5 }, grade: 'night', date: ['HUNYO 2020', 'JUNE 2020'], ms: 1900 },
      { bg: 'octagon', opts: { era: 2020, food: [{ k: 'empty', x: 960 }], seats: [{ x: 920 }] }, actors: [], cam: { cx: 920, cy: 520, z: 1.3 }, grade: 'y2020', date: ['SETYEMBRE 16, 2020', 'SEPTEMBER 16, 2020'], ms: 2200 },
      { bg: 'house', opts: { time: 'night', state: {} }, actors: [{ look: 'migs20', x: 1250, pose: 'phoneSit', seat: 150, facing: -1, expr: 'softsad' }], cam: { cx: 1250, cy: 500, z: 1.4 }, grade: 'night', date: ['SETYEMBRE 30, 2020', 'SEPTEMBER 30, 2020'], ms: 2400 },
    ];
    await TimeShift.montage(F, { caption: ['NGAYON', 'NOW'], toward: 'black' });
  },
  /* present → future: through everything again, then the room two years on */
  async toFuture() {
    const F = [
      { bg: 'house', opts: { time: 'night', state: {} }, actors: [{ look: 'migs20', x: 1250, pose: 'liePhone', seat: 150, facing: -1, expr: 'tired' }], cam: { cx: 1250, cy: 520, z: 1.4 }, grade: 'night', date: ['2021', '2021'], ms: 1500 },
      { bg: 'corridor', opts: { era: 2018 }, actors: [{ look: 'caloy18', x: 1180, pose: 'cheer', expr: 'laugh' }, { look: 'migs18', x: 1300, pose: 'wave', expr: 'happy' }, { look: 'bea18', x: 1440, pose: 'stand', expr: 'smile', facing: -1 }], cam: { cx: 1300, cy: 520, z: 1.15 }, grade: 'y2018', date: ['HULYO 2018', 'JULY 2018'], ms: 1300 },
      { bg: 'octagon', opts: { era: 2018, food: [{ k: 'pancit', x: 560 }, { k: 'halo', x: 1110 }], seats: [] }, actors: [{ look: 'caloy18', x: 520, pose: 'sitLaugh', expr: 'laugh' }, { look: 'migs18', x: 700, pose: 'eat', expr: 'happy' }, { look: 'bogs18', x: 900, pose: 'sitLaugh', expr: 'laugh' }, { look: 'lance18', x: 1100, pose: 'sitTable', expr: 'embarrassed', facing: -1 }, { look: 'trixie18', x: 1290, pose: 'sitHappy', expr: 'teasing', facing: -1 }], cam: { cx: 900, cy: 520, z: 1.05 }, grade: 'y2018', date: ['AGOSTO 2018', 'AUGUST 2018'], ms: 1300 },
      { bg: 'court', opts: {}, actors: [{ look: 'migsFri', x: 760, pose: 'cheer', expr: 'laugh' }, { look: 'caloyFri', x: 1060, pose: 'laugh', expr: 'laugh', facing: -1 }], cam: { cx: 900, cy: 470, z: 1.1 }, grade: 'sunset', date: ['MARSO 13, 2020', 'MARCH 13, 2020'], ms: 1500 },
      { bg: 'octagon', opts: { era: 2020, food: [{ k: 'empty', x: 960 }], seats: [{ x: 920 }] }, actors: [{ look: 'migs20mask', x: 920, pose: 'sitSad', expr: 'softsad' }], cam: { cx: 920, cy: 520, z: 1.3 }, grade: 'y2020', date: ['SETYEMBRE 2020', 'SEPTEMBER 2020'], ms: 1500 },
      { bg: 'house', opts: { time: 'rain', state: {} }, actors: [{ look: 'migs20', x: 470, pose: 'phone', expr: 'teary', facing: -1 }], cam: { cx: 470, cy: 470, z: 1.3 }, grade: 'silence', date: ['NOBYEMBRE 2020', 'NOVEMBER 2020'], ms: 1500 },
      { bg: 'rice', opts: {}, actors: [{ look: 'migs20mask', x: 1300, pose: 'stand', expr: 'softsad' }], cam: { cx: 1300, cy: 420, z: 1.2 }, grade: 'sunset', date: ['PEBRERO 2022', 'FEBRUARY 2022'], ms: 1700 },
    ];
    await TimeShift.montage(F, { caption: ['PAGKALIPAS NG DALAWANG TAON', 'TWO YEARS LATER'], toward: 'white' });
    /* the room, two years on — same walls, different life */
    const { think, wait, scene, put, act, cam, ex, music, amb } = SX;
    E.grade('y2022', 0);
    scene('house', { time: 'day', state: {}, year: 2022, month: 'AGOSTO 2022' }, { cx: 1250, cy: 470, z: 1.45 });
    put('migs', 'migs22casual', 1250, { pose: 'sleep', seat: 150, facing: -1, expr: 'closed', blanket: '#3d5a80' });
    amb(['fan', 'birds', 'rooster'], 1.5); music(null, 1);
    await E.fade(0, 2600, '#fff');
    E.loc(['Kwarto ni Migs', "Migs's room"], ['Agosto 22, 2022 · 5:30 AM', 'August 22, 2022 · 5:30 AM']);
    Sound.sfx('beep'); await wait(400); Sound.sfx('beep');
    ex('migs', 'sleepy', 'sitTired'); act('migs').blanket = null;
    await wait(900);
    await cam({ cx: 900, z: 1.1 }, 3400);
    await think("Laptop na 'yung nasa mesa, hindi na modules. May uniform na ulit sa aparador. Pang-senior high na.", "There's a laptop on the desk now, not modules. There's a uniform on the cabinet again. A senior high one.");
    await think("'Yung cork board, puno ng litrato. Anim na mukha sa bawat isa.", 'The cork board is full of photos. Six faces in every one.');
    await think("Ngayon ang unang face-to-face. Ang tagal kong hinintay 'to. Bakit kinakabahan ako?", "Today's the first face-to-face class. I waited so long for this. Why am I nervous?");
    E.clearText();
    await E.fade(1, 1600);
  },
};

/* ==========================================================================
   LATER — December 2022: Caloy comes home. Just the two of them at the Octagon.
   ========================================================================== */
const LATER = {
  async caloy() {
    const { say, think, wait, scene, put, act, walk, cam, face, look, ex, pick, ch, music, amb, close, closeEnd, cex } = SX;
    E.grade('y2022', 0);
    scene('plazaEst', { era: 2022 }, { cx: 900 });
    put('migs', 'migs22casual', 700, { facing: 1, expr: 'neutral', pose: 'stand' });
    amb(['traffic', 'murmur', 'kids'], 2); music('after', 2);
    await E.fade(0, 2200);
    E.loc(['Plaza ng Maligaya', 'Maligaya Town Plaza'], ['Disyembre 23, 2022 · 4:50 PM', 'December 23, 2022 · 4:50 PM']);
    await think("May parol na ulit sa munisipyo. May nagbebenta ng bibingka sa gilid ng simbahan.", "There are lanterns on the municipal hall again. Someone's selling bibingka beside the church.");
    await think("Sabi niya, alas-singko. Si Caloy. Na laging late.", "He said five o'clock. Caloy. Who's always late.");
    put('caloy', 'caloy22', 1900, { facing: -1, expr: 'happy' });
    await say('caloy', 'laugh|wave', "PRE! Maaga ako! Isulat mo sa kasaysayan!", "BRO! I'm early! Write it in the history books!");
    G.follow = 'migs';
    await walk('caloy', 860, 300); face('migs', 1); look('caloy', 'migs');
    ex('migs', 'happy');
    await close({ who: 'caloy', look: 'caloy22', expr: 'happy', shot: 'medium', light: 'sunset', ots: { look: 'migs22casual', side: -1 }, hold: 600 });
    await say('caloy', 'happy', "Ang tangkad mo na. Tapos 'yung buhok mo, ganyan pa rin. Parang sinabugan ng bomba.", "You got tall. And your hair's still like that. Like a bomb went off.");
    const g = await pick('hug', null, [['(Yakapin siya.)', '(Hug him.)'], ['"Ikaw rin, laki ng tiyan mo."', '"You too, look at that belly."'], ['(Fist bump, tulad ng dati.)', '(Fist bump, like before.)']]);
    await closeEnd(700);
    if (g === 0) { ex('migs', 'teary', 'hug'); ex('caloy', 'teary', 'hug'); await wait(1600); await say('caloy', 'teary', "…Oy. Wag kang iiyak, iiyak din ako. Nasa plaza tayo.", "…Hey. Don't cry, or I'll cry. We're in the plaza."); }
    else if (g === 1) { ex('caloy', 'laugh', 'laugh'); await say('caloy', 'laugh', "Factory food, pre. Libreng kanin. Unlimited.", "Factory food, bro. Free rice. Unlimited."); }
    else { Sound.sfx('pop'); ex('caloy', 'smirk'); await say('caloy', 'smirk', "Naalala mo pa. Akala ko nakalimutan mo na 'ko.", "You still remember. I thought you'd forgotten me."); }
    ex('migs', 'smile', 'stand'); ex('caloy', 'happy', 'stand');
    await say('caloy', 'happy', "Tara, Octagon. Ako taya. Joke. Si Lance pa rin.", "Let's go, Octagon. My treat. Kidding. Still Lance.");
    await E.fade(1, 1200);

    /* the table — playable: order, eat, talk */
    scene('octagon', { era: 2022, food: [{ k: 'lomi', x: 900 }, { k: 'turon', x: 1060 }], seats: [] }, { cx: 960, cy: 500, z: 1.25 });
    put('migs', 'migs22casual', 840, { pose: 'sitTable', seat: 104, facing: 1, expr: 'smile' });
    put('caloy', 'caloy22', 1100, { pose: 'sitTable', seat: 104, facing: -1, expr: 'happy' });
    put('weng', 'weng', 400, { facing: 1, pose: 'hips', expr: 'happy' });
    amb(['murmur', 'wind'], 1.5); music('barkada', 2);
    await E.fade(0, 1400);
    E.loc(['Ang Octagon', 'The Octagon'], ['5:12 PM', '5:12 PM']);
    await say('weng', 'happy|hips', "Aba, si Carlo! Ang tagal mong nawala! Ano'ng sa inyo?", "Well, if it isn't Carlo! You've been gone so long! What'll it be?");
    const o = await pick('order', ["Ano'ng oorderin mo?", 'What do you order?'], [['Lomi. Classic.', 'Lomi. Classic.'], ['Pancit at turon. Pang-dalawa.', 'Pancit and turon. For two.'], ['Halo-halo kahit Disyembre.', 'Halo-halo, even in December.']]);
    await say('migs', 'smile', ['Dalawang lomi po, Ate Weng.', 'Pancit po tsaka dalawang turon.', 'Dalawang halo-halo po.'][o], ['Two lomi please, Ate Weng.', 'Pancit and two turon, please.', 'Two halo-halo, please.'][o]);
    await say('caloy', 'laugh', ['Lomi! Na-miss ko \'yan. Sa Bulacan, iba ang lomi. Masyadong malapot.', 'Turon! Tatlo sa\'kin, isa sa\'yo.', 'Halo-halo sa Disyembre? Ikaw lang ganyan. …Pero sige.'][o], ['Lomi! I missed that. In Bulacan the lomi is different. Too thick.', 'Turon! Three for me, one for you.', "Halo-halo in December? Only you. …But fine."][o]);
    await E.fade(1, 500); await wait(300);
    act('migs').pose = 'eat'; act('caloy').pose = 'eat'; act('weng').x = 200;
    await E.fade(0, 600);
    await wait(2200);
    await say('caloy', 'neutral|sitTable', "Kumusta ka, pre? Totoo. Hindi 'yung \"okay lang\" sa chat.", "How are you, bro? Really. Not the \"I'm okay\" from the chat.");
    act('caloy').pose = 'sitTable';
    const h = await pick('how', null, [['"Okay na. Mas okay kesa dati."', '"I\'m okay. Better than before."'], ['"Di ko alam. Minsan nakakalimutan ko pa ring lumabas."', '"I don\'t know. Sometimes I still forget to go out."'], ['"Ikaw muna. Kumusta Bulacan?"', '"You first. How\'s Bulacan?"']]);
    act('migs').pose = 'sitTable';
    if (h === 0) { await say('migs', 'smile|sitTalk', "Okay na. Mas okay kesa dati. May klase na, may tao na. Nag-aaral na ulit ako mag-drawing.", "I'm okay. Better than before. There's class, there are people. I've started drawing again."); await say('caloy', 'happy', "Ayan. 'Yan ang gusto kong marinig.", "There. That's what I wanted to hear."); }
    else if (h === 1) { ex('migs', 'softsad'); await say('migs', 'softsad|sitTalk', "Di ko alam. Minsan, Sabado, nakakalimutan ko pa ring pwede na palang lumabas. Nakahiga lang ako, nag-i-scroll.", "I don't know. Some Saturdays I still forget I'm allowed to go out. I just lie there, scrolling."); await say('caloy', 'softsad', "Ako rin, pre. Akala ko ako lang.", "Me too, bro. I thought it was just me."); }
    else { await say('migs', 'neutral|sitTalk', 'Ikaw muna. Kumusta Bulacan?', "You first. How's Bulacan?"); }
    await close({ who: 'caloy', look: 'caloy22', expr: 'softsad', shot: 'close', light: 'warm', ots: { look: 'migs22casual', side: -1 }, hold: 500 });
    await say('caloy', 'softsad', "Si Papa, okay na sa factory. Ako, working student. Gabi, nag-aayos ng sapatos sa pwesto ni Tito.", "Papa's settled at the factory. I'm a working student. Nights, I fix shoes at my uncle's stall.");
    await say('caloy', 'smile', "Walang court dun malapit sa'min. Kaya 'yung bola… di ko na nagamit.", "There's no court near us there. So the ball… I never got to use it.");
    cex('teary');
    await say('caloy', 'teary', "Sorry, pre. Di ako nakapagpaalam nang maayos. 4 AM, curfew pa. Tinext lang kita. Ang duwag ko.", "Sorry, bro. I didn't say goodbye properly. 4 AM, still curfew. I just texted you. I was such a coward.");
    await closeEnd(800);
    const a = await pick('sorry', ["Ano'ng sasabihin mo?", 'What do you say?'], [['"Ako dapat mag-sorry. Tulog ako."', '"I should be sorry. I was asleep."'], ['"Wala \'yon. Andito ka na."', '"Forget it. You\'re here now."'], ['(Iabot ang huling turon.)', '(Hand him the last turon.)']]);
    if (a === 0) { await say('migs', 'teary|sitTalk', "Ako dapat mag-sorry. Limang bahay lang layo natin, pero tulog ako. Two years kong iniisip 'yon.", "I'm the one who should be sorry. We were five houses apart and I slept through it. I've thought about it for two years."); await say('caloy', 'teary', "Pareho pala tayo. Ang tanga natin.", "So we were both like that. We're idiots."); ex('migs', 'laugh', 'sitLaugh'); ex('caloy', 'laugh', 'sitLaugh'); Sound.sfx('laugh'); }
    else if (a === 1) { await say('migs', 'smile|sitTalk', "Wala 'yon, pre. Andito ka na. 'Yun lang naman hinihintay namin.", "Forget it, bro. You're here. That's all we were waiting for."); ex('caloy', 'smile'); }
    else { ex('migs', 'smile', 'sitTalk'); Sound.sfx('pop'); await wait(800); await say('caloy', 'laugh', "…'Yung huling turon. Alam mo talaga paano ako patahanin.", "…The last turon. You really know how to shut me up."); ex('caloy', 'happy', 'eat'); }
    await wait(900);
    ['migs', 'caloy'].forEach(id => ex(id, 'happy', 'sitTable'));
    const kept = ch('bukas') === 2;
    await say('caloy', 'smirk|sitTable', kept ? "Tsaka… nasa'kin pa rin 'yung bola. Sabi ko, para siguradong babalik ka." : "Tsaka… may dala 'ko. Galing sa court, nung huling Biyernes.", kept ? "And… I still have the ball. I said I'd keep it so you'd be sure to come back." : "And… I brought something. From the court, that last Friday.");
    await think("'Yung bola. Kupas na. May pirma pa rin ng marker namin pareho.", 'The ball. Faded. Both our marker signatures still on it.');
    await say('caloy', 'smirk', `Huling score, ${(G.flags.hoops && G.flags.hoops.made) || 0}-${(G.flags.hoops && G.flags.hoops.them) || 0}. Rematch? Bukas?`, `Last score, ${(G.flags.hoops && G.flags.hoops.made) || 0}-${(G.flags.hoops && G.flags.hoops.them) || 0}. Rematch? Tomorrow?`);
    const r = await pick('rematch', null, [['"Hindi bukas. Ngayon na."', '"Not tomorrow. Now."'], ['"Bukas. Pero sigurado na \'to."', '"Tomorrow. But for sure this time."']]);
    if (r === 0) { await say('migs', 'determined', "Hindi bukas. Ngayon na. Natuto na 'kong 'wag ipagpabukas.", "Not tomorrow. Now. I've learned not to put things off till tomorrow."); await say('caloy', 'laugh', "Ayun! 'Yan ang Migs na kilala ko!", "There it is! That's the Migs I know!"); }
    else { await say('migs', 'smile', "Bukas. Pero this time, sigurado. Kahit umulan.", "Tomorrow. But this time for sure. Even if it rains."); await say('caloy', 'happy', "Kahit umulan. Promise.", 'Even if it rains. Promise.'); }
    E.clearText();
    await close({ who: 'migs', look: 'migs22casual', expr: 'smile', shot: 'medium', light: 'sunset', ots: { look: 'caloy22', side: 1 }, hold: 1200 });
    await think("Dalawang taon. Isang turon. Isang bola. Parang walang nagbago. Pero lahat nagbago.", 'Two years. One turon. One ball. Like nothing changed. But everything did.');
    await closeEnd(1200);
    await say('weng', 'smile|hips', "O, sino'ng magbabayad?", "So, who's paying?");
    ex('migs', 'laugh', 'sitLaugh'); ex('caloy', 'laugh', 'sitLaugh');
    await say('all', 'laugh', 'SI LANCE PO!', 'LANCE IS!', { name: ['Migs at Caloy', 'Migs and Caloy'] });
    Sound.sfx('laugh');
    await say('weng', 'annoyed', "Wala naman dito si Lance!", "Lance isn't even here!");
    await say('caloy', 'laugh', "Ipapadala na lang daw niya, Ate. Octagon forever.", "He'll send it over later, Ate. Octagon forever.");
    E.clearText();
    await cam({ cx: 970, cy: 480, z: 1.45 }, 3200);
    await E.fade(1, 2400);
  },
};

/* ==========================================================================
   ORDER — PRESENT → PAST → PRESENT → FUTURE.
   Ids stay the same so old saves still point at the right chapter.
   ========================================================================== */
(() => {
  const want = ['ch1', 'ch3', 'ch4', 'ch2', 'ch5', 'ch6'];
  const T = {
    ch1: [['Chapter 1 · Scroll', 'Chapter 1 · Scroll'], ['KASALUKUYAN · 2020', 'PRESENT · 2020']],
    ch3: [['Chapter 2 · Labas', 'Chapter 2 · Outside'], ['KASALUKUYAN · 2020', 'PRESENT · 2020']],
    ch4: [['Chapter 3 · Usap', 'Chapter 3 · The Chat'], ['KASALUKUYAN · 2020', 'PRESENT · 2020']],
    ch2: [['Chapter 4 · Dati', 'Chapter 4 · Before'], ['NAKARAAN · 2018–2020', 'PAST · 2018–2020']],
    ch5: [['Chapter 5 · Tahimik', 'Chapter 5 · The Silence'], ['KASALUKUYAN · 2020–2022', 'PRESENT · 2020–2022']],
    ch6: [['Chapter 6 · Balik', 'Chapter 6 · Back'], ['HINAHARAP · 2022', 'FUTURE · 2022']],
  };
  const byId = {}; STORY.forEach(s => byId[s.id] = s);
  STORY.length = 0;
  want.forEach(id => { const s = byId[id]; if (!s) return; s.title = T[id][0]; s.era = T[id][1]; STORY.push(s); });
})();
