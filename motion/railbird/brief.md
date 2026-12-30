# Railbird · The carbon crossing

A 30-second gameplay film for the Deckeins and CaptainAI Vibe Coding Challenge. The single 1920 × 1080 master runs at 24 fps with English on-screen cues, clicks, swishes and arrival ticks. The soundtrack has no voice or music.

## Storyboard

| Seconds | Picture | Sound |
|---|---|---|
| 0–3.18 | A mountain viaduct above a perforated Railbird ticket. The bird swoops into place and a valley pass is stamped. | Swipe and punch |
| 3.18–8.95 | A five-stop progress line opens over the game. Choose coach, then take the train three times. | Pointer clicks |
| 8.95–14.75 | The clock shows 25 minutes over budget. Switching the last leg to coach makes the deadline. | First arrival |
| 14.75–20.41 | Change the second leg to a car on a tighter schedule. The remaining budget is just 0.4 kg CO₂e. | Second arrival |
| 20.41–26.35 | Spend the car allowance on the opening leg. Two coach rides close the third crossing on time. | Third arrival |
| 26.35–30 | A sweep of wings brings back the poster and a dark return ticket. | Final punch |

## Production and checks

OpenAI Codex created the Motion Studio composition, storyboard and capture routine. The original game shipped its own illustration made with OpenAI image generation, bird mark and control artwork. The film uses the original panorama, the game’s SVG mark, Arial Black and Arial, and its cream, ink, vermilion and teal colors. A gold progress line follows each section. The upper half is editorial framing. The planning panel is captured directly from the game with Playwright. The cursor is animated from measured button geometry. Prices and estimates are rendered by the game. Background travel illustration, UI, timing and all effects load locally.

Run `python motion/railbird/capture.py <folder-containing-index.html-and-crossing.png>` from the campaign root to rebuild the controls after a game update. The script reads the entry without changing it and records both source files’ SHA-256 checksums in `captures.js`. It performs the extra rail choice and requires a "Try a swap" response, followed by a successful result on each route. Check the screenshots if any layout changes. Camera offsets in `railbird.html` assume a 1584 CSS pixel viewport.

Run `python tools/film.py railbird --workers 1 --subframes 1` using the campaign environment. The film uses the shared kit.js and camera.js. The build copies input PNGs from `projects/railbird/assets` into the composition at render time. All path references are relative. Check the complete decode, duration, contact sheet, sound cues and the H.264/AAC stream metadata in `verification.json`.
