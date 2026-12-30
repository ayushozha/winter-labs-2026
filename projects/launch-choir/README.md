# Launch Choir

Three rockets share a launch button. Get their separate countdowns to hit zero on the very same beat.

## How to play

Hold one rocket steady each beat. Both other counters drop by one. If any counter goes below zero, the launch is scrubbed. Use the exact number of beats shown.

Use the on-screen buttons or their number keys. Undo takes back one decision. Restart resets the current stage. Finish all three stages for the final scene and choose Replay to begin again.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.



## Development

Made for [Week Week Jam #4](https://itch.io/jam/week-week-jam-4). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder. The browser check in `test/flow_launch_choir.py` also covers touch, keyboard, undo, restart and replay.
