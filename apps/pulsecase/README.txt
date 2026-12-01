PULSE//CASE V20 — UNIFORMED MEDIC MODELS

The three bedside clinicians have been rebuilt with a common navy EMS uniform:
collared short-sleeve shirts, epaulettes, chest pockets, reflective trim,
cargo trousers, duty belts, radios, gloves and black boots. Small role patches
distinguish assessment, airway and treatment. Faces, hair and body silhouettes
have been redrawn with cleaner proportions and clearer arms and legs.

Idle and working models share the existing 48 x 100 cell and bottom-center
anchor. The same artwork appears in the bedside scene, home-page team,
dispatch response control and clinician task menus. Fixed crew positions,
patient models, clinical behavior and touch targets remain unchanged.

Verification: all 114 existing checks pass. The bedside scene and active
assessment pose were visually reviewed, including matching task-menu artwork.

Previous release notes follow.

PULSE//CASE V19 — DEFAULT BEDSIDE CARE

THE MAIN VIEW
Patient care now opens directly onto a large bedside scene. The patient is
centered on the cot, assessment stays to the left, airway stays at the head,
and treatment stays to the right. Selecting the patient opens examination;
selecting a clinician opens only that clinician's task catalog and queue.
The walking avatar, navigable room, D-pad and proximity interactions are no
longer part of the active game. All clinical shortcuts remain available.

COHERENT ART AND RESPONSIVE LAYOUT
The shared 21-preset patient kit supplies the main bedside patient. The three
clinicians now use matching 48 x 100 human-proportioned pixel rigs, including
idle and working frames. Their task icons use these same renderer commands.
The wide layout is 360 x 224 native pixels; portrait screens use a taller
240 x 300 composition. Touch targets follow the displayed figures on resize.
No patient, provider or player moves around the room. Repeated panels and
clinical updates keep the same patient profile and provider positions.

The existing faster dispatch loop remains at 96 native pixels per second.
Patient templates, the reusable authoring studio, and all 226 encounters remain
available. Patient template parsing also ignores accompanying people and
rejects malformed age values that previously could look like age zero.

VERIFICATION
The complete test suite passes. Scene tests cover direct clinician and patient
selection, all 21 templates, poses, equipment, independent task states, portrait
resizing, reduced motion, pause and animation cleanup. Browser review covered
desktop, iPad landscape, iPad portrait and phone, including direct task access.

Previous release notes follow.

PULSE//CASE V18 — STANDARD PATIENT TEMPLATES

PATIENT ART
Original human-proportioned pixel patients follow the user's Poliklinika art
reference: shaped faces, tonal shading and a restrained olive/teal palette.
Seven age rigs each support female, male and unspecified-sex presets. Skin tone
and hair are separate layers. The room sprite and new bedside exam portrait
resolve to the same stable profile across all 226 existing encounters.

The shared rig supports reclined/supine/seated positions, blinking, breathing
loops, expressions, skin appearance and anchored mask/cannula/IV/ECG layers.
Completed equipment work appears in game. Pathology-specific visual states can
be authored separately from appearance; default portraits do not infer hidden
clinical signs. The clinician silhouettes and shared scene palette were revised
to match the new patient direction.

PATIENT STUDIO
Open patients.html, linked from the call-library footer, to compare the whole
21-template set and preview its shared layers. Export a transparent PNG sheet
and matching JSON cell/anchor manifest for reuse. See assets/PATIENT_TEMPLATES.txt
for the art contracts, authoring fields and exact animation/state limitations.

FASTER DISPATCH
Dispatch now runs at 96 native px/s, three times its V17 speed. Foreground
parallax is 1.5x the road speed, with distance-driven wheels and suspension.
The visual clock remains separate from patient care and still respects manual
pause and reduced motion.

Previous release notes follow.

PULSE//CASE V17 — DISPATCH DRIVING LOOP

DISPATCH SCENE
The incoming call screen pairs its dispatch notes with a side-view ambulance
traveling along a pixel-art road. The white and gray box ambulance, red stripe,
blue beacon and chunky wheels follow the provided reference. Scenery and road
markings loop behind the vehicle, with independent parallax layers and subtle
suspension and wheel movement. The same scene is used for every call.

The player can pause the scenery while reading. Reduced-motion preferences show
a static scene, and hidden tabs stop the animation. None of this animation runs
the clinical clock or automatically starts patient care. Respond to call still
opens the ambulance patient compartment with the assigned encounter.

REUSABLE COMPONENT
travel-scene.js and travel-scene.css provide a generic travel canvas and frame.
dispatch-scene.js is a small adapter for the dispatch view. The vehicle renderer,
road scene theme, direction, colors and speed can be configured without changing
clinical logic or dispatch-note content. See assets/TRAVEL_SCENE.txt for reuse.

VERIFICATION
All 98 tests pass, including scene lifecycle, motion controls, reduced motion,
loop seams, reusable instances and dispatch isolation. Browser review covers
desktop, iPad and phone layouts and the transition into patient care.

Previous release notes follow.

PULSE//CASE V16 — INDIVIDUAL CLINICIANS IN THE AMBULANCE

SELECT A CLINICIAN
Tap the assessment, airway or treatment clinician in the patient compartment to
open that person's task menu immediately. The three role buttons provide the
same access by touch or keyboard. Each menu shows only its assigned catalog,
with categories and search, current work, pending orders and completed work.
Selecting a medication still opens the order composer before transmission.

INDIVIDUAL WORK
Each clinician can work on one task at a time while the other clinicians work
on their own tasks. Each role keeps its own waiting order. A safety confirmation
belongs to its exact task and clinician; it does not stop the other roles.
Held and canceled orders do not count as delivered care. Pause freezes all work.
Clinical effects, prerequisites, scenario objectives and debrief rules are retained.

STANDARD AMBULANCE INTERIOR
Every patient encounter uses the same pixel-art ambulance patient compartment:
a stretcher, head-end airway position, side workspaces, monitor, supply storage,
bench seating and rear doors. Individual clinicians share the existing uniform
colors and pixel proportions. Dispatch remains a separate, untimed team briefing
before entering the ambulance. The full 226-encounter bank remains available.

VERIFICATION
Run node --test tests/*.test.cjs. All 89 checks pass, covering individual task menus,
role ownership, independent work, confirmations, prerequisites, held orders,
pause/replay, scene hit targets and navigation, plus the existing case bank.

Previous release notes follow.

PULSE//CASE V15 — CLINICAL TEAM AND STANDARD PATIENT ROOM

TEAM CARE
The player leads three clinicians: assessment, airway and treatment. Orders have
an assigned role, a closed-loop acknowledgement and an execution record. The
team panel shows role responsibilities, active work, queued work and safety
confirmations. Bedside tasks currently run one at a time in priority order.

Unsafe clarification answers hold the order for correction. Withheld orders
appear separately as HELD / NOT EXECUTED and do not earn delivery credit.
Delivered harmful or nonbeneficial care still counts as performed; its clinical
consequences and unmet objectives remain visible in the debrief.

The former named, untrained operator and personal-injury mechanics have been
removed. Challenge preserves its faster clock and patient deterioration.

ONE PATIENT ROOM
Every encounter uses the same room and station arrangement: patient bed,
monitor, treatment cart, assessment/airway/treatment clinicians, chart and handoff
workstation, sink and storage. Walking routes remain open between stations.
Patient illustrations have adult, child and infant variants selected from the
authored age group. They remain illustrations; examination results carry the
clinical findings. Monitor art remains blank until the monitor is enabled.

Dispatch is now a team briefing room. Both scenes have no ambulance or garage.
Dispatch remains untimed and Respond to call still begins patient care.

CONSISTENT PIXEL ART
pixel-art.js is the shared source for people, patient variants, equipment and
interface icons. All use one palette, integer-pixel geometry and common outlines.
world.js and dispatch-scene.js draw low-resolution rooms and upscale without
image smoothing. The earlier generated atlas is no longer loaded by the app.
See assets/ART_DIRECTION.txt for the visual system and API.

VERIFICATION
Run node --test tests/*.test.cjs. The 72-test suite covers all 226 clinical cases,
role assignment and completion, held delivery, specialty respiratory tasks,
dispatch isolation, retained progress, routing and scene lifecycle. Browser QA
checks dispatch, room rendering, team controls, task ownership and tap-to-move.

Previous release notes follow.

PULSE//CASE V14 — DISPATCH BRIEFING

CALL FLOW
Choose a call, receive a random assignment, or replay an encounter to enter a
dedicated dispatch scene at the ambulance station. Review the reported patient,
presenting problem and incoming notes, then choose Respond to call to enter the
treatment bay. Back to calls returns to the library without recording an attempt.

The briefing is untimed. No patient state, clinical clock, queued care or progress
attempt begins until Respond to call. The assigned case and selected study pace
are retained while reading; responding does not choose another random patient.
Unknown-patient mode keeps the diagnosis hidden. Focused study keeps its already
revealed topic visible. Incoming reports are unverified and must be confirmed on
arrival. Targeted dispatch text avoids importing bedside measurements or exam
findings from the existing case descriptions.

FILES
dispatch.js: briefing presentation and lifecycle integration.
dispatch-scene.js: responsive isometric ambulance-station scene.
dispatch-notes.js: incoming-report text overrides for 27 existing cases.
dispatch.css: responsive briefing layout and controls.
app.js: assignment, response and cancellation state transitions.

VERIFICATION
Run node --test tests/*.test.cjs. The 65-test suite includes pre-call isolation,
all 226 rendered briefings, random assignment identity, cancellation, replay,
captured study settings, content escaping and dispatch-scene lifecycle checks.
The service worker caches the V14 assets and retains the original pixel atlas.

Previous release notes follow.

PULSE//CASE V13 — PIXEL PARAMEDIC

PLAYABLE 2.5D BAY
The existing 226-encounter study bank now launches into an isometric treatment
bay with a controllable paramedic, patient, Mara, bedside monitor, care cart and
ambulance handoff area. Original pixel character/equipment art follows the
provided reference palette and proportions. The tiled room is drawn in canvas.

CONTROLS
Tap the floor to walk; tap a station to walk there and open its clinical panel.
Arrow keys / WASD move in screen directions; E or Space interacts nearby.
The on-screen directional pad supports touch. Quick Care buttons provide direct
exam, tests, care, results, relay and handoff access without mandatory walking.
Pause stops both clinical time and movement. Escape closes a panel.

STUDY BEHAVIOR
The clinical engine continues while room movement is available and while tools
are open. Monitor values remain hidden until explicitly enabled. Mara's pending
clarifications stay visible above the scene. Handoff opens the chart; only the
explicit close-case action ends the encounter. Existing progress is retained.
The drawn patient and equipment are illustrative. This update adds spatial play
and presentation, not a validated continuous physiology engine or new treatment
recommendations. The patient sprite is a generic illustration shared by cases; the clinical
case record and findings remain the source of patient details.

FILES
world.js: canvas scene, collisions, pathfinding, keyboard/touch interaction.
game.js: clinical-panel integration and game HUD.
game.css / pixel-library.css: responsive game, dispatch and debrief presentation.
assets/pixel-atlas.png: original generated sprite atlas, four columns by two rows.
assets/ART_DIRECTION.txt: image prompt, provenance and atlas mapping.

VERIFICATION
Run node --test tests/*.test.cjs. The suite adds room routing, collision, input
blocking, remount cleanup and clinical integration checks to the existing full
case-bank tests. Browser review checks the deployed UI and representative flows.

V12 clinical content and prior release notes follow.

PULSE//CASE V12 — COMPLETE PLANNED PATHOLOGY BANK

RELEASE SCOPE
226 playable encounters now cover the agreed fourteen clinical areas plus six
resuscitation encounters. This includes the original 18, 202 additional pathology
and presentation variants, and the six resuscitation states. It is coverage of the
agreed catalog, not a claim to contain every disease in medicine.

Open PATHOLOGY_COVERAGE.md for the complete case-by-case inventory.
case-bank.json provides the same coverage with case IDs, evidence objectives,
care targets, reassessment targets and clinical reference links.

WHAT CHANGED
- Medical: 70 additional respiratory, cardiac, neurologic, endocrine/metabolic,
  infectious, allergic and hematologic encounters.
- Injury/toxicology: 67 additional GI, urinary/pelvic, trauma and poisoning cases.
- Special populations: 65 obstetric, pediatric/neonatal, environmental, behavioral,
  common-presentation and eye/ENT encounters.
- Resuscitation: VF, pulseless VT, PEA, asystole, post-ROSC instability and
  respiratory arrest with a pulse. Initial arrest care ends in an ongoing-care
  handoff; an accepted command does not manufacture ROSC.
- Narrative diagnostic reports are preserved at their collection time and can
  change on later collection after an authored treatment response.
- Unsupported ECG morphologies show a report prompt rather than a normal-looking
  waveform. A study without an authored result is explicitly unmodeled.
- Neonatal/pediatric numbers are not labeled using generic adult reference flags.
- The library displays twelve cards per page. Search and random selection still
  include every matching encounter. In-case command searches survive updates.
- Existing c1-c18 identifiers and device progress remain compatible.

STUDY WORKFLOW
Choose Unknown patient to reason from presentation, or Focused study to select a
named pathology. Perform the relevant assessments, request investigations when
needed, initiate appropriate care, repeat the relevant observations/tests, and
record a working explanation before handoff. The debrief shows the authored
pathology, recorded evidence, remaining targets, reasoning notes and sources.
The free-text differential is displayed for comparison; it is not automatically
graded for diagnostic accuracy.

The fictional clinical bay includes hospital tests and specialist pathways.
Requesting specialist care does not mean definitive treatment has finished.
Patient findings and responses are authored teaching states. This release does
not implement a validated physiology or pharmacology engine, actual drug doses,
or step-by-step invasive procedure instructions. It is decision practice.

AUTHORING / VERIFICATION
Load order: cases.js, case-authoring.js, cases-medical.js,
cases-injury-toxicology.js, cases-special-populations.js,
cases-resuscitation.js, library.js, world.js, game.js, app.js.

Run from this directory:
  node tools/export-case-bank.cjs
  node --test tests/*.test.cjs

The suite checks all planned IDs, required case evidence, complete accepted care
paths, timed prioritized paths with deterioration and test delays, reassessment,
handoff, retained sample findings, hidden diagnoses, pagination, progress storage,
and the report/monitor safeguards above. Runtime checks are automated JavaScript
checks; they are not independent clinical validation.

Static hosting: serve all application files over HTTPS. sw.js caches version 12
assets, including every case pack. The active workstation and Study/Challenge
modes are retained.

PREVIOUS RELEASE NOTES

PULSE//CASE V11 — CLINICAL STUDY BANK

The existing workstation now opens into a searchable, filterable scenario library.
Unknown-patient mode conceals the diagnosis; focused study reveals the selected topic.
Study mode uses the slower case clock without trap injuries. Challenge keeps the original
faster relay-and-consequence game. The active iPad workstation layout is preserved.

CASE CONTENT
- 18 authored encounters: the six existing cases plus severe asthma, COPD exacerbation,
  opioid respiratory depression, anaphylaxis, ischemic stroke, intracerebral hemorrhage,
  convulsive status epilepticus, DKA, upper GI bleeding, traumatic external hemorrhage,
  pediatric croup, and a stable ankle fracture.
- cases.js contains case definitions, observable findings, illustrative responses,
  accepted care alternatives, reassessment targets, and references.
- This is the first playable pathology pack, not the complete emergency-medicine list.
- No actual drug doses or step-by-step invasive procedure instructions are provided.

STUDY WORKFLOW
- Browse by presenting complaint or pathology, clinical category, and progress.
- Repeat a case or receive another unknown patient from the current filters.
- Repeat assessments and tests to compare timed findings before and after treatment.
- Review care, assessment, testing, and reassessment evidence in the debrief.
- Progress is stored on the current device; a session-only fallback is used when local
  storage is unavailable. It is a practice record, not a credential or competency score.

AUTHORING
The app consumes window.PULSE_CASES from cases.js. Each case has its own hidden clinical
explanation, original findings, treatment goals, source links, and authored transitions.
The library and runtime are independent of the case definitions. Additions must supply
observable evidence and supported actions; do not mark a diagnosis playable without a
complete encounter. Tests and hospital pathways belong to the fictional clinical bay.
Transfer or specialist activation does not imply definitive cure.

Earlier release notes follow.

PULSE//CASE V8 — iPad-first workstation layout

Changes from V7: fullscreen iPad workstation with independently scrollable clinical workspace, redesigned encounter header, persistent monitor + relay column, room report + quick commands with supporting relay summary, live status strip, and larger tablet navigation. Clinical simulation data and case logic carried over from V7.

PULSE//CASE V7 — MEDICATION & INTERVENTION REGISTER

A fictional, phone-friendly, remote emergency clinician game. The pathology is hidden until debrief. Mara, an untrained operator, carries out remote instructions using fictional guided assistance equipment.

NEW IN V7
- Expanded from 15 to 72 catalog entries across medication and intervention registers (the actual item counts are displayed in-game).
- Dedicated Medication and Intervention switch, specialty filters, search by name/route/class.
- Compact order composer showing module, route, category, estimated execution time; transmittal requires confirmation.
- For selected titratable items, abstract reduced, standard and high-intensity presets, which change speed and modeled physiological response. These are intentionally not actual doses.
- Case-dependent responses for clinical alternatives (e.g. glucagon for severe low glucose, calcium chloride for hyperkalemic ECG changes, bilevel support for respiratory distress, additional sepsis therapies).
- New harmful treatments and nonbeneficial distractions with hidden consequences; no red/green hints until after action.
- Gating on vascular access; repeated selected orders require a reassessment interval and are limited to avoid score farming.
- Goal aliases for appropriate alternatives: treatment success is not tied to just one button label.
- Existing V6 monitor, tests, imaging, radio relay and trap system retained.

IMPORTANT CLINICAL LIMITATION
Treatments, vital-sign responses and scores are intentionally simplified game mechanics. The remote assistant equipment is fictional. No actual drug doses or invasive procedure instructions are provided. This app is not a clinical guideline or a patient care tool. ECG and X-ray visuals are synthetic placeholders.

SOURCE INFORMATION USED FOR HIGH-LEVEL MEDICATION LOGIC
- Resuscitation Council UK, 2025 Special Circumstances (severe hyperkalemia).
- UK Kidney Association July 2026 hyperkalemia guideline.
- 2025 ACC/AHA acute coronary syndrome guideline.
- 2025 American Red Cross adult sepsis and septic shock code card.

TECHNICAL
Host these files together on an HTTPS static site. sw.js caches the version 13 assets.

V9.1 iOS home-screen fix: non-translucent iOS status bar + standalone safe-area clearance.

V10 iPad workstation regression fix (Nov 30, 2026)
- Resolved conflicting legacy grid placement between the vertical navigation rail and the new tab bar.
- Patient header is a stable three-column grid with name, severity and clock.
- Tablet workstation uses an explicit 4-row grid: heading, status, tabs, scrollable content.
- Monitor standby now hides ALL numeric vitals until enabled (including during live refresh).
- Responsive layouts tested at 1024x768, 1366x1024, 820x1180 and 390x844.
- Tested tab switching, medication modal, 40 medications, 32 interventions, test search, and results.

