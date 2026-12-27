# Assets and credits

## Application

Chimeglass uses original SVG paths for the mark and controls. Canvas 2D draws the two-second amplitude envelope from sample values. The synthetic Doorbell, Knock, Timer and practice chimes are defined in [signal.mjs](signal.mjs). No household recording, pretrained model or third-party audio is bundled.

The locally served [Inter](https://fontsource.org/fonts/inter) Latin variable font uses the [SIL Open Font License 1.1](assets/OFL-inter.txt). The presentation embeds subsets of this typeface. The app has no runtime library dependencies.

## Development and presentation

Ayush Ojha commissioned this project for AGENTRA 2K26. OpenAI Codex created the concept, app, signal analysis, tests, writing, deck and motion composition. OpenAI ImageGen provided a design study. The shipped interface and illustrations use native markup, code and SVG.

The poster and demo come from an original Motion Studio composition. Screen captures show this app running with deterministic practice data and a simulated MediaStream. Measurements and audio examples derive from the same functions used by the monitor. Motion Studio synthesized transition and interaction sounds. The film contains no music, narration, third-party recordings or stock footage.

Browser tests and captures use Playwright with Chromium. ReportLab and fontTools produced the slide deck. FFmpeg and ffprobe encoded and inspected the demonstration.
