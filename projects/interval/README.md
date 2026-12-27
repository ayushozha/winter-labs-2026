# Interval · Cognitive neuroscience education

[Try it live](https://winterlabs.srv1165436.hstgr.cloud/interval/) · [Watch the 46-second demo](https://winterlabs.srv1165436.hstgr.cloud/interval/watch.html) · [Source and tests](https://github.com/ayushozha/winter-labs-2026/tree/main/projects/interval)

## Can two gaps change what you recall?

A pickup code on a screen stays visible for just a few seconds. Does **482 731 605** seem easier to remember than **482731605**? Interval turns that everyday question into a visual exercise in immediate serial recall, the act of remembering items in order.

An external grouping might provide landmarks for remembering where each item belongs. Someone looking at an evenly spaced line might also form their own groups. Both are plausible. Before starting, predict which format will help you and which positions will be hardest.

## Try the experiment

Select **Start trial**. Study the nine digits for four seconds. Then type or tap one digit per position. Use ? when you draw a blank. Submit and continue at your own pace. The app waits until the end to reveal the outcomes, so the first few scores cannot influence the later guesses.

Every pair includes both formats. Two pairs begin with each format in randomized order. The type size, overall line width and nominal display time stay fixed. Wider gaps after positions three and six come out of the space between the other digits. Each line has nine distinct digits. Switching away during a timed display cancels it and produces a replacement in the same condition.

## Read your own pattern

A digit earns one point only in the correct position. Each layout has four lines, or 36 positions. Compare the totals, perfect lines and individual columns. A tie can hide different patterns at the beginning, middle and end. Download a CSV to audit the counts, including elapsed display times.

The film and screenshots use scripted responses to exercise the scoring. No research participants were recruited. One brief session cannot diagnose memory, establish a neural mechanism or generalize to other people. List difficulty, practice, fatigue, screen timing and self-chosen groups all matter. A follow-up study could rotate the same lists across conditions between consenting participants with appropriate review.

## Software checks

10,000 simulated sessions cover all six valid pair orders. Browser tests verify the four-second boundary, visible spacing, hidden-tab replacement, keyboard and touch entry, and exported totals. Session data stays in the current page and disappears on reset or reload.

## References

- [Cowan & Hardman, Memory, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8908602/). Their experiments on serial recall and repeated items motivated the choice to use distinct digits.
- [Deconfounding Serial Recall, Journal of Memory and Language, 2002](https://pmc.ncbi.nlm.nih.gov/articles/PMC10028597/). The discussion of grouping and recall order motivated scoring each position separately. Interval has its own protocol.
- All targets come from the local randomizer. The demonstration inputs are scripted. No external dataset or participant records were used.

## How the project was made

OpenAI Codex handled concept development, coding, tests, research synthesis, submission writing and demo production at Ayush Ojha’s request. OpenAI ImageGen supplied a visual reference for the instrument. The interface is HTML, CSS, SVG and JavaScript, with [Archivo](https://fontsource.org/fonts/archivo) and [Share Tech Mono](https://fontsource.org/fonts/share-tech-mono) under the licenses in assets. [Motion Studio](https://github.com/sarupurisailalith/motion-studio) animates app captures and original graphics with synthetic narration from OpenAI Sound. Winter Labs supplies shared browser tests, camera helpers and hosting.

## Reproduce it

Run npm test, npm run build and python test/flows.py interval from the repository root with the browser dependencies installed. Or serve this directory with a static HTTP server and visit index.html. The synthetic example is reproducible via test/flow_interval.py. The regular app draws fresh trials on every start.
