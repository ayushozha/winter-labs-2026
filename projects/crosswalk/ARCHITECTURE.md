# How Crosswalk chooses its next step

The agent acts on a draft import. The operator owns the final decision and the exported files. Everything runs in the current browser page.

## State and tools

| State | Action | Next state |
| --- | --- | --- |
| New | Profile the parsed file, classify headers, check a previously confirmed mapping and compare assignments | Map, review or done |
| Map | Wait for four distinct source columns | Review or done |
| Review | Offer a conversion for a known unit, ask for a missing field or flag the duplicate group | Recheck the entire draft after each decision |
| Done | Generate the four-column CSV on request | Editing a row reopens validation |
| Empty | All rows omitted. Restore at least one through Source | Review or done |

The parser in parse.mjs estimates the separator from the first record outside quoted cells. It accepts comma, tab, semicolon and pipe delimiters. It trims outer whitespace, handles quoted separators, doubles embedded quotes, normalizes line breaks and checks row widths. It rejects irregular rows and unclear headers before replacing a loaded file.

The model in model.mjs fits 64 hand-labeled header examples at startup. No external inference, API, telemetry or background process is needed. Each vector combines words and character pairs and triples. The term weight includes log((1 + 64)/(1 + document frequency)) + 1. Each class uses its closest training example by cosine similarity. Fit uses the nonempty cells among the first 100 rows.

The planner exhaustively searches ordered assignments without replacement. Each edge scores 0.72 × similarity + 0.28 × fit. The plan is the maximum sum of four edges. If the leading margin is below 0.08, a score is below 0.53 or a fit is below 0.5, the operator checks it. These are heuristic thresholds. A manually confirmed, exact header sequence can skip an ambiguity if every assigned field has fit of at least 0.5. A changed profile below that bound forces another review. This memory is scoped to a single page. Two suppliers with identical column names but different semantics may need manual reassignment.

The intake controller in agent.mjs validates all records after each decision. It uses a case-insensitive SKU and bin pair. Repeated identical entries leave one instance ready. Conflicts hold the entire conflicting group. Invalid or omitted records stay outside the duplicate index until resolved. The operator can undo an omission through the original source row. To remap fields after edits, reopen the original file and confirm replacement. The app requests confirmation before it discards a changed run.

## Bounds and evidence

The maximum file size is 256 KiB with up to 2,000 records, 12 columns, 64 characters per header and 300 trimmed or untrimmed input characters per cell. Four fields across 12 inputs give 12 × 11 × 10 × 9 = 11,880 candidate assignments. Rechecking is linear in the row count for a fixed number of columns. Closing or reloading clears all in-memory state. The exported JSON includes the actual mapped row contents, the complete match profile and each correction. Treat it as inventory data.

Quantities accept zero and positive integers with up to seven digits. A count in dozens produces a suggestion that requires confirmation. The tool never guesses a shelf. Extra columns and omitted rows are excluded from the CSV. Review leading zeros in spreadsheet programs and import identifiers as text.

The tests in agent.test.mjs cover limits, malformed input, count ambiguity, drift, duplicate conflicts, reordering, escaping and export gating. evaluation.mjs contains all 12 benchmark schemas and the permutation generator. There are 288 cases and just 12 distinct header sets. A production evaluation would require independent supplier data. The samples and benchmark are hand-built fixtures, with no customer records.
