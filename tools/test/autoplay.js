// Automated playthrough: node tools/test/autoplay.js [startChapter] [outDir]
// Serves the game folder, plays through with a simple bot, records console errors
// and screenshots each new location. Exit code 1 if any page error occurred.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const START = process.argv[2] || 'boot';
const OUT = process.argv[3] || path.join(ROOT, 'tools/test/shots');
const FAST = !process.env.SLOW;
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0);
(async () => {
  const port = srv.address().port;
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(`http://localhost:${port}/index.html`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, '00_boot.png') });
  await page.click('#boot [data-l="' + (process.env.LANG_EN ? 'en' : 'fil') + '"]');
  await page.waitForTimeout(4000);
  await page.screenshot({ path: path.join(OUT, '01_intro.png') });
  if (START === 'boot') {
    await page.keyboard.press('Escape');      // skip intro
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(OUT, '02_menu.png') });
    await page.keyboard.press('Enter');       // New Game (first item when no save)
  } else {
    await page.evaluate(s => { Game.play(s, true); }, START);
  }
  // the bot
  await page.evaluate((fast) => {
    window.__bot = { log: [], scenes: [] };
    let lastScene = null, raceKey = null;
    setInterval(() => {
      try {
        if (fast) G.skip = true;
        const sc = G.scene && (G.scene.name + ':' + JSON.stringify(G.sceneOpts && (G.sceneOpts.era || G.sceneOpts.time || '')));
        if (sc !== lastScene) { lastScene = sc; window.__bot.scenes.push({ sc, id: G.sceneId, t: performance.now() }); }
        if (G.mode === 'credits') return;
        if (Race && Race.active) {
          const k = Math.random() < .5 ? 'ArrowLeft' : 'ArrowRight';
          window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
          window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
          return;
        }
        if (document.getElementById('rhythm').classList.contains('on')) { window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' })); return; }
        const pn = document.getElementById('panel');
        if (pn && pn.classList.contains('on') && G.mode === 'game') { const b = pn.querySelector('[data-shoot],[data-ok]'); if (b) b.click(); return; }
        if (G.choice) { if (performance.now() - G.choice.born > 400) G.choice.pick(0); return; }
        const pm = Phone.mode;
        if (pm === 'home') { Phone.key({ key: 'Enter' }); return; }
        if (pm === 'feed') { if (!window.__fs || performance.now() - window.__fs > 350) { window.__fs = performance.now(); Phone.key({ key: 'ArrowDown' }); Phone.key({ key: ' ' }); } return; }
        if (pm === 'type') { for (let i = 0; i < 6; i++) Phone.key({ key: 'x' }); Phone.key({ key: 'Enter' }); return; }
        if (G.explore) {
          const X = G.explore; if (X.busy) { E.advance(); return; }
          if (!X.target) {
            const hs = X.hotspots.filter(h => !h.enabled || h.enabled());
            const goal = hs.find(h => h.goal && h.goal()) || hs[hs.length - 1];
            if (goal) X.target = goal;
          }
          return;
        }
        E.advance();
      } catch (e) { window.__bot.log.push(String(e)); }
    }, fast ? 60 : 400);
  }, FAST);
  let shotN = 3, seen = 0;
  const t0 = Date.now(), LIMIT = (+process.env.LIMIT || 900) * 1000;
  while (Date.now() - t0 < LIMIT) {
    await page.waitForTimeout(1500);
    const st = await page.evaluate(() => ({ mode: G.mode, id: G.sceneId, scenes: window.__bot.scenes, log: window.__bot.log, phone: Phone.mode, adv: !!G.adv, typing: !!G.typing, timers: G.timers.length, tweens: G.tweens.length, ex: !!G.explore, race: Race.active, rs: Race.state && (Race.state.phase + ' ' + Math.round(Race.state.pos) + ' ' + Math.round(Race.state.speed) + ' ' + Race.state.paused), th: document.querySelector('#thought .th-text').textContent.slice(0, 50), dl: document.querySelector('#dialogue .dl-text').textContent.slice(0, 50) }));
    if (process.env.VERBOSE) console.log(JSON.stringify(Object.assign({}, st, { scenes: st.scenes.length })));
    while (seen < st.scenes.length) {
      const s = st.scenes[seen++];
      await page.waitForTimeout(900);
      const name = String(shotN++).padStart(2, '0') + '_' + (s.id || 'x') + '_' + s.sc.replace(/[^a-z0-9]+/gi, '_') + '.png';
      await page.screenshot({ path: path.join(OUT, name) });
    }
    if (st.mode === 'credits') { await page.waitForTimeout(2000); await page.screenshot({ path: path.join(OUT, '99_credits.png') }); break; }
  }
  const final = await page.evaluate(() => ({ mode: G.mode, id: G.sceneId, log: window.__bot.log, scenes: window.__bot.scenes.map(s => s.id + ' ' + s.sc + ' @' + Math.round(s.t / 1000)) }));
  console.log(JSON.stringify(final, null, 1));
  console.log('ERRORS', errors.length); errors.slice(0, 30).forEach(e => console.log(' ', e));
  console.log('elapsed', Math.round((Date.now() - t0) / 1000) + 's');
  await browser.close(); srv.close();
  process.exit(errors.length || final.mode !== 'credits' ? 1 : 0);
})();
