# Prompt 06: owner's correction to a road by Shaw College (2026-12-04)

The owner looked at the app demo and sent a screenshot of the Line 2 junction by Shaw College Block D, with this text (verbatim):

> this road from shaw to le tian building does exist, so theres only the turn right option

Screenshot: [images/prompt-06-shaw-le-tian-road.png](../images/prompt-06-shaw-le-tian-road.png). It shows Line 2 (orange) turning at a junction between Shaw College and Cheng Dao Building, and a grey road carrying on from that junction towards Le Tian Building.

## How the AI read it

- **"does exist" is read as "doesn't exist".** Only that reading fits the second half: if the road towards Le Tian Building is not there, a bus coming up from Dao Yuan Building can only turn right at the junction, towards Shaw College. The AI did not ask, because no other reading makes sense. This is the AI's interpretation, written down so the owner can correct it.
- **The road in question** is the first link of OpenStreetMap way/732726574 (a service road). It runs about 52 m from the junction (node/5258880330) to the road loop by Le Tian Building (node/4695593866). The rest of that way runs past Le Tian Building and joins two other roads there, so it is kept.

## What changed

- The link is cut from the 3D map and from the road graph that bus routes are built on (decision D19, conflict C14). The OpenStreetMap files stay as downloaded. The cut is listed in `data-raw/osm/owner_corrections.json` with its source, and `tools/osm_corrections.py` applies it in both build tools.
- The bus routes are unchanged, because no line used that road. Walking routes (Milestone 6) won't use it either.
- A test checks that the link stays out of the map, and that the rest of the way stays in.
