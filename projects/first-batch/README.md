# First Batch

[Open the model](https://winterlabs.srv1165436.hstgr.cloud/first-batch/) · [Watch the captioned demo](https://winterlabs.srv1165436.hstgr.cloud/first-batch/watch.html)

Global Mathematical Modeling & Innovation Challenge • Optimization & Decision Science

## Decide what to bake before opening

A baker has ten tray slots and one chance to load the oven. Weather affects how many customers will buy each product. Which mix gives the highest expected contribution margin if there is a 70% chance of rain?

**Bake 3 trays of rye, 4 trays of rolls and 2 trays of twists. Leave one slot empty.** On these synthetic inputs the mix earns $187.445 in expectation, against $169.025 for the usual 4/3/3 split. The exact advantage is $18.42. When the chance of rain falls to 50%, the tenth slot pays for another tray of twists.

## Reproduce the decision

1. Open the model and select **Reset**. Check that the tray limit is 10 and the rain probability is 70%.
2. Choose **Edit demand & costs** to review or replace the inputs. The figures below are original fictional examples in pieces and US dollars, independent of any bakery or live forecast.

| Item | Pieces per tray | Clear demand | Rain demand | Price per piece | Cost per piece |
| --- | ---: | ---: | ---: | ---: | ---: |
| Rye | 6 | 26 | 16 | $6.50 | $2.50 |
| Rolls | 12 | 36 | 48 | $2.80 | $0.85 |
| Twists | 8 | 38 | 15 | $4.25 | $1.50 |

3. Open **See comparison** and choose **Download all mixes**. Sort the 286 rows by expected margin. The top row has 3/4/2 trays, yielding 18 loaves, 48 rolls and 16 twists. The next best 3/4/3 earns $185.645. The app rounds money to cents for display after comparing exact scores.
4. Change the chance of rain to 50%. The recommended mix becomes 3/4/3, with $189.175 of expected margin. Use **Print plan** for a paper copy. All changes are local to the tab.

## Model and checks

For product i, choose whole trays xᵢ ≥ 0 with Σxᵢ ≤ C. If a tray yields qᵢ pieces, production is yᵢ = qᵢxᵢ. Each scenario s has demand dᵢₛ pieces. Price aᵢ and cost bᵢ are per piece. Sell at most demand and charge for all production. The realized margin is

`M(s) = Σ [aᵢ × min(yᵢ, dᵢₛ) − bᵢ × yᵢ]`.

Maximize `(1 − p) × M(clear) + p × M(rain)` over all feasible triples. The browser uses cents times integer percentage points. There are C+3 choose 3 combinations when unused slots form a fourth category. For C = 10, this is 13 × 12 × 11 / 6 = 286. The app tries them all. It breaks ties by preferring fewer occupied slots, then more rye, then more rolls. The baseline divides all slots as evenly as possible, with remainder trays going to rye then rolls.

| Mix | Clear margin | Rain margin | Expected at 70% |
| --- | ---: | ---: | ---: |
| Recommended 3/4/2 | $176.00 | $192.35 | $187.445 |
| Usual 4/3/3 | $232.20 | $141.95 | $169.025 |

**Sensitivity.** Starting from 3/4/2, the third tray of eight twists costs $12. On a clear day it sells for an extra $34, earning $22. Rain demand is already met, so that tray loses $12 in rain. Its expected incremental margin is $22 − $34p, which turns negative above 11/17, about 64.706%. At 70% it loses $1.80. At 50% it gains $5.00. Exhaustive comparison against every other feasible mix gives the whole-percent thresholds below.

| Rain probability | Rye | Rolls | Twists | Slots left |
| --- | ---: | ---: | ---: | ---: |
| 0–40% | 4 | 3 | 3 | 0 |
| 41–47% | 3 | 3 | 4 | 0 |
| 48–64% | 3 | 4 | 3 | 0 |
| 65–100% | 3 | 4 | 2 | 1 |

At 40% the first two plans tie. A separately implemented capacity dynamic program in [model.test.mjs](model.test.mjs) values each successive piece and partitions capacity by product. It checks the optimum for every whole-percent forecast, then repeats on different demand, cost and capacity inputs. Tests also check the feasible count, empty capacity, zero demand, exact tie, numeric validation and CSV.

**Limitations.** The model assumes all trays use one identical slot, leftover stock has no value, no customer substitutes, no second bake occurs and unmet demand has no extra penalty. Wages and other fixed charges are excluded. Under a clear sky, the 3/4/2 recommendation misses 30 pieces of demand. A bakery that values availability or can resell leftovers may prefer a different decision. The two-day forecast is illustrative. It provides no evidence of realized profit.

## Rebuild and credit

Serve the folder with `python -m http.server 8090 --bind 127.0.0.1`, then open http://127.0.0.1:8090/. No dependencies, account, purchase or seed are required. Run `node --test model.test.mjs` with Node 22 or later. The root browser tests exercise the app on desktop and mobile, including downloads and print media.

Created for this event on December 27, 2026. Ayush Ojha directed OpenAI Codex to develop and prepare this project. Codex designed the model, wrote the implementation and tests and drafted the documentation. The arithmetic was checked against the incremental tray calculation and the independent dynamic program. Synthetic data, original food illustrations made with OpenAI ImageGen, [Anton](https://fontsource.org/fonts/anton) and [Barlow](https://fontsource.org/fonts/barlow) fonts with their OFL notices, Motion Studio and synthetic narration from Sound are used. No previous entry or commercial data was reused.
