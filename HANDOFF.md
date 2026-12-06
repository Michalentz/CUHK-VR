# Handoff: Milestone 5 in progress (written 2026-12-06, 09:10 campus time)

Delete this file when Milestone 5 is committed.

## The owner's requests being worked on (verbatim, for the collaboration log)

- **Prompt 08:** "add textures, clarity, base colors, shaders and proper shadows and lighting to the 3d modeling of the campus. And continue with the next phase of the project". The next phase is Milestone 5 (Environment: "Implement actual-time day/night lighting. Add passive animations."), with master prompt Parts 11 and 12. The Part 17 top-right items also belong here: device clock, campus time, day/night indicator, brightness adjustment, settings.
- **Prompt 09:** "there is also a problem here, Both stations should be before the path to the school of music. Please fix it" (with a screenshot). **Done:** see `docs/prompts/09-school-of-music-same-side.md`, decision D22, the route input `"side": "down"`, the regenerated `routeNetwork.generated.json` and the updated test.
- **Prompt 10 (working arrangement, not a project change):** "You may continue the progress until the 5 hour token limit is up. Once it is up you can run it again. Only do this once. So now the token reset at 12.10pm then after the reset you can continue. But once it resets at 17.10 dont continue until i say so"
- **Prompt 11:** "I also want you to put the project on the cloud so it can run even when this machine is off". With a screenshot of a search result about Claude Code cloud sessions, the owner added: "this is what i mean by on the cloud, Im going to be leaving soon so get to it". The project was pushed to a private GitHub repository so that a Claude Code cloud session can continue the work.
- Earlier, after Milestone 4: "run the current progress for me". The AI opened the preview build in the browser at a demo time.

## Done so far (all tested: 124 tests pass, `tsc` clean)

- `src/services/solar.ts`: SunCalc sun and moon at the campus coordinates; `sunTimesOn`, `lightPhase` (night, dawn, sunrise, morning, afternoon, sunset, dusk) and `previewMoment` (lighting preview: morning, noon, sunset, night; lighting only, never the bus clock).
- `src/services/skyPalette.ts`: colour and intensity keyframes by solar altitude (zenith, horizon on the sun's side and away from it, fog, sun, hemisphere, ambient); `windowGlowAt`, `nightAt`, `starsAt`, `lampThreshold` (each lamp switches on between −1° and 3°), `moonlightAt`.
- `src/utils/outline.ts`: `buildSkirts` (soft contact shading on the ground round building footprints, an alpha band) and `buildParapet` (a low wall round flat roofs).
- `src/services/scenery.ts`: `placeStreetLamps` (campus roads only, one side, about every 34 m, off roads and out of buildings, at least 14 m apart, avoiding given points such as bus shelters) and `placeRoofUnits` (rooftop plant boxes).
- `src/utils/ribbon.ts`: ribbons now return `uvs`: u across the road (0–1), v along it in metres. Use these for lane markings and paving.
- `suncalc` and `@types/suncalc` installed.

## Still to do (the plan)

Rendering notes for three r187 and R3F 9:
- `PCFSoftShadowMap` was removed. Use `<Canvas shadows="percentage">` (PCF) and soften with `light.shadow.radius` (about 3). This also removes the console warning.
- Pass `toneMapping: THREE.NeutralToneMapping` in the Canvas `gl` props, so base colours stay true. R3F keeps it if it is set there.
- `useFrame(cb, -1)` runs before the others without taking over rendering. Use it for the environment controller.
- `LightShadow.intensity` exists. Fade shadows at twilight with it rather than toggling `castShadow`, which recompiles shaders.

Steps:
1. **Environment runtime** (`src/components/Environment/environment.ts` plus a controller component): a shared mutable `env` (sun and moon directions, the key light's direction, colour and intensity, hemisphere, ambient, zenith and horizon colours, fog, stars, night, window glow, sun altitude) and shared shader uniforms (`uTime`, `uSway`). Every 250 ms, compute from `previewMoment(...)` or `appNow()`, then ease the current values towards the target, so switching the preview is smooth. The key light follows the sun above −5°, otherwise the moon (or a dim light from overhead), with its elevation clamped to at least 6° for shadows.
2. **Store** (`useAppStore`): `brightness` (0.5–1.5, default 1; sets `gl.toneMappingExposure`), `lightingPreview: null | 'morning' | 'noon' | 'sunset' | 'night'`, and `reducedMotion` (defaults to `prefers-reduced-motion`). Persist brightness and reduced motion in localStorage.
3. **Sky dome** (`Environment/Sky.tsx`): a back-sided sphere that follows the camera, with a shader: zenith-to-horizon gradient, the horizon warmer towards the sun (orange and pink at sunset), sun disc and glow, a moon disc showing its phase, and procedural stars when `starsAt` > 0. Below the horizon it shows exactly the fog colour, because the off-campus ground fades by alpha into it. Remove the flat `<color attach="background">` and update `scene.fog.color` every frame. Raise the camera's `far` if needed.
4. **Lighting.tsx**: drive the lights from `env`. Scale `normalBias` with the shadow texel size (`2 * size / mapSize`).
5. **Materials** (procedural canvas textures, `Environment/textures.ts`):
   - grass noise on the terrain (world-space UVs, about 24 m tiles, subtle);
   - asphalt, with a dashed centre line on two-way roads of width ≥ 7 m only; give major roads a slightly higher lift so their markings win at junctions;
   - paving on paths;
   - roof gravel;
   - water with a scrolling normal map and low roughness;
   - pitches with mowing stripes.
6. **Buildings:**
   - facade textures at 128 px per cell, with window styles by category (ribbon for teaching and research, curtain wall for the library and sports, pairs for colleges and residences, punched windows for the rest), frames, mullions and floor bands;
   - a night emissive map: 8×8 cells with about 55% of windows lit, the same window shapes, its own `repeat`, intensity from `windowGlowAt`;
   - a slight per-building tint as vertex colours;
   - walls darker near the ground through an `onBeforeCompile` attribute (height above the terrain);
   - merged parapet and contact-skirt meshes, and instanced roof units.
7. **Streetlights** (`Environment/StreetLights.tsx`): instanced poles with arms and heads. Each head is lit when the sun is below its lamp's threshold (instance colour; unlit material with `toneMapped` off). Add additive ground light pools, also under bus shelters, at night.
8. **Bus lights** in `Buses.tsx`: an instanced emissive overlay for headlights and tail lights, plus a beam pool on the road ahead, by `nightAt`.
9. **Passive animation** (all stop with reduced motion, except the buses):
   - clouds orbiting slowly in a ring outside the campus (they never cover buildings), positioned from the clock so they are deterministic;
   - tree sway (vertex shader, phase from the instance position);
   - water ripples;
   - an occasional bird flock in daylight (wing flap in the vertex shader).
   - **Flags: not added.** No source gives a flagpole location, so this is an open question for the owner.
10. **UI** (`components/UI/EnvironmentControl.tsx`, in the TopBar between the compass and the language button): a sun or moon icon with the campus time. It opens a popover with:
    - campus time (Shenzhen, UTC+8) and device time with its time zone;
    - the phase, sun altitude, sunrise and sunset;
    - the brightness slider;
    - lighting preview buttons, with the note "Preview changes the lighting only; buses and timetables stay on the real time";
    - the reduced-motion toggle;
    - the demo-time note when `?at=` is used.

    Add EN and ZH strings. Check that the phone layout still fits.
11. **Checks:** `npm test`, `npm run build`, and `node tools/screenshot.mjs` at `?at=2026-12-07T12:20`. Also take screenshots at `?at=` times for morning, sunset (about 17:25) and night (about 21:00). No console errors. Keep it smooth on a phone (PerformanceMonitor already lowers the DPR).
12. **Docs:**
    - `docs/prompts/08-visual-quality-and-milestone-5.md`, with Prompts 08, 10 and 11 verbatim;
    - log entries in `docs/AI_COLLABORATION_LOG.md` for Prompts 08–11 and "Milestone 5 (done by the AI)", in the same style as Milestone 4;
    - in SOURCE_AUDIT: D23 (lighting from SunCalc at the campus coordinates; the palette is the AI's artistic choice), §7.3 for the AI's Milestone 5 choices (decorative lamp and roof-unit positions, clouds and birds, flags left out, the ring of clouds, preview times), and the SunCalc licence (BSD-2-Clause) in the attributions.
13. **Commit** "Milestone 5: real-time lighting, materials and passive animations", with the co-author line, then delete this file.

## Open questions for the owner (ask in the final message, each with a default)

- Where are the campus flagpoles, if waving flags are wanted? Default: no flags.
- Prompt 07 Q1–4 are still unanswered; each is a `CONFIG.simulation` setting.
