# Countcraft

Find out how a lineup changes its swing decisions with two strikes and build thirty pregame features from pitch data.

Built for [Baseball Feature Design Hackathon](https://www.kaggle.com/competitions/baseball-feature-design-hackathon).

## Run locally

Run `python -m http.server 8000` in this folder. Open http://localhost:8000 in a browser. Run `node --test engine.test.mjs` for unit tests.

## Method

Map the batting team, game identifier and game date to team, game and date. Keep the Statcast fields description, zone, balls, strikes, launch_speed, launch_angle and release_speed. The extractor computes ten conditional pitch metrics for each team and rolls them over the past 3, 10 and 25 playing dates. The interactive map focuses on pursuit of pitches outside a normalized strike zone. An actual analysis must check tracking gaps and umpire or park effects before claiming predictive value.

Run Python 3 with pandas installed. Use python features.py events.csv to write features.csv. For a notebook, run the supplied notebook with events.csv available to the kernel. Empty history remains blank. A team’s feature history excludes the current date entirely to avoid doubleheader leakage. Each reference day counts equally. Models should handle missing history and be evaluated with a chronological holdout. Only fictional observations appear on the page.

## Scope

Confirm rules on Kaggle, attach the provided Statcast data, run the feature pipeline and measure incremental signal on a time split. Submit the reproducible notebook, computed table and writeup. The app demonstrates a subset of the features with synthetic pitches.

The browser examples are synthetic. No credentials or external requests are needed for the demo. OpenAI Codex developed this project. The code is released under MIT. Fonts remain under their accompanying OFL licenses.
