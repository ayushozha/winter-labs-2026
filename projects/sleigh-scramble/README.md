# Sleigh Scramble

A runaway Christmas sleigh keeps flipping its cargo. Get the parcels back into delivery order.

## How to play

Every switch flips part of the sleigh. Reverse the first two, three or four parcels until they read 1 to 4. Keep an eye on your remaining flips.

From stage 4 the cargo is fragile: a flip also turns those parcels upside down, and a fourth switch, Turn 1, tips just the first parcel. Finish with every parcel in order and the right way up.

Use the on-screen buttons or their number keys. Undo (Z) takes back one flip. Restart (R) resets the current stage. Clear a stage in the fewest possible flips to earn its star; your best results are remembered in this browser. Finish all seven stages for the final scene and the delivery report, then pick a stage to replay it or choose Replay to begin again.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. Anthropic's Claude Code added the fragile-cargo stages 4 to 7 with the Turn 1 switch, the flip animation, loss explanations, progress bar, stars, saved best results and delivery report, and the added tests for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.



## Development

Made for [Megamitts' Christmas Chaos 2026](https://megamitts.itch.io/). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder; it searches every stage to prove it can be won and that its star count is the fewest flips possible. The browser check in `test/flow_sleigh_scramble.py` also covers touch, keyboard, undo, restart, a deliberate loss, the delivery report, stage replay, saved results and blocked storage.
