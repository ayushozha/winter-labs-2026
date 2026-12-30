# Hushwood

Something is counting the lights in your Christmas cabin. You have three nights to keep it outside.

## How to play

Lock the window where the visitor hides. It moves one window each bell and turns back at the walls. Watch the footprints, then predict where it will go. A wrong lock lets it in.

Use the on-screen buttons or their number keys. Undo takes back one decision. Restart resets the current stage. Finish all three stages for the final scene and choose Replay to begin again.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.

Content note — A shadow outside the window and mild implied danger. No gore or jump scares.

## Development

Made for [NIGHTMARE CHRISTMAS HOLIDAYS](https://itch.io/jam/nightmare-holidays). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder. The browser check in `test/flow_hushwood.py` also covers touch, keyboard, undo, restart and replay.
