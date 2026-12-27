# Afterglow Lens

[Play](https://winterlabs.srv1165436.hstgr.cloud/afterglow-lens/) · [Watch exhibition night](https://winterlabs.srv1165436.hstgr.cloud/afterglow-lens/watch.html) · [Weekly AI Game Jam #7](https://itch.io/jam/weekly-ai-game-jam-5)

Photograph three fireworks over the river. The amber bloom spreads into long, curved trails. The rose ring opens around an empty center. The mint willow hangs in the sky and falls. Catch one of each to print a three-frame strip.

## At the festival

Tap or drag to aim. Arrow keys nudge the finder. Hold Shift for a bigger step. Press Space or the white shutter to make an exposure. Focus on the color named in the lower corner. Center a large burst just as it opens to reach 100 points.

**Keep photo** accepts a score of 35 or better. Choose **Retake** for another exposure. There is no limit on attempts. The sky repeats every 7.2 seconds. **Save PNG** downloads your three actual square crops, their patterns and scores in a 2256 × 970 strip. A new roll clears the previous photographs from memory.

Moving particles and bright firework effects are present. Half-speed mode is in Help and starts enabled when reduced motion is requested. The speaker toggles the synthesized shutter sounds. The game uses a virtual finder and never requests a camera, microphone or login.

## How it works

- `exposure.js` lays out the timed bursts, maps pointer coordinates into the viewfinder, scores framing and timing, and keeps accepted shots in order.
- `festival.js` generates deterministic particle directions. Drag slows the initial velocity and gravity bends the trails. Sampling position from elapsed time lets the saved crop reproduce the shutter instant at higher resolution.
- `camera.js` controls the UI and Web Audio, freezes the sky for review and exports the photo strip with Canvas.

Run `python -m http.server 8090 --bind 127.0.0.1` in this directory and visit [the local festival](http://127.0.0.1:8090/). Run `node --test exposure.test.mjs` with Node.js 22 or later. In the Winter Labs collection, use `npm run build` and `python test/flows.py afterglow-lens` with Playwright Chromium installed.

To create an offline Windows edition, run `python tools-local/offline.py` from this directory with a new output name if needed. Extract the ZIP and double-click **Afterglow Lens.html** in a desktop browser. The bundle inlines the image, font, code and styles so the photo export works offline. The ZIP also includes instructions and the font license.

## Credits and AI tools

A new English-language game for the Fireworks theme, made December 27, 2026. At Ayush Ojha’s request, OpenAI Codex created the camera mechanic, scene simulation, scoring, sound effects, browser interface, offline package, tests, copy and film. OpenAI ImageGen supplied the concept and illustrated river background. The fireworks and finder are drawn live. Source Serif 4 from Fontsource is included under the SIL Open Font License.

The separate trailer uses [Motion Studio](https://github.com/sarupurisailalith/motion-studio) and the shared Winter Labs camera. All three photos come from the game renderer at exact peak times. The film lays out the resulting photos as prints. The shared browser test harness predates the jam. The game and trailer use synthetic sound effects with no music.
