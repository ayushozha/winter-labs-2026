# Date Shift

Plan your last working day in three months of the 2026 calendar. Weekends and blackouts change the route.

## How to play

Day skips weekends. Week moves forward seven calendar days. Reach the outlined date without landing on a crossed-out day. The current date is highlighted.

Use the on-screen buttons or their number keys. Undo takes back one decision. Restart resets the current stage. Finish all three stages for the final scene and choose Replay to begin again.

## Credits and AI disclosure

OpenAI Codex supplied the game logic, interface code and tests for Ayush Ojha. Calendar content is computed with JavaScript and typeset as HTML using system fonts. There are no art, music, sound or other media assets. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.



## Development

Made for [2026 Annual Jam](https://itch.io/jam/2026-jam). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder. The browser check in `test/flow_date_shift.py` also covers touch, keyboard, undo, restart and replay.
