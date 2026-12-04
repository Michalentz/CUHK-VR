# Prompt 01: Master development prompt (verbatim)

- **Author:** project owner (student developer)
- **Sent to:** Claude Code (model: Claude Opus 5.5), VS Code extension
- **Date:** 2026-12-04 (Asia/Shanghai)
- **Extracted from:** the local Claude Code session transcript, byte-for-byte (only the paste wrapper tags were removed)

The owner pasted the brief below, followed by the instruction on the last line.

---

# CUHK-SZ WAYFINDER
## ULTIMATE MASTER DEVELOPMENT PROMPT
### AI-Powered 3D Campus Navigation & Transportation System

You are acting as a senior software architect, full-stack developer, 3D game developer, GIS specialist, transportation simulation engineer, AI engineer, and UI/UX designer.

Your task is to design and develop a fully functional web application called:

# CUHK-SZ WAYFINDER
### Explore. Navigate. Discover.

The application is an interactive, semi-cartoon 3D digital representation of The Chinese University of Hong Kong, Shenzhen.

It combines:

1. An interactive 3D campus environment.
2. Accurate geographical representation of the university.
3. Internal campus shuttle transportation.
4. Autonomous 3D shuttle buses moving along their assigned routes.
5. Floating identification markers above every bus.
6. Real-time device-clock synchronisation.
7. Dynamic day/night lighting.
8. Passive environmental animations.
9. Walking and shuttle navigation.
10. An integrated AI navigation assistant.
11. English and Chinese language support.

The ultimate objective is to create a small, living, interactive digital world of CUHK-Shenzhen.

The application should feel like a combination of Google Maps, a stylised 3D game environment, and a digital twin.

This is a university competition project. Accuracy, usability, originality, visual quality, and functionality are all essential.

Do not produce merely a visual demonstration. Build a functional application.

---

# PART 1 — STRICT PROJECT SCOPE

## 1.1 Only Generate the University Campus

This is a mandatory requirement.

The 3D environment must contain ONLY the CUHK-Shenzhen campus.

Do not generate:

- Surrounding Shenzhen city.
- External residential buildings.
- Shopping malls outside the campus.
- External roads.
- Nearby metro stations.
- External public transportation.
- Surrounding neighbourhoods.
- Unnecessary city skylines.
- Other geographical areas outside the university.

Only generate geographical features inside the verified university campus boundary.

Outside the campus boundary, use a simple neutral background, sky, or unobtrusive environment.

Do not waste computational resources generating external geographical areas.

## 1.2 Transportation Scope

Only include internal university shuttle services.

Do not include:
- Shenzhen public buses.
- Metro transportation.
- External taxis.
- Cross-border inter-campus buses.

The application is specifically for navigating CUHK-Shenzhen's internal campus transportation system.

---

# PART 2 — OFFICIAL REFERENCE SOURCES

Investigate these sources before development.

Do not rely exclusively on information contained in this prompt.

Verify the actual content of the referenced websites.

## SOURCE 1 — OFFICIAL CAMPUS VR

CUHK-Shenzhen Virtual Campus Tour:

https://campusvr-en.cuhk.edu.cn/

This is the PRIMARY architectural reference for the 3D campus.

Investigate whether the VR website contains reusable 3D assets.

Look for:
- GLB
- GLTF
- FBX
- OBJ
- Other accessible 3D model formats.

If actual 3D assets are available and reuse is authorised:

1. Import the original models.
2. Preserve their architectural identity.
3. Optimise geometry and textures.
4. Convert formats if necessary.
5. Apply the semi-cartoon visual treatment.
6. Position the models using verified geographical information.

Do not bypass authentication, DRM, access restrictions, or website security mechanisms.

If the website uses panoramic photography rather than reusable 3D models:

- Use it as an architectural reference.
- Do not pretend that panoramic photographs are actual 3D models.
- Construct approximate 3D models using Three.js or authorised modelling tools.
- Clearly distinguish approximations from original assets.

Do not spend excessive time attempting to extract unavailable assets.

## SOURCE 2 — OFFICIAL ENGLISH CAMPUS MAP

https://www.cuhk.edu.cn/en/page/4908

Use for:
- Campus layout.
- Campus boundaries.
- Building locations.
- Internal facilities.
- Upper, middle and lower campus connections.
- Transportation information.

The English version describes three campus shuttle routes.

## SOURCE 3 — OFFICIAL CHINESE CAMPUS MAP

https://www.cuhk.edu.cn/zh-hans/page/4908

IMPORTANT:

The Chinese version states that the university currently has FOUR internal campus shuttle routes.

The English version states three.

Do not ignore this discrepancy.

Use the Chinese page as an important reference when establishing the complete route inventory.

## SOURCE 4 — OFFICIAL CENTRAL SHUTTLE TIMETABLE

https://www.cuhk.edu.cn/en/page/492

Chinese version:

https://www.cuhk.edu.cn/zh-hans/page/492

The published timetable is effective from 23 August 2025.

It lists:

- Line 1.
- Line 2.
- Line 4.

It does not list Line 3.

Use this timetable as the primary schedule reference for Lines 1, 2 and 4.

Do not assume it contains every service currently operating.

## SOURCE 5 — OFFICIAL UNIVERSITY SECONDARY SHUTTLE TIMETABLE

Chinese:

https://tencentlab.cuhk.edu.cn/zh-hans/page/6185

English:

https://tencentlab.cuhk.edu.cn/en/node/6187

This source identifies:

- Line 1.
- Line 2.
- Line 3 Express Route.
- Line 1A Peak Service.

It provides additional information about Line 3 that is missing from the central timetable.

Use it as a supporting official university source.

However, its route names and schedules differ from the central timetable.

Do not blindly combine the schedules.

## SOURCE 6 — MINERVA COLLEGE TRANSPORTATION GUIDE

https://minerva.cuhk.edu.cn/en/page/81

Use this as an additional reference for understanding the Line 3 peak service.

Its published information differs from the other timetables.

Use it for cross-checking, not as the sole authority for current schedules.

## SOURCE 7 — OPENSTREETMAP

https://www.openstreetmap.org/

OpenStreetMap can supplement the official geographical information.

Use it to investigate:
- Building footprints.
- Internal roads.
- Pedestrian pathways.
- Campus boundaries.
- Geographical coordinates.

Overpass API documentation:

https://wiki.openstreetmap.org/wiki/Overpass_API

OpenStreetMap copyright and attribution:

https://www.openstreetmap.org/copyright

Only extract geographical features inside the university campus boundary.

## SOURCE 8 — TECHNICAL DOCUMENTATION

React Three Fiber:

https://r3f.docs.pmnd.rs/getting-started/introduction

React Three Fiber Hooks:

https://r3f.docs.pmnd.rs/api/hooks

Three.js:

https://threejs.org/docs/

Three.js GLTFLoader:

https://threejs.org/docs/pages/GLTFLoader.html

Three.js Animation System:

https://threejs.org/manual/pages/animation-system.html

MapLibre:

https://maplibre.org/maplibre-gl-js/docs/

Anthropic API documentation:

https://docs.anthropic.com/en/api/getting-started

Use official documentation whenever implementing the relevant technologies.

---

# PART 3 — MANDATORY SOURCE AUDIT

Before implementing the transportation system, create:

docs/SOURCE_AUDIT.md

This document must contain:

1. All official sources investigated.
2. Source URLs.
3. Information extracted from each source.
4. Publication or effective dates where available.
5. Conflicting information.
6. Information that remains uncertain.
7. Recommended data source for each route.
8. Geographical information still requiring verification.

Create a separate:

docs/TRANSPORT_DATA_VERIFICATION.md

This should contain a route-by-route comparison.

IMPORTANT SOURCE CONFLICTS:

A. English campus map:
States three shuttle routes.

B. Chinese campus map:
States four shuttle routes.

C. Central timetable:
Lists Lines 1, 2 and 4.

D. Secondary university timetable:
Lists Lines 1, 2, 3 and 1A.

E. Minerva College guide:
Also identifies Line 3 as a peak service.

Therefore:

The application must account for Lines 1, 2, 3 and 4.

Line 3 must NOT be omitted.

Line 1A must be preserved as a supplementary service requiring verification.

Do not silently remove any route because one source does not mention it.

Do not combine conflicting timetables into a fabricated schedule.

Create a source-confidence status for each route:

- VERIFIED_IN_PRIMARY_TIMETABLE
- VERIFIED_IN_SECONDARY_OFFICIAL_SOURCE
- CONFLICTING_INFORMATION
- REQUIRES_MANUAL_CONFIRMATION

The user should be able to identify which transportation information is confirmed and which remains provisional.

---

# PART 4 — INTERNAL SHUTTLE ROUTES

Implement the following route information.

## LINE 1 — MAIN CAMPUS ROUTE

Primary source:
Official central timetable, page 492.

Route:

Staff Residence
⇄ College
⇄ Research Complex - University Sports Hall
⇄ Dao Yuan Building East
⇄ Teaching D
⇄ Teaching Complex
⇄ Conference Complex.

### Weekdays

07:00–22:00.

Frequency: Every 5 minutes.

Departure pattern:
00, 05, 10, 15, 20, 25, etc.

### Late-Night Service

22:30–24:00.

Frequency: Every 30 minutes.

This is a ONE-WAY return service:

Conference Complex
→ Teaching Complex
→ Teaching D
→ Dao Yuan Building East
→ Research Complex - University Sports Hall
→ School of Music
→ College
→ Staff Residence.

School of Music is included in this special return route.

### Weekends and Public Holidays

07:00–22:00.

Frequency: Every 10 minutes.

Late-night one-way return:
22:30–24:00.

Frequency: Every 30 minutes.

Preserve the special direction and route sequence.

---

## LINE 2 — LIBRARY ROUTE

Primary source:
Official central timetable, page 492.

Route:

Staff Residence
⇄ College
⇄ Research Complex - University Sports Hall
⇄ Student Centre/Shaw College
⇄ University Library.

IMPORTANT:

Student Centre/Shaw College is identified as a RETURN-ONLY stop in the central timetable.

Do not assume that it is served in both directions.

### Weekdays

07:05–23:55.

Frequency: Every 10 minutes.

Departure pattern:
05, 15, 25, 35, 45, 55.

### Weekends and Public Holidays

07:05–23:55.

Frequency: Every 10 minutes.

Use the published timetable as the primary reference.

---

## LINE 3 — EXPRESS ROUTE (快线)

IMPORTANT:

DO NOT OMIT THIS ROUTE.

The route is identified in an official university secondary timetable.

Source:

https://tencentlab.cuhk.edu.cn/zh-hans/page/6185

Route:

Staff Residence 2
⇄ College Bus Station
⇄ Sports Hall
⇄ University Main Square.

### Weekday Schedule

07:40–10:30:

Flexible peak-hour departures.

Buses depart when full.

IMPORTANT:
During the morning peak, the published source states that the bus does not stop at Staff Residence 2.

11:30–14:00:

Every 8 minutes.

17:30–20:00:

Every 8 minutes.

### Weekend and Public Holiday Schedule

08:00–00:00.

Every 8 minutes.

### Line 3 Verification Requirements

The central timetable does not currently list Line 3.

The secondary university timetable does.

Another university college guide also identifies Line 3 as a peak service, but provides different operating periods.

Therefore:

- Include Line 3 in the application.
- Label it EXPRESS ROUTE.
- Preserve its known route sequence.
- Use its secondary-source timetable as provisional data.
- Clearly indicate that the current schedule requires confirmation.
- Do not invent additional stops.
- Do not automatically equate College Bus Station with College.
- Do not automatically equate University Main Square with Dao Yuan Building East.
- Verify stop-name relationships against the campus map.

For flexible departures, do not invent precise departure times.

Display:

"Flexible departure — buses depart when full."

---

## LINE 4 — COLLEGE SOUTH ROUTE

Primary source:
Official central timetable, page 492.

Route:

Staff Residence
⇄ College South
⇄ School of Music
⇄ Research Complex - University Sports Hall
⇄ Dao Yuan Building East
⇄ Teaching D
⇄ Teaching Complex
⇄ Conference Complex.

### Weekdays

07:01–22:01.

Frequency: Every 10 minutes.

Departure pattern:
01, 11, 21, 31, 41, 51.

### Weekends and Public Holidays

07:01–22:01.

Frequency: Every 15 minutes.

Departure pattern:
01, 16, 31, 46.

---

## LINE 1A — SUPPLEMENTARY PEAK SERVICE

The secondary university timetable also identifies:

Line 1A — Peak Service.

Route:

College Bus Station / College Temporary Station
⇄ Sports Hall
⇄ University Main Square
⇄ Teaching D
⇄ Teaching B.

Operating period:
07:40–10:30.

Departure:
Flexible during peak hours. Buses depart when full.

IMPORTANT:

Do not automatically treat Line 1A as a fifth regular route.

Keep it in a separate supplementary service data record.

Only display it as an active service when its current status has been verified.

---

# PART 5 — TRANSPORTATION DATA ARCHITECTURE

Keep all transportation information separate from the visual rendering code.

Create:

src/data/transport/

Include:

- routes.ts
- stops.ts
- schedules.ts
- serviceCalendar.ts
- sourceMetadata.ts
- routeAliases.ts

Each route must have:

- Unique route ID.
- Official route number.
- English name.
- Chinese name.
- Route category.
- Stop sequence.
- Direction.
- Service days.
- Operating periods.
- Departure intervals.
- Flexible departure rules.
- Source URL.
- Effective date where known.
- Confidence status.
- Verification status.

Each stop must have:

- Unique stop ID.
- Official English name.
- Chinese name where available.
- Alternative names.
- Latitude.
- Longitude.
- Local 3D coordinates.
- Routes serving the stop.
- Direction-specific availability.
- Source reference.
- Coordinate confidence.

Never invent missing geographical coordinates.

Use null coordinates or clearly marked provisional coordinates until verified.

Create an alias mapping system to reconcile different names.

However, only merge two stop names when there is sufficient geographical or official evidence.

---

# PART 6 — 3D CAMPUS VISUAL DESIGN

Create a semi-cartoon 3D campus.

The design should resemble a polished miniature game environment.

Visual characteristics:

- Pastel colours.
- Rounded architectural edges.
- Stylised facades.
- Recognisable buildings.
- Low-poly vegetation.
- Clean pedestrian paths.
- Soft shadows.
- Natural lighting.
- Attractive environmental details.

The campus must remain geographically recognisable.

Do not generate a generic university.

Use the official Campus VR as the main architectural reference.

Preserve:
- Building shapes where data allows.
- Relative building positions.
- Relative dimensions.
- Campus layout.
- Major landmarks.

If actual models are unavailable, generate stylised approximations.

Clearly document which models are approximate.

---

# PART 7 — AUTONOMOUS 3D SHUTTLE BUSES

Create actual 3D shuttle bus models.

Do not use flat 2D icons as the primary representation.

Bus design:

- Semi-cartoon.
- Rounded body.
- Large windows.
- Visible wheels.
- Front windshield.
- Headlights.
- Rear lights.
- Soft shadows.
- Consistent visual style.

Use reusable 3D models and materials.

Each bus must move along its assigned geographical route.

Implement:

- Smooth movement.
- Correct direction.
- Turning.
- Wheel rotation.
- Gradual acceleration and deceleration.
- Bus-stop dwell periods.
- Return journeys.

Buses must not pass through buildings.

They must follow verified road or shuttle path geometry.

---

# PART 8 — FLOATING BUS IDENTIFICATION MARKERS

Every bus must display a floating marker above it.

Route colours:

LINE 1 — BLUE.

LINE 2 — ORANGE.

LINE 3 — GREEN.

LINE 4 — PURPLE.

LINE 1A — YELLOW, using a dashed or supplementary-service style.

Marker design:

- Floating badge.
- Large route number.
- Route name.
- Subtle pulsing.
- Soft glow.
- Vertical connection to the bus.
- Always faces the camera.

The marker must follow the bus continuously.

It must remain readable when zooming.

Allow users to click a marker.

When selected, show:

- Route number.
- Route name.
- Simulation ID.
- Current direction.
- Previous stop.
- Next stop.
- Service status.
- Schedule information.

Generated IDs such as L1-SIM-01 are simulation identifiers, not official fleet numbers.

Markers must remain visible even when no destination has been selected.

---

# PART 9 — CONTINUOUS PASSIVE BUS SIMULATION

This is a fundamental requirement.

All buses must operate independently of user interaction.

When someone opens the website:

- Buses should already be moving.
- Routes should be visible.
- Floating markers should be visible.
- Buses should be positioned according to the current simulation time.

Do not wait for destination selection.

Do not wait for AI interaction.

Do not wait for route selection.

The simulation must operate continuously.

Selecting a destination must not start or interrupt the buses.

Clearing a destination must not stop the buses.

Selecting a bus must not pause its journey.

The user should be able to observe the campus transportation system without interacting with it.

---

# PART 10 — REAL-TIME DEVICE CLOCK

Use the actual device clock.

There must be no accelerated or artificial time.

Use JavaScript Date.now() as the source of the current instant.

The application must:

- Display the user's device time.
- Update automatically.
- Detect the device timezone.
- Resynchronise when the browser becomes active again.
- Never restart time when refreshing.

The campus is in Shenzhen.

Use Asia/Shanghai as the campus timezone for evaluating transportation schedules and actual campus day/night conditions.

If the user's device timezone differs:

- Display the device's local time.
- Display campus local time separately.
- Calculate bus service status using Asia/Shanghai.
- Avoid incorrectly showing buses as operating simply because the viewer is in another timezone.

The same actual timestamp should be used throughout the application.

---

# PART 11 — REAL-TIME DAY AND NIGHT ENVIRONMENT

The environment must reflect the actual time at the university.

Do not use a simulated clock.

Do not use a 96-minute artificial day cycle.

Use actual date, time and campus geographical coordinates.

Prefer calculating solar position using a suitable astronomy library such as SunCalc.

Use actual solar elevation where possible.

Morning:
- Soft sunlight.
- Brightening sky.
- Long shadows.

Afternoon:
- Bright natural lighting.
- Shorter shadows.

Sunset:
- Orange and pink atmosphere.
- Warm lighting.
- Gradual building illumination.

Night:
- Dark blue sky.
- Moon and stars.
- Illuminated windows.
- Streetlights.
- Bus headlights.
- Subtle environmental lighting.

Lighting transitions should be smooth.

Include a brightness slider.

Changing brightness must not alter the actual clock or bus schedule.

An optional visual preview mode may be provided, but it must not change the real transportation status.

---

# PART 12 — PASSIVE ENVIRONMENTAL ANIMATIONS

Make the campus feel alive.

Implement:

- Moving clouds.
- Swaying trees.
- Gentle water animation.
- Waving flags.
- Occasional flying birds.
- Building windows illuminating at night.
- Streetlights turning on.
- Bus headlights.
- Animated buses.

Keep animations subtle.

Add a reduced-motion setting.

Optimise performance.

---

# PART 13 — DETERMINISTIC BUS SIMULATION

Do not generate random, unrelated bus positions every time a user opens the website.

Use deterministic time-based simulation.

For fixed timetable departures:

1. Identify scheduled departure times.
2. Calculate elapsed time from each departure.
3. Use configurable estimated journey durations.
4. Calculate the bus position along the route.
5. Determine whether it should be travelling, stopped or out of service.

The same actual timestamp should produce consistent simulated positions across users.

For Line 3's flexible departure periods:

- Do not invent precise departures.
- Display the flexible-service status.
- Use an explicitly labelled illustrative bus animation if necessary.
- Do not provide a false exact ETA.

For all routes:

- Do not claim real-time GPS tracking.
- Do not invent actual fleet sizes.
- Use clearly identified simulation IDs.
- Make estimated journey durations configurable.

Display this notice:

"Bus positions are simulated using published schedules and estimated journey durations. They are not live GPS locations."

The system should distinguish:

- Scheduled service.
- Estimated bus position.
- Flexible service.
- Out-of-service periods.
- Unverified timetable information.

---

# PART 14 — PUBLIC HOLIDAY AND WORKING DAY LOGIC

The university distinguishes working days from weekends and public holidays.

Do not simply assume that every Monday to Friday is a working day.

China has statutory holidays and adjusted working weekends.

Create a configurable service calendar.

Support:
- Working days.
- Saturdays.
- Sundays.
- Public holidays.
- Official make-up working days.
- Special university operating days.

If the relevant holiday calendar is unavailable, use the normal weekly schedule and clearly disclose that special-day exceptions have not been verified.

Do not silently assign the wrong timetable.

---

# PART 15 — WALKING NAVIGATION

Implement walking directions between verified campus locations.

Users can select:

- Starting point.
- Destination.

Calculate routes using the pedestrian network.

Display:
- Distance.
- Estimated walking time.
- Highlighted path.
- Step-by-step instructions.

Use A* or Dijkstra where appropriate.

Do not use straight-line distances as actual walking distances.

Do not invent pedestrian paths.

If the walking network is incomplete, label routes as approximate.

---

# PART 16 — AI NAVIGATION ASSISTANT

Create a conversational AI assistant.

Users can ask questions in English or Chinese.

Examples:

- How do I get to the University Library from Muse College?
- Which bus should I take to Teaching Complex?
- Where is the nearest shuttle stop?
- Is walking faster than taking the bus?
- Does Line 3 stop at Staff Residence?
- Which route serves College South?
- How long will it take to reach the Sports Hall?

AI must:

1. Understand the question.
2. Identify starting point and destination.
3. Retrieve campus information.
4. Retrieve verified transportation data.
5. Calculate a route.
6. Explain directions.
7. Highlight the route on the 3D map.

Do not allow AI to invent routes or stops.

Use deterministic route calculations.

AI should explain uncertainty when source information conflicts.

Keep API keys server-side.

Provide a fallback when an API key is unavailable.

The application must remain demonstrable without a live API connection.

---

# PART 17 — USER INTERFACE

Create a polished navigation interface.

LEFT PANEL:
- Search.
- AI Assistant.
- Buildings.
- Shuttle Routes.
- Walking Directions.
- Saved Locations.

CENTRE:
- Interactive 3D campus.

TOP RIGHT:
- Actual device clock.
- Campus local time.
- Day/night indicator.
- Brightness adjustment.
- Settings.

BOTTOM PANEL:
- Selected destination.
- Route information.
- Bus details.
- Walking distance.
- Estimated travel time.

Add a small status panel:

CAMPUS SIMULATION

- Simulation status.
- Active simulated vehicles.
- Operating routes.
- Current campus time.
- Environment status.

Make clear that vehicle positions are simulated.

---

# PART 18 — PERFORMANCE AND OPTIMISATION

The application must run smoothly on an ordinary laptop.

Use:

- Shared geometry.
- Reusable materials.
- Instancing where appropriate.
- Optimised textures.
- Level of detail.
- Efficient animation loops.
- Centralised simulation state.
- Lazy loading for optional models.
- Efficient camera controls.

Avoid unnecessarily high polygon counts.

Do not render unnecessary external geographical areas.

Prioritise the campus environment.

Include loading indicators and graceful error handling.

---

# PART 19 — RECOMMENDED TECHNICAL STACK

Use:

React + TypeScript + Vite.

3D:
- Three.js.
- React Three Fiber.
- Drei.

Styling:
- Tailwind CSS.

Geography:
- OpenStreetMap.
- Appropriate GIS processing tools.

Backend:
- Supabase if necessary.

AI:
- Anthropic API through a secure server-side integration.

Deployment:
- Vercel.

Keep the code modular.

Suggested structure:

src/
  components/
    CampusScene/
    Buildings/
    ShuttleBuses/
    BusMarkers/
    BusStops/
    Environment/
    Navigation/
    AIChat/
    UI/

  data/
    buildings/
    transport/
    geography/

  hooks/
    useDeviceClock.ts
    useCampusTime.ts
    useEnvironment.ts
    useBusSimulation.ts
    useNavigation.ts

  services/
    routePlanner.ts
    busScheduler.ts
    campusSearch.ts
    aiAssistant.ts
    sourceVerification.ts

  utils/
    coordinates.ts
    timeCalculations.ts
    routeInterpolation.ts

  types/
    buildings.ts
    transportation.ts
    navigation.ts

Separate geographical data, simulation logic, AI logic, and rendering.

Do not put the entire application into one component.

---

# PART 20 — TESTING AND VALIDATION

Create automated tests.

Test:

1. Route 1 weekday schedule.
2. Route 1 weekend schedule.
3. Route 1 late-night one-way service.
4. Route 2 schedule.
5. Route 2 return-only stop.
6. Route 3 express route.
7. Route 3 flexible departure periods.
8. Route 3 weekend service.
9. Route 4 weekday schedule.
10. Route 4 weekend schedule.
11. Line 1A provisional service.
12. Public holiday exceptions.
13. Timezone conversion.
14. Midnight schedule transitions.
15. Bus position calculations.
16. Bus stop dwell periods.
17. Floating marker positioning.
18. Route geometry.
19. Walking navigation.
20. Day/night transitions.

Test the same timestamp across multiple simulated users to ensure consistent bus positions.

Verify that selecting and clearing destinations never interrupts autonomous bus movement.

Test that no bus moves outside its assigned geographical route.

Test that the application never displays unverified coordinates as accurate.

---

# PART 21 — COMPETITION REQUIREMENTS

This project is being developed for the CUHK-Shenzhen 2026 AI Vibe Coding Competition.

Add the official attribution to the About page and README.

2026 AI Vibe Coding 大赛
主办单位｜香港中文大学（深圳）人文社科学院跨文化交流学科部

2026 AI Vibe Coding Competition
Presented by the Division of Intercultural Communication
School of Humanities and Social Science
The Chinese University of Hong Kong, Shenzhen

Clearly state that this is an independent student-developed prototype, not an official university application.

Create a bilingual README.

Include:
- Project introduction.
- Target users.
- Problem being solved.
- How to use.
- Technology stack.
- AI tools used.
- Data sources.
- Limitations.
- Future development.

Do not fabricate AI collaboration records or user feedback.

Preserve actual AI development prompts and iterations for the competition's collaboration log.

---

# PART 22 — DEVELOPMENT MILESTONES

Do not attempt to implement everything simultaneously.

MILESTONE 1 — SOURCE AUDIT

Investigate all sources.

Create the source audit and transport verification documents.

Identify geographical gaps.

MILESTONE 2 — 3D CAMPUS

Build the campus-only 3D environment.

Use authorised VR assets if available.

Implement camera controls and building selection.

MILESTONE 3 — TRANSPORTATION DATA

Implement Lines 1, 2, 3 and 4.

Preserve Line 1A as an additional provisional service.

Verify stop locations and route geometry.

MILESTONE 4 — AUTONOMOUS BUS SYSTEM

Create 3D buses.

Implement route-following movement.

Add floating identification markers.

Synchronise movement with the actual device timestamp and campus timetable.

MILESTONE 5 — ENVIRONMENT

Implement actual-time day/night lighting.

Add passive animations.

MILESTONE 6 — NAVIGATION

Implement walking and shuttle route calculations.

Add building search.

MILESTONE 7 — AI

Implement conversational navigation.

Connect AI to verified campus data.

MILESTONE 8 — FINAL TESTING

Test the entire application.

Fix visual and functional errors.

Optimise performance.

Prepare the bilingual README.

---

# PART 23 — DEFINITION OF DONE

The first complete version must allow a user to:

1. Open the website.
2. See a semi-cartoon 3D representation of CUHK-Shenzhen.
3. Explore the campus using camera controls.
4. Select and search for buildings.
5. See internal shuttle routes.
6. See Lines 1, 2, 3 and 4.
7. See Line 3 identified as an Express Route.
8. See Line 1A as a separately labelled provisional peak service if enabled.
9. See 3D shuttle buses moving independently.
10. See floating route identification markers above buses.
11. Click buses to inspect their information.
12. See buses stop and depart.
13. See bus movements synchronised with actual time.
14. Experience automatic day/night lighting.
15. See passive environmental animations.
16. Request walking directions.
17. Request shuttle directions.
18. Ask AI navigation questions.
19. See recommended routes highlighted.
20. Use the application in English and Chinese.

---

# FINAL INSTRUCTIONS

Start by inspecting the existing repository.

Do not immediately generate large amounts of code.

First complete the source audit and identify all geographical and transportation uncertainties.

Then establish the architecture and begin implementation.

Do not omit Line 3.

Do not invent route information.

Do not invent geographical coordinates.

Do not merge conflicting timetable data without documenting the differences.

Do not generate anything outside the university campus.

Use the actual device timestamp as the source of real time.

Make the buses operate autonomously, independently of destination selection.

The final result should be a visually beautiful, geographically grounded, functional and interactive digital world of CUHK-Shenzhen.

Prioritise accuracy over assumptions, functionality over unnecessary complexity, and visual quality over generic templates.

Do not stop at planning. Build the application incrementally and verify every major feature.

---

**Instruction typed after the paste:** Ask questions before proceeding
