# Fair Circuit

[Open the planner](https://winterlabs.srv1165436.hstgr.cloud/fair-circuit/) · [Watch the 2 min 6 s walkthrough](https://winterlabs.srv1165436.hstgr.cloud/fair-circuit/watch.html) · [Cosmo Hacks 2026](https://cosmohacks.devpost.com/)

A ninth student joins a workshop fair. Each of the three rooms already has a full list. Fair Circuit helps a student club decide whether everyone can still attend two different workshops, see the tradeoffs and print a pass for each person.

The example is fictional. The tool plans two rounds of voluntary activities for 1 to 12 students at three workshops. It runs locally in one tab and uses short aliases. Nothing is uploaded or saved for the next visit.

## Reproduce the ninth student scenario

1. Begin with the sample. All eight students have a star for their first choice and a circle for their second. Mira cannot attend Stargazing in round two. Sage cannot attend Paper lab in round one.
2. Select **New draw** once. Fern moves from the second Paper lab session to the first. The aggregate score remains eight first choices and eight second choices.
3. Open **Edit requests**. Choose **Add student** and enter **Echo**. Select **Plant press** first and **Paper lab** second. Block **R1 · Plant press**. Select **Build rotations**.
4. See the missing seat in each round. The old passes and download are unavailable. A complete plan has to include every student.
5. If the room really has space, choose **Review seat limits**. In this fictional example, raise Paper lab from 3 to 4 seats per round. Rebuild.
6. All nine now get their first choice. Echo visits Paper lab, then Plant press. The diamond shows Rowan’s third choice. Check the plan with the group before using **Print passes** or **Download CSV**.

## Run locally

From the repository root, use Python 3.10 or newer to serve the static files.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory projects/fair-circuit
```

Visit [the planner](http://127.0.0.1:8080/) in a modern browser with JavaScript, structuredClone, native dialogs and CSS Grid. No external account, environment variables, package install or server-side computation is required.

## How it works

**Hard constraints.** Everyone needs one workshop per round. No student can repeat a workshop, occupy a blocked slot or exceed a room’s capacity. There is one optional blocked slot per person. A candidate route is one of six ordered pairs of distinct workshops. Remove pairs that overlap the blocked slot. The remaining workshop after the first and second preferences is considered acceptable as a third choice.

**Exact objective.** Maximize how many first choices are met. Among tied plans, maximize second choices. For a roster of size N, the score gives a first choice N + 1 points and a second choice one point. Since at most N second choices can be met, one additional first choice always wins.

**Dynamic programming.** For each person in the draw order, try each allowed route with available seats. Deduct two seats, solve the rest, restore the seats and keep the best complete result. The same roster suffix and six remaining seat counts lead to the same subproblem. A cache keyed by that suffix and a base-13 encoding of the counts avoids repeated work. A route with no complete continuation is discarded. A branch meeting every remaining first and second choice cannot be improved, so the search can stop early.

**Draws and limits.** A seeded shuffle changes person and route order. The first schedule at the best score wins a tie. This makes a given roster, input order and draw reproducible. Tied plans are not sampled uniformly and a new draw can repeat a plan. Equal aggregate scores can affect individuals differently. The planner does not guarantee a particular student a first or second choice. It does not make enrollment decisions. Confirm constraints and actual capacity with participants before printing.

**Output.** The CSV contains the alias, both workshop names, both preference ranks and the draw number. It cannot restore the original requests. Print CSS provides individual passes without preference ratings. Download or print before resetting or closing the tab.

## Tests

With Node.js 22 or newer run the model tests.

```sh
node --test projects/fair-circuit/model.test.mjs
```

The tests compare the solver against an independent exhaustive enumeration on 140 small instances across three draws. Additional tests cover blocked slots, no-repeat conflicts, a full roster, export structure and the ninth student case.

With Python Playwright and Chromium installed, run the browser tests.

```sh
npm run build
python test/flows.py fair-circuit
```

The flow changes requests, swaps preferences, checks a deterministic redraw, handles infeasibility, inspects the CSV, verifies pass previews and tests A4 and US Letter PDF layout for the nine-person sample. The print tests use Chromium’s rendering. A physical printer has not been tested.

## Credits and AI disclosure

OpenAI Codex developed the concept, implementation, tests, original SVG marks, written materials and film composition for Ayush Ojha. OpenAI ImageGen produced an interface design reference. The final interface uses HTML, CSS and original SVG artwork. OpenAI Sound provided narration. Motion Studio rendered the film from app captures, original graphics and procedural effects. The planner uses an exact JavaScript algorithm without an AI service. The bundled [Outfit](https://fontsource.org/fonts/outfit) font is distributed under its [SIL Open Font License](assets/OFL-outfit.txt).
