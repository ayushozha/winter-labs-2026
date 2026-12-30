# Cutclock

Time a receiver’s recovery after a cut and test whether faster recoveries translate to more separation on rookie routes.

Built for [NFL Big Data Bowl 2027](https://www.kaggle.com/competitions/nfl-big-data-bowl-2027).

## Run locally

Run `python -m http.server 8000` in this folder. Open http://localhost:8000 in a browser. Run `node --test engine.test.mjs` for unit tests.

## Method

For one receiver drill, align 10 Hz tracking to a labeled change of direction. Estimate approach speed from frames −5 through −3. Find the first two consecutive post-cut frames at or above 90 percent of that speed. Right-censor failures at 1.5 seconds. The notebook takes each player’s median time, joins rookie route separation and computes Spearman correlation with a player-level bootstrap. Route selection, coverage and scheme may confound any association.

Create two private local tables from the licensed competition data. cuts.csv uses player,attempt,frame,speed with yards per second and frame zero at the direction change. routes.csv uses player,separation once per regular-season rookie route measured at a consistent event. Restrict to receivers with at least 20 measured routes. The notebook reads both from route-tables. No licensed records are included.

## Scope

Open Track. Apply the notebook to the licensed Combine tracking and regular-season data. A Kaggle writeup under 2,000 words with fewer than ten figures or tables and a linked public notebook must report actual findings. This interface demonstrates the method on fictional data and makes no scouting claims.

The browser examples are synthetic. No credentials or external requests are needed for the demo. OpenAI Codex developed this project. The code is released under MIT. Fonts remain under their accompanying OFL licenses.
