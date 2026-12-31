// Draws the plane icons in icons/: browser tab, home screen and installed app, and the jets in web/jets.webp. preview.png is a finished picture, not drawn here.
// Run: node web/images.js  (needs Playwright and Chromium)
const { chromium } = require('playwright'), path = require('path');
const half = [[0,-1],[.06,-.8],[.12,-.5],[.2,-.18],[.78,.36],[.78,.54],[.2,.56],[.2,.64],[.46,.82],[.46,.96],[.12,.92],[0,.92]];
const pts = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => `${(32 + x * 27).toFixed(1)},${(33 + y * 27).toFixed(1)}`).join(' ');
// `round` rounds the tile. Phones round their own, so those get a full square. `fit` shrinks the plane inside it.
const icon = (size, round, fit) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64"><rect width="64" height="64" rx="${round}" fill="#18222b"/><g transform="translate(32 32) scale(${fit}) translate(-32 -32)"><polygon points="${pts}" fill="#d3f03f"/><ellipse cx="32" cy="19" rx="1.7" ry="5" fill="#18222b"/></g></svg>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const [name, size, round, fit] of [
    ['favicon', 64, 14, 1], ['apple-touch-icon', 180, 0, .84], ['icon-192', 192, 14, 1], ['icon-512', 512, 14, 1], ['maskable-512', 512, 0, .74],
  ]) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<style>*{margin:0}svg{display:block}</style>${icon(size, round, fit)}`);
    await p.screenshot({ path: path.join(__dirname, '../icons', name + '.png'), omitBackground: round > 0 });
  }
  const { width, height, svg } = require('./jets.js').sheet(200);
  await p.setViewportSize({ width, height }); await p.setContent(`<style>*{margin:0}svg{display:block}</style>${svg}`);
  const png = (await p.screenshot({ omitBackground: true })).toString('base64');
  const webp = await p.evaluate(async png => {
    const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode();
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0);
    return c.toDataURL('image/webp', .9).split(',')[1];
  }, png);
  require('fs').writeFileSync(path.join(__dirname, 'jets.webp'), Buffer.from(webp, 'base64'));
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
