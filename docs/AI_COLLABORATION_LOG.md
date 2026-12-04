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
