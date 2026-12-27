# Foldbench · A paper tray that fits the sheet

[Try it live](https://winterlabs.srv1165436.hstgr.cloud/foldbench/) · [Watch the 42-second demo](https://winterlabs.srv1165436.hstgr.cloud/foldbench/watch.html) · [Source and tests](https://github.com/ayushozha/winter-labs-2026/tree/main/projects/foldbench)

A handful of little parts needs a home. The nearest box is the wrong size. There's a sheet of card on the desk. Can it become a tray with a specific footprint?

Foldbench is a one-page paper workshop for people organizing a desk, sorting small parts or teaching nets of solids. Adjust the base and walls in millimetres, drag the tray around, unfold it and take the same geometry straight to an SVG or printout.

## Try to break it

1. Start on A4. The 172 × 104 mm floor and 32 mm walls need a 236 × 168 mm net.
2. Make the tray 310 mm wide, keep the depth at 104 and set the walls to 35 mm. The net now measures 380 × 174 mm. Foldbench blocks both print and download.
3. Use **Scale to fit**. The floor becomes 230 × 77 mm and the walls become 25 mm high. Its 280 × 127 mm net fits in the reserved space.
4. Switch to Cut sheet. Print at actual size with headers off and check the 50 mm line with a ruler. The colored paper is a preview. Only the black linework, labels and scale check print.

## Building the corners

The same nine surfaces drive the 3D preview and the cut pattern. Four tapered tabs rotate around hinges on two moving walls. The other walls close last. A Canvas renderer projects each face to the screen. The print engine reads those vertices in the completely flat pose and emits an SVG with physical units.

An early design problem was how to reserve space for a test line when the sheet turns. The fit calculation evaluates both orientations with an 8 mm perimeter margin and a further 15 mm footer. The adjustment searches for a common scale, floors to whole millimetres and respects minimum dimensions.

## Testing and limits

The automated checks compare every face's pairwise vertex distances across 100 fold positions, verify one connected 20-segment cut loop, and test both orientations for 7,616 combinations of size and paper. Browser tests also download the SVG and measure a one-page PDF produced by Chromium. An early cut of the film jumped between editor states. The final version runs the actual fold renderer on the Motion Studio timeline.

This is a digital prototype. A physical tray has yet to be cut or tested. Paper thickness, glue and printer scaling can affect the fit. The next experiment is to measure the same tray in several card stocks and add thickness compensation based on those results.

## How the project was made

This solo prototype was made for the Silicon Valley Buildathon at Ayush Ojha’s request. OpenAI Codex designed the mechanism and interface, wrote the code and tests, prepared the text and composed the video. OpenAI ImageGen created the layout reference. The tray, print geometry and paper texture are procedural. Motion Studio rendered the film with OpenAI Sound synthetic narration. Shared Winter Labs code handles captures, camera moves and deployment.

## Reproduce it

Serve the repository's generated `dist` after `npm run build` under Node 24. Visit `/foldbench/`. No runtime service or external font is needed. Run `node --test projects/foldbench/geometry.test.mjs` and then `python test/flows.py foldbench --film` with the browser prerequisites in the repository README. The desktop test writes a sample tray.pdf alongside the captures.

Paper settings are A5, A4, A3 and US Letter. Input limits are 20–500 mm for each base dimension and 6–90 mm for wall height. SVG lines are centered on the nominal cut. Once printed, cut along solid lines, crease dashed ones, fold the two walls with tabs and turn those tabs in, then bring up the end walls and attach them to the tabs.

The film lives in `motion/foldbench`. Its fold sequence uses the exact renderer from this directory with an explicit camera angle and progress for each frame.
