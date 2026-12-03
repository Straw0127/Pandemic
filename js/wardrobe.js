'use strict';
/* ==========================================================================
   WARDROBE — Migs's own clothes in the bedroom cabinet. Mix a top and a
   bottom, pick a colour, see it on him (front and back) before wearing it.
   The choice is saved and used by every 2020 / casual look until changed.
   ========================================================================== */
const Wardrobe = (() => {
  const KEY = 'pandemic.wardrobe.v1';
  const TOPS = [
    { id: 'hoodie', top: 'hoodieP', name: ['Paboritong hoodie', 'Favourite hoodie'], note: ['Halos araw-araw ko \'tong suot. Kahit mainit.', "I wear it almost every day. Even when it's hot."],
      colors: [['#2b2c33', ['Uling', 'Charcoal']], ['#6a6f78', ['Abo', 'Grey']], ['#6e2b33', ['Maroon', 'Maroon']], ['#26324a', ['Navy', 'Navy']]] },
    { id: 'tee', top: 'tee', name: ['Plain na t-shirt', 'Plain tee'], note: ['Simple. Walang arte.', 'Simple. No fuss.'],
      colors: [['#f4f4f0', ['Puti', 'White']], ['#1f2026', ['Itim', 'Black']], ['#3a6fb0', ['Asul', 'Blue']], ['#5e6b45', ['Olive', 'Olive']]] },
    { id: 'over', top: 'oversized', name: ['Oversized na shirt', 'Oversized shirt'], note: ['Kay Kuya Jun dati. Maluwag pa rin.', 'Used to be Kuya Jun\'s. Still too big.'], print: true,
      colors: [['#e9e4d8', ['Krema', 'Cream']], ['#2a2b30', ['Itim', 'Black']], ['#8a3b3b', ['Pula', 'Brick']], ['#4b6a8a', ['Asul', 'Steel blue']]] },
    { id: 'tank', top: 'tank', name: ['Sando', 'Tank top'], note: ['Pambahay. Para sa init ng Setyembre.', 'For the house. For September heat.'],
      colors: [['#f2f2ee', ['Puti', 'White']], ['#2a2b30', ['Itim', 'Black']], ['#8a96a6', ['Abo', 'Heather']]] },
    { id: 'flannel', top: 'tee', over: true, name: ['Flannel sa ibabaw ng tee', 'Flannel over a tee'], note: ['Para mukhang may pupuntahan. Kahit wala.', "Makes it look like I'm going somewhere. Even when I'm not."],
      colors: [['#7a2f2f', ['Pula', 'Red']], ['#2f4466', ['Asul', 'Blue']], ['#4a5a3a', ['Berde', 'Green']]] },
  ];
  const BOTTOMS = [
    { id: 'pants', bottom: 'pants', name: ['Itim na pantalon', 'Black slim pants'], colors: [['#1b1c21', ['Itim', 'Black']], ['#3b4f72', ['Maong', 'Denim']], ['#5a5f68', ['Abo', 'Grey']]] },
    { id: 'baggy', bottom: 'baggy', name: ['Baggy na pantalon', 'Baggy pants'], colors: [['#5c604c', ['Khaki', 'Khaki']], ['#2c2e35', ['Itim', 'Black']], ['#6b86b5', ['Light wash', 'Light wash']]] },
    { id: 'jog', bottom: 'joggers', name: ['Joggers', 'Joggers'], colors: [['#6a6e78', ['Abo', 'Grey']], ['#1f2026', ['Itim', 'Black']], ['#2f4a3a', ['Berde', 'Green']]] },
    { id: 'shorts', bottom: 'shorts', name: ['Shorts', 'Shorts'], colors: [['#34383f', ['Abo', 'Grey']], ['#6b5b45', ['Khaki', 'Khaki']], ['#24324d', ['Navy', 'Navy']]] },
  ];
  const DEFAULT = { t: 'hoodie', tc: 0, b: 'pants', bc: 0 };
  let cur = Object.assign({}, DEFAULT);

  function outfitOf(sel) {
    const T = TOPS.find(x => x.id === sel.t) || TOPS[0], B = BOTTOMS.find(x => x.id === sel.b) || BOTTOMS[0];
    const tc = T.colors[sel.tc] || T.colors[0], bc = B.colors[sel.bc] || B.colors[0];
    const o = { top: T.top, topC: T.over ? '#f4f4f0' : tc[0], bottom: B.bottom, bottomC: bc[0] };
    if (T.over) { o.over = tc[0]; o.overPlaid = '#1c1c22'; }
    if (T.print) o.print = tc[0] === '#2a2b30' ? '#d9d4c8' : '#2a2b30';
    return o;
  }
  function valid(sel) {
    if (!sel || typeof sel !== 'object') return false;
    const T = TOPS.find(x => x.id === sel.t), B = BOTTOMS.find(x => x.id === sel.b);
    return !!(T && B && T.colors[sel.tc] && B.colors[sel.bc]);
  }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (valid(s)) cur = s; } catch (e) { }
    Chars.setOutfit(outfitOf(cur));
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch (e) { } Chars.setOutfit(outfitOf(cur)); }

  /* ---------------- the cabinet ---------------- */
  function open() {
    return new Promise(done => {
      const sel = Object.assign({}, cur);
      let tab = 'top', raf = 0, view = 1, t0 = performance.now();
      const render = () => {
        const list = tab === 'top' ? TOPS : BOTTOMS, key = tab === 'top' ? 't' : 'b', ck = tab === 'top' ? 'tc' : 'bc';
        const item = list.find(x => x.id === sel[key]) || list[0];
        const html = `<h2>${U.esc(L(['APARADOR NI MIGS', "MIGS'S CABINET"]))}</h2>
          <div class="wd">
            <div class="wd-prev"><canvas width="420" height="640"></canvas>
              <div class="wd-turn"><button class="btn sm" data-view="1">${U.esc(L(['Harap', 'Front']))}</button><button class="btn sm" data-view="-1">${U.esc(L(['Likod', 'Back']))}</button></div></div>
            <div class="wd-side">
              <div class="wd-tabs"><button class="btn ${tab === 'top' ? 'on' : ''}" data-tab="top">${U.esc(L(['Pang-itaas', 'Tops']))}</button><button class="btn ${tab === 'bot' ? 'on' : ''}" data-tab="bot">${U.esc(L(['Pang-ibaba', 'Bottoms']))}</button></div>
              <div class="wd-list">${list.map(x => `<button class="btn wd-item ${x.id === sel[key] ? 'on' : ''}" data-item="${x.id}">${U.esc(L(x.name))}</button>`).join('')}</div>
              <div class="wd-cols">${item.colors.map((c, i) => `<button class="btn wd-col ${item.id === sel[key] && sel[ck] === i ? 'on' : ''}" data-col="${i}" title="${U.esc(L(c[1]))}"><i style="background:${c[0]}"></i>${U.esc(L(c[1]))}</button>`).join('')}</div>
              <p class="wd-note">${U.esc(L(item.note || ['', '']))}</p>
              <div class="btns"><button class="btn" data-ok="1">${U.esc(L(['Isuot', 'Wear this']))}</button><button class="btn" data-back="1">${U.esc(L(['Wag na', 'Never mind']))}</button></div>
            </div></div>`;
        const p = Panel.show(html, () => { cancelAnimationFrame(raf); done(false); });
        p.querySelector('.pn').classList.add('wide');
        const cv = p.querySelector('canvas'), c = cv.getContext('2d');
        const a = { look: null, x: 210, y: 612, s: .9, facing: 1, pose: 'stand', expr: 'neutral', phase: 1 };
        const loop = now => {
          const t = (now - t0) / 1000;
          a.look = Chars.previewLook(outfitOf(sel)); a.away = view < 0;
          Chars.update(a, 1 / 60);
          c.clearRect(0, 0, cv.width, cv.height);
          const g = c.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, '#3a3530'); g.addColorStop(1, '#1d1a17'); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
          c.fillStyle = 'rgba(255,220,170,.12)'; c.beginPath(); c.ellipse(210, 140, 220, 160, 0, 0, Math.PI * 2); c.fill();
          // mirror frame
          c.strokeStyle = '#8a6a44'; c.lineWidth = 10; c.strokeRect(30, 22, 360, 600);
          Chars.draw(c, a, t);
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        p.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { Sound.sfx('click'); cancelAnimationFrame(raf); tab = b.dataset.tab; render(); });
        p.querySelectorAll('[data-item]').forEach(b => b.onclick = () => { Sound.sfx('cabinet'); cancelAnimationFrame(raf); if (sel[key] !== b.dataset.item) { sel[key] = b.dataset.item; sel[ck] = 0; } render(); });
        p.querySelectorAll('[data-col]').forEach(b => b.onclick = () => { Sound.sfx('pop'); cancelAnimationFrame(raf); sel[key] = item.id; sel[ck] = +b.dataset.col; render(); });
        p.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { Sound.sfx('click'); view = +b.dataset.view; });
        p.querySelector('[data-ok]').onclick = () => { Sound.sfx('cabinet'); cur = Object.assign({}, sel); save(); cancelAnimationFrame(raf); const close = Panel.close; done(true); close(); };
        p.querySelector('[data-back]').onclick = () => { Sound.sfx('click'); Panel.close(); };
      };
      render();
    }).then(r => { return r; });
  }
  // a short line Migs thinks after changing, so the choice feels like his
  function comment() {
    const T = TOPS.find(x => x.id === cur.t) || TOPS[0];
    return T.note;
  }
  return { load, open, comment, get current() { return Object.assign({}, cur); }, TOPS, BOTTOMS };
})();
