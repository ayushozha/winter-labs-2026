# Last Ferry

Get seven New Year crowds across the water before midnight. No party can be split.

## How to play

Fill the ferry exactly as the minute hand approaches midnight. Each button boards a whole party. Use each party once and leave nobody in a half-empty boat. Overfill the boat or run out of boarding calls and the stage is lost; the status line says by how much.

From stage 4 the crowds stop standing still. A party marked ▲ gains one person after every boarding call and a party marked ▼ loses one, so the order you board them in decides whether the seats come out even. The quay below the ferry shows who is still waiting.

Use the on-screen buttons or their number keys. Undo (or Z) takes back one decision. Restart resets the current stage. Every stage shows the fewest boarding calls that can fill the boat; match it for a star. Best results are remembered in this browser, and the numbered buttons replay any stage you have reached. Finish all seven stages for the midnight summary and choose Replay to begin again.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. Anthropic's Claude Code added stages 4 to 7 with their growing and shrinking crowds, the quay and finale drawings, the boarding log, stage buttons, saved best results, clearer loss messages and the added tests for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.



## Development

Made for [One Month - One Game #4](https://itch.io/jam/one-month-one-game-4). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder: the tests search every stage to prove it can be won and in how few calls, and check that the first three stages still draw exactly as before. The browser check in `test/flow_last_ferry.py` plays all seven stages and also covers touch, keyboard, undo, restart, both ways to lose, saved results after a reload, stage replay and the final Replay.
