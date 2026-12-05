# AI Collaboration Log: CUHK-SZ Wayfinder

A record of how the project was developed with AI assistance, for the 2026 AI Vibe Coding Competition. Prompts are kept **verbatim** in [docs/prompts/](prompts/). This log records only what actually happened. No feedback or iterations have been invented.

**AI tool:** Claude Code (Anthropic), model Claude Opus 5.5, running in the VS Code extension on the developer's Windows laptop.

---

## Session 1: 2026-12-04

### Prompt 01: master brief
The owner pasted a detailed master development prompt (verbatim: [prompts/01-master-prompt.md](prompts/01-master-prompt.md)) and asked the AI to ask questions before proceeding.

### Clarifying questions from the AI, and the owner's answers
| Question asked by the AI | Owner's answer (verbatim) |
|---|---|
| How often should the AI stop for review across the 8 milestones? | "Stop after the audit (Recommended)" |
| Is there an Anthropic API key to test the AI assistant with? | "for now make it offline. Once this project is finished i have a domain to push this website. Make it both accesable for laptop users phone users and ipad users" |
| Is there permission to reuse assets from the official Campus VR site? | "Yes, I have permission" |
| Should git be set up with one commit per milestone? | "Yes, commit per milestone (Recommended)" |

**Decisions recorded:**
- The AI navigation assistant works **offline** (deterministic, no API calls) for now.
- The site must work on **laptops, phones and iPads**.
- It will be deployed later to the owner's own domain.
- Official VR material may be reused.
- One git commit per milestone.
- The AI stops after Milestone 1 for review.

### Milestone 1: source audit (done by the AI)
What the AI did:
1. Downloaded and read the official campus map pages (EN/ZH) and the full-resolution May 2026 map image, tiled so the labels could be read.
2. Downloaded the official shuttle timetable. It is now an image **effective 1 September 2026**, which is newer than the 23 August 2025 timetable described in the brief.
3. Retrieved the archived 2025 timetable from the Internet Archive and confirmed that the brief was written from that superseded version.
4. Tried the Tencent Lab secondary timetable: the domain does not resolve, there is no archived copy, and web search found nothing. Its contents remain unverified.
5. Read the Minerva College guide and found that it mixes two timetable generations.
6. Inspected the Campus VR tour. It is 294 cube-map 360° panoramas on 720yun/krpano, with no 3D models, so nothing can be imported as geometry despite the permission.
7. Queried OpenStreetMap via the Overpass API (several attempts, because of server 502 errors). Saved campus outlines, building footprints, roads and footpaths to `data-raw/osm/` and drew overview plots.
8. Fetched the 2026-27 academic calendar and the official State Council holiday notices for 2026 and 2027, for the service calendar.
9. Compared all sources and wrote [SOURCE_AUDIT.md](SOURCE_AUDIT.md) and [TRANSPORT_DATA_VERIFICATION.md](TRANSPORT_DATA_VERIFICATION.md).

Most important finding: the brief's route list (Lines 1, 2, 3 Express, 4 and 1A) no longer matches the official timetable (Lines 1, 1-Support, 2 and 3 Meet-Class; no Line 4). The decisions this raises were handed back to the owner for review before any app code was written.

### Prompt 02: owner's review of Milestone 1
Verbatim: [prompts/02-milestone-1-review.md](prompts/02-milestone-1-review.md). What changed as a result:
- **Owner's local knowledge resolved the biggest open question.** "Teaching D" is the part of the Zhang Ling Bin Building nearest Teaching C, so the 2025 "Teaching D" stop and the 2026 "Zhang Ling Bin Building" stop are the same place. No online source stated this.
- The owner confirmed that buses briefly leave the campus on University Drive, and accepted the scope.
- **The owner proposed marking stops with red dots on a 2D map.** The AI pointed out that the official illustrated map is not to scale. It generated a to-scale OSM map with no red in it, plus a script that turns red dots back into GPS coordinates, and self-tested the round trip (error under 0.5 m).
- The owner didn't pick a route set, so the AI applied its documented recommendation (the current official lines) and said so.
- Line 1-Support gets a lighter dashed blue.

### Milestone 2: 3D campus (done by the AI)
No new prompt from the owner. The work follows the master brief and the Prompt 02 decisions.

What the AI built:
1. **Geography pipeline.** `tools/fetch_dem_grid.py` fetched a 30 m SRTM elevation grid through the public OpenTopoData API. `tools/build_geography.py` combines it with the saved OSM extracts into `src/data/geography/campus.generated.json`: a local metre grid clipped to the three campus outlines, plus University Drive (D3). Tests enforce the scope rule: nothing outside the outlines except University Drive.
2. **Building catalogue** (`src/data/buildings/buildingCatalog.ts`) with English and Chinese names, aliases, and where each name and height comes from. "Teaching D" is an alias of the Zhang Ling Bin Building (D2). Three footprints were matched to official map labels by position and are flagged as such (SOURCE_AUDIT §7.1).
3. **3D scene** (React Three Fiber):
   - extruded buildings with window textures;
   - roads and footpaths draped over the terrain;
   - trees placed by a fixed seed, so every visitor sees the same campus;
   - labels drawn as HTML.

   There are no web fonts and no CDN assets, because those are often blocked in mainland China.
4. **Interface**:
   - search by English or Chinese name or alias;
   - a building card that shows the data sources;
   - campus-area quick jumps;
   - an EN/中文 toggle;
   - a compass that turns the map north-up.
5. **Laptop, iPad and phone layouts.** The camera frames whatever is asked for (whole campus, one area, one building) inside the part of the screen that panels leave free. On portrait screens the whole-campus view may turn to fit the campus better and the field of view widens. The compass shows which way north is.

How it was checked: 31 unit tests, plus `tools/screenshot.mjs`, which opens the production build in headless Edge at 1440×900 (laptop), 1024×1366 (iPad) and 390×844 (phone). It captures the overview, a selected building, north-up and whole-campus views, and fails on any console error.

Problems found by the AI's own review of those screenshots, and fixed:
- On phone and iPad portrait, the first overview showed only part of the campus next to a large flat khaki plane with a hard edge. Fixed with:
  - fitted camera framing;
  - a wider portrait field of view;
  - off-campus ground that fades out about 150 m beyond the campus (nothing outside the campus is modelled);
  - haze that scales with the view distance.
- On phones, the language button was pushed off-screen and the building card covered the Buildings button. Fixed with a two-row phone header and stacked bottom elements.
- On phones, the three area labels overlapped at overview distance. Fixed with short labels ("Upper 上园") on narrow screens.
- Ming Yuan's Chinese note was attached to Staff Residence 1. Fixed, and a test now checks that every English note has a Chinese one on the same building.

Still open:
- Owner confirmation of the three position-matched building names (SOURCE_AUDIT §7.1).
- The red-dot stop map (D4). It is needed for exact stop positions in Milestone 3. Until it arrives, Milestone 3 will place each stop at the road point nearest its anchor building and mark it as provisional.
- Frame rate on real phones and iPads is not measured yet. The headless check uses software rendering, so it shows correctness, not speed.

### Prompt 03: owner's reply to Milestone 2, with a route map
Verbatim: [prompts/03-milestone-2-review-and-route-map.md](prompts/03-milestone-2-review-and-route-map.md). The AI's follow-up questions and the owner's answers are there too.

- The owner confirmed that the Seventh College is the Duan Family College. They also sent crops of the official map for Teaching A and the School of Music. The AI compared both with the OSM footprints: Teaching A matches. For the School of Music, the label sits on the violin-shaped building, which OSM tags as a library. The owner chose to keep the current names.
- **Instead of the red-dot method, the owner drew the bus routes on the official map:** black for the shared route, green for Line 2's branch, blue and red marks for stops. The AI read the drawing at high zoom. It matched each mark to a stop name in the official timetable, then asked about the four points the drawing left open: where Line 2 ends, the three red dots against the two stops in the timetable, stop sides, and the School of Music names.
- **The owner's answer about the Student Centre / Shaw College stop contradicts the official timetable's "Return Only".** The AI recorded this as conflict C12 rather than silently picking one side. It follows the owner in the simulation and shows both statements in the app.
- Decisions D6–D11 are in [SOURCE_AUDIT.md](SOURCE_AUDIT.md) §7.0.

### Milestone 3: shuttle data, routes and stops (done by the AI)
No new prompt from the owner. The work follows the master brief and the Prompt 03 decisions (D6–D11).

What the AI built:
1. **Route geometry from the owner's drawing.**
   - `tools/road_graph.py` builds a drivable road graph from the raw OpenStreetMap extracts.
   - `tools/build_routes.py` routes the shared road and Line 2's branch through landmark points read from the drawing, in both directions. It places each stop as a pair of platforms, one on each side of the road (D8), or as two separate places for Student Centre / Shaw College (D9).
   - Output: `src/data/transport/routeNetwork.generated.json`.
   - A to-scale check map for the owner: `survey/route-interpretation.png`.
2. **Transport data** (`src/data/transport/`):
   - the ten stops of the current timetable, with statuses and sources;
   - every line, including Line 3, plus Line 4, Line 3 Express and Line 1A as records that never run in the app;
   - the timetable as printed;
   - the 2026 and 2027 public-holiday and make-up-day calendar, and the 2026–27 academic calendar.
3. **Timetable logic** (`src/services/`):
   - campus time is always Shanghai time, whatever the visitor's timezone;
   - the service-day rules choose which printed timetable applies and disclose any unverified case;
   - line status gives the next departure, or the current service period for lines without fixed times.

   No arrival time is estimated yet; that needs journey times, which come with the bus simulation in Milestone 4.
4. **Map and interface:**
   - **Map:** coloured route lines drawn side by side on shared roads. Their spacing is in screen pixels, so they stay readable from the whole-campus view down to street level. Line 1-Support is dashed.
   - **Stops:** a small shelter at every platform and a tappable stop badge.
   - **Stop card:** which lines call and towards where, with notes, nearby buildings and sources.
   - **Shuttles tab:**
     - today's timetable type, with holiday and break disclosures, and campus time;
     - every line with "running / not running" and its next departure;
     - the stops in order, with "Return only" and "Sources disagree" marks;
     - "Show on map";
     - a collapsed list of old and unverified lines and stop names;
     - the sources.

How it was checked:
- 77 unit tests. They cover:
  - the stops and lines rules from the brief;
  - every stop call having a platform on the right path, in travel order;
  - the calendar rules, with real 2026–27 dates;
  - the timetable texts in both languages;
  - the camera framing.
- The screenshot run now also opens the Shuttles tab, shows Line 2 on the map, and taps a stop, at laptop, iPad and phone sizes.

Problems found by the AI's own tests and screenshot review, and fixed:
- **Buses off the drawn road.** A test found bus paths running up to 26 m from any drawn road. Six unnamed one-way junction ways on University Drive (roundabout halves, slip roads) were missing from the 3D map, because the corridor filter kept only ways named 大学道. The geography build now includes them (D3 updated). A test checks that every 2 m of every bus path lies on a drawn road.
- **Student Centre badge missing.** The HTML overlay mounted together with the 3D canvas came out empty, so the Student Centre stop badge never appeared. Overlay layers now mount one frame later, and all 11 stop badges were checked in the page.
- **Stop tap cleared itself.** Tapping a stop badge also reached the 3D scene underneath, which treated it as a tap on empty ground and cleared the selection. The badge now stops the tap.
- **Phone camera stayed zoomed out.** When a tall card left only a strip of map at the top, the camera never framed the stop. The fit now re-centres at every distance it tries; a regression test covers the phone case.
- **Label under a stop badge.** The "Lower Campus" label sat under a stop badge. Area labels now go at the point inside each campus furthest from its edges and from the stops.
- **"Show on map" on portrait screens.** On an iPad it left most of the screen empty. It now uses the same turn-to-fit framing as the whole-campus view.

Still open:
- The owner should check `survey/route-interpretation.png`, especially the assumed Line 3 turnaround (TRANSPORT_DATA_VERIFICATION §7).
- Conflict C12 (Student Centre going down), whether Line 1-Support still runs, and whether Line 3's "Staff Residence/College" is one stop or two.
- Next-bus times at each stop, the animated buses and the simulation notice come in Milestone 4.

### Prompt 04: owner's reply to Milestone 3
Verbatim, with the AI's follow-up questions and the owner's answers: [prompts/04-milestone-3-review.md](prompts/04-milestone-3-review.md).

- **Line 3 drives Line 1's whole road.** The owner corrected the AI's assumption that Line 3 turns round after Zhang Ling Bin Building, so the assumed turnaround was removed.
- **Line 3's return stops.** The AI asked where Line 3 stops, because the timetable lists only four stops. The owner: going down, the timetable's stops; going up, every Line 1 stop. The extra up stops contradict the timetable, so the AI recorded them as conflict C13, like C12, instead of overriding the timetable silently.
- **Owner-reported stops can be switched off.** While recording C13, the AI noticed that C12 promised a setting to switch back to the official reading, which didn't exist yet. Now each owner-reported stop is tagged `disputed` in the line data. The app marks those stops "Sources disagree", and `CONFIG.transport.followOwnerReports` drops them; tests cover both settings.
- **Other answers:** Line 2's loop is confirmed as modelled, Line 1-Support still runs, Line 3 stops at both Staff Residence and College, and the stop positions on the check map are right.
- **Trip time for Milestone 4:** Line 1 takes about 10 minutes from Staff Residence to Conference Complex. This is stored as calibration data for the bus simulation.
- Decisions D12–D17 are in [SOURCE_AUDIT.md](SOURCE_AUDIT.md) §7.0. Tests: 80.

### Prompt 05: School of Music stops before the entrance
Verbatim, with the AI's three follow-up questions and the owner's answers: [prompts/05-school-of-music-stops.md](prompts/05-school-of-music-stops.md).

- **The owner's correction:** the Middle Campus stops should come before the School of Music entrance, not after it.
- **Finding the entrance took three questions.** The AI called the entrance by its OpenStreetMap name, North Gate (北门). The official map uses that label for a gate on Upper Campus, so the owner answered "A different entrance". In its next question the AI wrongly said OpenStreetMap had no other entrance there. The owner's answer, "the school of music and eight college have the same entrance", settled it. The official map shows one road into the plaza between the two, and the Campus VR tour calls it "North Gate of MUS & The Eighth College". It is the same gate.
- **The fix:** "before" applies in both directions. Each stop now stands 25 m before the gate road in its own direction of travel, so the two stops no longer face each other. The 25 m is the AI's assumption.
- **The rule is in the data, not a hand-placed point.** In the route input, a stop can now be placed a given distance `"before"` a road junction. The builder places it in each direction separately. A test checks that both platforms come before the junction and no more than 40 m from it. The check map now shows the entrance.
- Decision D18 is in [SOURCE_AUDIT.md](SOURCE_AUDIT.md) §7.0. Tests: 81.

### Prompt 06: a road by Shaw College that doesn't exist
Verbatim, with the owner's screenshot from the app demo: [prompts/06-shaw-le-tian-road.md](prompts/06-shaw-le-tian-road.md).

- **The owner's report:** the road from Shaw College to Le Tian Building isn't there, so Line 2 can only turn right at that junction. The message says "does exist". The AI read it as "doesn't exist", because only that fits "so there's only the turn right option", and wrote the reading down for the owner to check.
- **The fix is the smallest that matches the report.** OpenStreetMap has the road as a service road (way/732726574). The AI cut only its first link, the 52 m from the junction to the road loop by Le Tian Building. The rest of the way joins two other roads, so it was kept.
- **One corrections file for every build tool.** The OSM downloads stay untouched. The cut is listed in `data-raw/osm/owner_corrections.json`, and both the 3D map build and the bus route build apply it, so the two can't drift apart. If a future OSM download no longer fits a correction, the build stops instead of guessing.
- **Checked:** the geography changed in that one road only, and the bus route output is byte-for-byte the same. A test keeps the link out. Decision D19 and conflict C14 are in [SOURCE_AUDIT.md](SOURCE_AUDIT.md). Tests: 82.

### Prompt 07: what the AI needs, and photos of the bus and shelter
Verbatim, with the AI's five questions and a description of the photos: [prompts/07-bus-and-shelter-photos.md](prompts/07-bus-and-shelter-photos.md).

- **The AI asked only what no source answers:** Line 3's and Line 1-Support's intervals, the speed coming back up, the time at each stop, and what the buses look like. Each question came with a default.
- **The owner answered with photos** of the real bus and stop shelter, and didn't answer the other four questions. The AI used its stated defaults and recorded them as decision D20, without asking again.
- **Kept out of the repository:** the photos show bystanders and a number plate, so they stay in the git-ignored research folder. The models leave out the crest, the lettering and the painted campus scene (D21).

### Milestone 4: buses and stop markers (done by the AI)

- **A deterministic simulation.** Each bus's position is calculated from the campus clock alone, so buses keep moving whatever the user does, and every device shows the same buses at the same moment. Line 1, Line 1 late and Line 2 run to the printed departure times. Line 1-Support and Line 3 have no printed times, so their trips are illustrative and the app marks them so.
- **Calibrated to the owner's 10 minutes.** The cruise speed is solved so that Line 1 takes exactly 10 minutes from Staff Residence to Conference Complex, stops included: 28.5 km/h. A test holds it there. One of the owner's photos shows a 20 km/h sign; the average speed over that trip is about 20 km/h, so the AI recorded the comparison rather than changing the calibration.
- **Simulation IDs, never fleet numbers.** Each line gets the fewest buses that can run its timetable, named like L1-SIM-03. The bus card says "not the real bus number", and the required simulation notice appears on the bus card, the stop card, the Shuttles panel and the footer.
- **What the user sees:** 3D buses and shelters modelled on the owner's photos; a floating line badge over each bus; a bus card with its direction, next stop, coming-up stops with estimated times and "Sources disagree" chips; next-bus times on stop cards; a count of buses on the road for each line; and a Follow mode in which the camera rides along with a bus.
- **A demo clock for testing.** `?at=2026-12-07T08:13` starts the clock at that campus time, so screenshots and demos can show rush hour at any hour. The app says "Demo time" wherever the clock is shown, so a set clock can't pass for the real one.

Problems found and fixed during checking:
- **Buses drawn on top of each other.** At Staff Residence, Line 3's illustrative departures fell in the same minutes as Line 1's. Illustrative departures now move a minute later when they would clash, and buses waiting at one platform queue 13 m apart, at most two on the road at once (§7.2, M4-3 and M4-4). A test checks every 15 seconds of a working day.
- **Screenshots took 35 seconds each** when the browser's clock was faked. The demo clock replaced that, which also made it a feature for presentations.
- **The scene slid away.** Scrolling an off-screen bus badge into view scrolled the 3D view's container sideways, leaving only sky. The container's scroll is now pinned, and off-screen badges are hidden, which also keeps them out of the keyboard Tab order.
- **Following a bus on a phone** put the bus behind the bus card. Follow mode now keeps the bus in the middle of the space the cards leave free.
- **Bus badges covered stop badges**, so the busiest stop couldn't be tapped from the overview. Stop badges now always sit above bus badges, except the badge of the selected bus.
- **The footer notice showed through the cards**, so it now hides while a card is open.
- **One stop listed twice.** At its turn-round, Line 2 calls at both platforms of the University Library, which the bus card showed as two rows. It now lists the stop once.

Checked on laptop, iPad and phone sizes with the smoke script (`tools/screenshot.mjs`, which now also opens and follows a bus): no console errors. Tests: 102.

Still open:
- Questions 1–4 of Prompt 07 can still be answered at any time; each is one setting in `CONFIG.simulation`.
- Milestone 5 (day and night lighting from the real time, passive animations), Milestone 6 (walking and shuttle routes), Milestone 7 (the offline assistant) and Milestone 8 (final testing and the bilingual README).
