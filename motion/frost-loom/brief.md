# Frost Loom · First light

## Scope

- Inputs and assets include the original game, generated lake and crystal artwork from OpenAI ImageGen and local Source Serif 4 and Outfit. No supplied footage, reference film or music.
- Deliverable is a 32.00 second non-looping game trailer. 1920 × 1080, 24 fps, 16:9 H.264 with stereo AAC sound effects and editable Motion Studio 2D source. No file-size target.
- Renderer uses Canvas, Motion Studio kit and the native game board drawing code. The story follows a single ice crystal as a lake becomes a puzzle.
- Colours are deep lake #042432, white ice #ddfbff, amber #ffd17b and warm type #fff5e6. Display text in Source Serif 4 regular. Supporting text in Outfit medium at least 36 px. Leave a 100 px margin around foreground text. Keep the distant cabin visible.
- Avoid simulated interface controls, scores, artificial claims, generic transitions, strobing, existing music, dialogue and text over busy parts of the art.

## Storyboard

| Seconds | Picture | Purpose | Exit | Carried object |
|---|---|---|---|---|
| 0–4 | Seed glints against the night. Frost Loom. | Open on the marked ice. | Push in | Central star |
| 4–8 | Three branching arms reveal the board. Three lengths. | Identify the tools. | Tilt across the grid | Twig |
| 8–14 | Select a length and reach a crystal. | Show a legal move. | Tighten on the tip | Amber |
| 14–20 | Continue the same solution. | Make limited supplies clear. | Pause before the final crystal | Ice |
| 20–24 | The last branch and a brief burst of ice. | Complete First light. | Retreat | Snow |
| 24–28 | A later live game pane. Eight panes. | Show variation. | Cut to night | Star |
| 28–32 | Frost Loom over the lake. | Hold on the playable title. | Hold | Star |

Motion follows quarter-second frost growth, 0.65 second quartic type reveals and cubic camera easing. Only the true crystal flares expand. Breathing room before the final link. Short sound-design accents for contacts, soft friction for ice and a restrained shimmer on release. Original Motion Studio effects, no music, no narration. Mix around −14 LUFS and no more than −1 dBTP. The timed hits live with the composition.

Unattended creative direction per the request for independent production. Check the diagnostic gates, review a contact sheet, then render, inspect, check audio sync and decode the full film. No additional critic rounds requested.

## Review

The final 1.92 seconds intentionally hold on the game title and call to play while the snow continues. The stillness detector flagged that reading hold. The 32-second encode passed blank, pop, sound timing and decode checks. The sparse effects mix measured −21.6 LUFS and −1.5 dBTP before encoding. Decoded AAC measured −21.7 LUFS and −0.6 dBTP and passed the audio gate. No voice or music is present.

To rebuild from the Winter Labs root, capture the desktop flow with the film flag, run `node motion/frost-loom/prepare.mjs` to copy the two game modules to the local render assets, then `python tools/film.py frost-loom --workers 2`.
