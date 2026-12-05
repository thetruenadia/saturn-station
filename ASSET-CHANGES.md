# Prototype 0.2 reference asset pass

- Replaced the fuel cartridge with a CubeSat-inspired amber module, copper winding and protective rails; updated its inventory icon and inspection model.
- Rebuilt the hinged cell case as military electronics equipment, retaining latch and collection behavior.
- Rebuilt the pressure door around a heavy frame, actuator cylinders, hazard stripe and central locking mechanism; retained sliding-leaf controls.
- Replaced the repeated benches with an articulated olive work arm.
- Moved the collectible service arm beside the work arm at (-7.2, 3); rebuilt it around the preceding olive industrial-arm reference.
- Replaced the observation window with a chamfered ship viewport and the supplied Enceladus image.
- Added a rotary converter, hydraulic press and vertical service engine around the perimeter. Their mechanisms start with auxiliary power and coast to a stop when power is removed. Reduced-motion mode keeps the mechanisms stationary while indicators still show power.
- Removed generic screen machines, spare crates, redundant benches, dense overhead pipe/cable layers and the obsolete floating CONTROL label. Simplified the spawn salvage pile.
- Replaced obsolete collision footprints with the actual authored machine bases.

Version 0.1 files remain unchanged. Procedural models interpret the supplied references; only the supplied Enceladus photograph is used as an image asset.

Verification: 16 automated geometry, motion and gameplay regression tests passed locally, plus the existing lighting/ownership checks. Browser checks covered opening skip, empty inventory, arm collection/equip and the rebuilt case latch; developer positioning/power commands were used for focused visual checks. These checks do not establish an uninterrupted end-to-end playthrough or mobile coverage for this asset pass.

## ETNA terminal and demo-completion pass

- The service claw is lowered to the deck and supports the collectible arm. Its geometry rests at deck height; release uses gravity, a low restitution floor collision and sleep, followed by a slower damped pickup motion.
- The power cabinet now uses yellow-green analogue controls, gauge clusters, keypad banks, a mechanical isolator and a powered amber scope inspired by the newly supplied reference.
- Replaced freestanding red-light poles with wall fixtures and a low repair-bay emergency strip.
- Added a physical note under the observation window: “The password is ETNA.” Collecting it retains it in inventory and exposes it as a local terminal file. Note ownership is saved.
- Enter starts a dedicated timed terminal boot. Password entry rejects incorrect input and ETNA opens the station browser. Commands, Files and Record Entry are separate navigable sections. Record Entry saves actual progress to local device storage and reports storage failure.
- Added synthesized terminal key clicks, boot sweep, access-denied and ready sounds that follow the existing sound setting. No recorded audio is downloaded.
- Interacting with the opened door completes the demo: black screen, confetti, animated MU-1 icon, restart, credits and a simple menu destination. The designed main menu remains the next pass.
- Power-off resets terminal authentication. Reduced motion disables decorative ending animation and powered machinery movement.

Validation: 22 local automated tests passed, plus existing lighting/ownership checks. Actual browser checks verified timed boot, wrong-password rejection, ETNA login, physical note pickup, reading its file, saving through Record Entry, opening the door, reaching the congratulations screen, credits, menu destination and restarting. Weighted pickup completed in the browser. Developer power/position commands were used to reach targeted checks; this is not an uninterrupted full playthrough. Sound synthesis was implemented; listening quality and mobile layout were not audited in this pass.

## Supplied main menu integration

Replaced the temporary title/menu screen with the supplied “Saturn Station - Demo.html” design: Enceladus background, slow drift, thin Rajdhani typography, selection line and matching load/credits/exit panels. The supplied embedded JPEG is extracted into a local image asset; the supplied background credit is retained.

Start game opens the real demo and preserves previous records. Resume last save and Load save restore full game snapshots, bypassing the opening cinematic and preserving saved door state. Existing pre-menu progress appears as a local record. New runs use separate save slots; autosave and terminal Record Entry update the current slot. Save deletion requires explicit confirmation. Pause → Main Menu and the completion screen's Go to Menu open this same supplied design. Exit ends the session while retaining saved records; the browser tab can then be closed normally.

Verified in the actual browser: desktop visual design, narrow 390×844 layout, new game, pause return, older save selection, Resume last save, credits and exit confirmation/session-ended view. All 29 local regression tests passed. Version 0.1 remains untouched.

## 2026-12-05 — Maker model (external asset)

`assets/models/maker.glb` is an AI-generated model supplied by the owner (Meshy, "Desert
Maintenance Sentinel", 5 Dec 2026), matching the Maker character sheet in
`Concept_Art/maker/`. The original 23.4 MB export is preserved outside the repo; the committed
file is the same mesh optimised for the web with gltf-transform (join, weld, simplify at 0.002
error, 1024px WebP textures, meshopt compression): 660 KB. It is a static T-pose mesh with no
skeleton and no animations. Check licensing before public release.

## 5 December 2026 — Maker poses

The supplied Maker model has no skeleton, and the owner asked for poses without
rigging. `tools/bake-maker-poses.mjs` therefore bakes four posed copies of the
mesh: the arms, legs, spine and neck are rotated about measured joint positions
with a smooth falloff, and the result is written as its own mesh. The poses are
`work`, `stand`, `walkA` and `walkB`, in `assets/models/maker-pose-*.glb`.

The mesh is a single welded surface — the coat skirt is fused to the legs — so a
full running stride tears the skirt into a sheet. The walk stride is small for
that reason, and a run is not possible from this mesh without a rig.

Only `maker-pose-stand.glb` carries the texture set (660 KB); the other three
have it stripped (~365 KB each) and share the material at runtime.
`assets/models/maker-preview.glb` is the unaltered 23.4 MB original and is the
source the bake reads; nothing in the game loads it.
