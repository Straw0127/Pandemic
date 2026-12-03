'use strict';
/* ==========================================================================
   PHONE — fictional apps: "Kabarkada" (social feed), "Usap" (group chat),
   "Buhangin Rush" (racing game). Everything is rendered in the DOM inside
   #phone; pictures are canvases drawn from the game's own scenes.
   ========================================================================== */
const Phone = (() => {
  const $ = id => document.getElementById(id);
  const st = { mode: null, res: null, el: null };
  const AV = { migs: ['M', '#2f6fb0'], caloy: ['C', '#c0392b'], bogs: ['B', '#e67e22'], lance: ['L', '#16a085'], trixie: ['T', '#9b59b6'], bea: ['B', '#e84393'],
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
  function avatar(who, cls) { const a = AV[who] || [who ? who[0].toUpperCase() : '?', '#888']; return `<div class="av ${cls || ''}" style="background:${a[1]}">${a[0]}</div>`; }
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
    });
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
            if (p.thought) setTimeout(() => { if (st.mode === 'feed') E.floatThought(p.thought[0], p.thought[1], 4600); }, 500);
            if (p.sfx) Sound.sfx(p.sfx);
            if (p.onSeen) p.onSeen(e);
          }
        });
        const atEnd = end.getBoundingClientRect().top < fr.bottom - 20 || fd.scrollTop + fd.clientHeight >= fd.scrollHeight - 8;
        if (atEnd && seen.size >= Math.ceil(posts.length * .7)) end.classList.add('ready');
      };
      fd.addEventListener('scroll', check); setTimeout(check, 300);
      // keep our own target so fast repeated presses always move forward, even if a frame was slow
      let tgt = null, tgtT = 0;
      st.scroll = d => {
        const now = performance.now(); if (tgt == null || now - tgtT > 700) tgt = fd.scrollTop;
        tgt = U.clamp(tgt + d, 0, fd.scrollHeight - fd.clientHeight); tgtT = now;
        fd.scrollTo({ top: tgt, behavior: 'smooth' }); Sound.sfx('paper'); setTimeout(check, 450);
      };
      st.finish = () => { if (finished) return; if (!end.classList.contains('ready')) { st.scroll(fd.clientHeight * .8); return; } finished = true; st.mode = null; stopVids(); res(); };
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
    U.el('div', 'pre', d, `<span>👍❤️😆 ${p.likes || 12 + i * 7}</span><span>${p.comments ? p.comments.length : (i % 5)} ${L(['komento', 'comments'])}</span>`);
    U.el('div', 'pact', d, `<span>👍 ${L(['Like', 'Like'])}</span><span>💬 ${L(['Komento', 'Comment'])}</span><span>↗ ${L(['Ibahagi', 'Share'])}</span>`);
    (p.comments || []).forEach(c => U.el('div', 'cmt', d, `<b>${U.esc(c.name ? L(c.name) : name(c.who))}</b>${U.esc(L(c.text))}`));
    return d;
  }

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
    st.lastWho = null;
  }
  function scrollChat() { st.chat.scrollTop = st.chat.scrollHeight + 999; }
  function addMsg(who, html, me) {
    if (!me && who !== st.lastWho) U.el('div', 'who', st.chat, U.esc(name(who)));
    const m = U.el('div', 'msg' + (me ? ' me' : ''), st.chat, (me ? '' : avatar(who)) + `<div class="bub">${html}</div>`);
    st.lastWho = me ? 'me' : who; scrollChat(); return m;
  }
  async function msg(who, t, o) {
    o = o || {};
    const r = G.run;
    const typ = addMsg(who, '<i></i><i></i><i></i>'); typ.classList.add('typing'); typ.querySelector('.bub').innerHTML = '<i></i><i></i><i></i>';
    await E.wait(o.typing || Math.min(2400, 500 + L(t).length * 28)); E.chk(r);
    typ.remove(); st.lastWho = st.lastWho === who ? null : st.lastWho;
    const m = addMsg(who, U.esc(L(t)).replace(/\n/g, '<br>'));
    if (o.img) { const cv = o.img(); cv.style.width = '220px'; cv.style.borderRadius = '10px'; m.querySelector('.bub').innerHTML = ''; m.querySelector('.bub').appendChild(cv); if (L(t)) U.el('div', '', m.querySelector('.bub'), U.esc(L(t))); }
    if (o.video) { const cv = document.createElement('canvas'); cv.width = 300; cv.height = 250; cv.style.width = '220px'; cv.style.borderRadius = '10px'; cv.style.display = 'block'; const b = m.querySelector('.bub'); b.innerHTML = ''; b.appendChild(cv); startVid(cv, o.video); if (L(t)) U.el('div', '', b, U.esc(L(t))); }
    Sound.sfx('recv'); scrollChat();
    G.history.push({ n: name(who) + ' (Usap)', t: L(t) });
    await E.wait(o.after == null ? 450 : o.after); E.chk(r);
  }
  function sys(t) { U.el('div', 'sys', st.chat, U.esc(L(t))); scrollChat(); }
  /* the typing illusion: any key types the predetermined line */
  function type(text) {
    const full = L(text);
    const box = st.box; box.classList.add('act'); box.innerHTML = `<span class="ph2">${U.esc(L(["Pindot lang ng kahit anong key…", 'Press any key to type…']))}</span><span class="cur"></span>`;
    st.tip.textContent = L(['⌨ Kahit anong key para mag-type · Enter para i-send', '⌨ Any key to type · Enter to send']);
    let i = 0;
    return new Promise(res => {
      const draw = () => { box.innerHTML = U.esc(full.slice(0, i)) + '<span class="cur"></span>'; st.send.classList.toggle('ok', i >= full.length); };
      st.mode = 'type';
      st.typeKey = (n) => { if (i >= full.length) return; i = Math.min(full.length, i + (n || 1 + Math.floor(Math.random() * 3))); Sound.sfx('type'); draw(); };
      st.sendIt = () => {
        if (i < full.length) { st.typeKey(4); return; }
        st.mode = null; box.classList.remove('act'); box.innerHTML = `<span class="ph2">${U.esc(L(['Mensahe…', 'Message…']))}</span>`; st.send.classList.remove('ok'); st.tip.textContent = '';
        addMsg('migs', U.esc(full), true); Sound.sfx('send'); G.history.push({ n: name('migs') + ' (Usap)', t: full }); res();
      };
      st.send.onclick = () => st.sendIt && st.mode === 'type' && st.sendIt();
      box.onclick = () => st.mode === 'type' && st.typeKey();
    });
  }
  function notif(title, text) {
    const p = root(); let n = p.querySelector('.notif');
    if (!n) n = U.el('div', 'notif', p.querySelector('.scr'));
    n.innerHTML = `<b>${U.esc(L(title))}</b>${U.esc(L(text))}`; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); Sound.sfx('notif');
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
      if (k === 'ArrowDown' || k === 's' || k === 'S' || k === 'PageDown') { st.scroll(220); return true; }
      if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'PageUp') { st.scroll(-220); return true; }
      if (k === ' ' || k === 'Enter' || k === 'e' || k === 'E') { if (e.repeat) return true; st.finish(); return true; }
      return false;
    }
    if (st.mode === 'type') {
      if (k === 'Enter') { if (!e.repeat) st.sendIt(); return true; }
      if (k === 'Escape' || k === 'Tab' || k.startsWith('F')) return false;
      if (k.length === 1 || k === 'Backspace' || k.startsWith('Arrow')) { st.typeKey(); return true; }
      return false;
    }
    return false;
  }
  // wheel scrolling on the feed
  document.addEventListener('wheel', e => { if (st.mode === 'feed' && st.fd) { st.fd.scrollTop += e.deltaY; } }, { passive: true });

  return { open, close, reset, home, feed, chatOpen, msg, sys, type, notif, lockScreen, raceHost, key, startVid, stopVids, get mode() { return st.mode; } };
})();
