# Eisfeld

Rank English research abstracts against a German climate question. Inspect which translated concepts move each source up the list.

A compact German concept dictionary expands query words. A length-adjusted lexical ranker uses term frequency and rarity to return up to ten results. The sample texts are artificial. Numbers rank relevance within the supplied set, not factual support. Unlisted inflections often fail. Full evaluation requires the official translated claims, English abstract corpus and CodaBench format.

## Running locally

From this folder run `python -m http.server 8040 --bind 127.0.0.1` and visit http://127.0.0.1:8040/. Run `node --test model.test.mjs` to check the model.

## Attribution

OpenAI Codex created the concept, code, tests and copy for Ayush Ojha. The interface uses original code-drawn graphics.

[ClimateCheck 2027 · German retrieval](https://nfdi4ds.github.io/nslp-sdp-2027/docs/climatecheck_shared_task.html)
