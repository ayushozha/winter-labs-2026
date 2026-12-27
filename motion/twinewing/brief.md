# Twinewing • Flight through the lantern orchard

<inputs> A cinematic gameplay short for the PWR Global Build Challenge. Show the timing game, the score and how route choice changes the nectar total. Credit Codex in the accompanying README.
<assets> Use the project's own drawing functions, original procedural bat characters, illustrated orchard by OpenAI ImageGen and local Inter under SIL OFL. The background is static. No stock plates or borrowed characters.
<footage> Execute the actual flight module and its validated playthroughs frame by frame. The counts before a catch are inputs, and the course code supplies the results.
<deliverable> 38 seconds at 24 fps, progressive 1920 × 1080, 16:9 H.264 and stereo AAC. Single play. Keep HTML source and the asset preparation script.
<formats> One widescreen timeline. Top inset 90 px for score and grove, bottom baseline 984 px for explanatory text.
<renderer> Motion Studio 2D Canvas with local assets, deterministic frame selection and a constant simulation clock independent of wall time.
<concept> The two bats trade roles as the thread lands on a flower. A shortcut saves catches but costs one of the drops.
<art direction> Deep indigo twilight with apricot wing edges. Draw branch tips, glow, silk, lantern ribs and flight arc in the game's native coordinate system.
<banned> No votes, rankings, promotional claims, third-party footage, real names on screen, camera shake or strobe. No music or narration.
<structure> Open on the pair. Follow a complete first grove. Cut to the short route in the fourth. Follow the final catches in grove eight. End on the lantern.
<motion rules> Use hinged flapping, circular movement, handoffs, small spark bursts and directional wipes. Screen score and counter reflect game state. Keep all demonstration inputs on real levels.
<audio> Generate synchronized, nonmusical Motion Studio effects at transfers, fruit pickups and cuts. Leave space between adjacent impacts.
<build> Run node motion/twinewing/prepare.mjs, then the repository film runner for twinewing. HTML compilation uses kit.js and camera.js from the runner.
<gotchas> Render traces derive from course geometry. A changed level should fail the reachability check until its demonstration inputs are retested. The end title has no hyperlinks.
<verify> Run the timing check, decode the MP4, verify audio synchronization, inspect the contact sheet and test served playback.
<review> Review the two gameplay outcomes, the last catch and static title. All source paths relative.
<start> Establish the silk pairing before the first swing.
