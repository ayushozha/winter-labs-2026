# Grovefold data card

## Provenance and intended use

San Francisco Public Works maintains the [Street Tree Inventory](https://data.sf.gov/d/tkzw-k3nq). The [federal catalog](https://catalog.data.gov/dataset/street-tree-list) identifies its [Open Data Commons Public Domain Dedication and License 1.0](https://opendatacommons.org/licenses/pddl/1-0/). The same dedication applies to the included aggregates. See [LICENSE.md](LICENSE.md).

The study uses a 59,100,499-byte [CSV export](https://data.sf.gov/api/v3/views/tkzw-k3nq/export.csv?accessType=DOWNLOAD) retrieved on December 27, 2026. The source changes. Use the frozen aggregate in this directory to reproduce the experiment. Raw CSV SHA-256 is `9f594f8bab01081e18048abda2e4543f011bc94139f5c1eaaeb18b3bc40ea316`. Record dates range from September 30 to December 25, 2026. These dates describe inventory updates. They are not planting dates.

The benchmark measures sensitivity of a two-record genus match rate to sparse sampling. A municipality with an existing site list could test this approach before commissioning a survey. No empirical field visits took place. Do not infer current tree conditions, species-level habitat, canopy cover or neighborhood investment needs.

## Processing

1. Read 144,783 nonempty, distinct tree IDs. Abort if the raw input has duplicate or absent IDs.
2. Drop 5,753 rows without usable locations. No other records fall outside the study rectangle at latitude 37.700 to 37.835 and longitude −122.520 to −122.345.
3. Parse the first botanical token before the double colon in the species field. Normalize case, correct seven deliberately listed spelling variants, and discard 5,115 records that have no usable genus or contain administrative placeholders. Some typos and historical synonyms may remain. This is a genus proxy.
4. Approximate east and north offsets in meters from the southwest corner. Use 111,320 × cos(37.77°) meters per degree of longitude and 111,000 meters per degree of latitude. Floor both offsets divided by 300. This local approximation is for a small urban area.
5. The remaining 133,915 IDs include 6,401 records beyond the first ID at each distinct coordinate. Different trees can share a site. Preserve their IDs as separate units for counting, then discard IDs, addresses and individual positions. No tree is identified by coordinate alone.
6. Omit 1,405 records in 123 cells with fewer than 25 eligible records. Retain 132,510 records across 997 cells. Missing squares must never be interpreted as places without trees.

## Files and fields

`grid.json` is the reproducible fitting input. Its metadata gives the raw hash, date range, centered projection parameters, audit totals and cell size in meters. Each row in cells consists of an east column, north row, curbside count and a dictionary of genus counts. Curbside counts include siteinfo values starting with "Sidewalk: Curb side". Unlabeled locations in this field do not contribute to the curbside count.

`../results.json` is derived. The methods array orders all estimates. The metrics object groups citywide mean absolute errors, band means and share of misses at least 0.10 by effort. Each cell retains its row, column, approximate center (longitude first), held-out band, record count n, curbside count, full match probability, number of genera, top three counts and the first draw in selection order. For each effort, first lists predictions on that draw, avg lists the mean absolute error across draws and spread lists population standard deviation of predictions. Rates and errors are stored on a 0–1 scale. The interface and CSV convert to percent and percentage points. The web file rounds values after all estimates and metrics have been computed.

## Reproduction

Use Python 3.12 in an isolated environment, from this directory. Install `python -m pip install -r requirements.txt`. Open `grovefold.ipynb` with that kernel and run all cells, or run these in order.

```sh
python -B experiment.py
python -B test_study.py
```

This experiment uses random seed 274, one CPU worker and no network access. The notebook compares its results to the shipped file when present. Small floating-point or dependency differences can change the final digits. The local tests include a label-isolation check that deliberately changes one test band's reference values and verifies that predictions for that band are unchanged.

To rebuild the aggregate from a matching download run `python -B prepare.py /path/to/inventory.csv`. A different file aborts by default. For an updated study work in a new copy, check the input fields, review any new label variants and pass `--new-snapshot` to overwrite its aggregate intentionally. Recompute all downstream outputs, documentation and tests before reusing the web presentation.

This pilot is prepared for [I-GUIDE Spatial AI Challenge 2027](https://i-guide.io/spatial-ai-challenge-2027/). No platform registration or DOI is implied.
