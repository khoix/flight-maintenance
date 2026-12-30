// Draws the plane icon and puts it inside web/page.html, for the browser tab and for link previews.
// Run: node web/images.js  (needs Playwright and Chromium)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const half = [[0,-1],[.06,-.8],[.12,-.5],[.2,-.18],[.78,.36],[.78,.54],[.2,.56],[.2,.64],[.46,.82],[.46,.96],[.12,.92],[0,.92]];
const pts = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => `${(32 + x * 27).toFixed(1)},${(33 + y * 27).toFixed(1)}`).join(' ');
const icon = size => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#18222b"/><polygon points="${pts}" fill="#d3f03f"/><ellipse cx="32" cy="19" rx="1.7" ry="5" fill="#18222b"/></svg>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 64, height: 64 } });
  const draw = async size => {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<style>*{margin:0}svg{display:block}</style>${icon(size)}`);
    return 'data:image/png;base64,' + (await p.screenshot({ omitBackground: true })).toString('base64');
  };
  const file = path.join(__dirname, 'page.html');
  let page = fs.readFileSync(file, 'utf8');
  for (const [tag, text] of [
    [/<link rel="icon"[^>]*>/, `<link rel="icon" type="image/png" sizes="64x64" href="${await draw(64)}">`],
    [/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${await draw(256)}">`],
  ]) {
    if (!tag.test(page)) throw new Error('page.html has nothing to replace for ' + tag);
    page = page.replace(tag, text);
  }
  fs.writeFileSync(file, page);
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
