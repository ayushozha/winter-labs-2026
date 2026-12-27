# Twelve Bells · The midnight run

## Direction

- Unattended brief for a 26.00 s, 1920 × 1080, 16:9, 24 fps game trailer with editable Motion Studio source and stereo effects. No reference footage, supplied music, brand guide, file limit, looping or extra critic rounds.
- Use the game's real 2D Canvas movement and renderer, original OpenAI ImageGen theater background, instrument, title and ornament artwork and Source Serif 4. Oxblood #450511, gilded brass #ffca60, ivory #fff0bd and black enamel #0d1018. Make the illuminated hour the moving focal point. 94 px title margins, supporting text 38–76 px.
- The camera follows a continuous, centered twelve-strike run. No fabricated scores or reactions, simulated testimonials, random effects, stock music, hard strobing or trophy imagery.
- A single ceremonial clock stroke on each successful contact, plus soft stage effects at opening and midnight. Same chime pitch for all bells. No music or voice. Sync contacts to computed timestamps and inspect the Motion Studio sync and sparse audio gates.
- Motion follows mathematical play time for the dial. Camera ease is cubic over 2–4 s, a 0.4 s pointer sweep into the first strike, damped rebound of actual bell artwork, a held final celebration with falling paper. Check the gate report, review a 16-frame contact sheet, render, inspect and decode.

## Storyboard

| Seconds | Picture | Purpose | Exit | Carried object |
|---|---|---|---|---|
| 0–2 | Title over velvet, brass face, lit bell | Read the game | Start strike | Red hand |
| 2–6.2 | First two targets | Establish timing | Turn back | Hand |
| 6.2–10.5 | Direction reversal and faster swings | Show challenge | Golden hit | Bells |
| 10.5–15.5 | Streak grows | Reveal scoring | Push closer | Face |
| 15.5–20.7 | Faster final stretch | Build tension | Pull out | Target |
| 20.7–23.76 | Reach the twelfth bell | Resolve | All bells lit | Midnight |
| 23.76–26 | Confetti falls | Hold on the original title | End | Clock |

Prepare with `node motion/twelve-bells/prepare.mjs` before running the shared film renderer. This copies both original game modules into the isolated render folder.

## Delivery review

Motion Studio flagged a visual cut at 23.792 seconds. Six neighboring frames confirm it is the twelfth strike lighting all bells for the first time and the score changing to Midnight. Both audio and sync gates passed. All 624 frames decoded at 1920 × 1080, 24 fps.
