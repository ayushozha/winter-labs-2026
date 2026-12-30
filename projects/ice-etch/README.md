# Ice Etch

Every winter, the village marks its frozen pond with a trail of stars. Slide from bank to bank and light each star.

## How to play

Use WASD or the touch pad. Slide until you reach a bank. Collect every gold star in the allotted moves. Z takes back a slide. X resets the pond.

There are eight ponds. From the fourth, a snowdrift stops a slide one tile short. From the sixth, cracked ice holds while you stand on it or cross it, then breaks behind you, and sliding into that open water ends the attempt. The status line says what each slide did and why an attempt ended.

Use the touch D-pad or WASD. Undo takes back one decision. Restart resets the current stage. The header shows the fewest slides the pond can be lit in and your best so far, which this browser remembers. Finish all eight stages for the final scene and your results, and choose Play again to begin again.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. Anthropic's Claude Code later added stages four to eight with their snowdrift and cracked-ice rules and drawings, the fewest-slides tracking and saved best results, the end screen, the slide feedback and the tests that cover them, also for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.

The family tradition is star tracing on a frozen pond. The controller consists of WASD or a touch D-pad, with Z for undo and X for restart. Only menus use other inputs. Solo entrant Ayush Ojha.

## Development

Made for [Jamference 7: Winter Traditions](https://itch.io/jam/jamference-ai-game-jam-hack-7). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder; it searches every pond to prove that it can be won and in how few slides. The browser check in `test/flow_ice_etch.py` plays all eight ponds and also covers touch, keyboard, undo, restart, a fall through the ice, the end screen, replay and saved results.
