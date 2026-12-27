# Crosswalk · Autonomous inventory intake

[Try it live](https://winterlabs.srv1165436.hstgr.cloud/crosswalk/) · [Watch the 58-second demo](https://winterlabs.srv1165436.hstgr.cloud/crosswalk/watch.html) · [Source and tests](https://github.com/ayushozha/winter-labs-2026/tree/main/projects/crosswalk)

## Would you import all twelve lines?

A stockroom gets a supplier spreadsheet. The item code has a new name, one count is in dozens, a pad appears twice and a shelf is missing. Accepting the whole file would distort stock. Rechecking every cell by hand takes time.

Crosswalk is a local agent for the step between receiving the file and updating inventory. Its goal is a four-column CSV with one consistent record per SKU and bin. The agent can profile the input, look up a previous decision, infer assignments, validate the rows and choose when it needs help. You make the inventory decisions. Nothing writes into a live stock system.

## Reproduce a run

1. In North Yard, choose **Run agent**. Inspect the field mapping in the log. Nine lines pass. Three need a decision.
2. Open **Review rows**. Convert two dozen notebooks to 24 pieces and save. Omit the repeat of row 8. For this fictional example, the stockroom confirms C-11 as the missing bin.
3. Save the last row. Export 11 records and the JSON decision log. The Source tab preserves the original entries.
4. Load the two-count sample. The agent pauses because two different columns fit. Assign Quantity to count a, then confirm. Switch samples and load this one again to see the tab reuse the confirmed choice.

## Under the hood

A nearest-neighbor classifier learns from 64 labeled headers. It uses word and character features, inverse document frequency and cosine similarity. The planner combines name evidence with the fraction of valid values in a sample. It ranks all distinct assignments to SKU, item, quantity and bin, up to 11,880 combinations. A small lead or weak evidence stops the run for field review.

The agent checks every row, blocks contradictory totals for the same SKU and bin, and reruns all checks after each edit or omission. The CSV stays locked until all exceptions have a disposition. A confirmed mapping belongs to this tab and can be cleared in Method. Data stays in browser memory unless you save a file.

## Test evidence and limitations

A reproducible fixture covers 12 unseen combinations of hand-written headers in all 24 orders. Of 288 cases, 216 matched the expected assignment automatically, 72 were held and zero were incorrectly auto-assigned. Permutations share vocabulary and two synthetic rows. These regression cases cannot estimate production accuracy.

The browser tests exercise sample and uploaded files, malformed input, remapping, duplicate review, corrections and both downloads. The prototype supports small UTF-8 files with English headers. It can misinterpret plausible labels. An operator should inspect the proposed fields and verify quantities before importing. The next evaluation would use consented supplier exports with independently annotated schemas.

## How the project was made

At Ayush Ojha’s request, OpenAI Codex designed and implemented the agent, fixtures, tests, submission and walkthrough. ImageGen supplied a layout concept. The runtime uses native JavaScript and an original local classifier. No external model service or API key is involved. The sample stock lists are fictional. Inter, IBM Plex Mono and Source Serif 4 are packaged from Fontsource with their licenses. [Motion Studio](https://github.com/sarupurisailalith/motion-studio) animated the actual web app captures with synthetic narration from OpenAI Sound. The repository shares its test runner, camera and hosting tools across Winter Labs projects.

## Reproduce it

From the repository root run npm test, then npm run build. Serve dist and open /crosswalk/. Run python test/flows.py crosswalk with the browser dependencies installed. From this folder run node --input-type=module -e "import {evaluate} from './evaluation.mjs'; console.log(evaluate())" to reproduce the benchmark. See ARCHITECTURE.md for exact bounds, state transitions and failure policy.
