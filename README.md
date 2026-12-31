# Pro Super

**A symphony of small miracles, every day.**

A browser game about aircraft maintenance. You are the Lead Production Superintendent of a fictional
12-jet F-16 squadron. Plan the month, run the flightline, make every takeoff and meet the sortie contract.

Play it at <https://khoix.github.io/flight-maintenance/>. On a phone, use **Add to Home Screen** to install it. After
the first visit it also works offline. Nothing is loaded from other sites. [`index.html`](index.html) still plays on
its own if you download it, without the game's fonts and music.

> This is a game, not training or official guidance. Do not add real aircraft, personnel or maintenance data.

## How to play

1. **Plan the month.** Choose 1, 2 or 4 weeks (42, 84 or 168 sorties). The game works out how many lines to
   schedule from the contract and attrition. Set the turn pattern, spares and scheduled maintenance for each
   day, put tails on lines and spares in the weekly grid (it shows how each jet is set up now), or tap **Draft It for Me**.
2. **Brief the day.** Check the weather, the overnight notes and which jet has which line. If a scheduled jet is
   down, the game suggests a replacement and you choose.
3. **Run the shift.** Tap a jet and send crews to its jobs: preflight, LOX and fluids, fuel, load, JOAP, ER,
   launch, recovery, repairs and scheduled maintenance. Tap a job to pick the crew yourself by AFSC, skill
   level, experience, certifications and fatigue. Up to three expediters can run the standard jobs for you.
4. **Answer the radio.** Crews call for more hands, gear, a Red X inspector, an engine run or parts. They, and
   their gear, stay tied up until you answer.
5. **Work ahead.** Jets that are not flying can be reconfigured for a later day, have delayed discrepancies fixed,
   or do scheduled maintenance early. The weekly schedule is in the menu during the shift.
6. **Turn it over.** Tell night shift which jets to fix first.

Watch for Code 3 breaks, in-flight emergencies, Red Balls, lost tools, broken carts, appointments and
lightning within 5. A takeoff more than 14 minutes late counts against you, and at 30 minutes the line is lost.
If the launch had started it is a ground abort, otherwise it is an MND. Both count against FSE.

The planning screens have a fast track and the shift a slow one, which drops to 25% while the menu, schedule, score, radio or
people are up, or the clock is stopped. The clock stops while the menu is up. The menu's **Sound** panel has a
volume and a mute for master, music and effects, remembered on the device. The **Score** view
shows the day as sheet music, with a stave for each jet and a flag for each takeoff.

Swipe the takeoffs along the top to see later ones, or use the arrows beside them.

Tap the speed button to start or stop the clock. Hold it to run fast.

| Key | Does |
| --- | --- |
| Space | Starts or stops the clock. Hold for fast |
| S | Shows the score |
| C | Opens the radio |
| R | Shows people and gear |
| Arrows | Scroll |
| Escape | Closes a panel |

The opening screen loads the music in the background, and your first tap starts it. The game never waits for it.
The main menu comes next, with **Resume** if you have a month under way.

The month saves itself in the browser you play in. It does not follow you to another browser or device.

## Rules of Engagement

The game is based on public guidance such as DAFI 21-101, TO 00-20-1, TO 00-25-172 and DAFMAN 91-203, simplified
for play. The source PDFs were not opened while building it, and the rules were taken from passages quoted in
search results. [docs/REFERENCES.md](docs/REFERENCES.md) lists each rule, its source, and what was invented.

## Build and test

The rules, interface and animation are written in [Blood](https://github.com/anomalyco/blood) and compiled
to WebAssembly. Building needs Blood (written with 0.0.28) and Python 3. The browser scripts need Node.js,
Playwright and Chromium.

```sh
./build.sh                    # rebuilds index.html
blood test --skip-tag slow    # rules and interface
blood test --tag slow         # whole months played by a simulated player
node web/play_test.js         # plays index.html in a browser
node web/pwa_test.js          # checks installing, offline play and the link preview
node web/sound_test.js        # checks that phones can hear it
node web/music_test.js        # checks both tracks, when the volume drops and the loop joins
node web/images.js            # redraws the plane icons in icons/ and the jets in web/jets.webp
```

Change the `.blood` files or `web/page.html`, then rebuild. Do not edit `index.html` by hand.

| File | Holds |
| --- | --- |
| `model.blood` | Jets, people, gear, jobs, and which jobs may overlap |
| `plan.blood` | The month: attrition, turn patterns, scheduled maintenance |
| `week.blood`, `week_view.blood` | The weekly schedule by tail, setting jets up for later days, pulling maintenance forward |
| `day.blood` | The shift: crews, radio calls, launches, landings, breaks, nights |
| `save.blood` | Saving, and the checks a save must pass |
| `sound.blood` | The sound panel and its settings |
| `scene.blood`, `hud.blood`, `view.blood`, `pen.blood` | Flightline, panels, input and music, drawing commands |
| `bridge.blood`, `web/page.html` | The browser side: painting, sound synthesis and storage |
| `manifest.webmanifest`, `sw.js`, `icons/`, `fonts/` | Installing it as an app and playing offline |
| `music/` | Two loops made with Suno. Give a new track a new file name, or installed copies keep the old one |
| `web/jets.js`, `web/jets.webp` | The jets: the drawing, and the sprite sheet the build puts in the page |
| `preview.png` | The picture for link previews. If the site moves, change its address in `web/page.html` |
| `rules_tests.blood`, `week_tests.blood`, `sound_tests.blood`, `view_tests.blood`, `bot_tests.blood` | Tests |
