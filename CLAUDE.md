# CUHK-SZ Wayfinder: notes for Claude

Semi-cartoon 3D digital twin of the CUHK-Shenzhen campus with simulated shuttle buses, for the 2026 AI Vibe Coding Competition. An independent student prototype, not an official university app. The full brief is `docs/prompts/01-master-prompt.md`; milestones are in its Part 22.

**Work in progress:** read `HANDOFF.md` first, if it exists. It says where the current milestone stands and what is left.

## Commands

- `npm test`: Vitest, pure-logic tests in `src/**/*.test.ts`.
- `npm run build`: `tsc --noEmit && vite build`. There is no lint script.
- `npx vite preview --port 4173 --strictPort`: serves `dist/`.
- `node tools/screenshot.mjs [url] [outDir]`: headless smoke test at laptop, iPad and phone sizes; fails on console errors. It uses Edge by default. Where Edge is missing (cloud machines), run `npx playwright install chromium` and set `BROWSER_CHANNEL=bundled`.
- `python tools/build_geography.py`, `tools/build_routes.py`, `tools/build_walk_network.py`, `tools/build_surroundings.py` (in that order): regenerate the 3D map, the bus paths, the walking network and the scenery round the campus from the raw extracts in `data-raw/`.
- `?at=YYYY-MM-DDTHH:MM` on the URL starts the app clock at that campus time (demo clock; the app labels it). `?loc=LAT,LON` sets a demo "my location" (also labelled); with it, navigation offers "Demo: walk the route". `?loc=bus:L2` rides along with a simulated Line 2 bus, to show "on the bus".

## Stack

React 19, TypeScript, Vite 8, Tailwind 4, three 0.187, @react-three/fiber 9, drei 10, zustand 5, SunCalc. Data in `src/data`, pure logic in `src/services` and `src/utils` (tested), rendering in `src/components`.

## Rules that must not be broken

- **Never invent transport data.** No made-up routes, stops, schedules or journey times. Record any conflict between sources in `docs/SOURCE_AUDIT.md` (C-numbers) and record decisions there too (D-numbers). Line 3 must never be omitted. Line 1A stays a separate, provisional record. Simulation IDs (L1-SIM-01) are never fleet numbers.
- **Campus only, plus scenery.** Model nothing outside the campus outlines except the University Drive road the buses use and the scenery the owner asked for (SOURCE_AUDIT D28, D33): hills (drawn taller away from the campus, never on it), roads, bridges, tunnel mouths, greenways, water and land cover from SRTM and OSM, a sea of cloud over the rest, fading into cloud at the edge, and cars that pass now and then (from the clock, measured from nothing). Scenery is never selectable, searchable or routable, and no off-campus buildings are drawn.
- **Decoration is not data** (D37): the wind, plants, leaves, butterflies, fireflies and the drawn sun and moon are illustrative, stay on the campus (plants only on free ground), and are never selectable, searchable or routable. "Play the day" changes only the light, never the buses.
- **My location stays on the device.** The position and compass start only on a tap and are never stored or sent anywhere (D30). Off the campus it gives no route from or to "My location" and says so (D38).
- **Buses run from the clock alone.** The simulation is deterministic, evaluated in Asia/Shanghai, and independent of the UI. Show this notice verbatim wherever buses are shown: "Bus positions are simulated using published schedules and estimated journey durations. They are not live GPS locations."
- **Holidays and make-up working days** come from `src/data/transport/serviceCalendar.ts`.
- **AI assistant (Milestone 7) is offline and deterministic by default.** Any API key stays server-side, never in the client bundle or in git.
- **Privacy.** Never put the owner's name, email or other personal details in docs, code or external requests. `research/snapshots/` holds university material and owner photos. It is git-ignored: never commit or redistribute it. Never commit `.env*` files or other secrets.
- **Honest records.** `docs/AI_COLLABORATION_LOG.md` and `docs/prompts/NN-*.md` quote the owner's real prompts verbatim, and the log describes what the AI actually did. Never fabricate prompts, feedback or results. When the AI makes a choice that no source supports, list it as an AI choice (see SOURCE_AUDIT §7.2).

## Git

- Commit at milestone boundaries, or when the owner asks. Don't change the global git config.
- End every commit message with: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`

## Owner's standing decisions

Offline AI; must work on laptop, phone and iPad; commit per milestone; own domain later.
