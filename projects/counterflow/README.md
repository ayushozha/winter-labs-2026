# Counterflow

[Explore the age profiles](https://winterlabs.srv1165436.hstgr.cloud/counterflow/) · [Research poster](counterflow.pdf) · [Watch the short film](https://winterlabs.srv1165436.hstgr.cloud/counterflow/watch.html) · [2027 IASC Data Analysis Competition](https://iasc-isi.org/2026/11/03/call-for-entries-to-the-2027-iasc-data-analysis-competition/)

A school or community planner looking only at Thailand’s combined age dependency ratio could miss a reversal. In 2000 there were nearly four children for each person aged 65 or older. The 2025 projection places the older group ahead. There were about 44 people in those two age groups per 100 people aged 15–64 at both endpoints, with a low of 39.49 in 2013.

Counterflow follows the two groups separately across 217 economies. Drag or use the arrow keys over the chart, switch to headcounts, or select **Compare economies**. Change the years, tolerance and population threshold. Select a table row to inspect its trajectory. **Download CSV** includes every eligible economy and the classification flags, so you can inspect cases that fall outside the cutoffs.

## Run the app

From the repository root, use Python 3.10 or newer and open [the local app](http://127.0.0.1:8080/) in a modern browser.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory projects/counterflow
```

Everything the interface needs ships with the project. Only the external reference links require internet access. The source snapshot stays fixed until deliberately replaced and revalidated.

## Findings and limits

The two ratios count children aged 0–14 and people aged 65+ per 100 people aged 15–64. Combined means their sum. Each change is its final ratio minus its initial ratio. The offset counts the part of each shift that cancels, in the same units.

```text
offset = (abs(child change) + abs(older change) - abs(combined change)) / 2
```

Thailand’s child ratio fell by 14.36 and its older ratio rose by 14.22, leaving a net decline of 0.14. In headcounts, 5.04 million fewer children and 7.62 million more older people accompanied an increase of 6.03 million people aged 15–64.

The main comparison counts economies equally, requires at least one million residents at both endpoints and uses unrounded ratios. First find the economies with absolute combined changes at most two. Within that set, count those whose child ratio fell by at least five and whose older ratio rose by at least five. Both cutoffs are exploratory choices.

| Years | Population floor | Tolerance | Eligible | Within tolerance | Both shifts |
|---|---:|---:|---:|---:|---:|
| 2000–2025 | 1 million | 2 | 154 | 6 | 5 |
| 2000–2025 | 1 million | 1 | 154 | 4 | 4 |
| 2000–2025 | 1 million | 3 | 154 | 12 | 10 |
| 2000–2025 | None | 2 | 217 | 13 | 10 |
| 2000–2023 | 1 million | 2 | 154 | 10 | 7 |
| 1995–2020 | 1 million | 2 | 153 | 16 | 10 |
| 2005–2025 | 1 million | 2 | 155 | 9 | 6 |

The five main cases are Thailand, Trinidad and Tobago, Singapore, North Korea and Norway. The Democratic Republic of the Congo also met the two-point cutoff. Both age ratios rose there. The cases describe the selected endpoints. They establish neither cause nor statistical significance. People in an age band may work, study, support family members or rely on others. Check local headcounts, enrollment and service use before planning capacity. Estimates can change with revisions. The 2024–25 period includes projections under the [UN World Population Prospects 2024 methodology](https://population.un.org/wpp/assets/Files/WPP2024_Methodology.pdf).

## Reproduce the analysis

The browser computes ratios from integer counts. The independent Python script uses exact fractions for comparison and classification. Its optional CSV lists all eligible cases. The Node tests cover 100,905 economy and year-pair combinations.

```sh
node --test projects/counterflow/model.test.mjs
python -B projects/counterflow/analysis.py
python -B projects/counterflow/analysis.py --csv comparison.csv
python -B projects/counterflow/prepare.py
```

The last command downloads the World Bank WDI source 2 CSV archives. A newer release may differ. The command compares against the supplied snapshot and leaves it intact. Use `--archives folder` to check local files named `<indicator>-wdi.zip`, or `--output newfile.json` to inspect a new release separately. Use normal Python settings with assertions enabled.

1. Download [ages 0–14](https://api.worldbank.org/v2/country/all/indicator/SP.POP.0014.TO?source=2&downloadformat=csv), [ages 15–64](https://api.worldbank.org/v2/country/all/indicator/SP.POP.1564.TO?source=2&downloadformat=csv), [ages 65+](https://api.worldbank.org/v2/country/all/indicator/SP.POP.65UP.TO?source=2&downloadformat=csv) and [population](https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?source=2&downloadformat=csv).
2. Keep records with a populated region in the country metadata. Join on the World Bank economy code and year. Retain 1995–2025. The December 16, 2026 release has 6,727 complete economy-years. The largest difference between the age sum and the published population is nine people. Use the published total for the floor.
3. Recalculate the ratios and cross-check against [young](https://data.worldbank.org/indicator/SP.POP.DPND.YG), [older](https://data.worldbank.org/indicator/SP.POP.DPND.OL) and [combined](https://data.worldbank.org/indicator/SP.POP.DPND) ratios. In this release the largest observed discrepancy in these checks is below 0.00000001 per 100.
4. For the A1 PDF, install the optional packages in an isolated Python environment. The poster uses the included snapshot and fixed findings. Recheck all text if changing the data.

```sh
python -m pip install -r projects/counterflow/requirements.txt
python -B projects/counterflow/poster.py
```

For the deployed-site layout, run `npm run build` and `python test/flows.py counterflow` with Playwright and Chromium installed. The desktop and mobile flows exercise the chart, controls, alternate endpoints, filtering and CSV downloads.

## Sources and assistance

Adapted from the World Bank [World Development Indicators](https://data.worldbank.org/indicator/SP.POP.DPND), December 16, 2026 release, incorporating UN population data and staff estimates, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The selection, restructuring and calculations described above also apply to the poster, film, CSV extracts and bundled data. No endorsement is implied. [Inter](assets/OFL-inter.txt) and [Source Serif 4](assets/OFL-source-serif-4.txt) are bundled under the SIL Open Font License.

OpenAI Codex proposed the concept and analysis, prepared and checked the public data, wrote the code, tests, findings and copy, and produced the figures, poster and film composition for Ayush Ojha. ImageGen supplied an interface design study. OpenAI Sound supplied the narration. Motion Studio rendered the product captures and original motion graphics with procedural sound effects. Deterministic arithmetic produces all reported results.
