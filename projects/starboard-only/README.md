# Starboard Only

Your boat can’t turn left. Sail past the reefs and find another way into the lighthouse harbor.

## How to play

Forward moves one square. Turn rotates clockwise without sailing. You have no left rudder. Reach the striped lighthouse before the fuel runs out.

There are seven charts. From chart 4, a current carries the boat along its arrows for free, heading unchanged, to the very end of the stream, even when that end is a reef or the edge of the chart. From chart 6, stopping on a fuel drum adds 3 fuel.

Use the on-screen buttons or their number keys. Undo, or Z, takes back one move. Restart resets the current chart. After a clear, Continue or Enter sails on. Every clear is compared with the shortest possible route and a star marks a match. The numbered chart buttons reopen any chart you have reached, and the logbook after chart 7 lists every result. Best results stay in this browser when it allows storage.

## Credits and AI disclosure

OpenAI Codex generated the game concept, JavaScript model, interface, original SVG drawings, writing and tests for Ayush Ojha. Charts 4 to 7 with their currents and fuel drums, the loss explanations, boat motion, best-route tracking with saved results, the chart buttons, the logbook and the added tests were added with Anthropic's Claude Code for Ayush Ojha. The browser interface uses a shared in-house layout and history controls. The game runs silently without external requests, analytics or third-party game assets.

HTML5 browser game. The missing input is a left turn, and no chart gives it back: a current moves the boat but never turns it. Turning three times spends three fuel, so planning a clockwise route matters. The central mechanic, maps and artwork were developed during this event.

## Development

Made for [One Thing Missing](https://itch.io/jam/one-thing-missing). Serve the project folder with `python -m http.server` and open the local address. Run `node --test rules.test.mjs` from this folder: it searches every chart to prove that it can be won and that its listed best route is the shortest. The browser check in `test/flow_starboard_only.py` plays all seven charts and also covers touch, keyboard, undo, a wreck and recovery, restart, saved results and replay.
