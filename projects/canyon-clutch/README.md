# Canyon Clutch

Drive a three-speed rally car through the red canyon. Slow for switchbacks and build enough speed to cross the broken bridge.

## How to play

Each stretch lasts one turn. Shift up or down by one gear, or coast. Your gear earns that many miles. Match the road sign’s gear range and reach the mileage goal before the finish.

Use the on-screen buttons or their number keys. Undo takes back one decision. Restart resets the current stage. Finish all three stages for the final scene and choose Replay to begin again.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.

Single-player HTML5 game for desktop and mobile browsers. Number keys 1, 2 and 3 shift down, coast and shift up. No installation required. Original game code, car, scenery, track design and branding. The game includes no third-party art, fonts or sound files. Bundle distribution is subject to separate creator approval.

## Development

Made for [Kart for a Cause](https://itch.io/jam/kart-for-a-cause). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder. The browser check in `test/flow_canyon_clutch.py` also covers touch, keyboard, undo, restart and replay.
