# Glyphline

Explore how punctuation and short character sequences influence a text classifier, then evaluate its predictions on unfamiliar prompts.

Built for [Name That LLM](https://www.kaggle.com/competitions/name-that-llm/overview/description).

## Run locally

Run `python -m http.server 8000` in this folder. Open http://localhost:8000 in a browser. Run `node --test engine.test.mjs` for unit tests.

## Method

The browser compares short character frequencies by cosine similarity against three fictional reference passages. The scores measure resemblance rather than probability or proof of authorship. The notebook trains a class-balanced linear support vector machine on case-sensitive two- to five-character TF-IDF features. Prompt-grouped folds with balanced accuracy reduce leakage between different completions of a prompt.

## Scope

Accept Kaggle rules by January 6 at 23:59 UTC. Attach the organizer dataset to glyphline.ipynb, run it on Kaggle with internet disabled and submit submission.parquet. The notebook has not run on the restricted competition files.

The browser examples are synthetic. No credentials or external requests are needed for the demo. OpenAI Codex developed this project. The code is released under MIT. Fonts remain under their accompanying OFL licenses.
