# Artifact Ink

Mark research artifacts in repository notes, review exact text boundaries and save the annotations with Unicode offsets.

This named-entity recognition baseline uses the ten published READNER categories. Exact glossary matching preserves Unicode code point offsets and gives priority to longer mentions starting at the same position. Add terms and inspect highlights locally. Export includes all current entities. The bundled text is synthetic. Official scoring requires running on NERdME and matching the CodaBench schema.

## Running locally

From this folder run `python -m http.server 8040 --bind 127.0.0.1` and visit http://127.0.0.1:8040/. Run `node --test model.test.mjs` to check the model.

## Attribution

OpenAI Codex created the concept, code, tests and copy for Ayush Ojha. The interface uses original code-drawn graphics.

[READNER 2027](https://nfdi4ds.github.io/nslp-sdp-2027/docs/readner_shared_task.html)
