# Boarding Bell

[Run the simulator](https://winterlabs.srv1165436.hstgr.cloud/boarding-bell/) · [Watch the film](https://winterlabs.srv1165436.hstgr.cloud/boarding-bell/watch.html) · [Official project fork](https://github.com/ayushozha/winter-boarding-bell)

A fictional campus shuttle receives a burst of riders at each class change. Explore what happens to the queue when a planner moves departures without adding seats.

## A five-minute exercise

1. Start at 9:15 in Class change. The stop has 24 people in line. Sixteen can board. The eight who remain are first in line for the next shuttle.
2. Select 9:50. The regular schedule boards 57 people after a combined 425 person-minutes of waiting. One person waiting for one minute contributes one person-minute.
3. Compare all 84 legal schedules. Moving the second departure to 9:20 and the third to 9:30 brings the sum to 255 person-minutes. The maximum completed wait stays at 15 minutes. Apply the schedule and inspect the queue log.
4. Choose Exam release. This resets the four regular departures. Compare again. A later schedule boards 18 extra people, but the longest individual wait among riders who board doubles from 10 to 20 minutes.
5. Click a bar and edit its count. Try changing seats or trips. Press Enter or move out of the number field to apply a change. Save the active plan as JSON, or download its queue log as CSV. Choose Open plan to reload a previous JSON file.

## How the comparison works

Eleven counts record arrivals from 9:00 to 9:50, in steps of five minutes. The line follows first-in, first-out order. Within a time slot, new riders enter before a departure. Each trip has the same number of seats, and each uses a separate available vehicle. All runs finish at 9:50.

The solver tries each choice of two to eight departures at unique times from 9:05 through 9:50. The final departure stays fixed. With four trips that leaves 9 choose 3, or 84 options. It minimizes the number left at the end, then total observed waiting, then the longest completed wait. If outcomes tie, the earliest timetable wins. The regular reference spreads trips evenly and rounds them to five minutes.

Observed time includes every unboarded rider through 9:50. Their remaining wait is unknown. Longest completed wait counts only the people who boarded. The two measures can move in opposite directions. All examples are synthetic. A real service plan would require travel and turnaround times, vehicle accessibility, boarding delays, driver constraints and local review.

## Reproducibility

Run locally from the repository root with `python -m http.server 8090 --bind 127.0.0.1 --directory projects`, then open [the app](http://127.0.0.1:8090/boarding-bell/). No account or network service is needed.

Run `node --test projects/boarding-bell/model.test.mjs`. The tests compare the solver to a separate per-rider simulation and bitmask enumeration on 126 seeded cases. The browser flow also exercises import and export, invalid input, keyboard navigation, mobile control sizing and playback.

Each saved file contains a version, 11 integers for arrivals, a seat count and the ordered trip indices. The app recomputes results from those inputs. It never asks for names, locations or student records. Reloading clears the page.

## Credits

Ayush Ojha commissioned the project. OpenAI Codex designed, implemented and tested the simulator and produced its Motion Studio demonstration. OpenAI ImageGen generated the campus background. The bus and waiting line use original SVG artwork. OpenAI Sound generated the narration. The local Archivo and IBM Plex Mono fonts include SIL Open Font License notices in the assets folder.
