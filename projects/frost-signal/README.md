# Spout Scout

A little white hare in a red hat has a job to do. Twelve beacons stand on the ice, and the only way across the bay is a ride on a whale’s water jet.

A game for the [Duomika Holiday & New Year AI Game Jam](https://duomika.com/jam). The original brief was **Winter Spark & Instant Joy**. The jam build runs from a single HTML file without making a network request.

## Crossing the bay

Hold anywhere on the water or press and hold Space. Follow the dotted arc and release when its landing dot meets the gold stripe. The aim sweeps back if you wait too long. At the fourth beacon the ice starts moving. Aim for the small prediction line below the floe. The line shows where it will be when the hare touches down.

Each beacon earns 100 points. The middle 38% of the target counts as a bullseye. Every consecutive bullseye adds another 50 bonus points per landing, up to a bonus of 250. Three in a row replace one lost heart. The maximum score is 3,700. A splash costs one heart, leaves the same crossing open and clears your streak. Light all twelve beacons or use all three hearts to finish. Each replay changes the route beyond the first crossing.

Open the pause menu or press P or Escape for a slower game, two-tap aiming, a new route or a break. The two-tap setting lets you aim and launch without holding a finger down. Reduced motion preferences start the game at 70% speed and suppress decorative motion. Buttons, score text and the landing cue work with sound muted. Aim timing and spatial feedback still rely on vision.

## Local play and tests

Open `index.html` directly or serve this folder through any static server. No build, account or dependency is required for play. The only stored value is a local best score, when browser storage is available. Progress stays in the current tab.

```sh
node --test projects/frost-signal/bay.test.mjs
npm run build
python test/flows.py frost-signal
```

The campaign browser checks use Chromium via Playwright. The game model tests simulate every landing across 200 routes, scoring boundaries, retries, interrupted holds and a full loss. The trajectory in the preview and the airborne character both use the same arc function. The current speed, landing tolerance and the predicted position of each drifting beacon are computed from the route and simulation time.

## Credits

OpenAI Codex generated the original game concept, code, Canvas artwork, effects, tests, copy and film composition for Ayush Ojha. The hare, whale, beacon, landscape and all animation are drawn in code. The game uses short synthesized Web Audio effects. The [motion brief](../../motion/frost-signal/brief.md) describes the separate Motion Studio film. There are no external libraries, ad networks, analytics, photos, uploaded player data or third-party game assets in the standalone game.
