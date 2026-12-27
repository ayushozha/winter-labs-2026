# Hourfold · A field guide for scheduling agents

[Try it live](https://winterlabs.srv1165436.hstgr.cloud/hourfold/) · [Watch the 63-second demo](https://winterlabs.srv1165436.hstgr.cloud/hourfold/watch.html) · [Source and tests](https://github.com/ayushozha/winter-labs-2026/tree/main/projects/hourfold)

A scheduler sees “1:30 in New York” on November 1, 2026. Both 05:30 UTC and 06:30 UTC fit. Choosing one silently could move the meeting by an hour.

Hourfold pairs a browser inspector with [a reusable Knolo knowledge pack](knowledge/README.md). The inspector takes a zone, date and clock time. It computes the true UTC intervals behind each local reading. When clocks go backward, both results appear with their offsets. Choose earlier or later to save a decision. A skipped time has no exportable candidate. Its next valid minute is available as a separate inspection.

## Try three different boundaries

1. In the fall New York example, select **Later** and save the JSON. It contains both candidates, the chosen 06:30 UTC instant and the database version.
2. Choose **New York · spring**. At 02:15 the clock is inside a one-hour gap. Inspect 03:00 without silently rescheduling anything.
3. Try Lord Howe Island or Apia. The first repeats thirty minutes, the second skips a whole date.

In **Knowledge pack**, search for a guide or inspect the saved “repeated time” MCP query. The displayed JSON comes from a real Knolo CLI export, verification and citation. Search in this screen filters the local guides. Use **Download pack** for the image and scripts to reproduce MCP retrieval. The retrieval evidence and the time calculations have distinct checks.

The inspector uses minute precision for 19 zones from 2011 through 2028 with IANA 2026f. The clock table is a snapshot and future rules can change. The chart is a schematic of possible instants. Exporting a decision does not create an appointment.

## How the project was made

Entry for [Knolo challenge lane 3](https://github.com/HiveForensics-AI/knolo-core/issues/294). Ayush requested the entry. OpenAI Codex authored the guides, code and tests and ran the local tools. The pack is licensed under Apache-2.0. ImageGen supplied a design study. The browser draws the time chart in SVG. The demo uses Motion Studio, captured UI and OpenAI Sound narration.

## Reproduce it

From the repository root, run `npm run build`, `node --test projects/hourfold/clock.test.mjs` and `python test/flows.py hourfold` with the repository browser dependencies. For table generation install tools-local/requirements.txt and run `python projects/hourfold/tools-local/generate.py`. The generator loads only the pinned tzdata wheel. It scans in three-hour steps and bisects observed jumps to minute precision, assuming at most one change per interval in the covered data. The separate Python round-trip method tests five readings around each observed transition, totaling 2,405 samples. The browser tests also check choice reset, gap handling, case browsing, the pack archive, JSON output and mobile layout.

To verify the receipt and rebuild the image, see [knowledge/README.md](knowledge/README.md). Run `python projects/hourfold/tools-local/package_guide.py` to refresh the download from the public files. The archive includes only an explicit list of thirteen distribution files.

References include [PEP 495](https://peps.python.org/pep-0495/), [Python zoneinfo](https://docs.python.org/3/library/zoneinfo.html) and [IANA time-zone data](https://data.iana.org/time-zones/tz-link.html).
