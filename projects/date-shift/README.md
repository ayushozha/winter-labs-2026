# Date Shift

Plan your last working day in three months of the 2026 calendar. Weekends and blackouts change the route.

## How to play

Day skips weekends. Week moves forward seven calendar days. Reach the outlined date without landing on a crossed-out day. The current date is highlighted.

There are nine stages: January, February and December, each played three ways. From stage 4, ringed dates are errands: stop on each one, in date order, before the target. From stage 7, shaded dates are closed: Day skips them like a weekend, while Week may still land on one. Every stage gives you exactly the fewest moves that can solve it, and a missed appointment says what went wrong.

Use the on-screen buttons or their number keys. Undo (Z) takes back one decision. Restart (R) resets the current stage. Enter continues. A stage solved with no undo and no dead end counts as clean. Finish all nine stages for the planner that shows each result and choose Replay to begin again. Your best results are kept in this browser.

## Credits and AI disclosure

OpenAI Codex supplied the game logic, interface code and tests for Ayush Ojha. Stages 4 to 9 with their errand and closed-day rules, the move and loss explanations, slip counting with saved best results, the end planner and the added tests were written with Anthropic's Claude Code for Ayush Ojha. Calendar content is computed with JavaScript and typeset as HTML using system fonts. There are no art, music, sound or other media assets. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.



## Development

Made for [2026 Annual Jam](https://itch.io/jam/2026-jam). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder: a breadth-first search proves that every stage can be won and never in fewer moves than its budget. The browser check in `test/flow_date_shift.py` plays all nine stages and also covers touch, keyboard, focus, undo, restart, a dead end, the planner, replay and saved results.
