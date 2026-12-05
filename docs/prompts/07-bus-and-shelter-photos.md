# Prompt 07: questions before Milestone 4, and the owner's photos (2026-12-05)

## The owner's question

Verbatim:

> what do you need to continue to the next step?

## The AI's answer

Verbatim:

> Nothing is blocking. I can start Milestone 4 (the moving buses) now, and the fixed timetables plus your 10-minute trip time cover most of it. A few things aren't in any published source. If you don't know them, I'll use the default in brackets and label it in the app as an estimate:
>
> 1. **How often does Line 3 run?** The timetable only says "departs when full", with no interval. *(Default: every 10 minutes during its service periods.)*
> 2. **How often does Line 1-Support run?** The timetable says "about every 8–10 minutes". *(Default: every 9 minutes.)*
> 3. **Is the trip back up as quick as going down?** You said Staff Residence to Conference Complex takes about 10 minutes. Is Conference Complex back to Staff Residence about the same, or longer because it's uphill? *(Default: same speed both ways.)*
> 4. **How long does a bus usually wait at a stop?** *(Default: about 20 seconds.)*
> 5. **What do the real shuttles look like?** For example, white with a coloured stripe, or fully coloured. *(Default: white buses with a stripe in the line's colour.)*
>
> Answer whichever you can, or just say "go" and I'll start with the defaults. You can change any of these numbers later without rebuilding anything else.

## The owner's reply

Five photos, with this text (verbatim):

> These are the station and bus models

The photos are not committed: they show bystanders and a bus's number plate. They are kept in the git-ignored `research/snapshots/owner-2026-12-05/` folder. What they show:

- **The bus (two photos, side and side-rear):** a white single-deck electric bus. It has a purple skirt that rises towards a purple rear, a purple line under the roof, dark tinted windows and white pods on the roof. The side carries the university's crest and name and a painted scene of the campus.
- **The stop shelter (three photos):** a flat white roof with rounded ends on slim white columns, over red brick paving with a grey kerb. Under it are wooden benches, and steel bollards with yellow bands stand along the kerb. At one end is a tall purple and yellow information pillar with a route map. One photo also shows a **20 km/h** speed-limit sign on the road beside the stop.

## What the AI did with it

- **Question 5 is answered by the photos.** The 3D bus and shelter are simplified from them (decision D21). The crest, the lettering and the painted campus scene are left out, because this is an independent prototype.
- **Questions 1–4 were not answered,** so the AI used the defaults it had offered: Line 3 every 10 minutes, Line 1-Support every 9 minutes, the same speed both ways, and a 20-second stop (decision D20). The app labels these as estimates or illustrative.
- **The speed sign was checked against the simulation.** The simulated cruise speed is 28.5 km/h, but the average over the owner's 10-minute trip, stops included, is about 20 km/h, in line with the sign (TRANSPORT_DATA_VERIFICATION §8.2).
