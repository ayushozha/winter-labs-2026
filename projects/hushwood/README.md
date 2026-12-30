# Hushwood

Something is counting the lights in your Christmas cabin. You have seven nights to keep it outside.

## How to play

Lock the window where the visitor hides. It moves one window each bell and turns back at the walls. Watch the footprints, then predict where it will go. A wrong lock lets it in.

From the fourth night it takes the lights. Every window that keeps it out loses one light, shown on the garland and on the sill, and a dark window cannot be locked. Each of these nights also gives you a few hushes: a hush spends a bell holding your breath, and the visitor stops, listens and turns back. Count the lights against the bells before you lock. After three slips on a night, it opens with a hint.

Use the on-screen buttons or their number keys; H also hushes and Enter continues or retries. Undo, or Z, takes back one decision. Restart resets the current night. The numbered strip marks the nights you have kept, with a star for a night it never got in, and jumps back to any of them; these results are remembered in this browser only. Keep all seven nights for the final dawn and choose Replay to begin again.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. The four later nights with their lights and hush rule, the night strip with remembered results, the end screen, the status messages and hints that explain each bell and each loss, and the added tests were added with Anthropic's Claude Code for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.

Content note — A shadow outside the window and mild implied danger. No gore or jump scares.

## Development

Made for [NIGHTMARE CHRISTMAS HOLIDAYS](https://itch.io/jam/nightmare-holidays). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder: it searches every night's full decision tree to prove each one can be kept, in exactly its number of bells, and checks that the first three nights still draw as they did. The browser check in `test/flow_hushwood.py` plays all seven nights and also covers touch, keyboard, undo, restart, a wrong lock, results kept across a reload, blocked storage and replay.
