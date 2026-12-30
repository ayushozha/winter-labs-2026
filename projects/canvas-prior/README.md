# Canvas Prior

Explore how much a small group’s response to a painting should shift a second group’s estimate.

Illustrative inputs. The baseline transfers 40% of the difference from source average, clipped to 2–98%. These estimates describe samples of annotators and cannot characterize a population. The weight is a hypothesis. Run python predict.py artelingo28_train_val.csv st2_test.csv to generate predictions.csv using the organizer’s training split. Only the eight named emotions are used. No images or captions are modeled.

## Running locally

From this folder run `python -m http.server 8040 --bind 127.0.0.1` and visit http://127.0.0.1:8040/. Run `node --test model.test.mjs` to check the model.

## Attribution

OpenAI Codex created the concept, code, tests and copy for Ayush Ojha. The interface uses original code-drawn graphics.

[ArtEmotion-28 · SemEval 2027 ST2](https://github.com/artemotion-28/artemotion-28)
