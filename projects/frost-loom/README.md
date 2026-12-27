# Frost Loom

[Play the puzzle](https://winterlabs.srv1165436.hstgr.cloud/frost-loom/) · [Watch the 32-second trailer](https://winterlabs.srv1165436.hstgr.cloud/frost-loom/watch.html) · [Jam page](https://itch.io/jam/dtj36-33)

Frost has started growing on a mountain lake. Three tips of ice can still move. Extend the tips until each amber shard turns into a little blue star.

Frost Loom is an untimed, eight-pane browser puzzle created during [Devs That Jam 36-hour Challenge #33](https://itch.io/jam/dtj36-33) for the theme **Frost** on December 27, 2026.

## Play

1. Choose a branch length. Each small number in the lower corner shows how many branches of that length remain.
2. Choose a glowing point to grow in a straight line. To grow from one particular tip, select its small ring first. Select that tip again to undo the selection.
3. Frost captures the crystals underneath the entire new branch, including any intermediate points. Ice cannot pass through itself or leave the pane.
4. Every amber shard must turn blue. Open the pane number to change puzzles. Restart and Undo have no penalty. Hint checks whether the current shape can be completed and illuminates one possible step.

Try a length of two from the right-facing tip on First light. Growing diagonally up and right can catch two crystals at once.

The keyboard shortcuts are 1–3 to choose a length, arrows to move focus among points, Enter or Space to grow, Z to undo, R to restart and H for a hint. Tab reaches all controls. Sound can be disabled. The game observes reduced motion preferences and saves the set of completed panes and sound setting in local storage when available. In-progress moves last only in the current tab. There is no account, leaderboard or remote game service.

## Logic and tests

Each pane has 37 axial points within a radius of three. The three initial icy branches have separate moving tips. A move replaces one tip, spends one branch and adds the cells of a straight run to the occupied set. If several tips could end at the same destination, the preview prefers the path collecting more crystals, then the first tip. Pin a tip to override that choice.

The hint search explores all legal continuations. A flood from the live tips rejects crystals that cannot be reached even with unrestricted turning. The search caches equivalent positions by remaining amber, occupied points, tip positions and available lengths. It is exact on these boards and makes no shortest-route claim. Move history retains earlier positions for Undo.

Serve this directory with `python -m http.server 8090 --bind 127.0.0.1` and visit [the local game](http://127.0.0.1:8090/). The runtime uses native Canvas and Web Audio. With Node.js 22 or newer, run `node --test ice.test.mjs` here. From the repository root, run `npm run build` and `python test/flows.py frost-loom` with Playwright Chromium installed.

The tests check the lattice, budget limits, intermediate crystals, occupied cells, choosing a tip, recovering from a dead end, completing every board and following valid hints after any first move. Desktop and mobile flows exercise the controls, a stuck state, undo, hints, first-pane completion, pane selection and progress restoration.

## Credits and AI disclosure

Ayush Ojha commissioned this game through OpenAI Codex. Codex designed and implemented the puzzles, exact solver, keyboard and touch controls, renderer, browser sound effects, tests, text and trailer. OpenAI ImageGen created the layout concept, illustrated lake, crystal sheet and frost sprig for this entry. The new game code and art were made during the jam. No previous game or pre-existing game levels were used.

The pre-existing assets are Source Serif 4 and Outfit from Fontsource under the included SIL Open Font Licenses. The browser checks and publishing workflow use Winter Labs tools. The trailer uses [Motion Studio](https://github.com/sarupurisailalith/motion-studio), its synthesized sound effects, shared Winter Labs camera helpers, the live game renderer and real captures of the length controls. The film contains sound effects only. No external music, voices or sample pack are included.
