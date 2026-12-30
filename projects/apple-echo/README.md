# Apple Echo

Wake a sleepy orchard with a ripple of light. Each apple changes the two beside it.

## How to play

Light every apple. Tapping a tree toggles its apple and the two neighboring apples on the ring. A star marks an apple that is already lit.

Use the on-screen buttons or their number keys. Undo takes back one decision. Restart resets the current stage. Finish all three stages for the final scene and choose Replay to begin again.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.

Process — I started with a six-tree ring and reversible toggles, then generated solvable starting patterns by working backwards from a fully lit orchard. The test suite checks each solution and alternate choices. Stars and labels keep the state legible without color.

## Development

Made for [Greanapple Puzzle Jam](https://itch.io/jam/greanapple-puzzle-jam). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder. The browser check in `test/flow_apple_echo.py` also covers touch, keyboard, undo, restart and replay.
