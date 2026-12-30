# Snowguard

A snow giant is chasing the moon. Turn its strongest attacks into sparks for your lantern.

## How to play

Block a snowball to earn a spark. Strike for one damage or spend two sparks on a flare for four. An unblocked snowball takes one heart. Win before the final bell.

Use the on-screen buttons or their number keys. Undo takes back one decision. Restart resets the current stage. Finish all three stages for the final scene and choose Replay to begin again.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.



## Development

Made for [Winter Battle Jam](https://itch.io/jam/winter-battle-jam-2026). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder. The browser check in `test/flow_snowguard.py` also covers touch, keyboard, undo, restart and replay.
