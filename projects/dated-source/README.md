# Dated Source

Find passages that mention the right subject in the right years. Compare the effect of a time window on search results.

The content-only ranker normalizes whitespace, counts unique matching terms and rewards explicit years within the selected interval. It retains low-ranking mismatches for comparison. Demo passages are fictional. The dates must be supplied as numeric years. This educational baseline does not resolve relative dates and has not been scored against the official TEMPO corpus.

## Running locally

From this folder run `python -m http.server 8040 --bind 127.0.0.1` and visit http://127.0.0.1:8040/. Run `node --test model.test.mjs` to check the model.

## Attribution

OpenAI Codex created the concept, code, tests and copy for Ayush Ojha. The interface uses original code-drawn graphics.

[SemEval 2027 Task 1 · RETECO](https://datascienceuibk.github.io/RETECO/)
