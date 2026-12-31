// Plays the built page the way a person does: plans, briefs, dispatches, runs fast, reloads and turns the phone.
// Run: ./build.sh && node web/play_test.js  (needs Playwright and Chromium; SHOTS=folder keeps pictures)
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const p = await ctx.newPage(), errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => m.type() === 'error' && !/net::|Failed to load/.test(m.text()) && errors.push(m.text()));
  const shot = n => process.env.SHOTS && p.screenshot({ path: path.join(process.env.SHOTS, n + '.png') });
  await p.goto('file://' + path.join(__dirname, '../index.html'));
  const wait = ms => p.waitForTimeout(ms), tap = async (x, y) => { await p.mouse.click(x, y); await wait(150); };
  const world = () => p.evaluate(() => { dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage['pro-super-save-1']); });
  const spot = t => [(t % 4 + .46) * 97.5, 112 + 622 * .275 + (Math.floor(t / 4) + .44) * 622 * .58 / 3];

  await wait(700); await tap(195, 400);                       // Click to Continue
  await tap(75, 507);                        // One week
  let w = await world(); assert.equal(w.days, 5); assert.equal(w.contract, 42);
  await tap(85, 764); w = await world();                      // Draft
  const lines = w.plan.reduce((n, d) => n + d.a + d.b + d.c, 0);
  assert(lines >= 48, 'the draft covers attrition: ' + lines);
  assert(w.books.length >= lines, 'every line has a tail: ' + w.books.length);
  await tap(290, 764); w = await world(); assert.equal(w.stage, 'Brief');
  await tap(290, 764); w = await world(); assert.equal(w.stage, 'Shift');

  // Give three jets to the expediters and check that crews roll.
  for (const l of w.lines.slice(0, 3)) { await tap(...spot(l.tail)); await wait(500); const v = await world(), n = v.jobs.filter(j => j.tail === l.tail).length, owes = v.dues.filter(d => d.tail === l.tail && !d.done).length; const sheet = Math.min(448, 280 + Math.max(n, 1.5) * 56 + owes * 54); await tap(90, 734 - sheet + 92); await p.keyboard.press('Escape'); await wait(300); }
  w = await world();
  assert.equal(w.tails.filter(t => t.flow).length, 3, 'three expediters out');
  assert(w.people.filter(q => q.job).length >= 3, 'crews are out');

  // Run fast until a jet flies or a line is lost, answering nothing: time passes and nothing breaks.
  await p.mouse.move(273, 764); await p.mouse.down(); await wait(700); await p.mouse.up();  // Hold for fast
  await wait(5300); await shot('busy');
  const later = await world(); assert(later.clock > w.clock + 10, 'the clock runs');
  await p.keyboard.press('s'); await wait(300); await shot('score'); await p.keyboard.press('s');

  // Reload: the shift comes back stopped at the same minute.
  await p.reload(); await wait(700); await tap(195, 400); await shot('resume'); await tap(195, 538); const back = await world();
  assert(Math.abs(back.clock - (await world()).clock) < .01, 'stopped after a reload'); assert(back.clock >= later.clock);
  await p.setViewportSize({ width: 844, height: 390 }); await wait(300); await shot('sideways');
  await p.setViewportSize({ width: 390, height: 800 }); await wait(300);

  // Frame time with everything on screen.
  await p.keyboard.press('Space');
  const ms = await p.evaluate(() => new Promise(done => { const t = []; let last = performance.now(); (function f(now) { t.push(now - last); last = now; t.length < 90 ? requestAnimationFrame(f) : done(t.sort((a, b) => a - b)[45]); })(last); }));
  console.log('median frame', ms.toFixed(1), 'ms; numbers per frame', await p.evaluate(() => document.querySelector('canvas').dataset.numbers));

  // A new month asks first, then really starts again.
  await tap(351, 764); await wait(150); await tap(195, 700); await shot('confirm'); await tap(290, 670); await wait(200); await shot('title');
  await tap(75, 507); w = await world(); assert.equal(w.stage, 'Plan', 'a new month'); assert.equal(w.day, 1); await shot('again');
  assert.deepEqual(errors, []);
  assert.equal(await p.evaluate(() => document.querySelector('canvas').dataset.error), undefined);
  console.log('ok: played the page');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
