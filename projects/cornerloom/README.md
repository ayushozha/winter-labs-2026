# Cornerloom

Fit one extra tile between four square grids, then export fifteen geometric constructions in Kaggle’s packing format.

Built for [Squares in Squares](https://www.kaggle.com/competitions/squares-in-squares/overview).

## Run locally

Run `python -m http.server 8000` in this folder. Open http://localhost:8000 in a browser. Run `node --test engine.test.mjs` for unit tests.

## Method

Take a square grid with 2m rows and columns. Translate the four quadrants apart along both axes and place a unit diamond in the middle. At the closest corner of each quadrant the horizontal and vertical distances from the center each equal half the gap. Their sum must exceed 1/√2. A gap of 0.707107 and 0.00000001 clearance between aligned tiles achieves this while keeping the side shorter than 2m + 1. The export contains n = 4m² + 1 for m from 1 through 15. No optimality claim is made.

## Scope

Enter by July 11 at 23:59 UTC. Partial submissions are allowed. Download the CSV and check it against the official metric before submission. The diagram uses a small clearance for floating-point safety.

The browser examples are synthetic. No credentials or external requests are needed for the demo. OpenAI Codex developed this project. The code is released under MIT. Fonts remain under their accompanying OFL licenses.
