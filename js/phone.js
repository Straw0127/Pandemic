'use strict';
/* ==========================================================================
   PHONE — fictional apps: "Kabarkada" (social feed), "Usap" (group chat),
   "Buhangin Rush" (racing game). Everything is rendered in the DOM inside
   #phone; pictures are canvases drawn from the game's own scenes.
   ========================================================================== */
const Phone = (() => {
  const $ = id => document.getElementById(id);
  const st = { mode: null, res: null, el: null };
  const AV = { mama: ['M', '#d9822b'], migs: ['M', '#2f6fb0'], caloy: ['C', '#c0392b'], bogs: ['B', '#e67e22'], lance: ['L', '#16a085'], trixie: ['T', '#9b59b6'], bea: ['B', '#e84393'],
    page: ['📰', '#34495e'], brgy: ['🏛', '#1d3f8a'], school: ['🏫', '#2e7d32'], meme: ['😂', '#f39c12'], shop: ['🌿', '#27ae60'], game: ['🏁', '#e0663a'], kuya: ['J', '#7f8c8d'], tita: ['N', '#c0392b'] };

  function root() { return $('phone'); }
  function frame(land) {
    const p = root(); p.classList.toggle('land', !!land);
    p.innerHTML = `<div class="scr"><div class="notch"></div><div class="sb"><span class="t">${clock()}</span><span>▮▮▮ 4G ▰</span></div><div class="app"></div><div class="glare"></div></div>` +
      (land ? '<canvas class="hands" width="1460" height="920"></canvas>' : '<canvas class="hands" width="680" height="1000"></canvas>');
    Pov.drawHands(p.querySelector('.hands'), !!land);
    return p.querySelector('.app');
  }
  let clk = '11:47';
  function clock() { return clk; }
  function open(o) { o = o || {}; if (o.time) clk = o.time; const app = frame(o.land); Pov.show(o); root().classList.add('on'); Sound.sfx('unlock'); return app; }
  function close() { root().classList.remove('on'); Pov.hide(); st.mode = null; Sound.sfx('lock'); return E.wait(450); }
  function reset() { const p = root(); if (p) { p.classList.remove('on', 'land'); p.innerHTML = ''; } Pov.hide(); st.mode = null; st.res = null; stopVids(); }
  /* profile pictures: each friend's own face, drawn once from their character and kept.
     Pages and shops keep their emoji icons. */
  const PFP_LOOK = { migs: 'migs20', caloy: 'caloy18', bogs: 'bogs18', lance: 'lance18', trixie: 'trixie18', bea: 'bea18', mama: 'mama' };
  const PFP = {};
  function pfp(who) {
    if (PFP[who] !== undefined) return PFP[who];
    PFP[who] = null;
    try {
      const look = PFP_LOOK[who]; if (!look || !Chars.LOOKS[look]) return null;
      const a = { id: 'pfp_' + who, look, x: 0, y: 0, s: 1, facing: 1, pose: 'stand', expr: 'smile', alpha: 1, phase: 0, noShadow: true, noShield: true };
      Chars.update(a, 1 / 30);
      const dry = document.createElement('canvas').getContext('2d'); Chars.draw(dry, a, 1.2); // learns where the head is
      const k = 2.6, hx = a.headX || 12, hy = (a.headY || -372) + 6;
      const out = document.createElement('canvas'); out.width = out.height = 120; const o = out.getContext('2d');
      const bg = o.createLinearGradient(0, 0, 0, 120); const col = (AV[who] || [0, '#888'])[1];
      bg.addColorStop(0, A.shade(col, .35)); bg.addColorStop(1, col); o.fillStyle = bg; o.fillRect(0, 0, 120, 120);
      o.save(); o.translate(60, 60); o.scale(k * 120 / 230, k * 120 / 230); o.translate(-hx, -hy); Chars.draw(o, a, 1.2); o.restore();
      PFP[who] = out.toDataURL();
    } catch (e) { PFP[who] = null; }
    return PFP[who];
  }
  function avatar(who, cls) {
    const a = AV[who] || [who ? who[0].toUpperCase() : '?', '#888'], src = pfp(who);
    return src ? `<div class="av pf ${cls || ''}" style="background:${a[1]}"><img src="${src}" alt=""></div>` : `<div class="av ${cls || ''}" style="background:${a[1]}">${a[0]}</div>`;
  }
  function name(who) { const c = Chars.CAST[who]; return c ? L(c.name) : who; }

  /* ---------------- home / lock ---------------- */
  function home(o) {
    o = o || {}; const app = root().querySelector('.app') || frame();
    root().querySelector('.sb').classList.add('light');
    const apps = [['kabarkada', 'k', '#e0663a', 'Kabarkada'], ['usap', '💬', '#1f9a8a', 'Usap'], ['game', '🏁', '#f1c40f', 'Buhangin Rush'], ['cam', '📷', '#555', L(['Kamera', 'Camera'])],
      ['gal', '🖼', '#8e44ad', L(['Gallery', 'Gallery'])], ['music', '♪', '#e84393', 'Tugtog'], ['class', '🎓', '#2e7d32', 'Klase'], ['set', '⚙', '#7f8c8d', L(['Settings', 'Settings'])]];
    app.className = 'app home';
    app.innerHTML = `<div class="clk">${clock()}</div><div class="dt">${U.esc(L(o.date || ['Martes, Setyembre 15', 'Tuesday, September 15']))}</div><div class="grid">${apps.map(a => `<div class="ic ${a[0] === o.go ? 'go' : ''}" data-app="${a[0]}"><div class="g" style="background:${a[2]}">${a[1]}</div>${a[3]}</div>`).join('')}</div><div class="hint">${U.esc(L(o.hint || ['I-tap ang app', 'Tap the app']))}</div>`;
    return new Promise(res => {
      st.mode = 'home'; st.res = () => { st.mode = null; Sound.sfx('pop'); res(); };
      const ic = app.querySelector('.ic.go'); if (ic) ic.onclick = () => st.res && st.res();
      // every other app opens too: a small page over the home screen, ‹ to go back
      app.querySelectorAll('.ic:not(.go)').forEach(el => el.onclick = () => sheet(app, el.dataset.app, o));
    });
  }

  /* the other apps on the home screen: small, honest, and they always lead back home */
  const shots = [];
  let galCache = null;
  function sheet(app, id, o) {
    const old = app.querySelector('.sheet'); if (old) old.remove();
    const sh = U.el('div', 'sheet ' + id, app);
    const title = { usap: 'Usap', cam: L(['Kamera', 'Camera']), gal: 'Gallery', music: 'Tugtog', class: 'Klase', set: L(['Settings', 'Settings']), kabarkada: 'Kabarkada', game: 'Buhangin Rush' }[id] || id;
    sh.innerHTML = `<div class="sh-top"><span class="bk">‹</span><b>${U.esc(title)}</b></div><div class="sh-body"></div>`;
    const body = sh.querySelector('.sh-body');
    const close = () => { sh.classList.remove('on'); setTimeout(() => sh.remove(), 260); Sound.sfx('pop'); };
    sh.querySelector('.bk').onclick = e => { e.stopPropagation(); close(); };
    Sound.sfx('pop'); requestAnimationFrame(() => sh.classList.add('on'));
    const yr = (o && o.year) || 2020;
    if (id === 'usap') {
      const rows = [['🍜', 'OCTAGON FOREVER 🍜', yr >= 2022 ? ['Caloy: uuwi ako sa Pasko 👀', 'Caloy: coming home for Christmas 👀'] : ['Bea: sino gising pa?', "Bea: who's still up?"]], ['M', 'Mama', ['Mama: kumain ka na?', 'Mama: have you eaten?']], ['P', yr >= 2022 ? 'Papa' : 'Papa (Qatar)', ['Papa: ingat lagi anak', 'Papa: take care always, son']], ['J', 'Kuya Jun', ['Kuya Jun: 📷 Photo', 'Kuya Jun: 📷 Photo']]];
      body.innerHTML = rows.map(r => `<div class="row">${r[1] === 'Mama' ? avatar('mama') : `<div class="av" style="background:#1f9a8a">${r[0]}</div>`}<div><b>${U.esc(r[1])}</b><span>${U.esc(L(r[2]))}</span></div></div>`).join('') + `<div class="note">${U.esc(L(['Mamaya na lang ako magre-reply.', "I'll reply later."]))}</div>`;
    } else if (id === 'cam') {
      const cv = document.createElement('canvas'); cv.width = 300; cv.height = 400; cv.className = 'view'; body.appendChild(cv);
      const shoot = U.el('button', 'shoot', body, '');
      const draw = () => {
        if (!G.scene) return; const acts = Object.values(G.actors || {}).filter(a => !a.hidden).map(a => ({ look: a.look, x: a.x, y: a.y, pose: a.pose, expr: a.expr, facing: a.facing, seat: a.seat, s: a.s, blanket: a.blanket }));
        try { const img = E.snapshot(G.sceneName, G.sceneOpts, acts, Object.assign({}, G.cam, { z: (G.cam.z || 1) * 1.15 }), 300, 400, G.t); const x = cv.getContext('2d'); x.drawImage(img, 0, 0); } catch (e) { }
      };
      draw();
      shoot.onclick = e => { e.stopPropagation(); Sound.sfx('shutter'); sh.classList.add('flash'); setTimeout(() => sh.classList.remove('flash'), 180); const c2 = document.createElement('canvas'); c2.width = 300; c2.height = 400; c2.getContext('2d').drawImage(cv, 0, 0); shots.unshift(c2); };
    } else if (id === 'gal') {
      const grid = U.el('div', 'gal', body);
      shots.forEach(cv => { const c2 = document.createElement('canvas'); c2.width = 300; c2.height = 400; c2.getContext('2d').drawImage(cv, 0, 0); grid.appendChild(c2); });
      if (!galCache) {
        galCache = [];
        try {
          galCache.push(E.snapshot('octagon', { era: 2018, food: [{ k: 'pancit', x: 760 }, { k: 'halo', x: 960 }] }, [{ look: 'caloy18', x: 700, pose: 'sitLaugh', expr: 'laugh' }, { look: 'migs18', x: 880, pose: 'eat', expr: 'happy' }, { look: 'bea18', x: 1060, pose: 'sitHappy', expr: 'smile', facing: -1 }], { cx: 880, cy: 560, z: 1.3 }, 300, 400, 2));
          galCache.push(E.snapshot('corridor', { era: 2018, crowd: false }, [{ look: 'migs18', x: 1300, pose: 'wave', expr: 'happy' }, { look: 'caloy18', x: 1180, pose: 'cheer', expr: 'laugh' }], { cx: 1240, cy: 560, z: 1.4 }, 300, 400, 2));
          galCache.push(E.snapshot('court', {}, [{ look: 'bogs18', x: 760, pose: 'cheer', expr: 'happy' }, { look: 'lance18', x: 900, pose: 'stand', expr: 'smile' }], { cx: 830, cy: 560, z: 1.4 }, 300, 400, 2));
        } catch (e) { }
      }
      galCache.forEach(cv => { const c2 = document.createElement('canvas'); c2.width = 300; c2.height = 400; c2.getContext('2d').drawImage(cv, 0, 0); grid.appendChild(c2); });
      U.el('div', 'note', body, U.esc(L([shots.length ? 'Pati \'yung mga kinuha ko kanina.' : '2018. Ang daming ngiti.', shots.length ? 'And the ones I took earlier.' : '2018. So many smiles.'])));
    } else if (id === 'music') {
      const songs = [['Ulan sa Bubong', 'Lo-fi Pinoy'], ['Octagon (Demo)', 'Bogs & Caloy'], ['Pang-module na Playlist', 'Iba-iba'], ['Tahimik', 'Instrumental']];
      body.innerHTML = songs.map((t, i) => `<div class="row song" data-i="${i}"><div class="av" style="background:#e84393">♪</div><div><b>${U.esc(t[0])}</b><span>${U.esc(t[1])}</span></div></div>`).join('') + `<div class="note">${U.esc(L(['Offline lang ang naka-download. Walang load pang-stream.', 'Only the downloads work offline. No load to stream.']))}</div>`;
      body.querySelectorAll('.song').forEach(r => r.onclick = e => { e.stopPropagation(); body.querySelectorAll('.song').forEach(x => x.classList.remove('on')); r.classList.add('on'); Sound.sfx('pop'); });
    } else if (id === 'class') {
      const mods = yr >= 2022 ? [['Gen. Chem — Lab report', true], ['Oral Com — Speech', false], ['Pre-Calc — Long quiz', false]] : [['Math — Module 1', false], ['Science — Module 1', false], ['Filipino — Module 1', true], ['MAPEH — Module 1', false]];
      body.innerHTML = mods.map(m => `<label class="row chk"><input type="checkbox" ${m[1] ? 'checked' : ''}><div><b>${U.esc(m[0])}</b><span>${U.esc(L(m[1] ? ['Naipasa na', 'Submitted'] : ['Hindi pa nasisimulan', 'Not started']))}</span></div></label>`).join('') + `<div class="note">${U.esc(L(['Bukas na lang. …Sabi ko rin \'yan kahapon.', 'Tomorrow. …I said that yesterday too.']))}</div>`;
      body.querySelectorAll('input').forEach(i => { i.onclick = e => e.stopPropagation(); i.onchange = () => { i.closest('.row').querySelector('span').textContent = L(i.checked ? ['Naipasa na', 'Submitted'] : ['Hindi pa nasisimulan', 'Not started']); Sound.sfx('pop'); }; });
    } else if (id === 'set') {
      body.innerHTML = `<div class="row"><div><b>${U.esc(L(['Liwanag', 'Brightness']))}</b><input type="range" min="40" max="100" value="${Math.round((st.bright || 1) * 100)}" class="br"></div></div><label class="row chk"><input type="checkbox" class="dnd" ${st.dnd ? 'checked' : ''}><div><b>${U.esc(L(['Huwag Istorbohin', 'Do Not Disturb']))}</b><span>${U.esc(L(['Tahimik ang notifs', 'Notifications muted']))}</span></div></label><div class="note">${U.esc(L(['Baterya: 23%. Kailangan nang i-charge.', 'Battery: 23%. Needs charging.']))}</div>`;
      const br = body.querySelector('.br'); br.onclick = e => e.stopPropagation();
      br.oninput = () => { st.bright = br.value / 100; root().querySelector('.scr').style.filter = st.bright < 1 ? `brightness(${st.bright})` : ''; };
      const dnd = body.querySelector('.dnd'); dnd.onclick = e => e.stopPropagation(); dnd.onchange = () => { st.dnd = dnd.checked; };
    } else {
      body.innerHTML = `<div class="note">${U.esc(L(['Mamaya na.', 'Later.']))}</div>`;
    }
  }

  /* ---------------- feed ---------------- */
  function feed(posts, o) {
    o = o || {};
    const app = root().querySelector('.app'); root().querySelector('.sb').classList.remove('light');
    app.className = 'app';
    app.innerHTML = `<div class="fd-top"><div class="logo">kabar<span>kada</span></div><div class="fd-icons"><i></i><i></i><i></i></div></div><div class="feed"></div><div class="prog"><i></i></div>`;
    const fd = app.querySelector('.feed');
    const st0 = U.el('div', 'stories', fd, ['bea', 'lance', 'trixie', 'caloy', 'bogs'].map(w => `<div class="st">${avatar(w)}${U.esc(name(w))}</div>`).join(''));
    const els = posts.map((p, i) => renderPost(fd, p, i));
    const end = U.el('div', 'feed-end', fd, U.esc(L(['— Wala nang bagong post. —', '— You\'re all caught up. —'])) + `<br><br><b style="color:#e0663a">${U.esc(L(['[Space / Click] para ituloy', '[Space / Click] to continue']))}</b>`);
    const seen = new Set();
    return new Promise(res => {
      st.mode = 'feed'; st.fd = fd;
      let finished = false;
      const check = () => {
        const fr = fd.getBoundingClientRect(), h = fr.height;
        els.forEach((e, i) => {
          if (seen.has(i)) return;
          const r = e.getBoundingClientRect();
          if (r.bottom > fr.top + 40 && r.top < fr.bottom - 40) {
            seen.add(i); const p = posts[i];
            app.querySelector('.prog i').style.width = (seen.size / posts.length * 100) + '%';
            if (p.sfx) Sound.sfx(p.sfx);
            if (p.onSeen) p.onSeen(e);
          }
        });
        // the post closest to the middle of the screen: if it's centred and Migs hasn't thought
        // about it yet, the feed stops on it and he does
        // after a thought, the next one waits until the player scrolls on by themself
        if (!lock && (relTop == null || Math.abs(fd.scrollTop - relTop) > 50)) {
          relTop = null;
          // the earliest post he hasn't thought about whose middle is in the middle band of the screen
          const mid = fr.top + h / 2;
          for (let i = 0; i < els.length; i++) {
            if (read.has(i) || !posts[i].thought) continue;
            const r = els[i].getBoundingClientRect(), tall = r.height > h * .8, d = Math.abs((r.top + r.bottom) / 2 - mid);
            if (tall ? (r.top < fr.top + h * .3 && r.bottom > fr.top + h * .55) : d < h * .3) { focus(i); break; }
          }
        }
        const atEnd = end.getBoundingClientRect().top < fr.bottom - 20 || fd.scrollTop + fd.clientHeight >= fd.scrollHeight - 8;
        if (atEnd && seen.size >= Math.ceil(posts.length * .7)) end.classList.add('ready');
      };
      /* reading one post: ease it to the centre, dim the rest, show the thought, hold the
         scroll until the line has been read (or the player taps on), then let go */
      let lock = null, relTop = null; const read = new Set();
      const hint = U.el('div', 'feed-hint', app, U.esc(L(['↓ Mag-scroll', '↓ Scroll'])));
      const release = () => {
        if (!lock) return; clearTimeout(lock.timer); cancelAnimationFrame(lock.raf);
        els[lock.i].classList.remove('focus'); fd.classList.remove('reading');
        lock = null; relTop = fd.scrollTop; fd.style.overflowY = ''; E.hideThought && E.hideThought();
        hint.classList.add('on'); clearTimeout(hint._t); hint._t = setTimeout(() => hint.classList.remove('on'), 1800);
        setTimeout(check, 60);
      };
      const focus = i => {
        const p = posts[i], e = els[i]; read.add(i); vel = 0; if (raf) { cancelAnimationFrame(raf); raf = 0; last = 0; }
        drag = null; hint.classList.remove('on');
        lock = { i, t0: performance.now() }; fd.style.overflowY = 'hidden'; // the thumb can't move the feed while he thinks
        const fr = fd.getBoundingClientRect(), r = e.getBoundingClientRect(), k = (fd.clientHeight / fr.height) || 1;
        const off = r.height > fr.height * .8 ? (r.top - fr.top) - 14 : (r.top + r.bottom) / 2 - (fr.top + fr.height / 2);
        const from = fd.scrollTop, to = U.clamp(from + off * k, 0, fd.scrollHeight - fd.clientHeight), t0 = performance.now();
        const ease = U.ease.inOut;
        const glide = now => { if (!lock || lock.i !== i) return; const a = Math.min(1, (now - t0) / 420); fd.scrollTop = from + (to - from) * ease(a); if (a < 1) lock.raf = requestAnimationFrame(glide); };
        lock.raf = requestAnimationFrame(glide);
        fd.classList.add('reading'); e.classList.add('focus');
        const txt = L(p.thought), ms = U.clamp(1500 + txt.length * 52, 2600, 6800);
        lock.timer = setTimeout(() => {
          if (!lock || lock.i !== i) return;
          E.floatThought(p.thought[0], p.thought[1], ms + 400);
          lock.shown = performance.now();
          lock.timer = setTimeout(release, ms);
        }, 480);
      };
      // tap / Space while he's thinking: finish the thought early
      const skip = () => { if (lock && lock.shown && performance.now() - lock.shown > 500) { release(); return true; } return !!lock; };
      fd.addEventListener('scroll', check); setTimeout(check, 300);
      // momentum scrolling: wheel, keys and drag all feed one velocity that eases out with friction
      fd.style.scrollBehavior = 'auto';
      let vel = 0, raf = 0, last = 0, sfxT = 0;
      const step = now => {
        const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now;
        const max = fd.scrollHeight - fd.clientHeight, before = fd.scrollTop;
        fd.scrollTop = U.clamp(before + vel * dt, 0, max);
        vel *= Math.pow(.035, dt);
        const stuck = (fd.scrollTop <= 0 && vel < 0) || (fd.scrollTop >= max - .5 && vel > 0);
        if (Math.abs(vel) < 6 || stuck || st.fd !== fd) { vel = 0; raf = 0; last = 0; check(); return; }
        raf = requestAnimationFrame(step);
      };
      const kick = v => { if (lock) return; if (Math.abs(v) > 30) dispatchEvent(new CustomEvent('phone-scroll', { detail: v })); vel = U.clamp(vel + v, -5200, 5200); if (!raf) { last = 0; raf = requestAnimationFrame(step); } };
      st.kick = kick;
      st.scroll = d => { kick(d * 3.4); const now = performance.now(); if (now - sfxT > 250) { Sound.sfx('paper'); sfxT = now; } };
      // drag / swipe with fling
      let drag = null;
      fd.addEventListener('pointerdown', e => {
        if (e.button !== 0 || e.target.closest('button, input, .pact span, .feed-end')) return;
        if (lock) { skip(); return; }
        drag = { y: e.clientY, top: fd.scrollTop, t: performance.now(), v: 0, moved: false }; vel = 0;
      });
      window.addEventListener('pointermove', e => {
        if (!drag) return; const now = performance.now(), dy = e.clientY - drag.y;
        if (Math.abs(dy) > 4) drag.moved = true;
        const k = (fd.clientHeight / fd.getBoundingClientRect().height) || 1; // feed may be scaled with the stage
        const nt = U.clamp(drag.top - dy * k, 0, fd.scrollHeight - fd.clientHeight);
        const dt = Math.max(1, now - drag.t); drag.v = U.lerp(drag.v, (nt - fd.scrollTop) / dt * 1000, .5);
        fd.scrollTop = nt; drag.t = now;
      });
      window.addEventListener('pointerup', () => { if (!drag) return; if (drag.moved) kick(drag.v * .9); drag = null; check(); });
      st.finish = () => { if (finished) return; if (lock) { skip(); return; } if (!end.classList.contains('ready')) { st.scroll(fd.clientHeight * .8); return; } finished = true; st.mode = null; stopVids(); res(); };
      end.onclick = () => st.finish();
      fd.addEventListener('mousedown', e => { if (e.target.closest('.feed-end')) return; });
    });
  }
  function renderPost(fd, p, i) {
    const d = U.el('div', 'post', fd);
    const who = p.who, nm = p.name ? L(p.name) : name(who);
    let h = `<div class="ph">${avatar(who)}<div><div class="pn">${U.esc(nm)}</div><div class="pt">${U.esc(L(p.time || ['Ngayon', 'Just now']))} · 🌐</div></div></div>`;
    h += `<div class="ptx">${p.tag ? `<span class="tag ${p.tag === 'mem' ? 'mem' : ''}">${U.esc(L(p.tag === 'mem' ? ["MEMORY · 2 YEARS AGO", 'MEMORY · 2 YEARS AGO'] : p.tag))}</span><br>` : ''}${U.esc(L(p.text))}</div>`;
    d.innerHTML = h;
    if (p.img) { const cv = p.img(); cv.className = 'pimg'; d.appendChild(cv); }
    if (p.video) { const v = U.el('div', 'vid', d); const cv = document.createElement('canvas'); cv.width = 360; cv.height = 300; v.appendChild(cv); U.el('div', 'play', v, '▶ 0:' + (10 + i % 40)); startVid(cv, p.video); }
    const id = postId(p), mine = social(id), baseLikes = p.likes || 12 + i * 7, baseCm = p.comments ? p.comments.length : (i % 5);
    const pre = U.el('div', 'pre', d), act = U.el('div', 'pact', d);
    const counts = () => { pre.innerHTML = `<span>👍❤️😆 ${baseLikes + (mine.liked ? 1 : 0)}</span><span>${baseCm + mine.comments.length} ${L(['komento', baseCm + mine.comments.length === 1 ? 'comment' : 'comments'])}</span>`; };
    act.innerHTML = `<span class="lk${mine.liked ? ' on' : ''}">👍 ${L(['Like', 'Like'])}</span><span class="cm">💬 ${L(['Komento', 'Comment'])}</span><span class="sh">↗ ${L(['Ibahagi', 'Share'])}</span>`;
    counts();
    const list = U.el('div', 'cmts', d);
    const addCmt = (who, txt, me) => { const c = U.el('div', 'cmt' + (me ? ' me' : ''), list, `<b>${U.esc(who)}</b>${U.esc(txt)}`); return c; };
    (p.comments || []).forEach(c => addCmt(c.name ? L(c.name) : name(c.who), L(c.text)));
    mine.comments.forEach(c => addCmt(name('migs'), c.text, true));
    const lk = act.querySelector('.lk');
    lk.onclick = e => { e.stopPropagation(); mine.liked = !mine.liked; lk.classList.toggle('on', mine.liked); lk.classList.remove('pop'); void lk.offsetWidth; if (mine.liked) lk.classList.add('pop'); counts(); saveSocial(); Sound.sfx('pop'); };
    act.querySelector('.sh').onclick = e => { e.stopPropagation(); const sh = act.querySelector('.sh'); sh.textContent = '✓ ' + L(['Na-share', 'Shared']); Sound.sfx('pop'); };
    act.querySelector('.cm').onclick = e => {
      e.stopPropagation();
      let box = d.querySelector('.cbox');
      if (!box) {
        // what Migs could say here: pick one, then any key (or a tap) has him type it out
        const opts = commentOpts(p);
        box = U.el('div', 'cbox', d, `${avatar('migs', 'sm')}<div class="copts">${opts.map((o, i) => `<span class="copt" data-i="${i}">${U.esc(L(o))}</span>`).join('')}</div>`);
        box.onclick = ev => ev.stopPropagation();
        box.querySelectorAll('.copt').forEach(el => el.onclick = ev => {
          ev.stopPropagation(); if (box._picked) return; box._picked = true;
          const full = L(opts[+el.dataset.i]);
          box.innerHTML = `${avatar('migs', 'sm')}<div class="cmt-type"></div>`;
          const field = box.querySelector('.cmt-type'), prev = st.mode;
          const tp = typer(full, field, () => {
            st.mode = prev; st.typeKey = null;
            mine.comments.push({ text: full, t: Date.now() }); saveSocial();
            addCmt(name('migs'), full, true).classList.add('new'); counts(); box.remove(); Sound.sfx('send');
          });
          st.mode = 'cmt'; st.typeKey = () => tp.press();
          field.onclick = e2 => { e2.stopPropagation(); tp.press(); };
          Sound.sfx('pop');
        });
      }
    };
    return d;
  }
  /* the comments Migs might leave, by the kind of post */
  function commentOpts(p) {
    if (p.myComments) return p.myComments;
    if (p.tag === 'mem') return [['Miss ko na \'to 🥺', 'I miss this 🥺'], ['Ang bata pa natin dito 😂', 'We look so young here 😂'], ['Balik tayo dito pag okay na', "Let's go back when it's okay"]];
    if (p.who === 'page' || p.who === 'brgy' || p.who === 'school') return [['Ingat tayong lahat 🙏', 'Stay safe, everyone 🙏'], ['Grabe…', 'Wow…']];
    if (p.who === 'meme') return [['HAHAHA ako \'to 😭', "HAHAHA this is me 😭"], ['Day 184 gang 🛋️', 'Day 184 gang 🛋️']];
    return [['❤️', '❤️'], ['Kapit lang 🙏', 'Hang in there 🙏'], ['Haha legit', 'Haha true']];
  }
  /* likes and the player's own comments persist between sessions */
  const SOCIAL_KEY = 'pandemic_feed_v1';
  let SOC = null;
  function socialAll() { if (!SOC) { try { SOC = JSON.parse(localStorage.getItem(SOCIAL_KEY) || '{}') || {}; } catch (e) { SOC = {}; } } return SOC; }
  function social(id) { const all = socialAll(); const m = all[id] || (all[id] = { liked: false, comments: [] }); m.comments = m.comments || []; return m; }
  function saveSocial() { const all = socialAll(), out = {}; for (const k in all) if (all[k].liked || all[k].comments.length) out[k] = all[k]; try { localStorage.setItem(SOCIAL_KEY, JSON.stringify(out)); } catch (e) { } }
  function postId(p) { if (p.id) return p.id; const s = JSON.stringify([p.who, p.text]); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return 'p' + (h >>> 0).toString(36); }

  /* ---------------- small animated videos ---------------- */
  const vids = new Set();
  let vraf = 0;
  function startVid(cv, fn) {
    vids.add({ cv, fn, t0: performance.now() });
    if (!vraf) { const loop = () => { vraf = requestAnimationFrame(loop); for (const v of vids) { if (!document.body.contains(v.cv)) { vids.delete(v); continue; } v.fn(v.cv.getContext('2d'), (performance.now() - v.t0) / 1000, v.cv); } if (!vids.size) { cancelAnimationFrame(vraf); vraf = 0; } }; vraf = requestAnimationFrame(loop); }
  }
  function stopVids() { vids.clear(); }

  /* ---------------- chat ---------------- */
  function chatOpen(o) {
    const app = root().querySelector('.app'); root().querySelector('.sb').classList.remove('light');
    app.className = 'app';
    app.innerHTML = `<div class="ct-top"><span style="font-size:22px">‹</span><div class="gav">${o.icon || '🤙'}</div><div><div class="gn">${U.esc(L(o.title))}</div><div class="gs">${U.esc(L(o.sub || ['Aktibo ngayon', 'Active now']))}</div></div></div><div class="chat"></div><div class="ct-tip"></div><div class="ct-in"><div class="box"><span class="ph2">${U.esc(L(['Mensahe…', 'Message…']))}</span></div><button class="send">➤</button></div>`;
    st.chat = app.querySelector('.chat'); st.box = app.querySelector('.box'); st.send = app.querySelector('.send'); st.tip = app.querySelector('.ct-tip');
    st.lastWho = null; st.follow = true;
    st.newChip = U.el('div', 'newmsg', app, U.esc(L(['↓ Bagong mensahe', '↓ New messages'])));
    st.newChip.onclick = e => { e.stopPropagation(); st.follow = true; scrollChat(true); };
    st.chat.addEventListener('scroll', () => { st.follow = atBottom(); if (st.follow) st.newChip.classList.remove('on'); }, { passive: true });
  }
  function chatUp() { return !!(st.chat && document.body.contains(st.chat) && root().classList.contains('on')); }
  function atBottom() { const c = st.chat; return c.scrollHeight - c.scrollTop - c.clientHeight < 60; }
  function chatScroll(d) { st.chat.scrollBy({ top: d, behavior: 'smooth' }); }
  // a new message pulls the chat down only if you're already at the bottom; while you're reading
  // back, it waits and a "new messages" chip takes you down when you want
  function scrollChat(force) {
    const c = st.chat; if (!c) return;
    if (force || st.follow !== false) { c.scrollTop = c.scrollHeight + 999; if (st.newChip) st.newChip.classList.remove('on'); return; }
    if (st.newChip) st.newChip.classList.add('on');
  }
  // one name per run of messages from the same friend, shown once above the first bubble
  function addMsg(who, html, me, typing) {
    const showName = !me && !typing && who !== st.lastWho;
    const m = U.el('div', 'msg' + (me ? ' me' : '') + (showName ? ' first' : ''), st.chat,
      (me ? '' : avatar(who)) + `<div class="col">${showName ? `<div class="who">${U.esc(name(who))}</div>` : ''}<div class="bub">${html}</div></div>`);
    if (!typing) st.lastWho = me ? 'me' : who;
    scrollChat(me); return m;
  }
  async function msg(who, t, o) {
    o = o || {};
    const r = G.run;
    const typ = addMsg(who, '<i></i><i></i><i></i>', false, true); typ.classList.add('typing');
    try { await E.wait(o.typing || Math.min(3000, 900 + L(t).length * 32)); E.chk(r); }
    finally { typ.remove(); }
    const m = addMsg(who, U.esc(L(t)).replace(/\n/g, '<br>'));
    if (o.img) { const cv = o.img(); cv.style.width = '220px'; cv.style.borderRadius = '10px'; m.querySelector('.bub').innerHTML = ''; m.querySelector('.bub').appendChild(cv); if (L(t)) U.el('div', '', m.querySelector('.bub'), U.esc(L(t))); }
    if (o.video) { const cv = document.createElement('canvas'); cv.width = 300; cv.height = 250; cv.style.width = '220px'; cv.style.borderRadius = '10px'; cv.style.display = 'block'; const b = m.querySelector('.bub'); b.innerHTML = ''; b.appendChild(cv); startVid(cv, o.video); if (L(t)) U.el('div', '', b, U.esc(L(t))); }
    Sound.sfx('recv'); scrollChat();
    G.history.push({ n: name(who) + ' (Usap)', t: L(t) });
    await E.wait(Math.max(o.after == null ? 0 : o.after, 600 + L(t).length * 14)); E.chk(r);
  }
  function sys(t) { U.el('div', 'sys', st.chat, U.esc(L(t))); scrollChat(); }
  /* Migs writes a message, Until Then style. The line is always the one the story (or the
     choice the player just made) gives him; the player's keys only make him type it. Press
     any key, or tap the message box on a touch screen, and the line types itself out letter by
     letter into the box; every further press makes him type faster. When it's all there it
     sends itself. The keys pressed never show up as text, and nothing can send twice.
     Friends may react to it with an emoji that fits. Resolves { text }. */
  const REACT = [[/haha|hehe|lol|lmao|😂|🤣|xd/i, '😂'], [/miss|na-?miss/i, '🥺'], [/sorry|pasensya|patawad/i, '🤍'], [/love|mahal|❤|labyu/i, '❤️'],
    [/salamat|thank/i, '🙏'], [/galing|congrats|nice|astig|🔥/i, '🔥'], [/kain|gutom|lomi|pancit|siopao/i, '🤤'], [/pray|dasal|laban|andito|here for you|🤍/i, '🤍'], [/forever|promise/i, '❤️']];
  function react(m, v) {
    let e = null; for (const [re, em] of REACT) if (re.test(v)) { e = em; break; }
    if (!e) return;
    setTimeout(() => { if (!document.body.contains(m)) return; const r = U.el('span', 'react', m.querySelector('.bub'), e); void r.offsetWidth; r.classList.add('on'); Sound.sfx('pop'); }, 1100 + Math.random() * 700);
  }
  const touchy = () => matchMedia('(pointer: coarse)').matches;
  /* the shared typing engine: types `full` into `el` once started; returns controls */
  function typer(full, el, onDone) {
    const chars = Array.from(full); // emoji stay whole
    let n = 0, started = false, done = false, timer = null, boost = 0, sfxT = 0;
    const paint = () => { el.innerHTML = `<span class="typed">${U.esc(chars.slice(0, n).join(''))}</span><span class="cur"></span>`; };
    const step = () => {
      if (done) return;
      const k = boost > 0 ? 3 : 1; boost = Math.max(0, boost - 1);
      n = Math.min(chars.length, n + k); paint();
      const now = performance.now(); if (now - sfxT > 55) { Sound.sfx('type'); sfxT = now; }
      if (a.onType) a.onType(n / chars.length);
      if (n >= chars.length) { done = true; clearTimeout(timer); setTimeout(onDone, 420); return; }
      const ch = chars[n - 1]; // a little breath after punctuation, like a real thumb
      timer = setTimeout(step, /[.,!?…]/.test(ch) ? 150 : 34 + Math.random() * 30);
    };
    const a = {
      press() { if (done) return; if (!started) { started = true; step(); } else boost += 2; },
      get started() { return started; }, get done() { return done; },
      stop() { done = true; clearTimeout(timer); },
    };
    el.innerHTML = `<span class="ph2">${U.esc(L(touchy() ? ['I-tap para mag-type…', 'Tap to type…'] : ['Pindutin ang kahit anong key para mag-type…', 'Press any key to type…']))}</span>`;
    return a;
  }
  function type(text, o) {
    o = o || {};
    const full = L(text), box = st.box;
    st.follow = true; scrollChat(true); // replying: back to the newest message
    box.classList.add('act');
    st.tip.innerHTML = '';
    return new Promise(res => {
      st.mode = 'type';
      let sent = false;
      const send = () => {
        if (sent) return; sent = true;
        st.mode = null; st.typeKey = null; st.sendIt = null; window.dispatchEvent(new CustomEvent('phone-typing', { detail: 0 }));
        box.classList.remove('act'); box.onclick = null; box.innerHTML = `<span class="ph2">${U.esc(L(['Mensahe…', 'Message…']))}</span>`; st.send.classList.remove('ok'); st.send.onclick = null; st.tip.innerHTML = '';
        const m = addMsg('migs', U.esc(full).replace(/\n/g, '<br>'), true); Sound.sfx('send'); G.history.push({ n: name('migs') + ' (Usap)', t: full });
        if (o.react !== false) react(m, full);
        res({ text: full, own: false });
      };
      const tp = typer(full, box, () => { st.send.classList.add('ok'); send(); });
      tp.onType = k => window.dispatchEvent(new CustomEvent('phone-typing', { detail: k }));
      st.typeKey = () => tp.press();
      st.sendIt = () => tp.press();
      box.onclick = e => { e.stopPropagation(); tp.press(); };
      st.send.onclick = e => { e.stopPropagation(); tp.press(); };
    });
  }
  function notif(title, text) {
    const p = root(); let n = p.querySelector('.notif');
    if (!n) n = U.el('div', 'notif', p.querySelector('.scr'));
    n.innerHTML = `<b>${U.esc(L(title))}</b>${U.esc(L(text))}`; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); if (!st.dnd) Sound.sfx('notif');
    clearTimeout(notif._t); notif._t = setTimeout(() => n.classList.remove('on'), 3600);
  }
  function lockScreen(o) {
    o = o || {}; const app = root().querySelector('.app') || frame();
    root().querySelector('.sb').classList.add('light');
    app.className = 'app lockscr';
    app.innerHTML = `<div class="clk" style="text-align:center;font-size:72px;font-weight:200">${clock()}</div><div class="dt" style="text-align:center;opacity:.8">${U.esc(L(o.date || ['', '']))}</div>` +
      (o.notes || []).map(n => `<div class="notif on" style="position:relative;left:auto;right:auto;top:auto;margin:14px 16px 0"><b>${U.esc(L(n[0]))}</b>${U.esc(L(n[1]))}</div>`).join('');
  }
  function raceHost() { const app = root().querySelector('.app'); app.className = 'app'; app.innerHTML = '<div class="race-wrap"></div>'; return app.querySelector('.race-wrap'); }

  /* ---------------- input ---------------- */
  function key(e) {
    if (!root().classList.contains('on') || G.paused) return false;
    const k = e.key;
    if (st.mode === 'home' && (k === 'Enter' || k === ' ' || k === 'e' || k === 'E')) { st.res && st.res(); return true; }
    if (st.mode === 'feed') {
      if (k === 'ArrowDown' || k === 's' || k === 'S' || k === 'PageDown') { st.scroll(k === 'PageDown' ? 420 : 240); return true; }
      if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'PageUp') { st.scroll(k === 'PageUp' ? -420 : -240); return true; }
      if (k === ' ' || k === 'Enter' || k === 'e' || k === 'E') { if (e.repeat) return true; st.finish(); return true; }
      return false;
    }
    if (chatUp() && (k === 'ArrowUp' || k === 'ArrowDown' || k === 'PageUp' || k === 'PageDown')) {
      chatScroll((k === 'PageUp' || k === 'PageDown' ? 380 : 140) * (k === 'ArrowUp' || k === 'PageUp' ? -1 : 1)); return true;
    }
    if (st.mode === 'type' || st.mode === 'cmt') {
      if (k === 'Escape' || k === 'Tab' || /^F\d/.test(k) || e.ctrlKey || e.metaKey || e.altKey) return false;
      if (e.repeat) return true; // holding a key down is one press
      if (st.typeKey) st.typeKey();
      return true;
    }
    return false;
  }
  // wheel scrolling on the feed
  document.addEventListener('wheel', e => { if (st.mode !== 'feed' && chatUp() && !st.chat.contains(e.target)) { const d = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY; st.chat.scrollTop += d; return; } if (st.mode === 'feed' && st.kick) { const d = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY; st.kick(U.clamp(d, -240, 240) * 4.2); } }, { passive: true });

  return { open, close, reset, home, feed, chatOpen, msg, sys, type, notif, lockScreen, raceHost, key, startVid, stopVids, get mode() { return st.mode; } };
})();
