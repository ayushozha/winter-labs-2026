# Civic Loom

Compare raw vote totals with a selection that gives more weight to people whose views have not yet appeared in a consultation summary.

The interactive browser demo isolates diminishing returns using eight fictional residents. The separate submission directory runs the actual [MultiDems file interface](https://github.com/SalimHFX/Multidems) with Python standard library only. It selects proposals by reweighted support, penalizes redundant terms and extracts English passages under a 250-word budget. Matrix values may include inferred preferences. No hosted model runs during summarisation. This baseline does not claim an official score.

## Running locally

From this folder run `python -m http.server 8040 --bind 127.0.0.1` and visit http://127.0.0.1:8040/. Run `node --test model.test.mjs` to check the model.

## Attribution

OpenAI Codex created the concept, code, tests and copy for Ayush Ojha. The interface uses original code-drawn graphics.

[MultiDems 2027 Shared Task](https://sites.google.com/view/multidems/shared-task)
