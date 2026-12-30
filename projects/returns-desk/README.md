# Returns Desk

Trace a stalled customer return from the agent’s final reply back to the first unrecovered tool error.

Built for [Future AGI Hacks](https://spaces.geekroom.co.in/hackathons/future-agi-hacks).

## Run locally

Run `python -m http.server 8000` in this folder. Open http://localhost:8000 in a browser. Run `node --test engine.test.mjs` for unit tests.

## Method

Returns Desk compares step names and statuses in two customer-service traces and aligns their common prefix. It considers a failed step recovered if the next attempt with the same name and parent succeeds. A failing parent is deprioritized when a child reports an error. For parallel branches and interleaved calls the first remaining leaf failure is a hypothesis. It does not prove causation.

Run the included read-only spans.sql in TrajectDB on a local dataset containing the runs you wish to compare. Import the JSONEachRow export into the browser. For a machine-readable result run node inspect.mjs runs.jsonl. Files stay local and the importer keeps only operation names, span identity, timestamps, duration and status. No production prompts or message contents are necessary.

## Scope

Register on Spaces by December 31 at 23:59 IST and choose problem 04 and track 04. Verify the TrajectDB importer against organizer practice runs, satisfy the Future AGI observation requirement and submit a public runnable repository. Only synthetic traces have been exercised so far.

The browser examples are synthetic. No credentials or external requests are needed for the demo. OpenAI Codex developed this project. The code is released under MIT. Fonts remain under their accompanying OFL licenses.
