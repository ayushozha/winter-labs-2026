# Frostline · Creative Arts, Graphic Design and Digital Media

[Try it live](https://winterlabs.srv1165436.hstgr.cloud/frostline/) · [Watch the 42-second demo](https://winterlabs.srv1165436.hstgr.cloud/frostline/watch.html) · [Source and tests](https://github.com/ayushozha/winter-labs-2026/tree/main/projects/frostline)

Cutting a paper snowflake gives a small, startling reward. Open a fold and one cut has become a pattern. How can someone sketch a snowflake on a phone and get that same surprise?

Frostline gives a classroom, a card maker or a curious doodler a brush that draws in six directions. A hand-drawn stroke is a separate layer from the generated branches. Keep your line while changing what grows underneath it.

## Try this

1. Drag a shallow wave between the two top arms. One gesture runs around the entire crystal.
2. Take Branches down to four. Push Lace up to 0.95 and select Hollow plates. The hand-drawn wave survives the change.
3. Pick Lilac. Replay the growth, undo a change, then export a transparent SVG. Zoom into a joint to inspect the paths.

## From gesture to vector

JavaScript builds a single arm from tapered ribs, side needles and nested polygons. Six rotations of that geometry, spaced 60 degrees apart, form the crystal. Pointer coordinates are converted to the same units as the geometry. The editor, playback and export all use the same paths. The night sky stays in the editor so the drawing can sit on a print layout.

A test found that the widest plates in a sparse design could reach past the export boundary. Capping their radius fixed that edge case. The test suite checks 300 generated variations, the exact six rotations, invalid saved data and a dedicated regression for two branches. The browser test downloads the SVG, parses it and checks that all six groups include the sketch.

## Limits and next steps

The working prototype stores one design in this browser when storage is available. It supports 50 strokes with up to 540 points each. The replay is an artistic reveal. The pattern is a geometry exercise, with no claim to simulate actual ice growth. A useful next step would be a printable six-wedge folding guide derived from the same paths.

## How the project was made

This is a new solo project for Dev Winter of Creativity. Ayush Ojha requested an autonomous build. OpenAI Codex developed the concept, wrote the geometry and interface, ran tests, prepared this description and composed the demo. OpenAI ImageGen supplied the layout reference. All crystal shapes and the sky in the app are drawn in code. The film uses Motion Studio, actual browser captures, synthetic narration from OpenAI Sound and the shared Winter Labs camera and deployment tools.

## Reproduce it

From the repository root with Node 24, run `npm run build` and serve `dist` on a local HTTP server, then open `/frostline/`. Run `node --test projects/frostline/crystal.test.mjs` for geometry checks and `python test/flows.py frostline --film` with the repository browser prerequisites for desktop and mobile. The test writes the exported crystal next to the screenshots. The editor has no service dependency and sends no brush data.

The film composition and production notes are in `motion/frostline`. The script is in `captions.vtt`.
