'use strict';
/* ==========================================================================
   STORY — part 2: Chapter 4 (Usap / The Chat), Chapter 5 (Ang Katahimikan /
   The Silence), Chapter 6 (Balik / Back) and the ending.
   ========================================================================== */

/* a gentle rhythm segment for the dance-practice flashback (cannot be failed) */
const Rhythm = (() => {
  async function play(o) {
    const r = G.run, box = U.$('rhythm'), hit = box.querySelector('.hit'), fb = box.querySelector('.fb'), lbl = box.querySelector('.lbl');
    box.querySelectorAll('.note').forEach(n => n.remove());
    lbl.textContent = L(["SPACE / CLICK sa tamang beat", 'SPACE / CLICK on the beat']);
    box.classList.add('on');
    const bpm = 122, spb = 60 / bpm, n = o.count || 16, lead = 2.2, t0 = performance.now() / 1000;
    const notes = []; for (let i = 0; i < n; i++) { const el = U.el('div', 'note', box); notes.push({ t: lead + i * spb * 2, el, done: false }); }
    let good = 0;
    const handler = e => {
      if (G.paused) return;
      if (e.type === 'keydown' && ((e.key !== ' ' && e.key !== 'Enter') || e.repeat)) return;
      if (e.type === 'mousedown' && e.button !== 0) return;
      const now = performance.now() / 1000 - t0;
      let best = null, bd = 1;
      for (const nt of notes) if (!nt.done && Math.abs(nt.t - now) < bd) { bd = Math.abs(nt.t - now); best = nt; }
      hit.classList.remove('pulse'); void hit.offsetWidth; hit.classList.add('pulse');
      if (best && bd < .22) { best.done = true; best.el.classList.add('ok'); good++; fb.textContent = bd < .09 ? L(['AYOS!', 'PERFECT!']) : L(['PWEDE!', 'GOOD!']); Sound.sfx('pop'); if (o.onHit) o.onHit(true); }
      else { fb.textContent = ''; }
      e.stopPropagation(); if (e.preventDefault) e.preventDefault();
    };
    window.addEventListener('keydown', handler, true); window.addEventListener('mousedown', handler, true);
    try {
      await new Promise(res => {
        const tick = () => {
          if (r !== G.run) return res();
          const now = performance.now() / 1000 - t0;
          let all = true;
          for (const nt of notes) {
            const x = 90 + (nt.t - now) * 260;
            nt.el.style.left = x + 'px'; nt.el.style.display = x > 790 || x < -30 ? 'none' : 'block';
            if (!nt.done && now - nt.t > .25) { nt.done = true; nt.el.classList.add('miss'); if (o.onHit) o.onHit(false); }
            if (!nt.done || now - nt.t < .6) all = false;
          }
          if (all) return res();
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    } finally {
      window.removeEventListener('keydown', handler, true); window.removeEventListener('mousedown', handler, true);
      box.classList.remove('on');
    }
    E.chk(r);
    return good / n;
  }
  return { play };
})();

/* ==========================================================================
   CHAPTER 4 — USAP / THE CHAT  (September 2020, evening)
   ========================================================================== */
STORY.push({
  id: 'ch4', title: ["Chapter 4 · Usap", 'Chapter 4 · The Chat'],
  async run() {
    const { say, think, wait, scene, put, act, walk, walkBg, cam, face, look, ex, pick, v, music, amb, vid, shot } = SX;
    await SX.chapter(["CHAPTER 4", 'CHAPTER 4'], ['USAP', 'THE CHAT']);
    scene('house', { time: 'night', state: {} }, { cx: 820, cy: 470, z: 1.25 });
    put('migs', 'migs20', 800, { pose: 'sitTable', seat: 104, facing: -1, expr: 'tired' });
    E.grade('night', 0); amb(['fan', 'crickets', 'clock'], 1.5); music('home', 2);
    await E.fade(0, 2000);
    E.loc(['Bahay', 'Home'], ['Setyembre 16, 2020 · 9:03 PM', 'September 16, 2020 · 9:03 PM']);
    await think("Module 1, Activity 3: \"Describe your community ngayong may krisis.\"", 'Module 1, Activity 3: "Describe your community during a time of crisis."');
    await think("Tahimik. 'Yun lang naiisip ko. Tahimik.", 'Quiet. That\'s all I can think of. Quiet.');
    Sound.sfx('buzz'); await wait(500); Sound.sfx('buzz');
    ex('migs', 'surprised', 'phoneSit');
    await think("…'Yung GC namin? Buhay pa pala 'yon?", '…Our group chat? It\'s still alive?');
    E.clearText();
    Phone.open({ time: '9:04' });
    Phone.chatOpen({ title: ['OCTAGON FOREVER 🍜', 'OCTAGON FOREVER 🍜'], icon: '🍜', sub: ['6 miyembro · 4 aktibo', '6 members · 4 active'] });
    music('chat', 2);
    Phone.sys(["Last message: March 13, 2020", 'Last message: March 13, 2020']);
    Phone.sys(['Ngayon', 'Today']);
    await Phone.msg('trixie', ['GISING PA BA KAYO', 'ARE YOU GUYS AWAKE']);
    await Phone.msg('trixie', ['hello?? 6 months na tayong walang usap ah', 'hello?? it\'s been 6 months since we talked']);
    await Phone.msg('lance', ["Gising. May module pa 'ko.", 'Awake. I still have modules.']);
    await Phone.msg('bogs', ['uyyyy 😭 akala ko patay na gc natin', 'heyyyy 😭 thought our gc was dead']);
    await Phone.msg('trixie', ['@Migs alam kong gising ka, nakita kong nag-react ka sa post ni Bea 👀', '@Migs I know you\'re awake, I saw you react to Bea\'s post 👀']);
    const c1 = await SX.pick('chat1', null, [['"Gising. Buhay pa."', '"Awake. Still alive."'], ["\"Di ako 'yon. Pusa namin.\"", '"Wasn\'t me. It was our cat."'], ['"Uy. Na-miss ko kayo."', '"Hey. I missed you guys."']]);
    await Phone.type([['Gising. Buhay pa naman. Medyo.', 'Awake. Still alive. Sort of.'], ["Di ako 'yon. Pusa namin 'yon. Marunong na siya mag-react.", "Wasn't me. That was our cat. She knows how to react now."], ["Uy. Na-miss ko kayo, legit.", 'Hey. I missed you guys, honestly.']][c1]);
    await Phone.msg('trixie', [['AYAN NA SIYA 🎉', 'THERE HE IS 🎉'], ['wala kayong pusa migs 😂', 'you don\'t have a cat migs 😂'], ['AWWW 🥺 kami rin!!', 'AWWW 🥺 us too!!']][c1]);
    await Phone.msg('bea', ['Hi Migs 👋', 'Hi Migs 👋']);
    E.floatThought('…Si Bea.', '…Bea.', 2600);
    await Phone.msg('bogs', ['guys tingnan nyo ginagawa ko ngayon', 'guys look what I\'m doing these days'], { video: vid('rice', {}, () => [{ look: 'bogs22', x: 900, pose: 'walk', upd: (a, t) => { a.x = 600 + (t * 60) % 600; a.walkT = t * 1.3; } }, { look: Chars.npc(12, {}), x: 1200, pose: 'hold' }], { cx: 900, cy: 500, z: 1.2 }) });
    await Phone.msg('bogs', ['tumutulong na ako sa palayan ni tito. 50 kilo bawat sako 💪 ang bigat pre', 'helping out at my uncle\'s rice field now. 50 kilos per sack 💪 so heavy bro']);
    await Phone.msg('lance', ["Ingat ka, Bogs. Alagaan mo likod mo.", "Careful, Bogs. Don't wreck your back."]);
    await Phone.msg('trixie', ['si lance parang tatay 😂', 'lance sounds like a dad 😂']);
    await Phone.msg('bea', ["May nakita 'ko sa phone ko… 🥹", 'I found something on my phone… 🥹']);
    await Phone.msg('bea', ['FOUNDATION DAY PRACTICE 2018', 'FOUNDATION DAY PRACTICE 2018'], { video: vid('court', {}, () => [
      { look: 'trixie18', x: 420, y: 846, pose: 'dance', upd: (a, t) => a.beatT = t },
      { look: 'bea18', x: 620, y: 846, pose: 'dance', upd: (a, t) => a.beatT = t },
      { look: 'migs18', x: 820, y: 846, pose: 'danceWrong', expr: 'embarrassed', upd: (a, t) => a.beatT = t },
      { look: 'caloy18', x: 1020, y: 846, pose: 'dance', expr: 'laugh', upd: (a, t) => a.beatT = t },
      { look: 'bogs18', x: 1220, y: 846, pose: 'dance', expr: 'happy', upd: (a, t) => a.beatT = t },
    ], { cx: 820, cy: 560, z: 1.15 }) });
    await Phone.msg('trixie', ['HAHAHAHA MIGS ANG STEP MO 😭😭', 'HAHAHAHA MIGS YOUR STEPS 😭😭']);
    await Phone.msg('caloy', ['si migs talaga yung kaliwa nang kaliwa 😂', 'migs going left when everyone goes right 😂']);
    E.floatThought("Caloy. Ngayon lang siya nag-chat.", "Caloy. First time he's said anything.", 3000);
    await wait(1200);
    await Phone.close();
    E.clearText();
    ex('migs', 'softsad', 'phoneSit');
    await think("Ang init nung araw na 'yon. Ang ingay ng speaker. Ang tigas ng ulo ko.", 'It was so hot that day. The speaker was so loud. And I was so stubborn.');
    await SX.memoryFlash();

    /* ---- FLASHBACK: dance practice beside the church, 2018 ---- */
    E.grade('sunset', 0);
    scene('court', {}, { cx: 800 });
    const D = [['trixie', 'trixie18', 420], ['bea', 'bea18', 620], ['migs', 'migs18', 820], ['caloy', 'caloy18', 1020], ['bogs', 'bogs18', 1180]];
    D.forEach(([id, lk, x]) => put(id, lk, x, { facing: 1, expr: 'happy' }));
    put('lance', 'lance18', 1440, { facing: -1, pose: 'hold', expr: 'smile' });
    amb(['birds', 'murmur'], 1); music(null, 1);
    await E.fade(0, 1600, '#fff');
    E.loc(['Plaza sa gilid ng Parokya ni San Lucas', 'The plaza beside St. Luke Parish'], ['Agosto 2018 · 4:30 PM', 'August 2018 · 4:30 PM']);
    await say('trixie', 'hips', "Okay! From the top. Lance, play mo na!", 'Okay! From the top. Lance, hit play!');
    await say('lance', 'smile|hold', "Ako sound system. Di ako sasayaw. Napag-usapan na natin 'yan.", "I'm the sound system. I'm not dancing. We talked about this.");
    await say('trixie', 'annoyed', 'Sasayaw ka sa Foundation Day. Ngayon, play mo na.', "You're dancing on Foundation Day. Now hit play.");
    music('dance', .3);
    D.forEach(([id]) => { const a = act(id); a.pose = 'dance'; a.beatT = 0; });
    const tStart = G.t;
    const syncBeat = () => D.forEach(([id]) => { const a = act(id); if (a) a.beatT = G.t - tStart; });
    const iv = setInterval(syncBeat, 30);
    act('migs').pose = 'danceWrong'; act('migs').expr = 'embarrassed';
    await say('bea', 'happy|dance', "Migs! Right muna, tapos left! Sundan mo 'ko!", 'Migs! Right first, then left! Follow me!');
    E.clearText();
    let streak = 0;
    const acc = await Rhythm.play({ count: 16, onHit(ok) { const m = act('migs'); if (!m) return; if (ok) { streak++; if (streak >= 2) { m.pose = 'dance'; m.expr = 'happy'; } } else { streak = 0; m.pose = 'danceWrong'; m.expr = 'embarrassed'; } } });
    G.flags.dance = acc;
    act('migs').pose = 'dance'; act('migs').expr = 'laugh';
    await wait(1500);
    clearInterval(iv);
    D.forEach(([id]) => { const a = act(id); a.pose = 'stand'; });
    music('barkada', 1.5);
    ex('trixie', 'cheer', 'cheer'); ex('caloy', 'laugh', 'laugh'); ex('bogs', 'laugh', 'laugh');
    if (acc > .6) await say('trixie', 'cheer', 'AYAN! Ayan na! Marunong na si Migs!!', "THERE! There it is! Migs finally gets it!!");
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
    await E.fade(1, 1800, '#fff');

    /* ---- back to the chat ---- */
    E.grade('night', 0);
    scene('house', { time: 'night', state: {} }, { cx: 1150, cy: 470, z: 1.25 });
    put('migs', 'migs20', 1250, { pose: 'phoneSit', seat: 150, facing: -1, expr: 'smile' });
    amb(['fan', 'crickets'], 1); music('chat', 1.5);
    await E.fade(0, 1600, '#fff');
    Phone.open({ time: '10:41' });
    Phone.chatOpen({ title: ['OCTAGON FOREVER 🍜', 'OCTAGON FOREVER 🍜'], icon: '🍜', sub: ['6 miyembro · 6 aktibo', '6 members · 6 active'] });
    Phone.sys(['10:41 PM', '10:41 PM']);
    await Phone.msg('trixie', ['pag natapos tong pandemic, octagon agad ha. lahat tayo. walang aatras', 'when this pandemic ends, octagon right away ok. all of us. no backing out']);
    await Phone.msg('lance', ["Ako na magbabayad. Isang beses lang.", "I'll pay. Just this once."]);
    await Phone.msg('bogs', ['NAKA-SCREENSHOT NA YAN LANCE 📸', 'SCREENSHOTTED THAT LANCE 📸']);
    await Phone.msg('caloy', ['guys', 'guys'], { after: 1400 });
    await Phone.msg('caloy', ['may sasabihin sana ako', 'there\'s something i need to tell you'], { typing: 2600, after: 1500 });
    music(null, 3);
    await Phone.msg('caloy', ["lilipat na kami sa bulacan sa katapusan. nawalan ng work si papa, may pwesto si tito sa factory dun", "we're moving to bulacan at the end of the month. papa lost his job, my uncle has a spot for him at a factory there"], { typing: 3400, after: 1800 });
    if (G.flags.sawRent) E.floatThought("Kaya pala may \"FOR RENT.\"", 'So that\'s what the "FOR RENT" meant.', 3200);
    await Phone.msg('trixie', ['ha??', 'what??']);
    await Phone.msg('bea', ['Caloy… 😢', 'Caloy… 😢']);
    await Phone.msg('caloy', ['sorry ngayon ko lang nasabi. di ko alam pano', "sorry i'm only saying it now. didn't know how"], { after: 1200 });
    music('reflect', 3);
    await Phone.msg('bogs', ["ako rin pala may balita. di muna ako mag-eenroll this year", "i've got news too actually. i'm not enrolling this year"], { typing: 3000 });
    await Phone.msg('bogs', ["kailangan ni tatay ng tulong sa bukid. baka ALS na lang ako next year. okay lang ako guys promise 😅", "dad needs help on the farm. maybe I'll do ALS next year. i'm okay guys promise 😅"], { typing: 3200 });
    await Phone.msg('lance', ["Bogs. Pag kailangan mo ng help sa modules, andito lang ako. Seryoso.", "Bogs. If you ever need help with modules, I'm here. Seriously."]);
    await Phone.msg('trixie', ['grabe naman tong 2020 😭', 'this 2020 is too much 😭']);
    await Phone.msg('trixie', ["si lola nga rin di pa rin namin nakikita. 2 weeks na", "we still haven't seen lola either. it's been 2 weeks"]);
    E.floatThought("Lahat kami may pinagdadaanan. Di lang namin sinasabi.", "We're all carrying something. We just weren't saying it.", 4200);
    await wait(2600);
    await Phone.msg('bea', ["Migs? Ikaw? Okay ka lang?", 'Migs? What about you? Are you okay?'], { after: 1000 });
    const c3 = await pick('okay', ["Ano'ng isasagot mo kay Bea?", 'What do you tell Bea?'], [['"Okay lang ako."', '"I\'m okay."'], ["\"Di ko alam.\"", '"I don\'t know."'], ["\"Miss ko lang 'yung dati.\"", '"I just miss how things were."']]);
    await Phone.type([["Okay lang ako. Siguro. Kayo nga inaalala ko eh.", "I'm okay. I think. I'm more worried about you guys."], ["Di ko alam, Bea. Parang naka-pause lang ako. Parang naghihintay.", "I don't know, Bea. It feels like I'm on pause. Like I'm waiting."], ["Miss ko lang 'yung dati. 'Yung ingay natin sa Octagon.", 'I just miss how things were. How loud we were at the Octagon.']][c3]);
    await Phone.msg('bea', [['Kami rin, Migs. Inaalala ka rin namin.', "Same, Migs. We worry about you too."], ["Okay lang 'yan. Lahat tayo naghihintay may pumindot ng play 🙂", "That's okay. We're all waiting for someone to press play 🙂"], ['Ako rin. Lagi.', 'Me too. All the time.']][c3]);
    await Phone.msg('caloy', ["promise guys. pag natapos to, babalik ako. octagon. lahat tayo", "promise guys. when this is over i'll come back. octagon. all of us"], { typing: 2600 });
    await Phone.msg('trixie', ['OCTAGON FOREVER', 'OCTAGON FOREVER']);
    await Phone.msg('bogs', ['OCTAGON FOREVER 🍜', 'OCTAGON FOREVER 🍜']);
    await Phone.msg('lance', ['Octagon forever.', 'Octagon forever.']);
    await Phone.msg('bea', ['Octagon forever 🤍', 'Octagon forever 🤍']);
    await Phone.type(["OCTAGON FOREVER. Promise.", 'OCTAGON FOREVER. Promise.']);
    await wait(1500);
    await Phone.close();
    ex('migs', 'softsad', 'phoneSit');
    await think("Promise.", 'Promise.');
    await think("Ang dali palang mag-promise pag di mo alam kung gaano katagal kang maghihintay.", "Promises are easy to make when you don't know how long you'll have to wait.");
    E.clearText();
    await E.fade(1, 2600);
  },
});

/* ==========================================================================
   CHAPTER 5 — ANG KATAHIMIKAN / THE SILENCE  (late 2020 – 2021)
   ========================================================================== */
STORY.push({
  id: 'ch5', title: ["Chapter 5 · Tahimik", 'Chapter 5 · The Silence'],
  async run() {
    const { say, think, wait, scene, put, act, walk, walkBg, cam, face, look, ex, pick, v, music, amb } = SX;
    await SX.chapter(["CHAPTER 5", 'CHAPTER 5'], ["TAHIMIK", 'THE SILENCE']);
    E.grade('silence', 0); music('silence', 3);
    /* October — Caloy leaves */
    scene('house', { time: 'day', state: { tvOn: false } }, { cx: 1150, cy: 470, z: 1.22 });
    put('migs', 'migs20', 1250, { pose: 'liePhone', seat: 150, facing: -1, expr: 'tired' });
    amb(['fan', 'birds'], 2);
    await E.fade(0, 2200);
    E.loc(['', ''], ['Oktubre 1, 2020 · 6:12 AM', 'October 1, 2020 · 6:12 AM']);
    Phone.open({ time: '6:12' });
    Phone.lockScreen({ date: ['Huwebes, Oktubre 1', 'Thursday, October 1'], notes: [[['Usap · Caloy', 'Usap · Caloy'], ["alis na kami pre. 4am. di na ko nakapagpaalam kasi curfew pa. salamat sa lahat 🤙", "we're leaving bro. 4am. didn't say bye 'cause of curfew. thanks for everything 🤙"]]] });
    await wait(2400);
    ex('migs', 'teary', 'sitSad');
    await think("4 AM. Tulog pa 'ko.", 'Four in the morning. I was still asleep.');
    await think("Limang bahay lang layo namin. Pero di man lang ako nakapagpaalam.", "We lived five houses apart. And I didn't even get to say goodbye.");
    await Phone.close();
    E.clearText();
    await E.fade(1, 1600);
    /* November — the rain, Trixie's Lola */
    scene('house', { time: 'rain', state: { tvOn: false } }, { cx: 450, cy: 450, z: 1.2 });
    put('migs', 'migs20', 470, { facing: -1, expr: 'tired', pose: 'phone' });
    amb(['rain'], 2);
    await E.fade(0, 2200);
    E.loc(['', ''], ['Nobyembre 12, 2020', 'November 12, 2020']);
    await think("Isang buwan nang umuulan. O baka feeling ko lang.", "It's been raining for a month. Or maybe it just feels that way.");
    Phone.open({ time: '3:20' });
    Phone.chatOpen({ title: ['OCTAGON FOREVER 🍜', 'OCTAGON FOREVER 🍜'], icon: '🍜', sub: ['6 miyembro', '6 members'] });
    Phone.sys(['Nobyembre 12', 'November 12']);
    await Phone.msg('trixie', ['wala na si lola.', 'lola is gone.'], { typing: 3600, after: 1600 });
    await Phone.msg('trixie', ["di man lang namin siya nahawakan. sa video call lang kami nakapagpaalam", "we didn't even get to hold her hand. we said goodbye over video call"], { typing: 3800, after: 1800 });
    await Phone.msg('bea', ['Trix… 🤍 nandito lang kami', "Trix… 🤍 we're here"]);
    await Phone.msg('lance', ["Condolence, Trixie. Ipagdadasal namin si Lola Ising.", "So sorry, Trixie. We'll pray for Lola Ising."]);
    const c = await pick('trix', ["Ano'ng isusulat mo kay Trixie?", 'What do you write to Trixie?'], [["Mahabang message.", 'A long message.'], ["Maikling message.", 'A short message.']]);
    await Phone.type([["Trix, naaalala ko pa 'yung inihaw na mais ni Lola Ising tuwing practice natin. Siya pinakamalakas pumalakpak nung Foundation Day kahit second lang tayo. Andito lang kami.", "Trix, I still remember Lola Ising's grilled corn at every practice. She clapped the loudest at Foundation Day even though we only got second. We're here for you."], ["Trix. Andito lang ako. Kahit ano. 🤍", "Trix. I'm here. Anything. 🤍"]][c]);
    await wait(1200);
    Phone.sys(['Nakita ni Trixie', 'Seen by Trixie']);
    await wait(2200);
    await Phone.msg('trixie', ['salamat migs 🤍', 'thank you migs 🤍'], { typing: 2600, after: 1600 });
    await Phone.close();
    E.clearText();
    await think("Di ko siya mayakap. Di namin siya mapuntahan. Words lang sa screen 'yung kaya naming ibigay.", "I couldn't hug her. We couldn't be there. Words on a screen were all we could give.");
    E.clearText();
    await E.fade(1, 1600);
    /* December — Christmas */
    scene('house', { time: 'xmas', state: { tvOn: false } }, { cx: 3350, cy: 470, z: 1.15 });
    put('mama', 'mama', 3500, { facing: -1, pose: 'sitTable', seat: 104, expr: 'softsad' });
    put('migs', 'migs20', 3300, { facing: 1, pose: 'sitTable', seat: 104, expr: 'softsad' });
    amb(['crickets', 'room'], 2); music('home', 2);
    await E.fade(0, 2200);
    E.loc(['Noche Buena', 'Christmas Eve'], ['Disyembre 24, 2020 · 11:58 PM', 'December 24, 2020 · 11:58 PM']);
    await say('mama', 'softsad', "Ang tahimik ng Pasko, 'no? Dati, puno 'yung bahay. Si Tita Nora, mga pinsan mo, 'yung karaoke ni Tito Boy hanggang 3 AM.", "Quiet Christmas, huh? Before, the house was packed. Tita Nora, your cousins, Tito Boy's karaoke until three in the morning.");
    await say('migs', 'smile', "Di ko inakalang mami-miss ko 'yung \"My Way\" ni Tito Boy.", "Never thought I'd miss Tito Boy's \"My Way.\"");
    ex('mama', 'laugh', 'sitLaugh'); await wait(900); ex('mama', 'smile', 'sitTable');
    Sound.sfx('notif');
    await say('mama', 'happy', 'Ay, si Papa mo! Video call!', 'Oh, it\'s your papa! Video call!');
    await say('mama', 'happy', "Merry Christmas, Pa! …Ha? Di ka namin marinig! …Ayan! Ayan na!", "Merry Christmas, Pa! …What? We can't hear you! …There! There you are!");
    const c4 = await pick('papa', null, [['"Merry Christmas, Pa. Miss ka na namin."', '"Merry Christmas, Pa. We miss you."'], ['"Pa, uwi ka na. Kahit sandali lang."', '"Pa, come home. Even just for a bit."']]);
    if (c4 === 0) await say('migs', 'smile', 'Merry Christmas, Pa. Miss ka na namin.', 'Merry Christmas, Pa. We miss you.');
    else await say('migs', 'softsad', 'Pa… uwi ka na. Kahit sandali lang.', 'Pa… come home. Even just for a little while.');
    await say('mama', 'teary', "Next Christmas daw. Next Christmas, kumpleto na tayo.", "Next Christmas, he says. Next Christmas, we'll all be together.");
    E.clearText();
    await cam({ cx: 3400, z: 1.35 }, 2600);
    await think("Next time. Lahat na lang, next time.", 'Next time. Everything is "next time" now.');
    E.clearText();
    await E.fade(1, 1800);
    /* 2021 — the group chat goes quiet */
    scene('house', { time: 'night', state: {} }, { cx: 1150, cy: 470, z: 1.22 });
    put('migs', 'migs20', 1250, { pose: 'liePhone', seat: 150, facing: -1, expr: 'drained' });
    amb(['fan', 'crickets', 'clock'], 2); music('silence', 2);
    await E.fade(0, 2000);
    const months = [
      [['Pebrero 2021', 'February 2021'], ['Bogs: sorry guys di ako nakakapag-online, walang load 😅', "Bogs: sorry guys haven't been online, no load 😅"]],
      [['Abril 2021', 'April 2021'], ['Lance: May online class ako hanggang 8PM. Mamaya na lang.', 'Lance: Online class until 8PM. Talk later.']],
      [['Hunyo 2021', 'June 2021'], ['Trixie: ❤️ (nag-react sa isang lumang litrato)', 'Trixie: ❤️ (reacted to an old photo)']],
      [['Setyembre 2021', 'September 2021'], ['Caloy: musta kayo', 'Caloy: how are you guys']],
      [['Disyembre 2021', 'December 2021'], ['Nakita ni Lance, Bea', 'Seen by Lance, Bea']],
    ];
    Phone.open({ time: '1:14' });
    for (const [d, n] of months) {
      Phone.lockScreen({ date: d, notes: [[['Usap · OCTAGON FOREVER 🍜', 'Usap · OCTAGON FOREVER 🍜'], n]] });
      Sound.sfx('notif');
      await wait(2600);
    }
    await think("Paunti nang paunti 'yung messages. Hindi dahil may nag-away. Wala lang… napagod lang siguro kami.", "The messages got fewer and fewer. Not because anyone fought. Just… we got tired, I guess.");
    await think('Ilang beses kong sinubukang mag-type.', 'I tried to type something so many times.');
    Phone.chatOpen({ title: ['OCTAGON FOREVER 🍜', 'OCTAGON FOREVER 🍜'], icon: '🍜', sub: ["Last active: 3 weeks ago", 'Last active: 3 weeks ago'] });
    Phone.sys(['Disyembre 2021', 'December 2021']);
    await Phone.type(['kumusta na kayo? miss ko na', 'how are you guys? i miss']);
    // he deletes it
    const box = document.querySelector('#phone .ct-in .box'), chat = document.querySelector('#phone .chat');
    const lastMe = chat && chat.querySelector('.msg.me:last-child');
    if (lastMe) { lastMe.style.transition = 'opacity 1.2s'; lastMe.style.opacity = '.25'; }
    Phone.sys(["Nag-unsend ka ng message", 'You unsent a message']);
    await wait(1800);
    await think("Binura ko. Ayokong ako lang 'yung nagsasalita sa isang tahimik na kwarto.", "I deleted it. I didn't want to be the only one talking in an empty room.");
    await Phone.close();
    E.clearText();
    await E.fade(1, 1800);
    /* the rice field, dusk — a walk alone */
    E.grade('sunset', 0);
    scene('rice', {}, { cx: 400 });
    put('migs', 'migs20mask', 120, { facing: 1, expr: 'softsad' });
    amb(['wind', 'crickets'], 2); music('reflect', 2);
    await E.fade(0, 2400);
    E.loc(['Bukid sa likod ng San Roque', 'The fields behind San Roque'], ['Pebrero 2022', 'February 2022']);
    G.follow = 'migs';
    await walk('migs', 900, 110);
    await think("Pwede na ulit lumabas para mag-exercise. Kaya naglalakad ako dito every afternoon.", "They finally let us out to exercise again. So I walk here every afternoon.");
    await walk('migs', 1300, 110);
    ex('migs', 'neutral'); act('migs').facing = 1;
    await think("'Yung palay, di naghintay. Tumubo, inani, tinanim ulit. Dalawang beses na.", "The rice didn't wait. It grew, got harvested, got planted again. Twice already.");
    await think("'Yung Sierra Madre, andiyan pa rin. Parang walang nangyari.", "The Sierra Madre is still there. Like nothing happened.");
    await think("Ako lang 'yung naka-pause.", "I'm the only one still on pause.");
    await think("Two years. Di ko na alam pa'no ulit maging kaming anim.", "Two years. I don't know how to be the six of us anymore.");
    E.clearText();
    await cam({ cx: 1300, cy: 420, z: 1.3 }, 3500);
    await E.fade(1, 3000);
    music(null, 2); amb([], 2);
  },
});

/* ==========================================================================
   CHAPTER 6 — BALIK / BACK  (August 2022, face-to-face classes)
   ========================================================================== */
STORY.push({
  id: 'ch6', title: ["Chapter 6 · Balik", 'Chapter 6 · Back'],
  async run() {
    const { say, think, wait, scene, put, act, walk, walkBg, cam, face, look, ex, pick, v, music, amb, explore, done, obj } = SX;
    E.fadeNow(1, '#000');
    await E.card(['', ''], ["PAGKALIPAS NG DALAWANG TAON", 'TWO YEARS LATER'], 3400);
    await SX.chapter(["CHAPTER 6", 'CHAPTER 6'], ['BALIK', 'BACK']);
    E.grade('y2022', 0);
    /* ---- the gate ---- */
    scene('gate', {}, { cx: 700 });
    const gs = G.scene.spots;
    put('migs', 'migs22', 260, { facing: 1, expr: 'neutral' });
    put('guard', 'guard', gs.guard + 40, { facing: -1 });
    for (let i = 0; i < 4; i++) put('s' + i, Chars.npc(300 + i, { uniform: true, era: 2022, mask: true }), 1500 + i * 230, { facing: i % 2 ? -1 : 1, pose: i === 2 ? 'phone' : 'stand' });
    music('after', 2); amb(['traffic', 'murmur', 'birds'], 2);
    await E.fade(0, 2200);
    E.loc(['Maligaya Senior High School', 'Maligaya Senior High School'], ['Agosto 22, 2022 · 6:41 AM', 'August 22, 2022 · 6:41 AM']);
    await think("First face-to-face class after two years and five months.", 'First face-to-face class in two years and five months.');
    await think("Grade 12 na 'ko. Di ko na maalala Grade 9, 10, at 11. Puro module. Puro screen.", "I'm in Grade 12. I can barely remember Grades 9, 10 and 11. Just modules. Just screens.");
    G.follow = 'migs';
    await walk('migs', gs.guard - 90, 200);
    await say('guard', 'neutral|thermo', "Good morning. Temp, tapos footbath, tapos alcohol. Health declaration form?", 'Good morning. Temperature, then the footbath, then alcohol. Health declaration form?');
    Sound.sfx('thermo'); await wait(600);
    await say('migs', 'neutral', "Eto po.", 'Here.');
    await say('guard', 'smile|stand', 'Sige. Welcome back, iho.', 'Alright. Welcome back, iho.');
    await walk('migs', gs.gate - 40, 200);
    put('lance', 'lance22', gs.gate + 380, { facing: -1, expr: 'neutral' });
    await say('lance', 'surprised|wave', 'Migs?', 'Migs?');
    look('migs', 'lance');
    await walk('lance', gs.gate + 110, 160);
    await cam({ cx: gs.gate + 40, z: 1.1 }, 1200);
    ex('migs', 'surprised');
    await think("Si Lance. Ang tangkad na niya. Mas matangkad na siya sa'kin.", "Lance. He's gotten so tall. He's taller than me now.");
    await say('lance', 'smile', "Ikaw nga. Di kita nakilala sa mask. …Tsaka tumangkad ka.", "It is you. Didn't recognize you with the mask. …And you got taller.");
    await say('migs', 'smile', "Ikaw 'yung tumangkad. Ano kinain mo? Module?", "You're the one who got taller. What did you eat? Modules?");
    ex('lance', 'laugh', 'laugh'); await wait(1000); ex('lance', 'smile', 'stand');
    await say('lance', 'smile', "Same section tayo. 12-STEM A. Pati sina Trixie at Bea.", "We're in the same section. 12-STEM A. Trixie and Bea too.");
    await say('migs', 'neutral', 'Si Bogs?', 'And Bogs?');
    await say('lance', 'softsad', "Nasa ALS siya every Saturday. Nagwo-work pa rin siya sa rice mill pag weekdays.", "He's doing ALS on Saturdays. Still works at the rice mill on weekdays.");
    E.clearText();
    walkBg('lance', 2700, 220);
    await walk('migs', 2600, 220);
    await E.fade(1, 900);

    /* ---- corridor 2022 ---- */
    scene('corridor', { era: 2022 }, { cx: 600 });
    put('migs', 'migs22', 150, { facing: 1 });
    put('lance', 'lance22', 300, { facing: 1 });
    for (let i = 0; i < 4; i++) put('n' + i, Chars.npc(400 + i, { uniform: true, era: 2022, mask: true }), 900 + i * 420, { facing: i % 2 ? -1 : 1, pose: ['phone', 'stand', 'phone', 'stand'][i] });
    amb(['murmur'], 1);
    await E.fade(0, 1400);
    await think("Ang tahimik ng corridor. Lahat naka-mask. Lahat nakatingin sa phone. Parang nakalimutan na naming lahat pa'no mag-usap nang harapan.", "The corridor is so quiet. Everyone's masked. Everyone's looking at their phones. Like we all forgot how to talk face to face.");
    const cs = G.scene.spots;
    obj(['Pumunta sa 12-STEM A', 'Go to 12-STEM A']);
    walkBg('lance', cs.door2 - 80, 220);
    await explore({
      minX: 80, maxX: 2400,
      hotspots: [
        { x: cs.board1, y: 520, w: 260, h: 220, label: ['Bulletin board', 'Bulletin board'], async act() { await think("\"Reminders: Mask sa loob ng campus. 1 meter. Maghugas ng kamay.\" Tapos sa baba, may bago: \"FOUNDATION DAY 2022 — Dance Showdown. Open sa lahat.\"", '"Reminders: Masks on campus. 1 meter. Wash your hands." And underneath, something new: "FOUNDATION DAY 2022 — Dance Showdown. Open to all."'); } },
        { x: cs.wash, y: 600, w: 220, h: 260, label: ["Handwashing", 'Handwashing station'], async act() { Sound.sfx('spray'); await think("Bagong handwashing station. Nung 2018, lababo lang 'to na walang tubig.", 'A new handwashing station. In 2018 this was just a sink with no water.'); } },
        { x: cs.door2, y: 560, w: 200, h: 380, label: ['Pumasok sa 12-STEM A', 'Enter 12-STEM A'], goal: () => true, async act() { done(); } },
      ],
    });
    obj(null);
    await E.fade(1, 900);

    /* ---- classroom 2022 ---- */
    scene('classroom', { era: 2022, chairs: [] });
    G.scene.chairs = [{ x: 690 }, { x: 900 }, { x: 1110 }, { x: 1320 }, { x: 1530, empty: true }].map(c => ({ x: c.x, ground: 846, s: 1, empty: c.empty }));
    const seat = (id, look, x, e) => put(id, look, x + 12, { pose: 'sit', seat: 112, facing: -1, expr: e || 'neutral' });
    seat('lance', 'lance22', 690); seat('trixie', 'trixie22', 900, 'smile'); seat('migs', 'migs22', 1110); seat('bea', 'bea22', 1320);
    put('dizon', 'dizon22', 330, { facing: 1, expr: 'smile' });
    amb(['fan', 'birds'], 1);
    await E.fade(0, 1400);
    E.loc(['12-STEM A', '12-STEM A'], ["First day", 'First day']);
    await say('dizon', 'smile', "Good morning, 12-STEM A. Para sa mga di pa ako kilala… ako si Ma'am Dizon.", "Good morning, 12-STEM A. For those who don't know me yet… I'm Ma'am Dizon.");
    ex('migs', 'surprised');
    await think('Si Ma\'am Dizon. Lumipat din pala siya sa Senior High.', "Ma'am Dizon. So she moved to Senior High too.");
    await say('dizon', 'softsad', "'Yung iba sa inyo, naging students ko nung Grade 8. Last time na nagkita tayo nang personal, fifteen pa lang kayo.", "Some of you were my students back in Grade 8. The last time we saw each other in person, you were only fifteen.");
    await say('dizon', 'smile', "Kaya bago lahat, magpakilala ulit kayo. Pangalan, tsaka isang bagay na natutunan n'yo these past two years.", "So before anything else, I want you to introduce yourselves again. Your name, and one thing you learned these past two years.");
    ex('trixie', 'neutral', 'stand'); act('trixie').facing = -1;
    await say('trixie', 'smile', "Trixie po. Natutunan ko po… na di pala ako ganun kaingay pag walang nakikinig.", "I'm Trixie. I learned… that I'm actually not that loud when nobody's listening.");
    ex('trixie', 'neutral', 'sit');
    ex('bea', 'neutral', 'stand'); act('bea').facing = -1;
    await say('bea', 'smile', "Bea po. Natuto po akong magluto. Tsaka mas masarap pala kumain pag may kasama.", "I'm Bea. I learned how to cook. And that food tastes better when you're not eating alone.");
    ex('bea', 'neutral', 'sit');
    ex('lance', 'neutral', 'stand');
    await say('lance', 'neutral', "Lance po. Natutunan ko na… hindi lahat kayang i-plano.", "I'm Lance. I learned that… not everything can be planned.");
    ex('lance', 'neutral', 'sit');
    await say('dizon', 'smile', 'Miguel?', 'Miguel?');
    ex('migs', 'neutral', 'stand');
    const c = await pick('intro', ["Ano'ng natutunan mo?", 'What did you learn?'], [["\"Na importante 'yung maliliit na bagay.\"", '"That the small things matter."'], ["\"Na mas mahirap maghintay kesa sa akala ko.\"", '"That waiting is harder than I thought."'], ["\"Di ko pa po alam.\"", '"I don\'t know yet."']]);
    if (c === 0) await say('migs', 'neutral', "Migs po. Natutunan ko na… 'yung maliliit na bagay—kain after class, ingay sa corridor—'yun pala 'yung pinaka-importante.", "I'm Migs. I learned that… the small things—eating after class, the noise in the corridor—those were the things that mattered most.");
    else if (c === 1) await say('migs', 'neutral', "Migs po. Natutunan ko na mas mahirap pala maghintay kesa sa akala ko. Lalo na pag di mo alam kung hanggang kailan.", "I'm Migs. I learned that waiting is harder than I thought. Especially when you don't know how long.");
    else await say('migs', 'neutral', "Migs po. Di ko pa po alam. Parang… kakagising ko lang po.", "I'm Migs. I don't know yet. It feels like… I just woke up.");
    await say('dizon', 'softsad', 'Salamat, Miguel. Salamat sa inyong lahat.', 'Thank you, Miguel. Thank you, all of you.');
    ex('migs', 'neutral', 'sit');
    await say('dizon', 'smile', "Naaalala n'yo pa ba 'yung first word natin nung Grade 8?", 'Do you remember our very first word back in Grade 8?');
    await say('lance', 'smile', 'Bayanihan po.', 'Bayanihan.');
    await say('dizon', 'smile', "Walang nagbubuhat ng bahay nang mag-isa. Kahit gaano ka pa kalakas. Kahit gaano pa katagal.", "Nobody carries a house alone. No matter how strong you are. No matter how long it takes.");
    Sound.sfx('bell');
    E.clearText();
    await wait(600);
    ex('trixie', 'happy'); act('trixie').facing = 1;
    await say('trixie', 'happy', "Psst. Uwian mamaya. Octagon. Bukas na raw ulit 'yung plaza.", 'Psst. After class. Octagon. They say the plaza is open again.');
    await say('bea', 'smile', "Sasama si Bogs. Na-message ko na siya.", "Bogs is coming. I messaged him.");
    ex('lance', 'smile');
    await say('lance', 'smile', "Ako magbabayad. Isang beses lang. Naka-screenshot na 'yon, alam ko.", "I'm paying. Just this once. I know it's screenshotted.");
    await think('Octagon forever.', 'Octagon forever.');
    E.clearText();
    await E.fade(1, 1500);

    /* ---- the plaza at sunset, the Octagon again ---- */
    E.grade('sunset', 0);
    scene('plazaEst', { era: 2022, mask: true });
    music('after', 2); amb(['traffic', 'birds', 'murmur'], 2);
    await E.fade(0, 2200);
    E.loc(['Plaza ng Maligaya', 'Maligaya Town Plaza'], ['5:32 PM', '5:32 PM']);
    await wait(2600);
    await think("Bukas na ulit 'yung plaza. May mga batang naglalaro. May nagtitinda ng fishball. Tumutunog 'yung kampana.", "The plaza is open again. Kids are playing. Someone's selling fishballs. The church bell is ringing.");
    Sound.sfx('bell');
    await wait(1500);
    await E.fade(1, 1200);
    scene('octagon', { era: 2022, food: [{ k: 'pancit', x: 560 }, { k: 'siopao', x: 740 }, { k: 'lomi', x: 920 }, { k: 'halo', x: 1110 }, { k: 'turon', x: 1290 }, { k: 'drink', x: 1460 }], seats: [] }, { cx: 800 });
    put('migs', 'migs22nomask', 690, { pose: 'sitHappy', facing: 1, expr: 'smile' });
    put('lance', 'lance22nomask', 1090, { pose: 'sitTable', facing: -1, expr: 'smile' });
    put('trixie', 'trixie22nomask', 1280, { pose: 'sitHappy', facing: -1, expr: 'happy' });
    put('bea', 'bea22nomask', 1460, { pose: 'sitHappy', facing: -1, expr: 'smile' });
    put('weng', 'weng', 170, { facing: 1, pose: 'hips', expr: 'happy' });
    await E.fade(0, 1600);
    E.loc(['Ang Octagon', 'The Octagon'], ['Agosto 22, 2022', 'August 22, 2022']);
    await say('weng', 'happy|hips', "Aba! Kayo 'yung mga maingay dati! Ang lalaki n'yo na! Lomi, pancit, siopao… Sino'ng magbabayad?", "Well! You're the noisy kids from before! Look how big you've all gotten! Lomi, pancit, siopao… Who's paying?");
    ex('migs', 'laugh', 'sitLaugh'); ex('trixie', 'laugh', 'sitLaugh'); ex('bea', 'laugh', 'sitLaugh');
    await say('all', 'laugh', 'SI LANCE PO!', 'LANCE IS!', { name: ['Lahat', 'Everyone'] });
    Sound.sfx('laugh');
    await say('lance', 'laugh|sitLaugh', 'Oo na. Oo na.', 'Yeah, yeah. Fine.');
    ['migs', 'trixie', 'bea', 'lance'].forEach(id => ex(id, 'happy', 'sitHappy'));
    put('bogs', 'bogs22', 1760, { facing: -1, expr: 'happy' });
    await say('bogs', 'happy|wave', "UY! Di n'yo 'ko inantay?!", "HEY! You didn't wait for me?!");
    await walk('bogs', 880, 260);
    act('bogs').pose = 'sitLaugh'; act('bogs').facing = 1; act('bogs').expr = 'laugh';
    E.tag('bogs', 'Bogs', ["Nag-aaral sa ALS. Nagwo-work sa rice mill. Parehas pa rin 'yung tawa.", 'Studying in ALS. Working at the rice mill. Same old laugh.']);
    await say('bogs', 'laugh', "Galing pa 'ko sa rice mill. Amoy-bigas pa 'ko. Sorry na.", "Came straight from the rice mill. I still smell like rice. Sorry.");
    await say('trixie', 'teasing', 'Okay lang, amoy-module naman kami.', "That's fine, we smell like modules.");
    Sound.sfx('laugh');
    ex('bogs', 'happy', 'sitHappy');
    await say('bea', 'smile', 'May isa pa tayong kulang.', "We're still missing one.");
    E.clearText();
    Sound.sfx('notif');
    await wait(700);
    await say('lance', 'surprised', 'Video call. …Si Caloy.', 'Video call. …It\'s Caloy.');
    Phone.open({ time: '5:47' });
    Phone.chatOpen({ title: ['Caloy', 'Caloy'], icon: '📹', sub: ['Video call…', 'Video call…'] });
    await Phone.msg('caloy', ['', ''], { video: SX.vid('house', { time: 'day', state: {} }, () => [{ look: Object.assign({}, Chars.LOOKS.caloy18, { top: 'tee', topC: '#2c5d8a', print: '#ffffff', bottom: 'pants', bottomC: '#333', h: 1.08 }), x: 1900, pose: 'wave', expr: 'laugh' }], { cx: 1900, cy: 420, z: 2.2 }), typing: 1200, after: 600 });
    await Phone.msg('caloy', ['MGA PRE!! 😭 nasa octagon kayo?!', 'GUYS!! 😭 you\'re at the octagon?!']);
    await Phone.msg('caloy', ["grabe di ako makapaniwala. lance nagbabayad ka?? 😂", "can't believe it. lance are you paying?? 😂"]);
    await Phone.msg('caloy', ['december uuwi ako diyan. pramis. sa pasko. octagon ulit, kumpleto', "coming home in december. promise. for christmas. octagon again, all six"]);
    const c5 = await pick('caloy', ["Ano'ng sasabihin mo kay Caloy?", 'What do you say to Caloy?'], [["\"Aantayin ka namin, pre.\"", '"We\'ll wait for you, bro."'], ["\"Sorry di ako nakapagpaalam nun.\"", '"Sorry I didn\'t say goodbye back then."'], ['"1-on-1 tayo pag-uwi mo."', '"1-on-1 when you get back."']]);
    await Phone.type([["Aantayin ka namin, pre. Sanay na kaming maghintay eh.", "We'll wait for you, bro. We're used to waiting by now."], ["Pre, sorry di ako nakapagpaalam nun. Tulog ako. Lagi kong naiisip 'yon.", "Bro, sorry I didn't say goodbye back then. I was asleep. I think about it all the time."], ["1-on-1 tayo pag-uwi mo. Bukas na ulit 'yung court.", "1-on-1 when you get back. The court's open again."]][c5]);
    await Phone.msg('caloy', [['salamat pre. sulit ang paghihintay, promise 🤙', "thanks bro. it'll be worth the wait, promise 🤙"], ['pre wala yon. curfew yon eh. andito pa rin tayo diba 🤙', "bro it's nothing. that was curfew. we're still here aren't we 🤙"], ['game. pero ikaw ang talo 😂🏀', "you're on. but you're going to lose 😂🏀"]][c5]);
    await Phone.msg('caloy', ['OCTAGON FOREVER', 'OCTAGON FOREVER']);
    await Phone.close();
    E.clearText();
    ex('migs', 'laugh', 'sitLaugh'); ['trixie', 'bea', 'lance', 'bogs'].forEach(id => ex(id, 'laugh', 'sitLaugh'));
    await say('all', 'laugh', 'OCTAGON FOREVER!', 'OCTAGON FOREVER!', { name: ['Lahat', 'Everyone'] });
    Sound.sfx('laugh');
    ['migs', 'trixie', 'bea', 'lance', 'bogs'].forEach(id => ex(id, 'happy', 'sitHappy'));
    await wait(1200);
    look('bea', 'migs');
    await say('bea', 'smile', "Migs. Sali ba tayo ulit sa Foundation Day? Open daw sa lahat.", "Migs. Should we join Foundation Day again? They say it's open to everyone.");
    await say('trixie', 'cheer', "OO! Ako choreographer!", "YES! I'm the choreographer!");
    await say('lance', 'annoyed', "Di ako sasayaw.", "I'm not dancing.");
    await say('trixie', 'teasing', 'Sasayaw ka.', 'You are.');
    ex('migs', 'smile');
    const c6 = await pick('end', null, [["\"Game. Pero left pa rin ako nang left.\"", '"I\'m in. But I\'ll still go left when you go right."'], ['"Basta hindi tayo bibitaw sa gitna ng kanta."', '"As long as nobody quits in the middle of the song."']]);
    if (c6 === 0) { await say('migs', 'laugh', "Game. Pero warning lang: left pa rin ako nang left.", "I'm in. Fair warning: I'll still go left when you go right."); await say('bea', 'laugh', 'Tuturuan kita ulit.', "I'll teach you again."); }
    else { await say('migs', 'smile', 'Game. Basta walang bibitaw sa gitna ng kanta.', "I'm in. As long as nobody quits in the middle of the song."); await say('bea', 'smile', 'Walang bibitaw.', 'Nobody quits.'); }
    E.clearText();
    music('ending', 3);
    await cam({ cx: 980, cy: 480, z: 1.12 }, 3600);
    await think("Di na kami katulad ng dati.", "We're not who we used to be.");
    await think("Mas matangkad na si Lance. Mas tahimik na si Trixie. Mas maaga nang gumigising si Bogs kesa sa araw. Nasa Bulacan si Caloy.", "Lance is taller. Trixie is quieter. Bogs wakes up before the sun. Caloy is in Bulacan.");
    await think("Tapos ako… natututo pa rin sumayaw.", 'And me… I\'m still learning how to dance.');
    await think("Pero andito pa rin kami. Sa parehong table. Sa ilalim ng parehong langit.", "But we're still here. At the same table. Under the same sky.");
    E.clearText();
    await E.fade(1, 2600);

    /* ---- walking home through the fields ---- */
    scene('rice', {}, { cx: 400 });
    put('migs', 'migs22nomask', 120, { facing: 1, expr: 'smile' });
    amb(['wind', 'crickets'], 2);
    await E.fade(0, 2600);
    G.follow = 'migs';
    await walk('migs', 1250, 120);
    act('migs').facing = 1;
    await think("Two weeks lang daw. Inabot ng two years.", 'Only two weeks, they said. It took two years.');
    await think("May mga nawala na di na babalik. May mga promise na natagalan. May mga goodbye na di nasabi.", "Some things we lost won't come back. Some promises took too long. Some goodbyes never got said.");
    await think("Pero kung may natutunan ako… hindi pala natatapos 'yung kwento pag nag-pause 'yung mundo.", "But if I learned anything… the story doesn't end when the world hits pause.");
    await think("Naghihintay lang 'to na may pumindot ulit ng play.", 'It just waits for someone to press play again.');
    E.clearText();
    await cam({ cx: 1250, cy: 400, z: 1.2 }, 4000);
    await E.fade(1, 3200);
    /* title + closing message */
    E.setScene('black');
    await E.card(['', ''], ['PANDEMIC', 'PANDEMIC'], 5200, { cls: 'title' });
    await E.narr("Para sa lahat ng kabataang nawalan ng dalawang taon.\nPara sa mga goodbye na di nasabi, at sa mga promise na tinupad pa rin.", 'For every young person who lost two years of their youth.\nFor the goodbyes never said, and the promises kept anyway.');
    await E.narr("I-chat mo 'yung mga kaibigan mo ngayon.\nHindi pa huli ang lahat.", "Message your friends today.\nIt's not too late.");
    await E.narrEnd();
    G.flags.finished = true;
  },
});
