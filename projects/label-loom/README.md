# Label Loom

Train a small language classifier from examples in your browser. See how a single correction shifts the model’s next decision.

Start with nine fictional training messages. Enter a line of English, inspect its recognized tokens and teach the preferred category. A multinomial Naive Bayes model recomputes log likelihoods on each edit using uniform priors and add-one smoothing. The displayed weights illustrate the model, not calibrated confidence. This is an educational exercise, not a production classifier. Reset or reload clears all added examples.

## Running locally

From this folder run `python -m http.server 8040 --bind 127.0.0.1` and visit http://127.0.0.1:8040/. Run `node --test model.test.mjs` to check the model.

## Attribution

OpenAI Codex created the concept, code, tests and copy for Ayush Ojha. The interface uses original code-drawn graphics.

[International AI Awards · Spring 2027](https://www.inaiawards.com/apply)
