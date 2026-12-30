# Arrow Pair

Swap two phrases to see whether a meaning survives in both directions. A reproducible lexical baseline makes every inference inspectable.

This English Track 1 baseline uses article removal, a small synonym dictionary, ordered word inclusion, terminal head agreement and negation guards. It does not generalize to unrestricted NLI. Use Python 3 and Node 20+ to run `python predict.py participant.csv predictions.csv` on an [official input](https://github.com/ilopezgazpio/SemEval-2027-Task-2-DiCo-NLI). The reader uses only text1, text2 and instance_id. The output is a new two-column CSV. No language model or third-party network is required.

## Running locally

From this folder run `python -m http.server 8040 --bind 127.0.0.1` and visit http://127.0.0.1:8040/. Run `node --test model.test.mjs` to check the model.

## Attribution

OpenAI Codex created the concept, code, tests and copy for Ayush Ojha. The interface uses original code-drawn graphics.

[SemEval 2027 Task 2 · DiCo-NLI](https://inigolopezgazpio.net/SemEval-2027-Task-2-DiCo-NLI/)
