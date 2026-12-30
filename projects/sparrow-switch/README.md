# Sparrow Switch

Take a tiny sparrow across a row of windblown branches without missing breakfast.

## How to play

Reach the nest on branch 9. Pick up every gold seed and skip the thorny branches. Hop one branch, skip two or soar three before your wings tire.

From stage 4, some branches carry a weathervane. Landing on one switches the wind. In a tailwind every jump goes one branch further (hop 2, skip 3, soar 4), which is the only way over three thorns in a row, and landing on another weathervane calms the air again. A flight ends if you land on a thorn, fly past a seed, reach the nest without every seed, run out of jumps or cannot land exactly on the nest. The status line says which.

Use the on-screen buttons or their number keys. Undo (Z) takes back one decision. Restart (R) resets the current stage. Each of the eight stages shows the fewest jumps possible: match it for a ★, while a slower clear earns a ✓. Your best results and the stage you reached are kept in this browser's local storage when it is available. Finish all eight stages for the dusk scene and choose Play again to begin again.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. Stages 4 to 8 with their weathervane and tailwind rule, drawings and hints, the hop animation, the progress, star and end-screen display, the saved best results and the added tests were added with Anthropic's Claude Code for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.



## Development

Made for [Ultimate AI-Powered Game Jam #10](https://itch.io/jam/ultimate-ai-powered-game-jam-10). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder: the tests search every stage for its shortest solution. The browser check in `test/flow_sparrow_switch.py` also covers touch, keyboard, undo, restart, a failed flight, results kept across a reload, blocked storage and replay.
