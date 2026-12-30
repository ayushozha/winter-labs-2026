# Beam Arc

Predict two candidate radio beams from current channel power and inspect how they rank during a simulated handover.

Built for [ICASSP 2027 CONVERGE Challenge](https://converge-challenge.github.io/).

## Run locally

Run `python -m http.server 8000` in this folder. Open http://localhost:8000 in a browser. Run `node --test engine.test.mjs` for unit tests.

## Method

The browser displays a six-way synthetic score profile and visualizes the two highest scores. The separate training pipeline uses only the SRS tensor for the current step. The power of complex samples is pooled over 64 adjacent carriers, converted to log power and standardized. A ridge least-squares model maps those features to six scores for a horizon six steps ahead. The two largest scores resolve to official beam IDs. The method has no external training data or pre-trained weights.

Use the environment and install instructions in https://github.com/converge-challenge/starting-kit with NumPy, PyTorch and ONNX. Run python train.py PATH_TO_TRAIN to generate model.onnx. The official check_model and evaluate utilities are required to confirm correctness and performance. OpenAI Codex generated the browser demo, training pipeline, tests and documentation.

## Scope

Task 2. Human registration by January 10 AoE is required. Train with organizer recordings, verify the exported ONNX model using the official checker and submit a ZIP January 13–14 AoE. The model exporter has not run on official data. AI assistance is disclosed and the human entrant must explain and reproduce the method.

The browser examples are synthetic. No credentials or external requests are needed for the demo. OpenAI Codex developed this project. The code is released under MIT. Fonts remain under their accompanying OFL licenses.
