# Motion Studio productions

The 16:9 demo films use [Motion Studio](https://github.com/sarupurisailalith/motion-studio/tree/2ddcaae9e9ceb11db054238cbc28c736e76f434e), pinned at 2ddcaae9e9ceb11db054238cbc28c736e76f434e. The renderer copies its unmodified kit.js from the pinned checkout. The license and notice are included here. The camera helpers and scene direction are original. Each composition provides a deterministic seek operation, a timed effects list and its own artwork or real app captures. The video links are in the individual project notes.

To recreate the visuals, check out that upstream revision at .studio, install its dependencies, install Playwright Chromium in your Python environment and install FFmpeg. Run the following from the repository root. Replace relay-desk with the project slug as appropriate.

```sh
npm run build
python test/flows.py relay-desk --film
python tools/film.py relay-desk --sheet
```

A full render uses `python tools/film.py relay-desk`. For narrated films, supply a recording matching the caption times at motion/relay-desk/audio/voice.wav first. Original audio continuation files and temporary render caches are excluded. The tool generates the effects stem with Motion Studio, masters the mix, encodes H.264/AAC and checks effect timing, frame count and decode integrity. The verification file records the delivered film's content hash.
