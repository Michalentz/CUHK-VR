# Prompt 04: owner's reply to Milestone 3 (2026-12-04)

The AI's Milestone 3 report ended with three questions:
1. Where does Line 3 turn round after Zhang Ling Bin Building? The AI had assumed the next small roundabout.
2. Are any stops on the wrong stretch of road on `survey/route-interpretation.png`?
3. Is Line 1-Support still running?

Verbatim text:

> 1. Line 3 continues same as line 1
> 2. they r correct
> 3. YEs
> also id like to add that line 2 will still continue even to the last stop in the upper campus then go down again but it will take a different route once it hits the intersection where it will go to the green path instead
>
> Any questions?

## Follow-up questions from the AI, with the owner's answers (verbatim)

| AI question (shortened) | Owner's answer |
|---|---|
| Line 3 now drives all the way round like Line 1. The timetable lists only Staff Residence/College, School of Music and Zhang Ling Bin for Line 3. Where does it stop? (Only its listed stops / Every Line 1 stop / Not sure) | "for the route up line 3 stops at every stop line one does. But going down follow the official timetable" |
| Line 2: down the shared road, the green path at the intersection, turns round at the library, back the same way, all the way up to Staff Residence, then repeats. Is that right? | "Yes, that's right" |
| Line 3's first stop is printed "Staff Residence/College". Both places, or only one? | "Both" |
| Roughly how long does a Line 1 bus take from Staff Residence to Conference Complex, including stops? (About 10 / 15 / 20 minutes / Not sure) | "About 10 minutes" |

## What changed

- Line 3 runs on Line 1's whole road. Going down it stops at the four timetable stops. Going up it stops at every Line 1 stop. The extra up stops are conflict C13 (decision D12).
- Line 2's route is unchanged; the owner confirmed it (D13).
- Line 1-Support is marked as still running (D14).
- Line 3 stops at both Staff Residence and College (D15).
- The stop positions on the check map are confirmed (D16).
- The 10-minute trip is stored in `src/data/transport/calibration.ts` for the Milestone 4 bus simulation (D17).
