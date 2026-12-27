# Chimeglass

[Open the sound monitor](https://winterlabs.srv1165436.hstgr.cloud/chimeglass/) · [Watch the 2 min 8 s demo](https://winterlabs.srv1165436.hstgr.cloud/chimeglass/watch.html) · [Read the presentation](presentation.pdf) · [AGENTRA 2K26](https://agentra-2k26.devpost.com/)

A washing machine finishes its cycle. Someone wearing headphones misses the chime. A visual prompt could help them decide when to check on the laundry. Chimeglass lets a person teach their browser the sound of a particular machine. A small, local classifier compares later sounds with the example and shows a suggested name in large type.

This accessibility prototype is for everyday, noncritical cues. It can miss a sound or identify it incorrectly. Never rely on it for alarms or emergencies.

## Try a controlled example

The following demonstration works without speakers, files or microphone access.

1. Open **How it works** using the question mark. Choose **Check the practice chime**. The monitor shows **No clear match**. The library only knows the three built-in examples.
2. Choose **Teach a sound**, then **Use the practice chime**. Keep the proposed name **Washer** and choose **Add sound**.
3. Open **How it works** and check the practice chime again. Look for **Possible match** and **Washer**. The test sound is quieter and begins 110 milliseconds later than the teaching example.
4. Remove Washer using the cross next to its name. Check again to see the classifier withhold the label.

The first test's best similarity is 0.416 for Doorbell. After teaching, Washer leads with 1.000, rounded to three decimals. Both signals come from the same synthesis function. These are similarity scores for a controlled exercise. They cannot estimate recognition accuracy in real rooms.

## Try a different sound

- **Preview** draws a silent two-second envelope. The three built-in examples also have **Play sample**. Playback starts only on request.
- **Teach a sound** can take a short file or a two-second recording. Select a browser-supported file of at most 5 MiB. The browser decodes the file locally and analyzes its first two seconds. Choose a distinctive sound near the start. Avoid recordings of people or private conversations.
- **How it works** has a **Check an audio file** option for a second clip. To try a live input, use **Start listening** and allow microphone access. Keep the tab visible. Stop the microphone with **Stop listening**.
- **Taught sounds** retain their names, 125 envelope bars and two small feature vectors in memory. Reloading removes them all. The library accepts twelve taught examples with distinct names.

## Run from source

Use Python 3.10 or newer in the repository root.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory projects/chimeglass
```

Open [the local page](http://127.0.0.1:8080/) in a modern browser. Microphone capture requires a secure context such as loopback or HTTPS, Web Audio, AudioWorklet, a microphone and permission. The practice exercise needs none of those permissions. There is no model download, API key, sign-in or package installation for the app.

For the signal and matching tests, use Node.js 22 or newer.

```sh
node --test projects/chimeglass/signal.test.mjs
```

For desktop and mobile checks, install Python Playwright and its Chromium browser. Then run the following commands from the repository root.

```sh
npm run build
python test/flows.py chimeglass
```

These tests use synthesized signals and a simulated microphone. They exercise file decoding, onset shifts, quiet and invalid inputs, teaching, rechecking, removal, denial, cancellation and release of audio tracks.

## How recognition works

1. **Capture.** A Web Audio worklet supplies mono blocks to a segmenter. For live input the segmenter watches 10 ms energy readings for a rise above an adaptive floor. It collects two seconds, then waits for a quiet interval before rearming. Files and teaching clips take the first two seconds directly.
2. **Features.** Resample to 12 kHz and align the onset. A 512-point Hann-windowed Fourier transform advances in 480-sample steps. Pool the frequency magnitudes into 32 bands and keep 50 measurements of energy over time. Normalize both vectors. Each label contributes one example.
3. **Decision.** A nearest-neighbor classifier scores frequency similarity with weight 0.62 and timing similarity with weight 0.38. The timing term tests shifts up to two steps in either direction. A suggestion requires a score of at least 0.770 and a lead of at least 0.055 over the runner-up. Weak, ambiguous and quiet inputs get different feedback.
4. **Display.** A 125-bar amplitude envelope shows the relative shape of the original window. It has an independent vertical scale. Read the label for the result. Color also changes, and the page respects reduced-motion preferences.

## Privacy and limits

Audio processing stays in the browser. Chimeglass uses temporary decode and analysis buffers and keeps no playable recording of a taught sound. The page does not upload or persist audio or profiles. The original file remains on your device. Hiding the tab stops live capture. Reload or remove the taught profiles when you finish.

One example cannot represent every room, device or background. Overlapping sounds, echoes and a continuous loud background can prevent detection or produce a wrong suggestion. The two-second analysis also creates a delay. The next study should pair consenting participants with devices in different rooms and measure missed cues, false alerts and usefulness of the labels.

## Team and tools

**Team Chimeglass** is Ayush Ojha's project for the AI for Social Impact track. OpenAI Codex developed the idea, interface, classifier, tests, text, presentation and film composition. OpenAI ImageGen provided an interface study. Motion Studio produced the film from browser captures, measured signals and original procedural sound effects. The runtime classifier is written in JavaScript.

See [assets and credits](ASSETS.md) for licenses and [the film transcript](TRANSCRIPT.md) for a text alternative.
