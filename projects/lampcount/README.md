# Lampcount

Give a simulated desk lamp a reliable way to count complete repetitions and keep separate totals for each side.

Built for [Autonomous Lamp Hackathon](https://github.com/autonomous-ai/physical-ai#the-hackathon).

## Run locally

Run `python -m http.server 8000` in this folder. Open http://localhost:8000 in a browser. Run `node --test engine.test.mjs` for unit tests.

## Method

The controller reads the simulator’s current plan and counts only full upward phases, once per exercise, leg and repetition ID. It ignores numbers in room speech. The web interface replays synthetic camera events. No camera or microphone access is needed.

For the organizer simulator, follow the PhysicalAI Home Gym setup. Put main.py beside the official facts.json in the Home Gym starter folder and run pai env test in an authorized test environment. The adapter listens to the virtual exercise and voice topics only. This is a simulation, not exercise guidance.

## Scope

Home Gym room only. The organizer gives January 10 PST as the closing day. The timestamp assumes the end of that day. Verify in the official simulator and submit with pai env submit after signing in. The implementation covers counting and per-leg tasks, excluding other room tasks and the other three rooms.

The browser examples are synthetic. No credentials or external requests are needed for the demo. OpenAI Codex developed this project. The code is released under MIT. Fonts remain under their accompanying OFL licenses.
