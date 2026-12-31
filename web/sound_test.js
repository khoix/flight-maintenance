// Checks that a phone hears the game: one tap turns sound on, and it comes back after a call or a trip to another app.
// Run: ./build.sh && node web/sound_test.js  (needs Playwright and Chromium)
const { chromium, devices } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
  const ctx = await browser.newContext({ ...devices['iPhone 13'] }), p = await ctx.newPage();
  // Like an iPhone: sound may only start inside a finished tap or a key press, never when the finger lands.
  await p.addInitScript(() => {
    navigator.audioSession = { type: 'auto' };
    const Real = AudioContext, start = Real.prototype.resume;
    window.AudioContext = class extends Real { constructor(...a) { super(...a); window.heard = this; this.peak = 0; this.held = true; super.suspend(); }
      get state() { return this.held ? this.why || 'suspended' : super.state; }
      resume() { if (!['pointerup', 'touchend', 'click', 'keydown'].includes(window.event?.type)) return new Promise(() => {}); this.held = false; return start.call(this); }
      createOscillator() { this.peak++; return super.createOscillator(); } };
  });
  await p.goto('file://' + path.join(__dirname, '../index.html')); await p.waitForTimeout(600);
  const state = () => p.evaluate(() => [window.heard?.state, window.heard?.peak, navigator.audioSession.type]);
  await p.touchscreen.tap(195, 300); await p.waitForTimeout(400);  // Tap to Continue
  assert.equal((await state())[0], 'running', 'one tap turns sound on');
  assert.equal((await state())[2], 'playback', 'the silent switch does not mute it');
  await p.evaluate(() => { heard.held = true; heard.why = 'interrupted'; });
  await p.touchscreen.tap(195, 20); await p.waitForTimeout(300);
  assert.equal((await state())[0], 'running', 'sound comes back after an interruption');
  const before = (await state())[1];
  const { height } = p.viewportSize(); await p.touchscreen.tap(195, height * .55 + 60); await p.touchscreen.tap(85, height - 36); await p.waitForTimeout(500);
  assert((await state())[1] > before, 'taps make sounds');
  console.log('ok: phones hear it');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
