# Volt Volley

Aim a returning comet with a hinged paddle. Each return must hit a different lantern in the New Year sky.

## How to play

Tilt the paddle before each shot. Left and Right send the comet one lane over. Bank shots move two lanes and bounce off the walls. Light the target on every return. The Rally row lists the lanterns still to come.

From stage 4 the comet keeps spin. A Bank shot leaves it spinning the way it was travelling when it landed, so a wall bounce flips it, and the next return curves one extra lane that way. In stages 7 and 8 a ★ marks a free ball: it may land on any lane, which lets you set up the lane and spin for the shots after it.

Use the on-screen buttons or their number keys. Undo (Z) takes back one decision. Restart resets the current stage. Every miss stays on the stage's count, a rally without one is perfect, and the browser keeps your best results. Finish all eight stages for the final scene and score card, then choose Replay to begin again.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. Anthropic's Claude Code added stages 4 to 8 with the spin and free ball rules, the lit side walls and the spin, free ball and miss marks in the scene, the Rally row, miss counts, saved best results, the final score card and the added tests for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.

An original turn-based paddle puzzle. Shots bounce inside five lanes. Number keys 4 and 5 angle the paddle by two lanes.

## Development

Made for [New year’s pong](https://itch.io/jam/new-years-pong). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder: it searches every stage for its shortest solution and checks spin, free balls and misses. The browser check in `test/flow_volt_volley.py` plays all eight stages and also covers touch, keyboard, undo, restart, a miss, saved results and replay.
