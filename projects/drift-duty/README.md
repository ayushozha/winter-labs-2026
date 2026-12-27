# Drift Duty · Snowed in

[Try it live](https://winterlabs.srv1165436.hstgr.cloud/drift-duty/) · [Watch the 49-second demo](https://winterlabs.srv1165436.hstgr.cloud/drift-duty/watch.html) · [Source and tests](https://github.com/ayushozha/winter-labs-2026/tree/main/projects/drift-duty)

The village is snowed in. Your first job is to get three cabin doors open before the clock runs out. Each arrow drives one block. You can queue the next few turns as the truck moves. Pass a cabin on the street below its pin to clear the entrance.

The first shift starts with enough salt to reach all three cabins. Later shifts block roads, move the refill crates and cut your capacity to one bag. Cleared roads let you travel faster, so the route that uses the fewest blocks may differ from your quickest run.

Use the arrow keys, WASD, swipes or taps. Press P for pause and the untimed option. R restarts. Hint shows the first move of a shortest route from your current intersection. Best block counts are saved separately for timed and free play.

## How the project was made

OpenAI Codex created the original design, engine, driving logic, routing, pixel truck, visual effects, short sound effects, tests and film composition for this jam. OpenAI ImageGen produced the visual concept and static village. Motion Studio uses the same renderer as the game with legal routes and a moving camera. Narration by OpenAI Sound. Barlow Condensed, IBM Plex Mono and Inter include their open font licenses.

## Reproduce it

Run `npm run build` from the repository root, serve the dist directory over HTTP and open /drift-duty/. Run `node --test projects/drift-duty/roads.test.mjs` and `python test/flows.py drift-duty --film` with Playwright Chromium installed.

Four shift layouts share a twelve-junction graph. The planner searches position, opened driveways and salt remaining. It optimizes blocks. The game remembers plowed edges separately for travel time. Keyboard and touch controls feed the same queue. Reduced motion skips travel interpolation. Tests enumerate every reachable search state to check that a solution still exists.
