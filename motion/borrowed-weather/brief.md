# Borrowed Weather

A narrated research walkthrough for CSAI. Use a split sky, real analytical values and a rain curtain that moves across each cut. The opening clock illustrates the 24-hour question. The bicycle illustration stays still. Rain moves in a separate procedural layer. The package uses Inter, OpenAI ImageGen artwork, OpenAI Sound narration and Motion Studio effects. Captions ship with the player.

The annual comparison uses the same 8,646 held-out hours in both fits. Bars begin at zero. Values are mean absolute errors or their differences, in rentals per hour. The wet-hour comparison uses 634 targets with code 3 or 4. The swap model trained on contemporaneous weather but receives stale values at test. Inference uses paired moving blocks. See study.py and data/results.json.

Sources include [Fanaee-T’s UCI Bike Sharing dataset](https://doi.org/10.24432/C5W894), CC BY 4.0. This presentation uses derived aggregates. The ex-ante and ex-post distinction follows [Hyndman and Athanasopoulos](https://otexts.com/fpp3/forecasting-regression.html).
