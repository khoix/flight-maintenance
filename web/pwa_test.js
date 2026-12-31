// Checks that the site installs, plays offline, picks up new versions and has a real link preview picture.
// Run: ./build.sh && node web/pwa_test.js  (needs Playwright and Chromium)
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), base = '/flight-maintenance/';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
let extra = '';
const server = http.createServer((q, r) => {
  const name = decodeURIComponent(q.url.split('?')[0]).slice(base.length) || 'index.html', file = path.join(root, name);
  if (!q.url.startsWith(base) || !file.startsWith(root) || !fs.existsSync(file)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(file)] || 'text/plain' });
  r.end(name === 'index.html' ? fs.readFileSync(file) + extra : fs.readFileSync(file));
});
const size = f => { const b = fs.readFileSync(path.join(root, f)); return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20); };
(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const url = `http://127.0.0.1:${server.address().port}${base}`;
  const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const p = await ctx.newPage(), errors = [], outside = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('request', q => !q.url().startsWith(url) && !q.url().startsWith('data:') && outside.push(q.url()));
  await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready);
  assert.deepEqual(outside, [], 'nothing comes from other sites');

  const head = await p.evaluate(() => ({ image: document.querySelector('[property="og:image"]').content, apple: document.querySelector('[rel="apple-touch-icon"]').getAttribute('href') }));
  assert(head.image.startsWith('https://') && head.image.endsWith('/preview.png')); assert.equal(size('preview.png'), '1200x630'); assert.equal(size(head.apple), '180x180');
  const cdp = await ctx.newCDPSession(p), man = await cdp.send('Page.getAppManifest');
  assert.deepEqual(man.errors, []);
  for (const i of JSON.parse(man.data).icons) assert.equal(size(i.src), i.sizes);
  const install = await cdp.send('Page.getInstallabilityErrors');
  assert.deepEqual(install.installabilityErrors.filter(e => e.errorId !== 'in-incognito'), [], 'installable');

  // A new version shows on the next visit.
  extra = '<i id="newer"></i>'; await p.reload(); assert(await p.$('#newer'), 'online shows the newest version');

  // Offline: the server is gone, the game and its fonts are not.
  server.closeAllConnections(); server.close(); await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(700);
  for (const [x, y] of [[195, 400], [75, 507], [85, 764]]) { await p.mouse.click(x, y); await p.waitForTimeout(200); }  // Continue, One Week, Draft It for Me
  const books = await p.evaluate(() => { dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage['pro-super-save-1']).books.length; });
  assert(books > 0, 'plays offline');
  assert(await p.evaluate(async () => (await document.fonts.load('700 16px Barlow')).length && (await document.fonts.load('400 16px "Black Ops One"')).length), 'fonts offline');
  for (const f of ['music/shift.mp3', 'music/calm.mp3']) assert(await p.evaluate(async f => (await (await fetch(f)).arrayBuffer()).byteLength > 1e6, f), 'music offline');
  assert.deepEqual(errors, []);
  if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, 'offline.png') });
  console.log('ok: installs, updates and plays offline');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
