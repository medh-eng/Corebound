# Status

*Updated by the Director (Claude) at the end of every session. Newest first. The Commander reads this to know where everything stands.*

## 2026-12-03 (afternoon): black squares and white screen on the GT 610

**Commander's report (live slice 6):** black rectangles at times; about 20–30 fps; 3–4 second stalls near 20 fps; after about 5 minutes a white screen and a message that the PC's graphics are not supported. Cause not confirmed; it looks like the graphics card or its driver giving up under load. A short headless measurement showed about 117 MB of textures and no steady growth.

**Fix prepared:** `?safe=1` (picture drawn at 60% size, 30 fps cap, no glow or colour pass, no frosted glass, no shadows, fewer plants; numbers in `src/data/graphics.ts`); `?fx=0` and `?blur=0` to narrow down the black squares; if the card stops drawing, the game now saves and offers a restart in safe mode. Tests 273 pass, build passes; graphics loss simulated headless. **Not yet proven on the GT 610.**

## 2026-12-03: M4 slice 6 (difficulty, photo mode, graphics setting, pacing check)

Built and saved on this PC; **not yet pushed to GitHub**, so the web link still shows slice 5.

- **Difficulty** (Calm / Standard / Engineer), the Commander's choices, table in GDD §16. Picked on the title screen for a new game; changeable in the pause menu. Older saves are Standard.
- **Photo mode:** P, D-pad down or pause menu → Photo mode. The world holds still; drag to turn, wheel or pinch to zoom, exposure slider, hide the Custodian, Take picture (saves a PNG to Downloads). Built by the Director (T-041).
- **Graphics setting** (T-038, ChatGPT) merged: pause menu → Graphics (Phone / Low / High), applies after Restart now. Suggested for the GT 610: **Phone**.
- **Writing:** T-044 polish in the game; from T-039 only the Sabatier reactor placement line (text only until recorded). The rest of T-039 is not wired.
- **Credits:** checked against GDD §16; unchanged.
- **First-hour pacing (read from the numbers, not from real players):** one fix: a night already under way when "Survive your first night" appears now counts (before, you could wait a whole extra day). Still to judge: that goal holds the goal panel until sunrise (up to about 6 minutes) with nothing else suggested; and after the Fragment, the pad and ship need 34 iron plates and 16 silicon (about 4.5 minutes of one smelter plus gathering). No other numbers changed.
- **Checks:** 273 tests, build, and playtests slice6 (new), launch, rover, mooladri, wake, touch, rotate and story all pass, drawn in software so the graphics card is not used. Phone preset draw cost near the base: 361 draw calls, about 660,000 triangles. Real frame rate not measured.
- **Playtest upkeep:** rover and mooladri scripts had out-of-date expectations (goals added by slices 4 and 5); all scripts now accept CHROME for Windows.
- **Left in M4:** store pages (T-025 text needs the Commander's yes) and the hook test with five first-time players.
- **Not merged:** branch `support-email` (adds publisher and support email to the README); waits for the Commander.

## 2026-11-30: M4 slice 5 (launch pad and lift-off)

Launch pad (craftable), starter ship (20 iron plate + 10 silicon), fuel (12 hydrogen + 6 oxygen canisters), SARATHI launch checks (ship, fuel, Fragment scanned, rover clear of pad), lift-off cutscene, fade, and a To be continued card with Keep playing and Credits. Numbers in src/data/launch.ts are starting values. Tests 261 pass, build passes, scripts/playtest-launch.mjs passes. Not yet checked by the Commander on a real screen; the ship is built from code shapes, no model yet.

## 2026-11-30: M4 slice 4 (rover and Fragment); Unity paused

**The Commander kept the web game.** Unity crashed his graphics driver twice (GeForce GT 610), so the Unity port is paused and slices 4–6 are built here.
- **Vehicle bay:** craft it (8 iron plates, 4 silicon) and place it with room around it; walk up and press **E** with 10 plates, 6 silicon and a battery in the backpack to assemble the **rover**.
- **Driving:** **E** gets in or out; **W/S** drive, **A/D** steer, **Shift** boosts (13 m/s, 22 boosted). It cannot jump, and the camera pulls back. The parked rover is remembered in the save.
- **Quantum Fragment:** a glowing gem on a plinth in the middle of the valley, with a pale beam you can see over the roots. Once Mooladri is calm, **hold Scan** on it. It joins the Codex and the goal moves on.
- **New goals:** vehicle bay, rover, fragment (then "done"). SARATHI's lines for them wait to be recorded (T-040 style).
- **Checks:** 252 tests pass (new `tests/vehicle.test.ts`), plus `scripts/playtest-rover.mjs` (bay, rover, driving, scan). Not yet checked: frame rate on a phone, and the models' size and facing against the Commander's eye.
- **Next:** slice 5 (launch pad, fuel, lift-off). Waits for the starter ship model.

## 2026-11-22: M4 slice 3, Mooladri; Unity plan

**Slice 3 of six is built and live.** The Commander's trunk concepts arrived (PR #39) and Sarvam accepted them (PR #40).
- **After the memory logs and the planet view**, a tall **pale-green beam** points to the forest valley about 60 m from the base. SARATHI feels the first tremor; closer in she sees the vast shadow; within 26 m **Mooladri rises out of the ground** over seven seconds (faceless; broad pale-wood trunk on buttress roots, a hollow at its foot, two unequal blunt boughs with three aerial roots each, five uneven glowing crown tips). Its distress thickens the haze over the forest. Music changes to *Guardian awake* near it, and to *Guardian calm* once it settles.
- **Four calming steps** (T-042's text): 1) **hold Scan beside it** for 3 seconds: its roots appear as glowing lines on the ground, reaching for the drills that strain it; 2) **move every drill off the marked roots** (drills on roots say so; you cannot place one back on a root while it is restless); 3) **keep a bio-filter working until the haze clears**; 4) **plant bloom spores at the three pink rings round its foot** (needs clean soil and a bloom; while you plant, blooms open near its roots even if the world is only stable). Then it settles, the **ring of living roots opens the valley**, and the forest cleans pollution **twice as fast** from then on.
- **Logs 08 and 09** appear by its roots once it wakes ("Memory log n of 9").
- **Never fought:** no health, no damage, nothing hits the player.
- **Body built in code** from the concept with Sarvam's four notes (gaps 1.5 m or more, three roots per bough, about 12 m tall, glow as a material: no extra lights, shader slots still 79 of 224).
- **Saves:** older saves on the retired bloom goals move to Mooladri; a save past the waking finds it already risen.

**Merged:** T-042 (valley text, slice-2 goal polish, trunk concepts) and T-043 (voice addendum, Mooladri's voice respelling, Sarvam's concept review). Seven goal lines are new or changed and wait for recording (`AWAITING_VOICE`); `goal_done`'s words changed, so its old recording is held back.

**Checked:** 242 tests (16 new for roots, steps, goal order and valley text); build; shader slots 79; new playtest `scripts/playtest-mooladri.mjs` passes 28 of 28 (rests, wakes, rises, gate blocks, scan maps roots, drills moved, haze clears, dirty soil refused, three spores planted, calm, flora bonus, gate opens, no page errors). Screenshots: `docs/review/2026-11-22/`. `playtest-story.mjs`: 10 of 11; the translator-prompt check fails the same way on the 2 November code (the prompt is read a frame too early in the headless browser; picking up the translator works), so it is a test timing problem, to fix later.

**New:** T-044 (ChatGPT chat: polish of six short lines the Director wrote for slice 3). **`docs/UNITY-PLAN.md`**: the Director's advice and step-by-step plan for moving to Unity.

**Waiting for the Commander:** play slice 3; decide the Unity move; record the 4 test lines; starter ship model (only if slices 4–6 stay on the web).

## 2026-11-02 (evening): M4 slice 2, Huxley, the translator and the memory logs

**Slice 2 of six is built and live.**
- **Three new steps after the factory goals** (under the Chapter 1 milestones "Listen to Prof. Huxley", "Find the translator", "Gather the missing memories"): go back to the escape module and press E at **Prof. Huxley's projector** (his first message plays with his hologram); pick up the **translator** beside the module (it joins the Codex); **read 3 memory logs**.
- **Seven memory logs placed** (the Commander's model): three near the crash site, base and shelter, four half-buried further out (22 to 57 m away), as their text says. Each prop stands under a soft column of light until used: gold for the projector, green for the translator, blue for logs. No real lights, so phones keep their shader budget (79 slots of 224). Spots under water move to the nearest dry ground. Logs 08 and 09 belong by Mooladri's roots and come in slice 3.
- **Reading a log** the first time gives one of SARATHI's five reactions in turn and a "Memory log 3 of 9 found" count; logs stay in the Codex's Logs tab; Huxley's message and every log can be played again.
- **Scanner:** the escape module, cryo-pod and translator can now be scanned (their T-030 Codex entries are live).
- **Voice (T-040 wired):** SARATHI's Chapter 1 lines have file names ready (`intro_`, `guardian_`, `chamber_`, `liftoff_`, `creature_`, `stuck_`, and `_touch` for phone hints). They stay text-only until the recordings arrive. A new test checks that no two lines share a file name. "SARATHI online" is now "Systems online" (Sarvam's advice).

**Merged:** T-040 voice script (Sarvam, PR #37: 56 files, 15 respellings) and T-006 batches 1–2 (Sarvam, PR #38: 106 Hindi and Marathi strings, kept in `team-inbox/translations/` until the text freeze). Found in review: the T-040 script left out `goal_wake` and `goal_ice`; asked for in T-043.

**Checked:** 226 tests; build; new playtest `scripts/playtest-story.mjs` passes 11 of 11 (projector prompt, Huxley's message moves the goal on, translator, three logs complete the goal, no page errors); screenshots by day and night; shader slots 79.

**New tasks:** T-041 photo mode panel (ChatGPT Codex), T-042 slice 3 valley text and a polish of the new goal lines (ChatGPT chat), T-043 voice addendum (Sarvam). Still open: T-038, T-039.

**Waiting for the Commander:** record the 4 test lines; yes to two Hindi spellings; Mooladri's trunk concept (slice 3 needs it); starter ship model; play slice 2. No new uploads in `art-inbox/` since 31 October.

## 2026-11-02 (morning): M4 slice 1, waking up

**The Commander said go for M4.** Slice 1 of six is built and live.

- **A new game now opens on the crash site.** After the flight down from orbit, the camera holds on the crashed escape module (the Commander's model, tilted, hatch open), the cryo-pod hissing steam beside it, the Custodian and SARATHI. The HUD stays hidden while SARATHI talks you awake; after about 12 seconds the view swings round to the sunrise and you can walk. Her seven intro lines (T-022) play in order over the first 40 seconds.
- **First goal: "Follow the daylight to the shelter beside the solar lotus."** Reaching the shelter completes it and the ice goal follows.
- **The module's last air:** standing beside it refills your suit slowly until its small reserve runs out.
- **The goal panel shows the Chapter 1 milestone** above the current step ("Chapter 1 · Give the shelter air"), using T-031's titles.
- **Stuck hints (T-031):** if nothing moves on for 3 minutes, SARATHI says the milestone's hint (phone wording on phones), and again every 6 minutes after that.
- **Saved games keep working:** saves now remember the goal by name, and older saves are moved one goal on to make room for the new first goal.
- **Two SARATHI lines reworded** to match what you see (the pod line and the first ice line). They are text only until recorded; the old ice recording is held back so it never plays with the new words.

**Checked:** 217 tests; build; new playtest `scripts/playtest-wake.mjs` passes 9 of 9 on desktop and phone sizes (lines in order, no walking during the opening shot, walking after it, the stuck hint, the shelter completes the goal, module air refills the suit). The factory and phone playtests still pass. The crash site adds about 40,000 triangles (about 4% of a frame) and two models.

## 2026-11-02 (early)

**Four worker deliveries reviewed and merged** (all text; all four PRs met their "Done when" lists):
- **T-036 (Sarvam):** Jivagraha's creatures have names: **Mridugami** the grazer ("gentle-goer"), **Bilavasa** the burrower ("burrow-dweller"), **Divachari** the bird ("day-wanderer"). They show in the Codex with Devanagari, and their voice respellings are stored. Sarvam also reviewed the 11 new models: 8 fine, 3 need trim fixes (Huxley's projector arms meet in an arch over him; the launch pad has a petal ring, needle finials and a doorway lintel; the fragment's cage reads as a relic case). The jellyfish's shape is fine: re-export with colour. The Sabatier reactor's shape fixes are still not done.
- **T-037 (ChatGPT chat):** SARATHI now remarks on the creatures in the game: once when you first see each one up close, once the first time a grazer steps away or a burrower ducks back because you came near, and at the first dusk after you have seen a bird. Never two creature remarks within 20 seconds. The bird has a Codex entry (the Director added its leaf-shaped wings) and can now be scanned.
- **T-030 (ChatGPT chat):** Codex entries for ten Chapter 1 objects, kept ready in `CHAPTER1_CODEX` until those objects are in the world. The Director rewrote Mooladri's and the root valley's entries: the delivered ones listed the three calming steps, which would give the puzzle away the moment you scanned Mooladri.
- **T-031 (ChatGPT chat):** 16 Chapter 1 goals in play order, with a SARATHI "stuck" hint for each and phone wording, in `src/data/chapter1.ts` for M4.

**Checked:** 217 tests (7 new: names on Codex entries, line lengths, goal order matching Mooladri's scenes, no keyboard keys in phone wording), type check, build. New playtest `scripts/playtest-creatures.mjs`: a grazer is brought close and SARATHI says her first remark, then the shy one, once each. Screenshots of the Codex fauna tab with the three names.

**Next plan:** `docs/M4-PLAN.md` sets out the Chapter 1 demo in six playable slices (waking up; Huxley and the logs; Mooladri; rover and the Fragment chamber; launch pad and lift-off; finish and publish). It starts when the Commander says go.

**New tasks:** T-039 (ChatGPT chat: SARATHI lines for the M4 machines and vehicles), T-040 (Sarvam: voice script for Chapter 1 so the Commander can record it). Still open: T-038 Graphics setting (ChatGPT Codex). No new uploads in `art-inbox/` since 31 October.

**Waiting for the Commander:** say **go** for M4; phone retest (then issue #24 can close); re-record `goal_breathe.mp3`; Mooladri trunk concepts; starter ship model.

## 2026-11-01 (evening)

**Phone: the half-screen picture after turning to landscape is fixed.** Android announced the turn before the new screen size was ready, and the game resized only on that announcement, so the picture kept its upright width. The game now checks its size every frame. New test `scripts/playtest-rotate.mjs` hides every size announcement from the game and still expects a full-screen picture upright, sideways and back again (it fails without the fix).

**Creatures are alive on Jivagraha** (the Commander's models, M3): 5 gentle grazers (3 on phones) wander, graze with nodding heads, step away when you come within 5 m and rest at night; 4 burrowers (3) pop out of the ground nearby, look around and duck back in, at once if you come close; 5 birds (3) circle over the trees by day and roost at night. Numbers follow Harmony. Hold Scan on a grazer or burrower for its Codex entry.

**11 new models processed** (31 Oct): escape module, grazer, burrower, bird, jellyfish, Huxley projector, launch pad, memory log, quantum fragment, rover, translator, plus the colour re-exports of the cryo pod and Sabatier reactor (the code tint is removed). The jellyfish is all black: needs a colour re-export later.

**Faster on phones:** small plants are grouped in finer patches and far ones (over 45 m) are not drawn. Phone preset: 513,000 → 356,000 triangles a frame, 176 → 146 draw batches. The frame-rate box moved to the top right, clear of the buttons; the phone help card sits below the vitals with larger text.

**Merged (6 pull requests):** T-026 text size (Director kept SARATHI's line and prompts in their usual places; the worker had moved them, a design change), T-028 phone help and clearer machine prompts (no more "8 8 hydrogen ready"), T-034 music dips under SARATHI's voice, T-032 model review and Mooladri advice, T-033 Hindi and Marathi UI text, T-035 voice review (one line to re-record).

**Checked:** 210 tests, build, shader slots (79, under the 224 phone limit), and the rotate, mouse, factory and phone playtests.

**New tasks:** T-036 names and model review (Sarvam), T-037 creature lines and a bird Codex entry (ChatGPT chat), T-038 Graphics setting (ChatGPT Codex). T-030 and T-031 (ChatGPT chat) still waiting since 30 Oct.

**Waiting for the Commander:** phone retest; re-record `goal_breathe.mp3`; Mooladri trunk concepts uploaded to make the body final; starter ship model.

## 2026-11-01

**Phone test by the Commander (3 Android phones): fixed.**
- **Glitch on two phones (ground missing, tan by day and dark blue with stars at night, mushrooms floating):** the ground and sea shaders kept a list of up to 128 dug holes in "uniform" slots: 318 slots in all, while many Android graphics chips allow only 224–256. Those shaders failed to load, so the planet's surface was not drawn and you saw the sky through it; only dug areas, plants and machines showed. The list now lives in a small texture: the busiest shader uses 79 slots. New check: `node scripts/check-uniforms.mjs`.
- **Phone that "doesn't start":** it showed "Turn your phone sideways" while Auto-rotate was off, so turning did nothing. That screen now has **Tap to play sideways** (goes full screen in landscape even with Auto-rotate off) and **Play upright anyway**.
- If a shader ever fails again, a red message appears on screen with the reason, to screenshot.
- More grass on phones (65% instead of 40%).
- Checked: 190 tests, phone, mouse and factory playtests, dug ground on the phone preset.

## 2026-10-31
- **Merged T-029 (PR #27):** touch movement now recovers from every interrupted gesture (finger lifted outside, cancelled touch, lost capture, panels, app in background, rotation, a new thumb taking over). Director change: the joystick is no longer reset on page resize, because Chrome's address bar resizes the page and that could itself stop a walk. Phone playtest: 13 of 13 checks pass, including a real 60-second walk.
- **Merged T-005 voice (PR #21):** SARATHI speaks her 57 recorded lines (Bulbul, ishita) with a voice volume slider. Director fix: the code looked for `sarathi_goal_ice.mp3` but the files are `goal_ice.mp3`, so nothing would have played; a new test now checks every line has its file.
- 190 tests pass; build passes.
- **Still waiting on workers:** T-028 (phone help, HUD wording), T-026 changes (rebase plus screenshots), T-030, T-031, T-032, T-033. New: T-034 (music dips under voice), T-035 (listening review).
- **Still waiting on the Commander:** colour re-export of `sabatier_reactor` and `cryo_pod`; phone retest; Mooladri's body.

## 2026-10-30
- **Models:** `cryo_pod`, `vehicle_bay` and `sabatier_reactor` arrived and are processed (20k, 24k and 15k triangles; 332, 606 and 426 KB). The Sabatier reactor now uses the Commander's model (2.1 m tall, footprint radius 1.35). Cryo pod and vehicle bay are ready for M4. The Sabatier and cryo-pod files have an all-black colour texture, so the pipeline tints them plain copper/ceramic (new `tint` and `metallic` options) until they are re-exported.
- **Merged:** T-027 privacy notice and phone help (PR #26).
- **Workers given more of the next two days:** T-028 and T-029 (Codex: phone help, HUD wording and the movement lock, issues #23–#25), T-026 changes requested (rebase plus screenshots), T-030 and T-031 (ChatGPT chat: M4 Codex entries, goals and hints), T-032 and T-033 (Sarvam: model review and Mooladri advice, Hindi and Marathi UI text).
- **Waiting:** PR #21 (voice) needs the 57 recordings uploaded to `public/assets/audio/voice/` before review. 167 tests pass; build passes.

## 2026-10-29 (afternoon)

**Android:** yes. The game now plays on Android phones and tablets in Chrome, and installs to the home screen like an app (full screen, landscape). First version:
- **On-screen controls:** a joystick wherever your left thumb lands (push to the edge to run); drag anywhere else to look; **Mine**, **Jump**, **Use**, **Scan** on the right (hold Mine and slide to aim); a bottom row with Bag, Build, Belt, Codex, Planet, O₂, Pick up and Dance; **Place / Turn / Cancel** while building; ✕ closes panels.
- **Goals, tips and prompts** name the buttons instead of keys on a phone ("hold Mine", "tap Use").
- **Phone graphics preset:** screen resolution, no shadows (can be turned on), lighter glow, 40% of the grass and ferns. Trees, rocks and ore are unchanged.
- **Checked** on an emulated Android screen (800 × 360): the HUD fits, walking with the joystick, holding Mine collects ice, Bag opens the backpack and ✕ closes it. A real phone test by the Commander is next (frame rate: add `?fps=1`). Play Store later (roadmap: phone track).

**Worker deliveries, all reviewed and merged (5 pull requests):**
- **T-021 (ChatGPT Codex):** a Logs tab in the Codex. Wired up: logs you have opened are kept and can be played again.
- **T-022 (ChatGPT chat):** Chapter 1 scene lines (waking up, Mooladri's three calming steps, the Fragment chamber, the lift-off) are in `src/data/scenes.ts`, ready for M4. New tests check every line is short, free of violent words, and never gives Mooladri a face.
- **T-025 (ChatGPT chat):** store page text and an AI-disclosure draft, kept for M4; one fix ("crowned with glowing root tips"). Needs your approval before publishing.
- **T-023 (Sarvam):** voice respellings for the ten plant and rock names (stored with the names), and four Codex lines fixed so the English explains the Sanskrit (Deepalata gives light and creeps; Deepashirsha glows rather than reflects; Kajjala is lamp-black; Sakshi means witness). Kajjala kept.
- **T-024 (Sarvam):** a careful review of the new art. Acted on at once in code: **Huxley's hologram** no longer stands in a column of light with arms spread (Sarvam: that reads as a darshan); he now stands half-turned on a small emitter with his gestures softened. **SARATHI** is repainted from brass to off-white ceramic with copper trim (Sarvam: an all-brass bud on feet reads as a shrine lamp). Three lines added to the style bible (no arch-and-lotus niches, no bell mouths on machines, holograms with hands at rest).

**Your three models did not arrive:** nothing new reached GitHub after 10:58. GitHub's web upload refuses files over 25 MB, which is the likely reason. Please upload `cryo_pod.glb`, `vehicle_bay.glb` and `sabatier_reactor.glb` again (smaller export if needed).

**Licences:** Huxley and SARATHI were made with Triple 3D. Its terms allow commercial use without attribution; keep generations private there (public ones may be shown by Triple 3D). Recorded in `docs/LICENCES.md`.

**Waiting for the Commander:**
- Upload the three models again.
- Play on your phone and tell the Director the frame rate and what feels awkward.
- Decide Mooladri's body: your humanoid giant of roots, or Sarvam's buttressed trunk (no shoulders, chest or fingers). The crown stays.
- Were the earlier models (the Custodian and the machines) also made with Triple 3D?
- Approve the store text (T-025) when M4 comes; say "go" for M4.

**New worker tasks:** T-027 privacy notice and phone help (ChatGPT chat). T-026 text size (ChatGPT Codex) can start now; it was updated to build on the phone scaling.

## 2026-10-29

**Your uploads, now in the game** (press Ctrl+F5 first):
- **SARATHI** floats beside you, off your left shoulder (lower in tunnels), bobbing and leaning as it follows. When it speaks, two rings of light and a soft beam open above its petals. The 3D tool had turned the hologram face in the concept into a dark ball above the petals; the Director cut it off, which also keeps the "no faces on drones" rule. Its paintwork glows a little at night. https://medh-eng.github.io/Corebound/
- **Prof. Huxley** is rigged with your five Mixamo clips (Breathing Idle, Talking, Talking 2, Thinking, Pointing). He appears as a full-body blue-gold hologram on a projector beside the text of his recordings, changing gestures as he talks. Logs are placed in the world in M4; to see him now: https://medh-eng.github.io/Corebound/?log=huxley_01 (press Start; his message opens after about 6 seconds).
- **Root Guardian, calm and restless, faceless:** exactly right. Taken as your answer to the open question: Mooladri is faceless, with a crown of glowing root tips (logged in the GDD).
- **Crash site** and **star-system overview**: the loading screen now shows one of three pictures at random (key art, crash site, star system). The crash site is the reference for the escape module.
- **Tidied:** `guardian_root-.png` became `guardian_root.png` (the bearded one is kept in the history); `sarthi.glb` became `sarathi.glb`; Huxley's clips moved into `art-inbox/models/huxley/`; the four store images uploaded again into `concept/` were exact copies of the ones in `style/`, so the copies were removed.

**Problems found and fixed in the tools (no work for you):**
- Huxley's model was uploaded to Mixamo centred on his middle, while Mixamo's animations stand on the ground, so every clip lifted him about half a metre into the air. The rig tool now moves the clips back onto his body.
- The asset tool measured rigged characters by their mesh instead of their skeleton; it now measures the skeleton.
- The rig tool now takes any character (`npm run rig -- huxley`), with clips in `art-inbox/models/<character>/` (Director task D-003 done).

**Checked:** 159 unit tests, the M2 factory playtest (station → research → drill → belt → smelter → silo with 5 plates), the mouse playtest, screenshots by day and night with SARATHI speaking, Huxley's hologram in two recordings, `npm run build`.

**No worker deliveries** since the handoff: nothing new in `team-inbox/` and no open pull requests. T-021, T-022, T-023 and T-024 are still waiting to be passed to the workers.

**New worker tasks:** T-025 store page text and an AI-disclosure draft (ChatGPT chat), T-026 a text size setting (ChatGPT Codex, after T-021). T-024 (Sarvam) now also covers the new concepts and the Huxley and SARATHI models (pictures in `docs/review/2026-10-29/`).

**Waiting for the Commander:**
- Which 3D tool made `huxley.glb` and `sarathi.glb` (for the licences list).
- Play M2 and M3 and say "go" for M4.
- Pass T-021 and T-026 to ChatGPT Codex, T-022 and T-025 to ChatGPT chat, T-023 and T-024 to Sarvam.
- Next art: the escape module and cryo-pod (the demo opens inside them), then the creatures and props (checklist at the top of PROMPTS.md).

## 2026-10-28

- **Sound effects** are from Pixabay (Commander). Recorded in `docs/LICENCES.md`; the Credits now say "Music and sound effects: artists on Pixabay".
- **T-019 merged (ChatGPT):** the memory-log viewer. Huxley's messages glow blue-gold, SARATHI's corrupted records glitch, text plays like a recording; E or Esc closes it. Logs get placed in the world in M4.
- **T-017 merged (Sarvam):** plant and rock names. The Director took Sarvam's suggested set: Jyotivata (banyan), Deepashirsha (mushroom tree), Jyotiguccha (glow-mushrooms), Deepalata (ferns), Shantakamala (lotus pads), Sheetashikhara (ice), Lohashila (iron ore), Kajjala (carbon), Dhavala (sandstone), **Sakshi** ("witness") for the bloom. The HUD keeps "the bloom" in English; the Codex shows the names.
- **T-020 merged (ChatGPT):** Codex entries for the research station, silo, pylon, conveyor, silicon, iron plate, oxygen and the O₂ canister. Items have nothing to scan, so their entries open the first time you hold one (oxygen and hydrogen when an electrolyzer first runs).
- **T-012 art follow-up merged (Sarvam):** Sarvam reviewed 14 concept images. Applied: the style bible now says no faces on Guardians or drones, no flowers on pedestals, no pointed Gothic/Moorish arches, no gun-shaped tools. **For the Commander:** the Root Guardian concept has a bearded human face; the checklist asks for it again without one (Mooladri is built in code from roots).
- **New tasks:** T-021 Logs tab in the Codex (ChatGPT Codex), T-022 Chapter 1 scenes: waking up, Mooladri, the lift-off (ChatGPT chat), T-023 voice respellings (Sarvam), T-024 review of the remaining concepts and the Huxley/Custodian turnarounds (Sarvam).
- 159 tests pass.

## 2026-10-27 (night)

- **Credits** now thank the Warli painters, the Manganiyar and Langa musicians, the dhokra metal-casters and the bidri artisans, and credit the Pixabay music artists (Commander said yes).
- **Szynthar** is said SIN-thar (final).
- **Licences:** new `docs/LICENCES.md`; music recorded as Pixabay. Still to confirm: the source of the sound effects.

## 2026-10-27 (evening)

**Your to-do list now lives at the top of [PROMPTS.md](PROMPTS.md) ("Your checklist").** Everything received is marked ✓; what is wanted next is numbered in order.

**Reviewed and merged (6 pull requests):**
- ChatGPT: **Codex panel** (T-016), **loading-screen tips** (T-011), **data-check tests** (T-013), and the writing: **Huxley's message and 9 memory logs** (T-001), **33 science cards** (T-002), **SARATHI's research and machine lines** (T-014), **16 Codex entries** (T-018). All careful and accurate; ChatGPT tested its code branches together before sending.
- Sarvam: **check of the chosen names** (three fixed: Khanaka → Khanik, Kathinakita → Kathorakita, Jyotipatang → Jyotishalabha) and a **translation glossary with a Hindi/Marathi pilot** for when the Chapter 1 text is frozen.

**Your uploads, now in the game:**
- **Music:** title theme (on the title screen), Jivagraha day, night and underground (chosen automatically), Guardian awake (plays if Harmony collapses), Guardian calm (kept for M4), three factory layers that join as your factory grows. All loudness-matched and crossfaded.
- **Prof. Huxley:** concept and turnarounds received and consistent. Square, tightly framed copies made for the 3D tool: `art-inbox/turnaround/huxley_front_square.png` (and side, back).
- **Machine models:** all seven M2 models were already in the game (auto-drill, storage silo, research station, coal burner, silicon furnace, bio-filter, conveyor).

**New in the game:** the **scanner** (hold right mouse) and the **Codex** (J): 30 entries for plants, creatures, rocks, machines and the planet's health; SARATHI now speaks ChatGPT's lines when research finishes, a machine is placed for the first time, or the first belt is laid.

**Questions for the Commander:** (1) the Credits thank-you line to Indian craft traditions, yes or no; (2) Szynthar: said SIN-thar or ZIN-thar (Medhanshu's choice); (3) where each music track and sound came from (licences).

**New worker tasks:** T-019 memory-log viewer (ChatGPT Codex), T-020 Codex entries for the remaining machines (ChatGPT chat). Sarvam still has T-017 (plant names).

## 2026-10-27 (M3)

**Playable:** https://medh-eng.github.io/Corebound/ (Pages is on again)

**Reviewed and merged:** T-010 backpack tests (ChatGPT, 47 tests), T-012 cultural review (Sarvam; applied to PROMPTS.md: religious-imagery guard in the style bible, fixed props, 24 corrected music style lines, materials per world).

**M3 Harmony and life: first version built** (the Commander said to carry on with the next work)
- **Harmony:** Air, Water and Soil get dirty from smelters, furnaces, coal burners and drills, and clean themselves through healthy plants. Bands: Thriving, Stable, Stressed, Collapse.
- **The world answers:** plants wilt to straw and lose their glow, the sky and fog haze over, water turns murky, the music darkens; when it thrives, plants get lusher and bloom flowers open.
- **When Stressed:** machines randomly need attention (acid rain, grit); walk up and press E to fix. Nothing is ever destroyed.
- **New machines:** bio-filter (your model), settling pond, Sabatier reactor (code-made until a model arrives). The electrolyzer now also makes hydrogen for the Sabatier reactor, which makes methane (future rocket fuel).
- **Life:** glow-moths (Jyotipatang) fly around you, more when the world is healthy. **Blooms:** rare flowers while Thriving; laser them; they unlock tier 3 research (clean smelting, bloom filters).
- **HUD:** Air/Water/Soil shapes change colour; press M for planet view with exact numbers.
- **Goals:** look at the planet (M) → build a bio-filter → collect a bloom.
- **Checked:** 148 unit tests (8 new for Harmony), the M2 playtest, the mouse playtest, the new goal chain, screenshots of a clean and a polluted world, planet view and the new machines.

**Still to come in M3:** scanner and Codex (T-016 panel, T-017 names, T-018 text, T-002 science cards); grazers and burrowers (your creature models, T-015); your music and machine sounds.

**Waiting for the Commander:** play M2 and M3; answer the Credits question (a thank-you line to Indian craft traditions, suggested by Sarvam); pass on T-011, T-013, T-016 (ChatGPT Codex), T-001, T-002, T-014, T-018 (ChatGPT chat), T-017 (Sarvam); art T-015 and sound T-008.

## 2026-10-27 (M2)

**Playable:** waits for GitHub Pages to be turned on again (Settings → Pages → Source: GitHub Actions). The repository is public again.

**M2 Build and automate: first version built**
- **Build menu (B):** every machine you can place, with its cost; click to craft and place in one go.
- **Research station:** load the parts (by hand with E, or by belt); with power it researches. Tier 1: auto-drill, conveyors, power pylons, storage silo, coal burner. Tier 2: silicon furnace, bigger backpack (+4 slots), faster drills, silicon lotus cells (+25% solar).
- **Auto-drill:** place it anywhere; it samples the ground 1–8 m down and mines the best ore there forever (iron veins, ice, carbon, or plain rock for silica). The placement ghost tells you what it will mine and how rich.
- **Conveyors (C):** click the sending machine, then the receiving one; the belt follows the ground (your conveyor model) and items ride along it. 2 m of belt per conveyor item; up to 30 m.
- **Storage silo** (300 items, E takes all), **coal burner** (5 kW from carbon, day and night), **silicon furnace** (silica + carbon → silicon), **power pylons** (carry power 14 m, link 26 m, copper cables).
- **Status tags** over machines: no power, needs carbon, plates ready, research progress, drill full.
- **New goals** after the smelter: research station → research the auto-drill → place a drill → research conveyors → lay a belt → 5 plates from belt-fed ore.
- **Names** chosen (Mooladri, Shailasarpa, Balukavela, Himavela, Meghapakshi, Tantukari; Deepajana, Khanaka, Maruyatri, Jalabandhu, Patangajana, Shvasajana; creatures) and stored in `src/data/names.ts` and the GDD.
- **Checked:** 31 unit tests (11 new for the factory), an automated M2 playtest (station → research → drill finds iron 60% rich → belt → smelter makes plates → belt → silo), the M1 mouse playtest, screenshots of the build menu, research panel, belts and pylons.

**Moved to M3:** scanner and Codex (need the science cards, T-002); foundation pads and a top-down build camera are not needed yet.

**Waiting for the Commander:** turn Pages on; play M2; machine sound loops and music (T-008); M3 art (T-015); give T-010, T-011, T-013 to ChatGPT Codex, T-001, T-002, T-014 to ChatGPT chat, T-012 to Sarvam; record the voice test (T-005).

## 2026-10-27

**Playable: NOT updating.** The repository was made **private** on 2026-10-26, and free GitHub accounts can only publish GitHub Pages from a public repository, so Pages was switched off. Every build since then passes, but publishing fails. The Commander chooses: make the repo public again (free), pay for GitHub Pro (private repo, public game page), or publish elsewhere (for example an itch.io draft page). Until then the link shows the last version before the repo went private, or nothing.

**Reviewed and merged**
- **T-003 Credits screen (ChatGPT Codex), PR #1:** clean code, only the allowed files, tests and build passed; checked in the running game. ✓
- **T-004 Names (Sarvam AI), PR #2:** three options for every Guardian, people and creature, Devanagari, pronunciation, meanings; careful about religious names; good notes on पादकानन and Vishamegha. ✓ The Commander now chooses.
- **T-005 Voice test (Sarvam AI), PR #3:** a recording sheet with the five lines, Hindi and Marathi versions, settings and a scorecard. Sarvam could not make the audio itself, so the Commander records it in Bulbul.
- **Not received:** T-001 (story logs) and T-002 (science cards) from ChatGPT chat. Nothing is in `team-inbox/writing/` for them.

**Owner art and sound now in the game**
- **37 sound effects** turned into 54 game sounds by a new tool (`scripts/process-audio.py`, recipes in `scripts/audio.config.json`): single footsteps cut out of long recordings (grass, rock, metal, sand, snow), seamless loops for the laser, laser on rock and on crystal, jetpack, heavy breathing, smelter roar, ship engine; levels balanced.
- **Made from your uploads** for sounds not yet supplied: laser stop, machine place and pick-up, menu click/open/close, power out/on, smelter roar, ship thrust.
- **Wired up:** footsteps by surface (grass outside, rock in tunnels, metal at the shelter), jump, landing, jetpack start/loop/stop, laser start/loop/stop with a different sound on rock and crystal, digging, low-oxygen alarm plus heavy breathing, O₂ canister, blackout, helmet lamp click, backpack open/close, smelter roar near a working smelter.
- **Textures:** grass, soil, rock and sandstone painted onto the ground and tunnel walls (Gemini's corner star removed automatically). Off on `?q=low`.
- **Night sky:** your panorama now fills the night sky, made to wrap 360°; its ringed planet takes over from the code-made one after dusk.
- **Animations:** Hip Hop Dancing, Silly Dancing and Salute added. **G** dances (press again for the other dance); the Custodian salutes when a goal is completed.
- **Machine models:** auto-drill, storage silo, research station, coal burner, silicon furnace, bio-filter and conveyor checked and processed (the silo had 1 million triangles: reduced to 12,000). They become buildable in M2.
- **Store art** (main capsule, header, vertical, library hero) received and checked; used at M4 for the store pages.

**Sound effects still wanted** (`docs/PROMPTS.md` §13), the code-made stand-ins work meanwhile: pickup chimes, goal jingle, craft done, invalid placement, rotate, electrolyzer bubbling, battery hum, solar lotus opening, ambience loops (forest day, forest night, cave).

**Please tell the Director:** which site or tool each sound came from (one, "dragon-studio-simple-whoosh", looks like Pixabay), so the licences can be listed before release.

**Waiting for the Commander**
- Play the new build; say "go" for M2.
- Choose names from `team-inbox/writing/T-004-names.md` (Director's shortlist in chat).
- Record T-005 voice tests in Sarvam Bulbul.
- Give T-001/T-002 to ChatGPT chat again, T-010/T-011 to ChatGPT Codex, T-012 to Sarvam AI.
- Music: see the free options in `docs/PROMPTS.md` §12 (free Suno is not allowed in a game that is sold).

## 2026-10-26 (evening)

**Playable:** https://medh-eng.github.io/Corebound/ (press Ctrl+F5 after an update)

**Done today**
- Mining fixed (the mouse button was not registered while held); visible laser tool; resource counts top right; settings menu with save, load, main menu, volumes, mouse sensitivity, shadows; code-made music and sound.
- Iron plates now go into the backpack automatically at the smelter; tags over machines show "plates ready", "needs ice", "needs ore + carbon".
- Ground-stripe glitch: shadows steadied (could not reproduce without a real graphics card; if it still happens, try Shadows: Low or Off and report).
- Medhanshu's blueprint compared with the game; the Commander's decisions written into the GDD (v0.4): non-violent creatures, 7 locations (Marubhumi, Vishamegha, Vayumandala added; Shunyapath kept), flyable spaceships, characters (Huxley, Voss, Szynthars, alien peoples), the blueprint's resources, buildings and vehicles, credits "A game by Medhanshu Shahane".
- Roadmap rebuilt: M5 Spaceflight + Taptashila, M6 Marubhumi, M7 Himasagara + Vayumandala, M8 Vishamegha, M9 Shunyapath and endings, M10 Launch.
- Team set up: `AGENTS.md` (rules for ChatGPT and Sarvam AI), `docs/TEAM.md` (who does what, how tasks flow), `tasks/` (board and first 9 tasks), `team-inbox/`, `docs/PROMPTS.md` (all prompts for images, 3D, music, sound, voices). Pull requests are now checked automatically (tests + build).

**Waiting for the Commander**
- Play the latest build; say whether the ground stripes are gone; say "go" for M2.
- Give T-001, T-002 (ChatGPT chat), T-003 (ChatGPT Codex), T-004, T-005 (Sarvam AI) to the workers (how: `docs/TEAM.md`).
- Art: T-007 textures and sky, T-008 music and sound, T-009 machine models.
- Decision later: names (after T-004), which world is पादकानन.

**Problems / risks**
- Free 3D credits are limited: use Hunyuan3D's 20 free daily generations first; only make turnaround images you have approved; skip anything marked *code* in PROMPTS.md.
- The scope is now much bigger (7 locations, spaceflight). Chapter 1 still comes first as a free demo.
