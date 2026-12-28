# Spout Scout

A 28-second, 1920 × 1080, 24 fps short with English on-screen instructions and timed sound effects. No dialogue or music. The final MP4 plays once.

## Storyboard

| Time | Picture | Transition |
|---|---|---|
| 0–2.93 | Cream and gold title above a bright-eyed hare on a whale | Sea foam floods the frame |
| 2.93–8.46 | A first charge traces a dotted arc and lights the lamp | Rising wave |
| 8.46–11.48 | An early release ends in a splash | Return to the same launch |
| 11.48–14.86 | A bullseye triggers the streak | Sea foam |
| 14.86–19.57 | A moving beacon and predictive line | Sea foam |
| 19.57–24.46 | The last crossing and a burst of fireworks | Sea foam |
| 24.46–28 | Spout Scout and a replay invitation | Hold until the end |

## Build and review

The film uses the Motion Studio 2D scaffold, the campaign camera kit and the original Canvas artwork from Spout Scout. The sibling scripts bay.js and paint.js are copies of the game logic and renderer. Copy them again before rebuilding if the game changes. Render from the campaign root with `python tools/film.py frost-signal --workers 1 --subframes 1`.

Original scenery uses ink #09243f, ice #87ffe3, scarf #ff634d, warm gold #ffda6f and cream #fff9df. Type uses local Arial Black and Trebuchet MS. The camera slowly tracks forward. The shot selection uses real game trajectories. Each release, splash and landing has a short generated Motion Studio effect. No screenshots, borrowed footage, drawn mock interface, music or external requests are used. Check the contact sheet, poster, effect timing, frame count, H.264/AAC stream and full decode.

The brief was developed for unattended production using the existing campaign defaults. No review rounds were requested. The editable composition keeps the stage replayable at any instant.
