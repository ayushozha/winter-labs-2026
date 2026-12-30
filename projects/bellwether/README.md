# Bellwether

A personal planning agent that picks a high-impact slice of a GitHub backlog to fit the time available.

Built for [Fly.io Hack-mas 2026](https://fly.io/hackmas/).

## Run locally

Run `python -m http.server 8000` in this folder. Open http://localhost:8000 in a browser. Run `node --test engine.test.mjs` for unit tests.

## Method

The planner ignores pull requests and closed issues. Label-based estimates are 15 minutes for documentation, 20 for good first issues, 45 for bugs and 30 otherwise. Labels, days waiting and the number of comments contribute to the priority score. An exact knapsack search maximizes the total score within the available time. Treat times as placeholders and review the result before working. No issue is modified.

Run node sprite.mjs OWNER/REPO 90 inside a Fly Sprite connected to GitHub. See https://docs.fly.io/sprites/sprites-2/connectors for setup. The runner checks repository visibility and reads up to 100 recently updated items. Import the resulting bellwether-input.json with the dashboard. The runner only reads public issue metadata through the gateway. It never asks for an API token.

## Scope

The live run requires an approved Fly Sprite with the GitHub connector and a public repository. Share a demo tagging @flydotio on an eligible social platform and submit the code and demo links on Fly’s form. Only synthetic local runs have been tested.

The browser examples are synthetic. No credentials or external requests are needed for the demo. OpenAI Codex developed this project. The code is released under MIT. Fonts remain under their accompanying OFL licenses.
