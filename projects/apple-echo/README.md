# Apple Echo

Wake a sleepy orchard with a ripple of light. Each apple changes the two beside it.

## How to play

Light every apple. Tapping a tree toggles its apple and the two neighboring apples on the ring. A star marks an apple that is already lit. Each stage allows a fixed number of taps.

From stage 4 an owl sits on one tree. The apple under the owl never changes, and after each tap the owl flies to the tree you tapped, so the order of your taps matters. From stage 7 frosted trees cannot be tapped, though their apples still toggle when a neighbor is tapped. Stages 4 to 8 allow no spare taps.

Tap a tree in the picture, or use the on-screen buttons or their number keys. Undo (Z) takes back one tap. Restart (R) resets the current stage. A ★ marks a stage solved in the fewest possible taps, and any cleared stage can be replayed from the stage menu. Finish all eight stages for the dawn scene and choose Play again to start over. Best results are kept in this browser's local storage when it is available.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. In a second iteration, Anthropic's Claude Code added stages 4 to 8 with the owl and frost rules and their drawings, the tap feedback, stage menu, saved best results and end screen, and the search-based and extended browser tests for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.

Process — I started with a six-tree ring and reversible toggles, then generated solvable starting patterns by working backwards from a fully lit orchard. The test suite checks each solution and alternate choices. Stars and labels keep the state legible without color. The second iteration kept those three puzzles as they were, compared a few candidate twists by exhaustive search, and picked the owl and frost stages from every arrangement of dark apples, owl position and frosted trees, favoring ones with few shortest answers.

## Development

Made for [Greanapple Puzzle Jam](https://itch.io/jam/greanapple-puzzle-jam). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder; a breadth-first search there proves the fewest taps for every stage. The browser check in `test/flow_apple_echo.py` plays all eight stages by touch and keyboard and also covers losing, undo, restart, tapping the picture, saved results and replay.
