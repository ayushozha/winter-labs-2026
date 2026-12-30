# Elfwork

Trim duplicate calculations from a 48-register arithmetic program without changing the values it produces.

Built for [Santa 2026 · The Elf Calculator](https://www.kaggle.com/competitions/santa-2026/overview/description).

## Run locally

Run `python -m http.server 8000` in this folder. Open http://localhost:8000 in a browser. Run `node --test engine.test.mjs` for unit tests.

## Method

The compiler assigns an expression ID to every operation. Addition and multiplication normalize operand order. When two live registers hold identical expressions, later instructions may reuse one physical register. A new destination is chosen only if no other live reference needs it. Subtraction and division preserve operand order. This assumes a legal input program, and can leave an already optimized input unchanged. It does not synthesize an initial solution or verify puzzle targets.

Use Python 3 and Node 20. Run python batch.py sample_submission.csv to create submission.csv. Each program field is JSON and is handled by the same JavaScript compressor as the editor. No private inputs ship with this project.

## Scope

Join Kaggle by January 21. The batch optimizer needs the official sample_submission.csv or a previously validated solution. Replay the resulting 1,000 programs with the organizer checker before submitting. The downloadable demonstration is a single illustrative puzzle.

The browser examples are synthetic. No credentials or external requests are needed for the demo. OpenAI Codex developed this project. The code is released under MIT. Fonts remain under their accompanying OFL licenses.
