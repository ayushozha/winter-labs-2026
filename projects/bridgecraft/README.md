# Bridgecraft

[Open the editor](https://winterlabs.srv1165436.hstgr.cloud/bridgecraft/) · [Watch the 52-second walkthrough](https://winterlabs.srv1165436.hstgr.cloud/bridgecraft/watch.html) · [Syntax Hacks 2026](https://syntax-hacks-2026.devpost.com/)

Cut an O out of a paper sign and the center comes loose. Bridgecraft helps student clubs, art classes and sign makers find those pieces before printing. It adds narrow strips of paper, previews the ink and exports the resulting outlines as a self-contained SVG.

## Try it

1. Start with **BLOOM**. The B has two enclosed pieces, and each O has one.
2. Turn off **Add bridges**. Loose pieces appear in coral. Select **Ink preview** to see how the lettering would fill in when those pieces drop out.
3. Turn bridges back on. Choose **Vertical** or **Horizontal** to see how changing the direction changes the printed letter. Auto picks a path that passes through as little ink as possible on one of four straight lines through each island's center.
4. Try **BOOK 8**, horizontal bridges, 150 mm paper width and a 2 mm bridge. The editor checks all six enclosed pieces. The exported SVG is 150 × 70 mm and contains its own outlines.
5. Use **Print** at actual size. Verify the 50 mm reference line on the printout before using it as a template. The dark areas mark the openings. Both export actions follow the current bridge setting, even if bridges are switched off.

## Run locally

From the repository root, use Python 3.10 or newer to start a local web server.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory projects/bridgecraft
```

Open [the editor](http://127.0.0.1:8080/) in a current browser. It uses locally bundled fonts and standard Canvas, SVG, native dialog and file download APIs. It has no service dependencies and sends no design data anywhere.

## What makes a bridge

A browser canvas draws each letter into a 1,440 × 672 binary mask. A four-neighbor flood fill starts in the outside margin. Each remaining connected paper region is a loose island. The editor finds a pixel inside it close to the center, considers straight paths to the outside, and keeps a stripe of paper along the chosen path. A second flood fill checks that every remaining paper region reaches the border. The ink preview includes any pieces still detached.

The SVG exporter traces directed boundary edges. It removes collinear vertices and uses the even-odd fill rule for nested outlines. Grid cells touching only at a corner do not count as connected. Paths are derived from the bitmap and retain fine stair steps at high zoom. They are suitable for print templates. They are not a machine-specific toolpath.

The editor accepts nine uppercase Latin letters, digits or spaces and uses Anton or Inter Black. It approximates the requested bridge width to the nearest grid cell. Large bridges can obscure details. Connectivity alone cannot predict material strength or the accuracy of a printer. The prototype has no physical print validation and no automatic storage.

## Tests

With Node.js 22 or newer, run `node --test projects/bridgecraft/stencil.test.mjs`. The six tests cover loose pieces, corner contacts, multiple counters, directions, SVG dimensions, malformed inputs and exhaustive shape-area conservation across all 512 binary 3 × 3 interiors.

With Python Playwright and Chromium installed, run `npm run build` then `python test/flows.py bridgecraft`. The desktop and phone flows verify the switch, ink view, font choice, direction changes, numbers, keyboard input, SVG download, print layout, help and reset.

## Credits

OpenAI Codex designed, coded, tested and documented Bridgecraft at Ayush Ojha’s request. OpenAI ImageGen created the initial design concept. The editor uses original JavaScript, HTML, CSS and SVG. The film uses Motion Studio, real browser captures, an illustrated mechanism, original effects and OpenAI Sound narration. [Anton](assets/OFL-anton.txt) and [Inter](assets/OFL-inter.txt) are distributed under the SIL Open Font License.
