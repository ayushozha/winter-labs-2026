# Borrowed Weather · Forecast evaluation

[Try it live](https://winterlabs.srv1165436.hstgr.cloud/borrowed-weather/) · [Watch the 92-second demo](https://winterlabs.srv1165436.hstgr.cloud/borrowed-weather/watch.html) · [Source and tests](https://github.com/ayushozha/winter-labs-2026/tree/main/projects/borrowed-weather)

[Read the four-page paper](https://winterlabs.srv1165436.hstgr.cloud/borrowed-weather/data/borrowed-weather.pdf) · [Download the narrated slides as MP4](https://winterlabs.srv1165436.hstgr.cloud/films/borrowed-weather.mp4)

## The question

A dispatcher moving shared bikes tomorrow can use past rentals and a weather forecast. A historical dataset goes one step further. It contains the weather that actually occurred. How much credit does a model get for that hindsight?

## What the experiment tests

The analysis takes hourly system totals from Washington, DC. Twelve expanding training windows simulate prediction one day ahead in 2012. Each model sees the same 8,646 matched target hours, calendar information and rental counts from one and seven days earlier. Only the timing of five weather measurements changes.

Select **Rain or snow**, open **Inspect all five comparisons** and look at the last row. A model trained on target-hour weather and then given yesterday’s observations at test time performs worse in these hours than one trained with lagged inputs throughout. Switch to **Extra Trees** to check a second estimator. Download the daily sums to recompute the primary errors.

## Findings

The mean absolute error for gradient boosting falls from 55.70 to 44.34 rentals per hour when the model sees target-hour conditions. The paired gap is 11.36, with a descriptive 95% seven-day block interval of 9.37 to 13.59. It is positive in all twelve months. The gap reaches 36.94 in the 634 precipitation hours.

The comparison covers one system and one year. No weather forecast archive was available in this experiment. A fair test of a weather service would match its historical forecasts by issue time to each decision. The data describe completed rentals and cannot measure unmet demand.

## Sources

Hadi Fanaee-T, [Bike Sharing](https://doi.org/10.24432/C5W894), UCI Machine Learning Repository (2013), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The study derives lagged fields, fits models and publishes aggregate errors. See [Fanaee-T and Gama](https://doi.org/10.1007/s13748-013-0040-3) and the paper’s references for context.

## How the project was made

At Ayush Ojha’s request, OpenAI Codex proposed the study, wrote and ran the Python analysis, prepared the report and web app, ran the checks and authored the narrated presentation. This is independent computational work without peer review or an institutional endorsement. It uses NumPy, scikit-learn, ReportLab and fontTools. OpenAI ImageGen created the bicycle illustration and a layout reference. The web fonts are Source Serif 4 and Inter under the included licenses. [Motion Studio](https://github.com/sarupurisailalith/motion-studio) rendered the slide sequence with speech from OpenAI Sound. The Winter Labs camera, testing and deployment tools are shared.

## Reproduce it

Run with Python 3.12 in a fresh virtual environment from this directory.

```sh
python -m pip install -r requirements.txt
python study.py
python report.py
node --test results.test.mjs
```

The estimator run uses one CPU with up to two threads per fit. The script downloads the public UCI archive to memory and checks its SHA-256 digest. To supply the same original ZIP locally, pass its path to study.py as the first argument. Fit seeds use 19 and circular resampling uses 260127. Each resample starts blocks on uniformly sampled calendar dates, includes empty dates and wraps around New Year. The frozen errors support a descriptive interval conditional on the fits. The procedure cannot establish population-level coverage under seasonal drift.

The data directory contains 366 rows in daily.csv plus the header. Sum each model's errors and divide by total valid hours. The results.json file holds fold dates, subgroup splits, monthly counts, MAEs and block-length sensitivity. The report uses these measurements. To run the entire web app from the repository root, run npm run build and serve dist over HTTP. Run npm test and python test/flows.py borrowed-weather with Playwright, Chromium and pypdf installed. The browser test exercises the selectors and verifies all three downloads.
