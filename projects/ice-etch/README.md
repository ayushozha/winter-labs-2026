# Ice Etch

Every winter, the village marks its frozen pond with a trail of stars. Slide from bank to bank and light each star.

## How to play

Use WASD or the touch pad. Slide until you reach a bank. Collect every gold star in the allotted moves. Z takes back a slide. X resets the pond.

Use the touch D-pad or WASD. Undo takes back one decision. Restart resets the current stage. Finish all three stages for the final scene and choose Replay to begin again.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.

The family tradition is star tracing on a frozen pond. The controller consists of WASD or a touch D-pad, with Z for undo and X for restart. Only menus use other inputs. Solo entrant Ayush Ojha.

## Development

Made for [Jamference 7: Winter Traditions](https://itch.io/jam/jamference-ai-game-jam-hack-7). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder. The browser check in `test/flow_ice_etch.py` also covers touch, keyboard, undo, restart and replay.
