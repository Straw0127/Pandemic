'use strict';
/* ==========================================================================
   STORY — part 1: helpers, Chapter 1 (Scroll), Chapter 2 (Dati / Before),
   Chapter 3 (Labas / Outside). Chapters 4–6 live in story2.js.
   Every line is [Filipino/Taglish, English].
   Choices only change HOW something is said, never what happens.
   ========================================================================== */
const SX = (() => {
  const say = (...a) => E.say(...a), think = (...a) => E.think(...a), wait = ms => E.wait(ms);
  function scene(name, opts, cam) { E.setScene(name, opts || {}); if (cam) Object.assign(G.cam, cam); return G.scene; }
  function put(id, look, x, o) { return E.place(id, look, x, o); }
  function act(id) { return E.actor(id); }
  async function walk(id, x, speed) {
    const a = E.actor(id); if (!a) return;
    const d = x - a.x; if (Math.abs(d) < 2) return;
    a.facing = Math.sign(d); a.pose = 'walk';
    await E.tween(a, { x }, Math.abs(d) / (speed || 250) * 1000, 'linear');
    a.pose = 'stand';
  }
  function walkBg(id, x, speed) { return walk(id, x, speed).catch(e => { if (e !== ABORT) console.error(e); }); }
  function cam(o, ms, ease) { return E.tween(G.cam, o, ms || 1600, ease || 'inOut'); }
  function face(id, dir) { const a = E.actor(id); if (a) a.facing = dir; }
  function look(id, other) { const a = E.actor(id), b = E.actor(other); if (a && b) a.facing = Math.sign(b.x - a.x) || a.facing; }
  function ex(id, e, p) { const a = E.actor(id); if (!a) return; if (e) a.expr = e; if (p) a.pose = p; }
  async function pick(key, q, opts) { const i = await E.choice(q, opts); G.choices[key] = i; return i; }
  function ch(key) { return G.choices[key] || 0; }
  /* line variant chosen by an earlier choice */
  function v(key, arr) { return arr[Math.min(arr.length - 1, ch(key))]; }
  function music(n, f) { Sound.music(n, f); }
  function amb(l, f) { Sound.amb(l, f); }
  async function explore(cfg) {
    await E.explore(Object.assign({ player: 'migs', minX: 60, maxX: G.scene.w - 60 }, cfg));
  }
  function done() { if (G.explore) G.explore.finish(); }
  function obj(items, flash) { E.objective(items, flash); }
  async function chapter(a, b, o) {
    o = o || {};
    E.fadeNow(1, '#000'); E.clearText();
    await E.card(a, b, o.ms || 3600);
  }
  async function memoryFlash(into) {
    Sound.sfx('riser');
    await E.fade(1, 900, '#fff');
    E.grade('flash', 200);
    if (into) await into();
    await wait(500);
  }
  /* snapshot helper for phone images */
  function shot(bg, opts, actors, camO, w, h) { return () => E.snapshot(bg, opts, actors, camO, w || 400, h || 260, 3); }
  /* animated video from a scene: background rendered once, characters animated on top */
  function vid(bg, opts, actorsFn, camO, extra) {
    let base = null, list = null;
    return (c, t, cv) => {
      const vw = cv.width, vh = cv.height, k = vw / 1600;
      let z = (camO && camO.z) || 1; if (vh / k > 900) z = Math.max(z, (vh / k) / 900);
      const W = BG[bg](opts || {}).w || 1600;
      if (!base) { base = E.snapshot(bg, opts, [], Object.assign({}, camO, { z }), vw, vh, 2); list = actorsFn(); list.forEach(a => Object.assign(a, Object.assign({ s: 1, facing: 1, pose: 'stand', expr: 'neutral', phase: Math.random() * 6 }, a))); }
      const zz = z * k, hw = 800 / z, hh = 450 / z;
      const cx = U.clamp((camO && camO.cx) || 800, hw, W - hw), cy = U.clamp((camO && camO.cy) || 450, hh, 900 - hh);
      c.drawImage(base, 0, 0);
      c.save(); c.translate(vw / 2, vh / 2); c.scale(zz, zz); c.translate(-cx, -cy);
      for (const a of list) { if (a.upd) a.upd(a, t); if (a.y == null) a.y = BG[bg](opts || {}).floor; Chars.draw(c, a, t); }
      c.restore();
      if (extra) extra(c, t, vw, vh);
      // little video chrome
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, vh - 6, vw, 6); c.fillStyle = '#e0663a'; c.fillRect(0, vh - 6, vw * ((t % 12) / 12), 6);
    };
  }
  /* cinematic close-up of one character (front-facing, depth of field) */
  function close(o) { Cine.show(o); return wait(o && o.hold != null ? o.hold : 700); }
  function closeEnd(ms) { return Cine.hide(ms).then(() => E.chk(G.run)); }
  function cex(e) { Cine.expr(e); }
  return { say, think, wait, scene, put, act, walk, walkBg, cam, face, look, ex, pick, ch, v, music, amb, explore, done, obj, chapter, memoryFlash, shot, vid, close, closeEnd, cex };
})();

const STORY = [];

/* ==========================================================================
   OPENING NARRATION (plays once before the menu)
   ========================================================================== */
const OPENING = async () => {
  const { wait } = SX;
  E.fadeNow(1, '#000'); E.setScene('black');
  Sound.music('intro', 3);
  await wait(1200);
  await E.narr("Walang nagsabi sa'min na last time na pala 'yon.", 'Nobody told us it was the last time.');
  await E.narr("Last time na siksikan kami sa iisang table.\nLast time na sabay-sabay kaming tumawa nang walang mask.", "The last time we'd squeeze around one table.\nThe last time we'd laugh together without masks on.");
  await E.narr("Akala namin, two weeks lang.", "We thought it'd only be two weeks.");
  await E.narr("Fifteen ako noon.\nTapos 'yung mundo… biglang nag-pause.", "I was fifteen.\nAnd the world… just hit pause.");
  await E.narrEnd();
};

/* ==========================================================================
   CHAPTER 1 — SCROLL  (September 2020, night, bedroom)
   ========================================================================== */
STORY.push({
  id: 'ch1', title: ["Chapter 1 · Scroll", 'Chapter 1 · Scroll'],
  async run() {
    const { say, think, wait, scene, put, act, cam, ex, music, amb, shot, vid } = SX;
    await SX.chapter(["CHAPTER 1", 'CHAPTER 1'], ['SCROLL', 'SCROLL']);
    scene('house', { time: 'night', state: {} }, { cx: 1150, cy: 470, z: 1.22 });
    put('migs', 'migs20', 1250, { pose: 'liePhone', seat: 150, facing: -1, expr: 'tired' });
    E.grade('night', 0); amb(['fan', 'crickets'], 2); music(null, 1);
    await E.fade(0, 2600);
    E.loc(['Brgy. San Roque, Maligaya', 'Brgy. San Roque, Maligaya'], ['Setyembre 15, 2020 · 11:47 PM', 'September 15, 2020 · 11:47 PM']);
    await wait(1800);
    await think("Day 184 ng quarantine.", 'Day 184 of quarantine.');
    await think("Di ko na alam kung Monday ba ngayon o Saturday. Parehas lang naman lahat.", "I can't tell anymore if it's Monday or Saturday. They're all the same now.");
    await think("Kain. Higa. Scroll. Tulog. Repeat.", 'Eat. Lie down. Scroll. Sleep. Repeat.');
    E.clearText();
    await cam({ cx: 1000, z: 1.1 }, 1400);
    Phone.open({ time: '11:47' });
    await Phone.home({ date: ['Martes, Setyembre 15', 'Tuesday, September 15'], go: 'kabarkada', hint: ['I-tap ang Kabarkada', 'Tap Kabarkada'] });
    music('scroll', 2.5);
    const friends = (era) => [
      { look: era === 18 ? 'caloy18' : 'caloy18', x: 520, pose: 'sitLaugh', expr: 'laugh', facing: 1 },
    ];
    const posts = [
      { who: 'page', name: 'Balitang Bayan', time: ['1 oras', '1 hr'], text: ["DOH: 3,962 new COVID-19 cases ngayong araw. Total sa buong bansa, lagpas 269,000 na.", "DOH: 3,962 new COVID-19 cases today. Over 269,000 total in the country now."], likes: 812, thought: ["Numbers na lang sila ngayon. Parang score.", "They're just numbers now. Like a score."] },
      { who: 'brgy', name: 'Brgy. San Roque · Opisyal', time: ['3 oras', '3 hrs'], text: ["📢 PAALALA: Curfew 8:00 PM – 5:00 AM.\nBawal lumabas ang 21 pababa at 60 pataas, unless may Quarantine Pass at importanteng lakad.\nSalamat po! #StaySafeSanRoque", "📢 REMINDER: Curfew 8:00 PM – 5:00 AM.\nIf you're 21 and under or 60 and up, stay home unless you have a Quarantine Pass and a real reason to go out.\nThanks, everyone! #StaySafeSanRoque"], likes: 203, thought: ['Grounded ang buong bayan. Pati ako.', 'The whole town is grounded. Me included.'] },
      { who: 'meme', name: 'Memes Araw-Araw', time: ['5 oras', '5 hrs'], text: ["Ako nung Day 1 ng quarantine: \"New me na 'to 💪\"\nAko sa Day 184:", "Me on quarantine Day 1: \"New me, let's go 💪\"\nMe on Day 184:"], img: shot('house', { time: 'night', state: {} }, [{ look: 'migs20', x: 1250, pose: 'liePhone', seat: 150, facing: -1, expr: 'tired' }], { cx: 1250, cy: 560, z: 1.9 }), likes: '24K', thought: ['…Personal attack ba \'to?', '…Is this a personal attack?'] },
      { who: 'trixie', time: ['6 oras', '6 hrs'], text: ["Please pray for my Lola 🙏 Naka-admit siya ngayon. Bawal kami dumalaw. Lola, laban lang po.", "Please pray for my Lola 🙏 She's been admitted. We're not allowed to visit. Keep fighting, Lola."], likes: 96, comments: [{ who: 'bea', text: ['Praying, Trix ❤️', 'Praying, Trix ❤️'] }, { who: 'lance', text: ['Kapit lang, Trixie. 🙏', 'Hang in there, Trixie. 🙏'] }], thought: ["Trixie… Di ko alam sasabihin ko. Kaya wala na lang akong sinabi.", "Trixie… I didn't know what to say. So I said nothing."] },
      { who: 'bea', tag: 'mem', time: ['Setyembre 15, 2018', 'September 15, 2018'], text: ["First practice para sa Foundation Day! Sana di kami mapahiya 😅💃", "First practice for Foundation Day! Hope we don't embarrass ourselves 😅💃"], likes: 41,
        video: vid('court', {}, () => [
          { look: 'trixie18', x: 420, y: 846, pose: 'dance', upd: (a, t) => a.beatT = t },
          { look: 'bea18', x: 620, y: 846, pose: 'dance', upd: (a, t) => a.beatT = t },
          { look: 'migs18', x: 820, y: 846, pose: 'danceWrong', expr: 'embarrassed', upd: (a, t) => a.beatT = t },
          { look: 'caloy18', x: 1020, y: 846, pose: 'dance', expr: 'laugh', upd: (a, t) => a.beatT = t },
          { look: 'bogs18', x: 1220, y: 846, pose: 'dance', expr: 'happy', upd: (a, t) => a.beatT = t },
        ], { cx: 820, cy: 560, z: 1.15 }),
        thought: ["Naalala ko 'to. Ang init nun. Ako lang 'yung laging mali ang step.", 'I remember this. It was so hot. I was the only one who kept getting the steps wrong.'] },
      { who: 'bogs', time: ['8 oras', '8 hrs'], text: ["Selling na po PS2 namin, may 2 controller at 6 na CD. ₱1,500 na lang po. Kailangan lang talaga. PM lang 🙏", "Selling our PS2, with 2 controllers and 6 discs. Just ₱1,500. We really need it. PM me 🙏"], likes: 18, thought: ["Bogs… 'yan 'yung nilalaro namin every Saturday sa kanila.", 'Bogs… that\'s the one we played every Saturday at his place.'] },
      { who: 'lance', time: ['10 oras', '10 hrs'], text: ["Day 47 ng self-study. Tapos na 'ko sa Math Module 4. Kaya natin 'to, guys! 📚✍️", "Day 47 of self-study. Finished Math Module 4. We've got this, guys! 📚✍️"], likes: 57, thought: ["Si Lance, syempre. Laging may plano.", 'Lance, of course. He always has a plan.'] },
      { who: 'tita', name: 'Halaman ni Tita Nora', time: ['12 oras', '12 hrs'], text: ["Plantita era 🌿 Available: monstera, pothos, snake plant, at San Francisco. Pick-up lang sa tapat ng bahay. Bawal tumawad 😂", "Plantita era 🌿 Available: monstera, pothos, snake plant and croton. Pick-up only, in front of the house. No haggling 😂"], likes: 33, thought: ['Pati si Tita Nora, may negosyo na.', 'Even Tita Nora has a business now.'] },
      { who: 'caloy', tag: 'mem', time: ['Setyembre 15, 2018', 'September 15, 2018'], text: ['OCTAGON SQUAD 🍜🔥 libre ni Lance!! (pinilit namin)', 'OCTAGON SQUAD 🍜🔥 Lance is paying!! (we forced him)'], likes: 64,
        img: shot('octagon', { era: 2018, food: [{ k: 'pancit', x: 560 }, { k: 'siopao', x: 760 }, { k: 'halo', x: 960 }, { k: 'turon', x: 1160 }, { k: 'drink', x: 1360 }], seats: [] }, [
          { look: 'caloy18', x: 520, pose: 'sitLaugh', expr: 'laugh' }, { look: 'migs18', x: 700, pose: 'eat', expr: 'happy' }, { look: 'bogs18', x: 900, pose: 'sitLaugh', expr: 'laugh' },
          { look: 'lance18', x: 1100, pose: 'sitTable', expr: 'embarrassed', facing: -1 }, { look: 'trixie18', x: 1290, pose: 'sitHappy', expr: 'teasing', facing: -1 }, { look: 'bea18', x: 1460, pose: 'sitHappy', expr: 'smile', facing: -1 }], { cx: 980, cy: 520, z: 1.05 }),
        thought: ["Ang ingay namin nun. Lagi kaming sinasaway ni Ate Weng.", 'We were so loud back then. Ate Weng used to scold us.'] },
      { who: 'page', name: 'Balitang Bayan', time: ['1 araw', '1 day'], text: ["Start ng klase, moved sa October 5. Modular at online learning muna sa public schools.", 'School opening moved to October 5. Public schools will use modular and online learning.'], likes: 1.2 + 'K', thought: ['Modules. Sa bahay. Mag-isa.', 'Modules. At home. Alone.'] },
      { who: 'game', name: 'Buhangin Rush', time: ['1 araw', '1 day'], text: ["🏁 NEW UPDATE! Season 3: Beach Track. Kalabanin ang ghost data ng friends mo!", "🏁 NEW UPDATE! Season 3: Beach Track. Race your friends' ghost data!"], likes: '3.4K', thought: ["Ghost data. 'Yung old records namin ni Caloy, andun pa siguro.", "Ghost data. Caloy's and my old records are probably still there."] },
      { who: 'caloy', time: ['2 araw', '2 days'], text: ["Miss ko na mag-basketball. Kahit 1-on-1 lang. Kahit matalo pa 'ko kay Migs 🏀", "I miss basketball. Even just 1-on-1. Even if I lose to Migs 🏀"], likes: 22, comments: [{ who: 'migs', text: ['Kailan ka ba nanalo sa\'kin? 😂', 'When have you ever beaten me? 😂'] }], thought: ["Sarado pa rin 'yung court. May lubid pa nga.", "The court's still closed. There's even rope around it now."] },
      { who: 'kuya', name: 'Kuya Jun (pinsan)', time: ['3 araw', '3 days'], text: ["OFW life. 7 months na 'kong di makauwi. Miss ko na kayo, Ma. Konting tiis na lang. 🇵🇭✈️", 'OFW life. Seven months without being able to go home. Miss you, Ma. Just a little longer. 🇵🇭✈️'], likes: 140, thought: ["Pati si Kuya Jun, stuck sa malayo.", 'Even Kuya Jun is stuck far away.'] },
      { who: 'migs', tag: 'mem', time: ['Hulyo 16, 2018', 'July 16, 2018'], text: ['Grade 8 na kami! SAMPAGUITA represent 🌼', 'Grade 8, here we go! SAMPAGUITA represent 🌼'], likes: 38,
        img: shot('corridor', { era: 2018 }, [{ look: 'caloy18', x: 1180, pose: 'cheer', expr: 'laugh' }, { look: 'migs18', x: 1300, pose: 'wave', expr: 'happy' }, { look: 'bogs18', x: 1430, pose: 'stand', expr: 'laugh' }, { look: 'lance18', x: 1050, pose: 'stand', expr: 'smile' }, { look: 'trixie18', x: 1560, pose: 'cheer', expr: 'teasing', facing: -1 }, { look: 'bea18', x: 1680, pose: 'stand', expr: 'smile', facing: -1 }], { cx: 1360, cy: 520, z: 1.1 }),
        thought: ["Ang bata ko pa dito. Two years lang… pero parang ang tagal na.", 'I look so young here. Only two years… but it feels like forever.'] },
      { who: 'bea', time: ['Ngayon lang', 'Just now'], text: ["Sino pa gising? Di ako makatulog. 🌙", "Who's still awake? Can't sleep. 🌙"], likes: 7, thought: ["…Si Bea. Gising pa rin pala siya.", '…Bea. She\'s still awake too.'] },
    ];
    await Phone.feed(posts);
    E.clearText();
    await think("Wala nang bago. Puro luma. Puro memories.", 'Nothing new. Just old stuff. Just memories.', { side: true });
    await Phone.home({ date: ['Martes, Setyembre 15', 'Tuesday, September 15'], go: 'game', hint: ["Isang game pa bago matulog.", 'One more game before bed.'] });
    await Phone.close();
    E.clearText();
    Phone.open({ land: true, time: '11:58' });
    const host = Phone.raceHost();
    const res = await Race.start(host);
    G.flags.race = res;
    await Phone.close();
    music('reflect', 3);
    ex('migs', 'softsad', 'liePhone');
    if (res.win) await think("Panalo. Against sa ghost data ni Caloy nung 2018.", "Won. Against Caloy's ghost data from 2018.");
    else await think("Talo. Kahit ghost data lang ni Caloy nung 2018, di ko pa rin matalo.", "Lost. Can't even beat Caloy's ghost data from 2018.");
    await think("Dati, sabay namin 'tong nilalaro sa likod ng classroom. Siya sa left, ako sa right. Isang phone, dalawang thumb.", 'We used to play this together at the back of the classroom. Him on the left, me on the right. One phone, two thumbs.');
    await think("Ngayon, may sarili na 'kong phone. Pero wala na 'kong kalaro.", "Now I have my own phone. But no one to play with.");
    await cam({ cx: 1180, z: 1.45, cy: 520 }, 3000);
    ex('migs', 'closed', 'lie');
    await think("Ano kaya ginagawa nila ngayon?", 'I wonder what they\'re all doing right now.');
    await think('Naaalala pa kaya nila…', 'Do they still remember…');
    Sound.sfx('notif');
    Phone.open({ time: '12:00' });
    Phone.lockScreen({ date: ['Miyerkules, Setyembre 16', 'Wednesday, September 16'], notes: [[["KABARKADA · MEMORIES", 'KABARKADA · MEMORIES'], ["May memory ka from 2 years ago. Tingnan ang \"First Day\" 🌼", 'You have a memory from 2 years ago. See "First Day" 🌼']]] });
    ex('migs', 'surprised', 'phoneSit');
    await wait(2200);
    await think("…First day.", '…The first day.');
    await Phone.close();
    await SX.memoryFlash();
    Sound.amb([], .5); music(null, .5);
  },
});

/* ==========================================================================
   CHAPTER 2 — DATI / BEFORE  (July 2018, Maligaya National High School)
   ========================================================================== */
STORY.push({
  id: 'ch2', title: ["Chapter 2 · Dati", 'Chapter 2 · Before'],
  async run() {
    const { say, think, wait, scene, put, act, walk, walkBg, cam, face, look, ex, pick, v, music, amb, explore, done, obj } = SX;
    E.fadeNow(1, '#fff'); E.grade('y2018', 0);
    await E.card(['', ''], ["DALAWANG TAON BAGO NITO", 'TWO YEARS EARLIER'], 3200, { cls: 'dark' });
    E.fadeNow(1, '#fff');
    scene('corridor', { era: 2018 }, { cx: 500 });
    put('migs', 'migs18', 120, { expr: 'happy' });
    const st = [];
    for (let i = 0; i < 6; i++) st.push(put('st' + i, Chars.npc(100 + i, { uniform: true, era: 2018 }), 700 + i * 330 + (i % 2) * 60, { facing: i % 2 ? -1 : 1, pose: ['stand', 'laugh', 'phone', 'stand', 'cross', 'hold'][i], expr: ['smile', 'laugh', 'neutral', 'happy', 'smirk', 'smile'][i] }));
    music('school', 2); amb(['murmur', 'birds'], 2);
    await E.fade(0, 2400);
    E.loc(['Maligaya National High School', 'Maligaya National High School'], ['Hulyo 16, 2018 · 7:12 AM', 'July 16, 2018 · 7:12 AM']);
    G.follow = 'migs';
    await walk('migs', 520, 230);
    await think("Grade 8. New section, new building, same old barkada.", 'Grade 8. New section, new building, same friends.');
    put('caloy', 'caloy18', -80, { expr: 'laugh' });
    await say('caloy', 'laugh|wave', "MIIIIGS! Pre! Antayin mo 'ko!", 'MIIIIGS! Bro! Wait up!');
    face('migs', -1);
    await walk('caloy', 380, 420);
    ex('caloy', 'laugh', 'hips');
    E.tag('caloy', 'Caloy', ['Ang best friend. Laging late, laging gutom.', 'The best friend. Always late, always hungry.']);
    await say('caloy', 'laugh|hips', "Muntik na 'ko ma-late! Buti na lang humarurot si Mang Ruben sa tricycle, kung hindi patay na 'ko kay Ma'am.", "Almost late! If Mang Ruben didn't speed up his tricycle, Ma'am would've killed me.");
    const i1 = await pick('greet', null, [['"Late ka na naman, pre."', '"Late again, bro."'], ['"Buti na lang may tricycle si Mang Ruben."', '"Good thing Mang Ruben has a tricycle."'], ['(Tumawa lang.)', '(Just laugh.)']]);
    if (i1 === 0) { ex('migs', 'smirk', 'stand'); await say('migs', 'smirk', "Late ka na naman, pre. First day pa lang.", "Late again, bro. And it's only day one."); await say('caloy', 'teasing', 'Hindi late \'yon. Dramatic entrance.', "That's not late. That's a dramatic entrance."); }
    else if (i1 === 1) { ex('migs', 'smile'); await say('migs', 'smile', "Buti na lang talaga may tricycle si Mang Ruben. Siya ang real hero.", "Good thing Mang Ruben has a tricycle. He's the real MVP."); await say('caloy', 'laugh', 'Ililibre ko \'yan ng softdrinks. Pag may pera na \'ko.', "I'll treat him to a soda. When I have money."); }
    else { ex('migs', 'laugh', 'laugh'); await wait(900); ex('migs', 'happy', 'stand'); await say('caloy', 'laugh', "Tawa ka pa diyan. Ikaw nga nagpa-late sa'kin kahapon sa computer shop!", "Go ahead, laugh. You're the one who kept me late at the computer shop yesterday!"); }
    put('bogs', 'bogs18', 1100, { facing: -1, expr: 'happy' });
    put('lance', 'lance18', 1230, { facing: -1, expr: 'smile' });
    await cam({ cx: 760 }, 1200);
    await say('bogs', 'happy|wave', "Uy! Andito na 'yung dalawang late!", 'Hey! The two latecomers are here!');
    await walk('bogs', 720, 200);
    E.tag('bogs', 'Bogs', ["Pinakamalaki sa barkada. Pero pinaka-soft ang puso.", 'The biggest in the group. The softest heart.']);
    await say('bogs', 'laugh', "May dala 'kong pandesal ni Nanay. Sampu. Lima na lang pala, kinain ko na 'yung lima.", "I brought Nanay's pandesal. Ten. Well, five now, I ate the other five.");
    await walk('lance', 860, 200); face('lance', -1);
    E.tag('lance', 'Lance', ["Utak ng grupo. Laging may extra na ballpen.", 'The brains of the group. Always has a spare pen.']);
    await say('lance', 'smile|hold', "8-Sampaguita, 'yung room sa dulo. Na-check ko na seating plan. Alphabetical. Magkakatabi tayo.", "Section 8-Sampaguita, room at the end. I already checked the seating plan. Alphabetical. We're all next to each other.");
    await say('caloy', 'surprised', "Pa'no mo nalaman 'yan agad?!", 'How do you already know that?!');
    await say('lance', 'smirk', "Nagbasa ako. Sa bulletin board. Gaya ng normal na tao.", 'I read. On the bulletin board. Like normal people do.');
    put('trixie', 'trixie18', 1700, { facing: -1, expr: 'teasing' });
    put('bea', 'bea18', 1830, { facing: -1, expr: 'smile' });
    await say('trixie', 'teasing|cheer', "HOY! Sampaguita kayo?! Kami rin! Ayun, buo na ang Avengers!", "HEY! Are you guys Sampaguita?! Us too! That's it, the Avengers are complete!");
    await cam({ cx: 1150 }, 1300);
    walkBg('trixie', 1050, 260);
    await walk('bea', 1180, 220);
    face('trixie', -1); face('bea', -1);
    E.tag('trixie', 'Trixie', ["Ang boses ng barkada. Literally.", 'The voice of the group. Literally.']);
    await say('trixie', 'laugh|hips', "Ako leader. Walang kokontra.", "I'm the leader. No arguing.");
    await say('lance', 'annoyed|cross', "Wala namang botohan.", "Nobody voted.");
    await say('trixie', 'teasing', "Kaya nga walang kokontra.", "Exactly. So no arguing.");
    E.tag('bea', 'Bea', ['…', '…']);
    ex('migs', 'shy');
    await say('bea', 'smile', "Hi, Migs. Nakita ko 'yung drawing mo sa likod ng notebook ni Caloy. Ang galing mo.", "Hi, Migs. I saw your drawing on the back of Caloy's notebook. It's really good.");
    const i2 = await pick('bea1', null, [['"S-salamat. Pangit nga \'yon eh."', '"Th-thanks. It\'s not that good."'], ["\"Thanks! Ikaw kaya i-drawing ko next?\"", '"Thanks! Maybe I should draw you next."'], ['(Tumango lang, namumula.)', '(Just nod, turning red.)']]);
    if (i2 === 0) { await say('migs', 'embarrassed|scratch', "S-salamat. Pangit nga 'yon eh, minadali ko lang.", "Th-thanks. It's not that good, I rushed it."); await say('bea', 'smile', "Hindi kaya. Gusto ko nga 'yung clouds.", "No way. I liked the clouds."); }
    else if (i2 === 1) { await say('migs', 'smile', "Thanks! Ikaw kaya i-drawing ko next?", 'Thanks! Maybe I should draw you next.'); ex('bea', 'shy'); await say('trixie', 'teasing', 'Ayiiiiieee.', 'Ooooooh.'); await say('migs', 'embarrassed', "H-hindi, I mean, 'yung face… para sa art class…", 'N-no, I mean, your face… for art class…'); }
    else { ex('migs', 'shy', 'shy'); await wait(1000); await say('caloy', 'teasing', "Natahimik ang artist. First time 'yan.", "The artist has gone quiet. That's a first."); }
    Sound.sfx('bell');
    await say('lance', 'surprised', "Bell na! Tara na, first day pa lang, ayoko mapagalitan.", "That's the bell! Let's go, it's day one, I don't want to get scolded.");
    E.clearText();
    // short exploration of the corridor
    ['bogs', 'lance', 'trixie', 'bea', 'caloy'].forEach((id, i) => walkBg(id, 2060 + i * 60, 260));
    await wait(700);
    obj(['Pumunta sa room ng 8-Sampaguita', 'Go to the 8-Sampaguita room']);
    const sp = G.scene.spots || { board1: 1052, board2: 1861, door2: 1300 };
    let saw = 0;
    await explore({
      minX: 80, maxX: 2350,
      hotspots: [
        { x: sp.board1, y: 520, w: 260, h: 220, label: ['Bulletin board', 'Bulletin board'], async act() { saw++; await think("\"FOUNDATION DAY — Inter-section Dance Showdown. August 31.\" May prize pang ₱2,000.", '"FOUNDATION DAY — Inter-section Dance Showdown. August 31." With a ₱2,000 prize.'); await think("Sana di kami isali. …Sure akong isasali kami.", "Hope they don't make us join. …They're definitely making us join."); } },
        { x: sp.board2, y: 520, w: 260, h: 220, label: ['Honor roll', 'Honor roll'], async act() { saw++; await think("Honor roll ng Grade 7. Nasa top si Lance. Syempre.", "Grade 7 honor roll. Lance is at the very top. Of course."); await think("Nasa gitna ako. Okay na 'yon.", "I'm somewhere in the middle. That's fine."); } },
        { x: 700, y: 640, w: 140, h: 300, label: ['Kaklase', 'Classmate'], enabled: () => !!act('st0'), async act() { await say('st0', 'smile', "Uy, Migs! Sampaguita ka rin? Kita tayo sa P.E.!", 'Hey, Migs! You\'re in Sampaguita too? See you in P.E.!'); } },
        { x: sp.door2, y: 560, w: 200, h: 380, label: ['Pumasok sa 8-Sampaguita', 'Enter 8-Sampaguita'], goal: () => true, async act() { done(); } },
      ],
    });
    obj(null);
    await E.fade(1, 900, '#000');
    E.clearText();

    /* ---- classroom ---- */
    const chairs = [{ x: 760 }, { x: 930 }, { x: 1100 }, { x: 1270 }, { x: 1440 }, { x: 1610 }].map(c => ({ x: c.x, ground: 846, s: 1 }));
    scene('classroom', { era: 2018, chairs: [] });
    G.scene.chairs = [{ x: 690 }, { x: 860 }, { x: 1030 }, { x: 1200 }, { x: 1370 }, { x: 1540 }].map(c => ({ x: c.x, ground: 846, s: 1 }));
    const seat = (id, look, x, e) => put(id, look, x + 12, { pose: 'sit', seat: 112, facing: -1, expr: e || 'neutral' });
    seat('lance', 'lance18', 690, 'smile'); seat('bea', 'bea18', 860, 'neutral'); seat('migs', 'migs18', 1030, 'neutral'); seat('caloy', 'caloy18', 1200, 'smirk'); seat('trixie', 'trixie18', 1370, 'happy'); seat('bogs', 'bogs18', 1540, 'happy');
    put('dizon', 'dizon', 330, { facing: 1, expr: 'smile' });
    amb(['murmur', 'fan', 'birds'], 1);
    await E.fade(0, 1400);
    E.loc(['8-Sampaguita · Araling Panlipunan', '8-Sampaguita · Social Studies'], ['Ma\'am Dizon', 'Ma\'am Dizon']);
    await say('dizon', 'smile|stand', "Good morning, 8-Sampaguita! Ako si Ma'am Dizon, adviser n'yo at teacher n'yo sa AP.", "Good morning, 8-Sampaguita! I'm Ma'am Dizon, your adviser and Social Studies teacher.");
    await say('all', 'happy', "Good morning po, Ma'am Dizon!", "Good morning, Ma'am Dizon!", { name: ['Lahat', 'Everyone'] });
    await say('dizon', 'smile|point', "First word natin this year: BAYANIHAN. Sino'ng may alam kung ano'ng ibig sabihin nito?", "Our first word this year: BAYANIHAN. Who can tell me what it means?");
    ex('lance', 'happy', 'raise');
    await say('lance', 'happy|raise', "Ma'am! 'Yun po 'yung nagtutulungan 'yung buong community—gaya po ng sabay-sabay na pagbuhat ng bahay kubo papunta sa bagong lugar.", "Ma'am! It's when everyone in the community helps out—like carrying a whole nipa hut to a new spot together.");
    ex('lance', 'smile', 'sit');
    await say('dizon', 'happy', "Tama, Lance! Walang nagbubuhat ng bahay nang mag-isa. Kahit gaano ka pa kalakas.", 'Correct, Lance! Nobody carries a house alone. No matter how strong you are.');
    await say('caloy', 'smirk', 'Kaya ni Bogs \'yon, Ma\'am.', "Bogs could, Ma'am.");
    E.actor('all') ; Sound.sfx('laugh'); ex('bogs', 'laugh', 'sitLaugh'); ex('trixie', 'laugh', 'sitLaugh');
    await say('bogs', 'laugh', "Kalahati lang siguro. 'Yung kusina.", 'Half a house, maybe. Just the kitchen.');
    ex('bogs', 'happy', 'sit'); ex('trixie', 'happy', 'sit');
    await say('dizon', 'smile', "Kaya this year, first project n'yo ay group work: sayaw para sa Foundation Day. By six.", "So this year your first project is a group effort: the dance for Foundation Day. Groups of six.");
    ex('migs', 'surprised');
    await think('Sabi ko na nga ba.', 'Knew it.');
    await say('trixie', 'cheer', "Kami na po, Ma'am! Kaming anim! Ako choreographer!", "Us, Ma'am! The six of us! I'll be the choreographer!");
    await say('dizon', 'smile', "Sige. Pero tandaan n'yo: hindi 'to tungkol sa kung sino'ng pinakamagaling sumayaw. Tungkol 'to sa hindi pag-iwan sa isa't isa sa gitna ng kanta.", "Alright. But remember: this isn't about who dances best. It's about not leaving each other behind in the middle of the song.");
    const i3 = await pick('dance', ["Ano'ng sasabihin mo?", 'What do you say?'], [['"Ma\'am… pwede po bang taga-hawak na lang ako ng speaker?"', '"Ma\'am… can I just be the one holding the speaker?"'], ["\"Game! Basta 'wag lang ako sa harap.\"", '"I\'m in! Just don\'t put me in front."'], ['(Tumingin kay Bea.)', '(Glance at Bea.)']]);
    if (i3 === 0) { await say('migs', 'embarrassed', 'Ma\'am… pwede po bang ako na lang ang taga-hawak ng speaker?', "Ma'am… could I just be the one holding the speaker?"); await say('dizon', 'teasing', "Bawal, Miguel. Lahat sasayaw. Pati speaker, kung kaya lang niya.", "No, Miguel. Everyone dances. Even the speaker would, if it could."); }
    else if (i3 === 1) { await say('migs', 'smile', "Game po! Basta 'wag lang ako sa harap.", "I'm in! Just don't put me in front."); await say('trixie', 'teasing', "Sa gitna ka. Center. Lead dancer. Joke lang. …O hindi?", "You're in the middle. Center. Lead dancer. Kidding. …Or am I?"); }
    else { ex('migs', 'shy'); ex('bea', 'smile'); await wait(700); await say('bea', 'smile', 'Kaya natin \'yan, Migs. Tuturuan kita.', "We can do this, Migs. I'll teach you."); await think("…Okay. Siguro di naman masama sumayaw.", '…Okay. Maybe dancing isn\'t so bad.'); }
    await say('dizon', 'smile', "Practice kayo after class. Dun sa plaza sa gilid ng simbahan, maluwag dun.", "Practice after class. Use the plaza beside the church, there's lots of space there.");
    await say('caloy', 'happy', "Tapos kain tayo sa Octagon after! Kay Ate Weng!", "And then we eat at the Octagon after! At Ate Weng's!");
    await say('lance', 'annoyed', 'Sino magbabayad?', "Who's paying?");
    await say('caloy', 'teasing', "Ikaw. Ikaw 'yung may baon na di nauubos.", "You. You're the one whose allowance never runs out.");
    Sound.sfx('laugh');
    await say('dizon', 'softsad', "Sulitin n'yo 'tong mga araw na 'to, ha. Di n'yo pa napapansin ngayon, pero ito 'yung mga araw na babalikan n'yo someday.", "Enjoy these days, okay? You don't see it yet, but these are the days you'll keep thinking about someday.");
    E.clearText();
    await cam({ cx: 1030, cy: 520, z: 1.4 }, 2200);
    ex('migs', 'softsad');
    await think("Di ko siya gets nun.", "I didn't get what she meant back then.");
    await think("Akala ko, laging may bukas. Laging may next practice. Laging may next na kain sa Octagon.", "I thought there'd always be a tomorrow. Always another practice. Always another meal at the Octagon.");
    music(null, 3); amb([], 2.5);
    Sound.sfx('riser');
    await E.fade(1, 2400, '#fff');
    E.grade('y2020', 0);
    await wait(600);
    /* ---- wake up in 2020 ---- */
    scene('house', { time: 'day', state: {} }, { cx: 1150, cy: 470, z: 1.22 });
    put('migs', 'migs20', 1250, { pose: 'lie', seat: 150, facing: -1, expr: 'closed' });
    amb(['fan', 'birds'], 1);
    await E.fade(0, 2600, '#fff');
    await say('mama', '', "MIGS! Tanghali na! Gising na, 'nak!", 'MIGS! It\'s almost noon! Wake up, anak!', { name: ['Mama (mula sa kusina)', 'Mom (from the kitchen)'] });
    ex('migs', 'tired', 'sitTired');
    await think("…2020 na nga pala ulit.", '…Right. It\'s 2020 again.');
    await think("Panaginip lang. O memory. Di ko na alam pinagkaiba.", "Just a dream. Or a memory. I can't tell the difference anymore.");
  },
});

/* ==========================================================================
   CHAPTER 3 — LABAS / OUTSIDE  (September 2020: errand to town)
   ========================================================================== */
STORY.push({
  id: 'ch3', title: ["Chapter 3 · Labas", 'Chapter 3 · Outside'],
  async run() {
    const { say, think, wait, scene, put, act, walk, walkBg, cam, face, look, ex, pick, v, music, amb, explore, done, obj } = SX;
    await SX.chapter(["CHAPTER 3", 'CHAPTER 3'], ['LABAS', 'OUTSIDE']);
    const S = { gotMask: false, gotShield: false, gotAlcohol: false, gotPass: false };
    scene('house', { time: 'day', state: S }, { cx: 1300, cy: 450, z: 1 });
    put('migs', 'migs20', 1250, { facing: -1, expr: 'tired' });
    put('mama', 'mama', 3250, { facing: -1, expr: 'neutral', pose: 'stand' });
    E.grade('y2020', 0); music('home', 2); amb(['fan', 'birds'], 1.5);
    await E.fade(0, 1800);
    E.loc(['Bahay', 'Home'], ['Setyembre 16, 2020 · 11:40 AM', 'September 16, 2020 · 11:40 AM']);
    await say('mama', '', "'Nak, pabili naman sa bayan. Sarado pa rin si Aling Mely, kaya sa Palagi Mart ka na lang.", "Anak, run an errand for me in town. Aling Mely's store is still closed, so go to Palagi Mart.", { name: ['Mama (mula sa kusina)', 'Mom (from the kitchen)'] });
    await think("Sa bayan. Ilang months na 'kong di nakakalabas ng barangay.", "Town. I haven't left the barangay in months.");
    obj([["Kunin ang facemask sa cabinet", 'Get a facemask from the cabinet'], ['Kausapin si Mama sa kusina', 'Talk to Mom in the kitchen']]);
    const sp = G.scene.spots;
    const updObj = () => obj([["Kunin ang facemask sa cabinet", 'Get a facemask from the cabinet', S.gotMask], ['Kausapin si Mama sa kusina', 'Talk to Mom in the kitchen', S.gotPass], ["Kunin ang face shield at alcohol sa table sa may pinto", 'Get the face shield and alcohol from the table by the door', S.gotShield], ['Lumabas ng bahay', 'Leave the house']], false);
    let sawAltar = false;
    await explore({
      minX: 70, maxX: 3600,
      hotspots: [
        { x: sp.cabinet, y: 520, w: 220, h: 380, label: ["Cabinet", 'Cabinet'], goal: () => !S.gotMask, enabled: () => !S.gotMask, async act() {
          Sound.sfx('cabinet'); await wait(500);
          await think("Andito pa rin 'yung uniform ko. Plantsado pa. Naka-hanger lang, naghihintay.", "My uniform is still here. Still ironed. Just hanging there, waiting.");
          await think("Sa ilalim, isang box ng facemask. Kalahati na lang.", 'Underneath, a box of facemasks. Half empty.');
          S.gotMask = true; Sound.sfx('pickup'); E.actor('migs').look = 'migs20mask'; updObj();
        } },
        { x: sp.table, y: 560, w: 200, h: 260, label: ['Mesa', 'Desk'], async act() { await think("Modules. Seven subjects, seven na patong ng papel. Ako na rin teacher ko ngayon.", "Modules. Seven subjects, seven piles of paper. I'm my own teacher now."); } },
        { x: sp.window, y: 400, w: 220, h: 260, label: ['Bintana', 'Window'], async act() { await think("Bukid. Sierra Madre sa malayo. Parang walang pandemic dun.", "Rice fields. The Sierra Madre in the distance. It doesn't look like there's a pandemic out there."); } },
        { x: sp.photos, y: 330, w: 280, h: 200, label: ['Mga litrato', 'Photos'], async act() { await think("Si Papa sa Qatar. Di rin siya makakauwi this year.", "Papa in Qatar. He can't come home this year either."); await think("Video call every Sunday. Laging lag. Laging \"Ha? Di kita marinig.\"", 'Video call every Sunday. Always lagging. Always "What? I can\'t hear you."'); } },
        { x: sp.tv, y: 540, w: 260, h: 220, label: ['TV', 'TV'], async act() { await think("\"…GCQ pa rin ang probinsya hanggang end of the month…\"", '"…the province remains under GCQ until the end of the month…"'); await think("Paulit-ulit na lang 'yung balita. Pati mukha ng newscaster, pagod na.", "The news is always the same. Even the anchor looks tired."); } },
        { x: sp.altar, y: 330, w: 160, h: 120, label: ['Altar', 'Altar'], enabled: () => !sawAltar, async act() { sawAltar = true; await think("Pati si Santo Niño, naka-facemask. Gawa ni Mama.", 'The Santo Niño is wearing a tiny facemask too. Mama made it.'); } },
        { x: 3260, y: 560, w: 180, h: 380, label: ['Kausapin si Mama', 'Talk to Mom'], enabled: () => !S.gotPass, goal: () => S.gotMask && !S.gotPass, async act() {
          if (!S.gotMask) { await say('mama', 'annoyed', "Mask muna, 'nak. Nasa cabinet.", 'Mask first, anak. It\'s in the cabinet.'); return; }
          E.actor('mama').facing = -1;
          await say('mama', 'smile', "Ayan, gising na ang prinsipe. Eto list: alcohol, dalawang sardinas, pancit canton, at load mo kung gusto mo.", 'There he is, the prince is awake. Here\'s the list: alcohol, two cans of sardines, instant pancit canton, and some load for you if you want.');
          await say('mama', 'neutral', "Tsaka eto quarantine pass. Isa lang 'to sa buong bahay, ha. 'Wag mong iwawala.", "And here's the quarantine pass. We only get one for the whole household. Don't lose it.");
          const i = await pick('mama1', null, [['"Opo, Ma."', '"Yes, Ma."'], ['"Ma, pwede bang dumaan ako sa plaza?"', '"Ma, can I pass by the plaza?"'], ['"Bakit ako? Ikaw na lang kaya…"', '"Why me? Can\'t you go…"']]);
          if (i === 0) { await say('migs', 'neutral', 'Opo, Ma.', 'Yes, Ma.'); await say('mama', 'smile', "Good boy. Bilisan mo lang, ha.", "Good boy. Be quick, okay?"); }
          else if (i === 1) { await say('migs', 'thinking', "Ma, pwede po ba 'kong dumaan saglit sa plaza?", "Ma, can I swing by the plaza for a bit?"); await say('mama', 'softsad', "Saglit lang, ha. Wala ka rin namang makikita dun, 'nak. Sarado lahat.", "Just for a bit. There's nothing to see there anyway, anak. Everything's closed."); }
          else { await say('migs', 'annoyed', 'Bakit po ako? Kayo na lang kaya…', "Why me? Can't you just go…"); await say('mama', 'tired', "May ubo ako, tapos senior na si Lola Pacing sa kabila. Ayoko nang may maiuwi pa 'ko.", "I've got a cough, and Lola Pacing next door is old. I don't want to bring anything home."); await say('migs', 'sad', '…Sige po. Ako na.', "…Okay. I'll go."); }
          S.gotPass = true; Sound.sfx('paper'); updObj();
        } },
        { x: sp.doorTable, y: 560, w: 160, h: 220, label: ['Face shield at alcohol', 'Face shield & alcohol'], enabled: () => !S.gotShield, goal: () => S.gotPass && !S.gotShield, async act() {
          if (!S.gotPass) { await think('Face shield at alcohol. Pero kausapin ko muna si Mama.', "Face shield and alcohol. But I should talk to Mom first."); return; }
          Sound.sfx('spray'); await wait(400);
          S.gotShield = true; S.gotAlcohol = true; Sound.sfx('pickup'); E.actor('migs').look = 'migs20out'; updObj();
          await think("Mask. Face shield. Alcohol. Pass. Para 'kong pupunta sa gyera, bibili lang naman ng sardinas.", "Mask. Face shield. Alcohol. Pass. Gearing up like it's a war, just to buy sardines.");
        } },
        { x: sp.door, y: 520, w: 180, h: 400, label: ['Lumabas', 'Go outside'], goal: () => S.gotShield, async act() {
          if (!S.gotShield || !S.gotPass) { await think("Di pa 'ko ready. May kulang pa.", "I'm not ready yet. I'm missing some things."); return; }
          Sound.sfx('door'); done();
        } },
      ],
    });
    obj(null);
    await E.fade(1, 900);

    /* ---- the barangay street (rice fields + Sierra Madre behind) ---- */
    scene('street', {}, { cx: 600 });
    const ss = G.scene.spots;
    put('migs', 'migs20out', ss.home, { facing: 1, expr: 'neutral' });
    put('tanod', 'tanod', ss.tanod + 80, { facing: -1 });
    music('outside', 2); amb(['birds', 'wind'], 1.5);
    await E.fade(0, 1400);
    E.loc(['Brgy. San Roque', 'Brgy. San Roque'], ['Purok 3', 'Purok 3']);
    await think("Ang tahimik. Dati, tanghali pa lang, ang ingay na ng mga bata dito.", 'So quiet. Before, by noon the kids out here would already be noisy.');
    obj(['Pumunta sa checkpoint ng barangay', 'Go to the barangay checkpoint']);
    let sawCaloy = false;
    await explore({
      minX: 80, maxX: 2900,
      hotspots: [
        { x: ss.store, y: 560, w: 260, h: 300, label: ['Tindahan ni Aling Mely', "Aling Mely's store"], async act() { await think("\"SARADO MUNA.\" Dito kami bumibili ng ice candy at Choco Mucho after maglaro.", '"CLOSED FOR NOW." We used to buy ice and chocolate bars here after playing.'); await think("Sarado na 'to since March.", "It's been closed since March."); } },
        { x: ss.caloy, y: 560, w: 260, h: 320, label: ['Bahay nina Caloy', "Caloy's house"], async act() { sawCaloy = true; G.flags.sawRent = true; ex('migs', 'confused'); await think('"FOR RENT"?', '"FOR RENT"?'); await think("Bahay 'to nina Caloy. …Baka sa kabilang pinto lang. Baka mali lang basa ko.", "This is Caloy's house. …Maybe it's for the unit next door. Maybe I'm reading it wrong."); ex('migs', 'neutral'); } },
        { x: ss.court, y: 560, w: 360, h: 320, label: ['Basketball court', 'Basketball court'], async act() { await think('"BAWAL MAGLARO." May lubid pa sa ring.', '"NO PLAYING." There\'s even rope tied around the hoop.'); await think('Dito ako laging tinatalo ni Caloy. Kahit sinasabi kong hindi.', 'This is where Caloy always beat me. Even if I say he didn\'t.'); } },
        { x: ss.tanod, y: 560, w: 260, h: 340, label: ['Checkpoint', 'Checkpoint'], goal: () => true, async act() { done(); } },
      ],
    });
    obj(null);
    look('migs', 'tanod'); look('tanod', 'migs');
    await say('tanod', 'neutral|thermo', "Pass, iho. Tapos lapit mo noo mo.", 'Pass, iho. And lean your forehead in.');
    Sound.sfx('thermo'); await wait(700);
    await say('tanod', 'smile|stand', "36.4. Sige. Sa'n punta mo?", '36.4. Alright. Where are you headed?');
    await say('migs', 'neutral', "Sa bayan po. Palagi Mart. Utos ni Mama.", 'Town. Palagi Mart. Errand for my mom.');
    await say('tanod', 'neutral', "Isang oras lang, ha. Minor ka pa. May tricycle sa kanto, isa lang sakay kada byahe.", "One hour only. You're a minor. There's a tricycle at the corner, one passenger per trip.");
    E.clearText();
    Sound.amb(['traffic'], 2);
    await E.fade(1, 1200);
    await wait(800);

    /* ---- Palagi Mart (town proper, across the highway from MASAYA) ---- */
    const B = { a: false, b: false, c: false, siopao: false, paid: false };
    scene('store', {}, { cx: 400 });
    const st = G.scene.spots;
    put('migs', 'migs20out', st.door - 120, { facing: 1 });
    put('guard', 'guard', st.guard + 40, { facing: -1 });
    put('cashier', 'cashier', st.counter + 120, { facing: -1 });
    put('c1', Chars.npc(31, { mask: true, shield: true }), st.shelfB + 80, { facing: 1, pose: 'hold' });
    music('outside', 1); amb(['hum', 'traffic'], 1.5);
    await E.fade(0, 1400);
    E.loc(['Palagi Mart · Poblacion, Maligaya', 'Palagi Mart · Poblacion, Maligaya'], ['Sa tapat ng highway', 'Across the highway']);
    Sound.sfx('storebell');
    await walk('migs', st.guard - 70, 200);
    await say('guard', 'neutral|thermo', "Good morning po. Temp check po. Tapos alcohol, tsaka pirma sa logbook.", 'Good morning. Temperature check, please. Then alcohol, and sign the logbook.');
    Sound.sfx('thermo'); await wait(600);
    await say('guard', 'smile|stand', "Sige po, pasok. Sundan lang po 'yung marks sa sahig. One meter apart.", 'Go ahead. Please follow the markers on the floor. One meter apart.');
    const updB = () => obj([['Alcohol', 'Alcohol', B.a], ['2 sardinas', '2 cans of sardines', B.b], ['Pancit canton', 'Instant pancit canton', B.c], ['Magbayad sa counter', 'Pay at the counter', B.paid]], false);
    obj([['Alcohol', 'Alcohol'], ['2 sardinas', '2 cans of sardines'], ['Pancit canton', 'Instant pancit canton'], ['Magbayad sa counter', 'Pay at the counter']]);
    await explore({
      minX: st.guard, maxX: st.counter - 60,
      hotspots: [
        { x: st.alcohol, y: 620, w: 120, h: 220, label: ['Alcohol station', 'Alcohol station'], async act() { Sound.sfx('spray'); await think("Third time ko na mag-alcohol ngayong umaga. Amoy-ospital na kamay ko.", "Third time I've sanitized this morning. My hands smell like a hospital."); } },
        { x: st.shelfA, y: 560, w: 300, h: 360, label: ['Mga de lata', 'Canned goods'], enabled: () => !B.b, goal: () => !B.b, async act() { Sound.sfx('pickup'); B.b = true; updB(); await think("Dalawang sardinas. Third time na 'tong ulam namin this week.", "Two cans of sardines. That's dinner for the third time this week."); } },
        { x: st.shelfB, y: 560, w: 300, h: 360, label: ['Noodles at alcohol', 'Noodles & alcohol'], enabled: () => !B.c || !B.a, goal: () => !B.c || !B.a, async act() { Sound.sfx('pickup'); B.c = true; B.a = true; updB(); await think("Pancit canton. Kalamansi flavor. Favorite ni Bogs. Tsaka isang litro ng alcohol—last na sa shelf.", "Instant pancit canton. Calamansi flavor. Bogs's favorite. And a liter of alcohol—the last one on the shelf."); } },
        { x: st.window, y: 480, w: 300, h: 300, label: ['Tumingin sa labas', 'Look outside'], async act() {
          await cam({ cx: st.window, z: 1.2, cy: 420 }, 1500);
          await think("Sa kabila ng highway, 'yung MASAYA. \"TAKE-OUT & DELIVERY ONLY.\"", 'Across the highway, MASAYA. "TAKE-OUT & DELIVERY ONLY."');
          await think("Dati, pag may nanalo sa'min sa quiz bee o may birthday, dun kami. Nag-aagawan sa last na fries.", "Before, whenever one of us won a quiz bee or had a birthday, we'd go there. Fighting over the last fries.");
          await think("Ngayon, wala nang nakaupo sa loob. Nakataob lahat ng upuan sa mesa.", "Now nobody sits inside. Chairs stacked upside down on the tables.");
          await cam({ z: 1, cy: 450 }, 1200);
        } },
        { x: st.fridge, y: 560, w: 200, h: 360, label: ['Chiller', 'Chiller'], async act() { await think("Cold drinks. Wala sa list. …Di rin kasya sa sukli.", "Cold drinks. Not on the list. …And not in the budget either."); } },
        { x: st.steamer, y: 560, w: 160, h: 300, label: ['Siopao steamer', 'Siopao steamer'], enabled: () => !B.siopao, async act() {
          const i = await pick('siopao', ["Bili ka ng siopao para sa'yo?", 'Buy a siopao for yourself?'], [['Oo, asado.', 'Yes, asado.'], ['Oo, bola-bola.', 'Yes, bola-bola.']]);
          B.siopao = true; Sound.sfx('pickup');
          await think(i === 0 ? 'Siopao asado. Pareho ng binibili namin kay Ate Weng.' : 'Siopao bola-bola. \'Yung lagi kong inaagaw kay Caloy.', i === 0 ? 'Siopao asado. Same as the ones we bought from Ate Weng.' : "Siopao bola-bola. The kind I always stole from Caloy.");
        } },
        { x: st.counter - 60, y: 560, w: 160, h: 360, label: ['Counter', 'Counter'], goal: () => B.a && B.b && B.c, async act() {
          if (!(B.a && B.b && B.c)) { await think("Kulang pa 'yung nasa list ni Mama.", "I don't have everything on Mom's list yet."); return; }
          look('migs', 'cashier');
          await say('cashier', 'smile', 'Hi po! Sa likod lang po ng plastic barrier. Cash o ECASH po?', "Hi! Please stay behind the plastic barrier. Cash or ECASH?");
          await say('migs', 'neutral', 'Cash po.', 'Cash, please.');
          Sound.sfx('beep'); await wait(300); Sound.sfx('beep'); await wait(300); Sound.sfx('cash');
          await say('cashier', 'smile', "Ingat po. Balik po kayo.", 'Take care. Come again.');
          await think("Balik po kayo. Sa'n? Kailan?", 'Come again. Where? When?');
          B.paid = true; updB(); done();
        } },
      ],
    });
    obj(null);
    Sound.sfx('storebell');
    await E.fade(1, 1000);

    /* ---- the plaza, 2020 ---- */
    scene('plaza', { era: 2020 }, { cx: 500 });
    const pz = G.scene.spots;
    put('migs', 'migs20out', 240, { facing: 1 });
    put('pz1', Chars.npc(55, { mask: true, shield: true }), pz.church + 220, { facing: -1, pose: 'phone' });
    music('outside', 2); amb(['traffic', 'wind', 'birds'], 1.5);
    await E.fade(0, 1600);
    E.loc(['Plaza ng Maligaya', 'Maligaya Town Plaza'], ['12:24 PM', '12:24 PM']);
    await think("'Yung plaza. Ilang months ko nang di nakikita.", "The plaza. I haven't seen it in months.");
    obj(['Pumunta sa Octagon', 'Go to the Octagon']);
    await explore({
      minX: 120, maxX: 3700,
      hotspots: [
        { x: pz.hall, y: 520, w: 300, h: 400, label: ['Munisipyo', 'Municipal Hall'], async act() { await think("\"SARADO ANG OFFICE. Para sa transactions, mag-message lang sa official page namin.\"", '"OFFICE CLOSED. For transactions, please message our official page."'); } },
        { x: pz.flag, y: 520, w: 160, h: 420, label: ['Watawat', 'Flag'], async act() { await think('Nakawagayway pa rin. Kahit walang nanonood.', "Still waving. Even with nobody watching."); } },
        { x: pz.bench, y: 640, w: 260, h: 260, label: ["Bench", 'Bench'], async act() { await think("May \"X\" na tape sa gitna ng bench. Bawal tumabi kahit kanino.", 'There\'s an "X" of tape in the middle of the bench. You can\'t sit next to anyone.'); } },
        { x: pz.fountain, y: 640, w: 260, h: 260, label: ['Fountain', 'Fountain'], async act() { await think("Tuyo 'yung fountain. Dati, dito naghahagis ng barya si Trixie tapos nagwi-wish ng… ayaw niyang sabihin.", "The fountain is dry. Trixie used to toss coins in here and wish for… she never told us."); } },
        { x: pz.church, y: 480, w: 360, h: 480, label: ['Simbahan', 'Church'], async act() { await think("\"PAROKYA NI SAN LUCAS. Online muna ang Misa.\" Sarado 'yung malaking pinto.", '"PARISH OF ST. LUKE. Masses are streamed online." The big doors are shut.'); await think("Sa gilid nito, dun kami nagpa-practice ng sayaw.", 'Right beside it is where we practiced our dance.'); } },
        { x: pz.octagon, y: 560, w: 340, h: 420, label: ['Ang Octagon', 'The Octagon'], goal: () => true, async act() { done(); } },
      ],
    });
    obj(null);
    await think("'Yung Octagon. May caution tape na rin.", 'The Octagon. Caution tape around it too.');
    await E.fade(1, 1200);

    /* ---- sitting at the Octagon, alone ---- */
    scene('octagon', { era: 2020, food: [{ k: 'siopao', x: 960 }], seats: [{ x: 920 }] }, { cx: 800 });
    put('migs', 'migs20mask', 920, { pose: 'sitSad', facing: 1, expr: 'softsad' });
    music('reflect', 2); amb(['wind', 'birds'], 1.5);
    await E.fade(0, 2000);
    await think("Dito kami laging nakaupo. Anim na plato, isang mahabang table.", 'We always sat here. Six plates, one long table.');
    const i5 = await pick('eat', null, [["(Ibaba ang mask at kainin ang siopao.)", '(Pull down the mask and eat the siopao.)'], ["(Tingnan muna 'yung mga bakanteng upuan.)", '(Just look at the empty seats for a while.)']]);
    if (i5 === 0) { ex('migs', 'neutral', 'eat'); E.actor('migs').look = 'migs20'; await wait(1600); await think('Malamig na. Pero masarap pa rin.', "It's gone cold. Still good, though."); }
    else { await cam({ cx: 1150, z: 1.15 }, 2400); await think("Si Caloy, laging sa dulo para malapit sa ulam. Si Bea, laging sa harap ko.", "Caloy always sat at the end, closest to the food. Bea always sat across from me."); await cam({ cx: 800, z: 1 }, 1800); }
    await think("Pag pumikit ako… naririnig ko pa sila.", 'If I close my eyes… I can still hear them.');
    ex('migs', 'closed');
    /* ---- FLASHBACK: the Octagon, 2018 ---- */
    await SX.memoryFlash();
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
    await E.fade(0, 1600, '#fff');
    E.loc(['Ang Octagon · Plaza ng Maligaya', 'The Octagon · Maligaya Town Plaza'], ['Agosto 2018', 'August 2018']);
    await say('weng', 'hips', "O, mga anak! Lomi, pancit, siopao, halo-halo, turon. Sino'ng magbabayad?", "Here you go, kids! Lomi, pancit, siopao, halo-halo, turon. Who's paying?");
    await say('all', 'laugh', 'SI LANCE PO!', 'LANCE IS!', { name: ['Lahat', 'Everyone'] });
    Sound.sfx('laugh'); ['caloy', 'bogs', 'trixie', 'bea', 'migs'].forEach(id => ex(id, 'laugh', 'sitLaugh'));
    await say('lance', 'annoyed|sitTable', "Bakit ako na naman?! Ako rin last week ah!", "Why me again?! I paid last week too!");
    await say('caloy', 'teasing|eat', "Kasi ikaw pinakamatalino. Investment mo kami. Pag yumaman kami, babayaran ka namin.", "Because you're the smartest. We're your investment. When we get rich, we'll pay you back.");
    await say('lance', 'thinking', "Ilang percent interest?", "What's the interest rate?");
    await say('bogs', 'laugh|sitLaugh', "Libreng kain forever sa karinderya ko someday!", 'Free food for life at my future carinderia!');
    ['caloy', 'bogs', 'trixie', 'bea', 'migs'].forEach(id => ex(id, 'happy', 'sitHappy'));
    await say('trixie', 'happy', "Okay, okay, seryoso na. Practice ulit bukas sa gilid ng simbahan, 4 PM. Bawal late. Lalo ka na, Caloy.", 'Okay, okay, seriously. Practice again tomorrow beside the church, 4 PM. No one\'s late. Especially you, Caloy.');
    await say('caloy', 'surprised', 'Bakit ako na naman?!', 'Why is it always me?!');
    await say('bea', 'teasing', "Kasi ikaw lagi late. Tsaka si Migs, mali-mali step.", "Because you're always late. And Migs keeps messing up the steps.");
    ex('migs', 'embarrassed');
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
    await cam({ cx: 690, cy: 520, z: 1.5 }, 2600);
    await think('Octagon forever.', 'Octagon forever.');
    await E.fade(1, 1800, '#fff');
    /* ---- back to 2020 ---- */
    E.grade('y2020', 0);
    scene('octagon', { era: 2020, food: [{ k: 'empty', x: 960 }], seats: [{ x: 920 }] }, { cx: 920, cy: 520, z: 1.5 });
    put('migs', 'migs20mask', 920, { pose: 'sitSad', facing: 1, expr: 'teary' });
    music('reflect', 1.5); amb(['wind'], 1);
    await E.fade(0, 2200, '#fff');
    await cam({ cx: 800, cy: 450, z: 1 }, 3000);
    await think('Ang tahimik.', 'So quiet.');
    await think("Walang nagbabayad. Walang nag-aagawan. Walang sumisigaw ng \"Octagon forever.\"", "Nobody paying. Nobody fighting over food. Nobody shouting \"Octagon forever.\"");
    await think('Kailan kaya ulit?', 'I wonder when again.');
    E.clearText();
    await wait(1200);
    await E.fade(1, 2000);
  },
});
