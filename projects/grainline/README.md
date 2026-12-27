# Grainline

[Plan an offcut](https://winterlabs.srv1165436.hstgr.cloud/grainline/) · [Watch the walkthrough](https://winterlabs.srv1165436.hstgr.cloud/grainline/watch.html) · [NXT-G3N:NOW](https://luma.com/hbugupos)

A maker has a leftover sheet, two unusable patches and four rectangular pieces to mark. A simple pass fits only three pieces. Can the fourth fit without changing the material? Grainline gives an inspectable answer using the maker’s own dimensions. It runs in the browser on one worker and needs no remote model, service or account.

## Try the planner

Start from the repository root with Python 3.10 or newer. Open [localhost](http://127.0.0.1:8080/) in a modern browser with ES modules, SVG and Web Workers. The HTTP server lets the browser load the worker. The planner makes no external requests.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory projects/grainline
```

1. In **Side panel**, switch between **First fit** and **Best fit**. Both views use the same dimensions. The second view moves the blue panel down and puts both small squares above it.
2. Set the sheet size and use **Mark defects** to block missing or damaged squares. Tap cells or use the arrow keys and Space. Undo a mark or clear them all.
3. Enter dimensions in multiples of 100 mm. Include your own cutting and trimming margins. The grain runs horizontally. A closed lock keeps the part’s length horizontal. Only unlock it if the material permits a 90° turn.
4. **Fit pieces** recalculates the layout. **Part locations** shows each part’s top-left coordinate and its orientation. X increases to the right and Y increases down the sheet.
5. Save a JSON plan to resume the inputs later, or an SVG drawing for the selected result and its coordinates. The plan file stores dimensions as cell counts and the blocked cells as zero-based indices in row-major order. Reopening a plan recomputes the layout. Save your plan before changing examples or closing the page.

## What the two examples establish

| Example | Change | Fitted pieces | Clear area used |
|---|---|---:|---:|
| Side panel | First fit | 3 of 4 | 44 of 66 cells, 66.7% |
| Side panel | Best fit | 4 of 4 | 53 of 66 cells, 80.3% |
| Long rail | Keep A horizontal | 3 of 4 | 34 of 67 cells, 50.7% |
| Long rail | Allow A to turn | 4 of 4 | 48 of 67 cells, 71.6% |

These are reproducible layouts on illustrated stock. They demonstrate geometry only. The program calculates clear area as the total sheet area less the marked cells. Every cell is 100 × 100 mm. A blocked cell contributes nothing to the denominator. A sheet with no clear cells displays 0% used.

## How the search works

The planner lists placements that stay within the sheet, avoid blocked cells and honor orientation locks. The first pass considers parts by decreasing area and tries horizontal placements in row order before trying rotation. The search then considers alternative placements, including omitting pieces. It prioritizes **the number of fitted parts** and breaks ties by occupied area. Identical copies can exchange labels, so the search explores their placements in increasing order. It drops branches that cannot match the best piece count.

If every part fits or the search exhausts the remaining candidates, the result is **Optimal** for this objective on this grid. If the search reaches 45,000 visited states, **Best found** identifies a feasible result whose optimality remains open. In both cases a separate validator checks all coordinates, part identities, counts, orientation and occupied cells. Editing the input discards obsolete results and cancels any running worker.

The app supports one sheet ranging from 3 × 3 to 12 × 8 cells, up to six part types and at most twelve pieces. It approximates missing areas by whole cells. It does not calculate a blade path, cutting sequence, kerf, defects smaller than a cell or the strength of the material. The SVG is a planning guide. Check the actual stock, tool access and clearances before fabrication.

## Verify the result

```sh
node --test projects/grainline/planner.test.mjs
npm run build
python test/flows.py grainline
```

Use Node 20+ and Python with Playwright and Chromium for the browser tests. A separate brute-force implementation checks both objectives on all 512 defect patterns for one three-by-three case, plus 40 varied rotation and quantity cases. The browser flow exercises desktop and mobile, keyboard marking, input validation, plan reloads and SVG downloads with parsed placement labels.

## Sources and assistance

The layout model, input examples and SVG graphics are original to this project. [Inter](https://fontsource.org/fonts/inter) is bundled under its [SIL Open Font License](assets/OFL-inter.txt).

OpenAI Codex conceived the project for Ayush Ojha, wrote the solver, browser interface, tests, documentation and film composition, and ran the checks. OpenAI ImageGen supplied a design study. OpenAI Sound supplied the English narration. Motion Studio rendered the tested application captures, explanatory vector diagrams and procedural effects. The running planner uses deterministic search.
