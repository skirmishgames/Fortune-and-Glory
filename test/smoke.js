/* Smoke test: node test/smoke.js [url]. Needs Playwright (npm i -D playwright). Serve the site first: python3 -m http.server 8765 */
const { chromium } = require('playwright');
(async () => {
  const url = process.argv[2] || 'http://localhost:8765/';
  const b = await chromium.launch(); const errors = [];
  for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    const pg = await b.newPage({ viewport: vp, acceptDownloads: true });
    pg.on('pageerror', e => errors.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await pg.goto(url); await pg.waitForFunction('window.FG_READY === true', null, { timeout: 30000 });
    for (const h of ['#/', '#/cards', '#/adventures', '#/community', '#/submit', '#/setup', '#/players', '#/reference', '#/guide', '#/faq', '#/tips', '#/about']) {
      await pg.evaluate(x => { location.hash = x; }, h); await pg.waitForTimeout(700);
      const txt = await pg.textContent('#view'); if (/Something went wrong/.test(txt)) errors.push('View failed: ' + h);
    }
    await pg.evaluate(() => { location.hash = '#/players?s=hero-nigel'; }); await pg.waitForTimeout(800);
    const pgc = await pg.evaluate(() => [document.querySelectorAll('.pg-card').length, [...document.querySelectorAll('.pg-nav a[data-s]')].filter(a => !document.getElementById('pg-' + a.dataset.s)).length, [...document.images].filter(i => i.complete && !i.naturalWidth).length]);
    if (pgc[0] !== 23 || pgc[1] || pgc[2]) errors.push('Players guide: cards ' + pgc[0] + ', dead links ' + pgc[1] + ', broken images ' + pgc[2]);
    await pg.evaluate(() => { location.hash = '#/'; }); await pg.waitForTimeout(800);
    const hero = await pg.evaluate(() => { const i = document.querySelector('.hero-art img'); return !!i && i.complete && i.naturalWidth > 0; }); if (!hero) errors.push('Home hero image missing or broken');
    const n = await pg.evaluate(() => FG.app.cards.length); if (n < 1) errors.push('No sample cards');
    for (const t of FG_TYPES) {
      const ok = await pg.evaluate(async (t) => { const c = FG.newCard(t); await FG.R.loadCard(c); for (const s of FG.R.sides(c).concat(['deckback'])) { const cv = FG.R.canvas(c, s, 60); if (!cv.width) return false; } return true; }, t);
      if (!ok) errors.push('Render failed: ' + t);
    }
    const pdf = await pg.evaluate(async () => { const doc = await FG.print.cards(FG.app.cards.slice(0, 4), { paper: 'letter', dpi: 100 }); return doc.output('arraybuffer').byteLength; });
    if (pdf < 10000) errors.push('Card PDF too small');
    const vpdf = await pg.evaluate(async () => { const cs = ['vileOrg', 'vileTactics', 'vileOutpost', 'vileZeppelin'].map(t => FG.newCard(t)); const doc = await FG.print.cards(cs, { paper: 'a4', dpi: 60 }); return doc.getNumberOfPages(); });
    if (vpdf !== 6) errors.push('Vile Organization PDF should have 6 pages, got ' + vpdf);
    const bk = await pg.evaluate(async () => { const a = FG.app.adventures[0]; const doc = await FG.print.booklet(a, FG.app.cards.filter(c => a.cardIds.includes(c.id)), { dpi: 80 }); return doc.getNumberOfPages(); });
    if (bk < 2) errors.push('Booklet has too few pages');
    const ref = await pg.evaluate(async () => { const d = await FG.ref.pdf(FG.ref.SHEETS.map(x => x.id)); return d.getNumberOfPages(); });
    if (ref !== 5) errors.push('Quick reference PDF should have 5 pages');
    await pg.close();
  }
  await b.close();
  if (errors.length) { console.error('FAIL\n' + errors.join('\n')); process.exit(1); }
  console.log('Smoke test passed');
})();
const FG_TYPES = ['danger', 'artifact', 'adventure', 'event', 'villainEvent', 'city', 'enemy', 'villain', 'gear', 'ally', 'common', 'mission', 'location', 'hero', 'vileOrg', 'vileTactics', 'vileOutpost', 'vileZeppelin'];
