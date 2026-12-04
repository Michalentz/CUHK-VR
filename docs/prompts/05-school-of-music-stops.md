# Prompt 05: owner's correction to the School of Music stops (2026-12-04)

Sent while the AI was starting Milestone 4, after the Milestone 3 review (Prompt 04). Verbatim text:

> sorry i just realised theres a minor mistake, the bus stations at the middle campus should be before the entrance of the school of music, not after. Please correct it

## Follow-up questions from the AI, with the owner's answers (verbatim)

| AI question (shortened) | Owner's answer |
|---|---|
| The stops are on University Drive, about 60 m on the Upper Campus side of the road into the Middle Campus North Gate (北门). Going down they come before the gate, but coming back up they come after it. Which fix do you mean? (Move both past the gate / Move only the up stop / A different entrance) | "A different entrance" (no notes) |
| A to-scale strip of University Drive past the Middle Campus. OpenStreetMap shows only one entrance here, the North Gate road, and it doesn't have the entrance you mean. Where is the School of Music entrance? (Near the top of the hill / Near the building west of the Eighth College / Past the North Gate road) | "the school of music and eight college have the same entrance" |
| When you say the stops should come "before" that entrance, which direction of travel do you mean? (Going down / Coming up / Both directions) | "Both directions" |

## How the AI read the answers

- **The entrance.** The official campus map shows one road off University Drive into the Middle Campus. It runs into the plaza between the Eighth College and the School of Music. The university's Campus VR tour names that gate "North Gate of MUS & The Eighth College". OpenStreetMap has it as node/14114486461, tagged 北门. So the shared entrance and the gate in the AI's first question are the same place.
- **Why the first answer was "A different entrance".** The official map uses the label "North Gate / 北门" for a gate on Upper Campus. The AI's first two questions called this entrance the North Gate, so the owner probably took it for that gate. This is the AI's reading, not something the owner said.
- **The AI's second question was wrong** when it said OpenStreetMap "doesn't have the entrance you mean". The owner's answer pointed to the right place.

## What changed

- Each School of Music stop now comes **before** the North Gate of MUS & The Eighth College, in its own direction of travel (decision D18):
  - going down, on the Middle Campus side of the road, before the gate road;
  - going up, on the far side of the road, east of the gate road.
- **Both stops are 25 m before the point where the gate road meets University Drive.** The 25 m is the AI's assumption: it keeps both stops close to the entrance without blocking it. Before this change the stops stood about 60 m on the Upper Campus side of the gate road.
- The rule is stored in the route data (`"before"` in `data-raw/routes/owner_route_map_2026-12-04.json`), and a test checks it.
- The check map `survey/route-interpretation.png` now marks the entrance.
