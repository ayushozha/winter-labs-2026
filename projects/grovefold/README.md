# Grovefold

[Explore the study](https://winterlabs.srv1165436.hstgr.cloud/grovefold/) · [Watch the 53-second walkthrough](https://winterlabs.srv1165436.hstgr.cloud/grovefold/watch.html) · [Run the notebook](study/grovefold.ipynb) · [Data card](study/README.md)

How much can five trees reveal about an area? Grovefold samples San Francisco's street tree inventory and tests a geographic prediction model on areas excluded from its training data. The goal is to help a survey planner see where a small sample can be misleading.

## Working with the map

Choose 5, 10 or 15 records per square. Try the raw sample, a pooled estimator, a site forest or a spatial forest. Select a square with a click, keyboard arrows or the previous and next buttons. Compare draw one against the reference, inspect the sampled genera and check average error across sixteen draws. Export CSV keeps the active method and survey size. Orange marks average error of at least ten percentage points on the error map. Empty space indicates a lack of eligible squares.

## What happened in the experiment

Mean absolute error in percentage points, averaged equally over cells and draws. Lower values are better.

| Survey size | Sample only | Pooled | Site forest | Spatial forest |
|---|---:|---:|---:|---:|
| 5 | 9.07 | 5.77 | 5.59 | 5.11 |
| 10 | 5.20 | 4.31 | 4.17 | 3.99 |
| 15 | 3.84 | 3.47 | 3.31 | 3.26 |

Location helped most at five records. At fifteen, the spatial forest's average advantage over the site forest was just 0.05 percentage points. The site forest did better in the westernmost band at that budget. More sampling helps in this simulation, but sampling only consecutive street trees could give different results.

## Design

The reference is the proportion of distinct record pairs in a cell sharing a genus. If the genus counts are n_i and N is their sum, the reference is Σ n_i(n_i−1) / (N(N−1)). We measure all methods against the full cell including the sampled records. The samples are nested within a draw. Every draw is without replacement and draws are independent across repetitions.

Each of five contiguous longitudinal bands is held out in turn. All samples in a cell stay together. We fit fresh models per effort and fold. The pooled estimator weights the sample by training-label variance divided by training-label variance plus training-sample mean squared error, then gives the remaining weight to the training mean. The site forest uses sample pair match, sample genus count, sample maximum share, inventoried site count and curbside share. The spatial forest adds grid x and y. Both use 56 extremely randomized trees with minimum leaf size 24 and fixed parameters. The unit of that leaf size is a draw. Those draws are correlated within a square.

The exercise assumes an existing sampling frame with curbside labels. These geographic bands touch. Cross-validation within one city cannot establish transfer to other places. Excluded small cells, repeated coordinates and naming errors matter. The residual map uses the reference after fitting and is a retrospective teaching tool. It cannot detect a need for new plantings. No causal claims or field measurements are made.

## Reproducibility and credits

[Research instructions](study/README.md) explain the dataset, model, checks and environment. The web study uses precomputed predictions and makes no calls to an external model. Run the project's Node tests with `node --test survey.test.mjs` in this directory. Serve over HTTP to load the results. The notebook and research scripts are in the repository.

OpenAI Codex conceived and developed the experiment, app, tests, writing and Motion Studio composition at Ayush Ojha's request. OpenAI Sound generated the narration. Data come from San Francisco Public Works via DataSF and are provided under PDDL 1.0. Inter and IBM Plex Mono are distributed with their SIL Open Font License files in assets. The I-GUIDE challenge and the City of San Francisco have not endorsed this work.
