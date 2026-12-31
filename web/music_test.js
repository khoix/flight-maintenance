// Listens to the page: each track starts, menus turn it down to 25%, the loop has no gap, and hiding the game stops it.
// Run: ./build.sh && node web/music_test.js  (needs Playwright and Chromium)
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
let hold = false;
const server = http.createServer((q, r) => { if (hold && q.url.endsWith('.mp3')) return; const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const url = `http://127.0.0.1:${server.address().port}/`, browser = await chromium.launch(), p = await browser.newPage({ viewport: { width: 390, height: 800 } }), errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => { const Real = AudioContext; window.AudioContext = class extends Real { constructor() { super(); window.ctx = this; window.gains = []; window.loops = []; }
    createGain() { const g = super.createGain(); gains.push(g); window.effectsOut ||= () => gains[0]; return g; } createBufferSource() { const s = super.createBufferSource(); loops.push(s); return s; } }; });
  await p.goto(url); await p.waitForTimeout(500);
  const tap = async (x, y) => { await p.mouse.click(x, y); await p.waitForTimeout(250); };
  // The music's own gain: the one fed by the latest long loop.
  const now = () => p.evaluate(() => { const l = loops.filter(s => s.buffer?.duration > 30).pop(); return { length: l && l.loopEnd - l.loopStart, count: loops.filter(s => s.buffer?.duration > 30).length, gain: Math.max(0, ...gains.filter(g => g.gain.value > .05 && g.gain.value < .5).map(g => g.gain.value)), state: ctx.state }; });
  // Both files load before anybody taps, nothing plays yet, and the tap that opens the game starts the music.
  await p.waitForTimeout(1500);
  const asked = await p.evaluate(() => [performance.getEntriesByType('resource').filter(r => r.name.endsWith('.mp3')).length, typeof window.ctx]);
  assert.deepEqual(asked, [2, 'undefined'], 'loaded ahead, silent until a tap');
  await tap(195, 400); await p.waitForTimeout(300); assert.equal((await now()).count, 1, 'the first tap starts it at once');
  assert.equal(await p.evaluate(() => { dispatchEvent(new Event('pagehide')); return localStorage['pro-super-save-1']; }), '', 'no month is saved before one is chosen');
  await tap(75, 507); await p.waitForTimeout(2500);
  let m = await now(); assert(Math.abs(m.length - 56.824) < .001, 'the fast track while planning'); assert(Math.abs(m.gain - .45) < .02, 'full volume: ' + m.gain);
  await tap(85, 764); await tap(290, 764); await tap(290, 764); await p.waitForTimeout(3000);
  m = await now(); assert.equal(m.count, 2); assert(Math.abs(m.length - 59.382) < .001, 'the slow track for the shift'); assert(Math.abs(m.gain - .45) < .02);
  await tap(351, 764); await p.waitForTimeout(1200); m = await now(); assert(Math.abs(m.gain - .1125) < .01, '25% under the menu: ' + m.gain);
  await p.keyboard.press('Escape'); await p.waitForTimeout(1200); m = await now(); assert(Math.abs(m.gain - .45) < .02, 'back up again: ' + m.gain);
  for (const key of ['c', 'r', 's']) {  // Radio, people, score
    await p.keyboard.press(key); await p.waitForTimeout(900); m = await now(); assert(Math.abs(m.gain - .1125) < .01, '25% for ' + key + ': ' + m.gain);
    await p.keyboard.press(key === 's' ? 's' : 'Escape'); await p.waitForTimeout(900); m = await now(); assert(Math.abs(m.gain - .45) < .02, 'back up after ' + key + ': ' + m.gain);
  }
  // The sound panel: drag the music to half, mute the effects, and find both as they were after a reload.
  const kept = () => p.evaluate(() => localStorage['pro-super-sound-1']);
  await tap(351, 764); await tap(195, 500);  // Menu, Sound
  await p.mouse.move(258, 613); await p.mouse.down(); await p.mouse.move(146, 613, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(900);
  assert.equal(await kept(), '100,50,100,0'); m = await now(); assert(Math.abs(m.gain - .1125) < .01, 'half volume: ' + m.gain);
  await tap(330, 690); await p.waitForTimeout(400); assert.equal(await kept(), '100,50,100,4');
  if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, 'sound.png') });
  assert(await p.evaluate(() => effectsOut().gain.value) < .001, 'effects are muted');
  // The join: no silence there, and no jump bigger than the music makes by itself.
  const joins = await p.evaluate(async () => { const out = []; for (const s of loops.filter(s => s.buffer?.duration > 30)) {
    const rate = s.buffer.sampleRate, len = s.loopEnd - s.loopStart, off = new OfflineAudioContext(1, rate * 4, rate), q = off.createBufferSource();
    q.buffer = s.buffer; q.loop = true; q.loopStart = s.loopStart; q.loopEnd = s.loopEnd; q.connect(off.destination); q.start(0, s.loopEnd - 2);
    const d = (await off.startRendering()).getChannelData(0), at = 2 * rate, jump = (a, b) => { let m = 0; for (let i = a; i < b; i++) m = Math.max(m, Math.abs(d[i] - d[i - 1])); return m; };
    let quiet = 9; for (let i = at - rate / 5; i < at + rate / 5; i += rate / 50) { let e = 0; for (let k = 0; k < rate / 50; k++) e += d[Math.floor(i) + k] ** 2; quiet = Math.min(quiet, Math.sqrt(e / (rate / 50))); }
    out.push({ len, jump: jump(at - 50, at + 50), usual: jump(1, d.length), quiet }); } return out; });
  for (const j of joins) { assert(j.jump <= j.usual * .9, 'a click at the join'); assert(j.quiet > .005, 'a gap at the join'); }
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(300);
  assert.equal((await now()).state, 'suspended', 'quiet in the background');
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(300);
  assert.equal((await now()).state, 'running'); assert.deepEqual(errors, []);
  await p.reload(); await p.waitForTimeout(600); assert.equal(await kept(), '100,50,100,4', 'remembered');
  console.log('ok: music plays', JSON.stringify(joins));
  await browser.close(); server.closeAllConnections(); server.close();
})().catch(e => { console.error(e.message); process.exit(1); });
