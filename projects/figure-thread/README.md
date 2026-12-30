# Figure Thread

Connect a question to the smallest useful pair of figure captions and paragraphs in a paper.

Enter up to 300 figure captions and paragraphs with unique IDs. This text-only retrieval baseline searches pairs for rare query words and charges a small cost for extra evidence. A caption must match to return a result. Unmatched terms can indicate missing context. The demonstration paper is synthetic. Retrieval alone cannot establish that an answer is correct, and charts require captions. The output is for development, pending conversion and evaluation on the official corpus.

## Running locally

From this folder run `python -m http.server 8040 --bind 127.0.0.1` and visit http://127.0.0.1:8040/. Run `node --test model.test.mjs` to check the model.

## Attribution

OpenAI Codex created the concept, code, tests and copy for Ayush Ojha. The interface uses original code-drawn graphics.

[SciVQA 2027 · Evidence Retrieval](https://nfdi4ds.github.io/nslp-sdp-2027/docs/scivqa_shared_task.html)
