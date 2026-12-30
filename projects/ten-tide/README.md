# Ten Tide

A ten-second tide is carrying the crabs out to sea. Rescue them in the order they wash up.

## How to play

Tap the nearest crab’s color. Save the whole line in ten seconds. First tap starts the tide. A wrong tap ends the run.

There are eight stages, and every stage gives you ten seconds and ten taps. From stage 4 the crabs wash up in two lines on either side of a buoy rope. One tap saves the nearest crab of that color in both lines, so when the two nearest crabs match you save two at once. From stage 5 there are more than ten crabs, and only matched pairs can clear the beach before the taps run out. In the last two stages pearl crabs, pale with a star on the shell, fit any color: every tap saves a nearest pearl.

Use the on-screen buttons or their number keys. Z undoes and R restarts. Undo takes back one decision while the clock keeps running. Each line reads left to right and continues on the next row. Each shell also carries a letter. Restart resets the current stage. A cleared stage shows your taps against par, the fewest taps that can clear it, and the seconds you had to spare. Your best result for each stage is kept in this browser. After every third failed try on a two-line stage the game gives away one more opening tap. Finish all eight stages for the patrol summary and choose Replay to begin again.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. Anthropic’s Claude Code added stages 4 to 8 with their second line, ten-tap limit and pearl crabs, the clock and tap display, the loss messages and hints, the saved best results, the patrol summary and the added tests for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.



## Development

Made for [Slapjam #4 · 10 Seconds](https://itch.io/jam/slapjam-ai-4). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder. The unit tests search every position of every stage to prove it can be cleared and to fix its par. The browser check in `test/flow_ten_tide.py` plays all eight stages by touch and by keyboard with the page clock held still, and also covers a wrong tap, the ten-second timeout, running out of taps, the hint, undo, restart, replay, saved results and blocked storage.
