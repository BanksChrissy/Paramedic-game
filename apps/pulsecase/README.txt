PULSE//CASE — THE OPERATOR (v2)

Web app: index.html (loads styles.css and app.js).

PREMISE
You are the remote clinician, viewing a live monitor and clinical workstation. Mara, who has no clinical training, is physically in a fictional locked bay with an unknown patient. Send instructions, clarify their questions, support their composure, and account for hands-on time as the patient evolves. The underlying pathology is hidden until the debrief.

GAMEPLAY
- A queued order is NOT an immediately completed action. It moves through the operator relay.
- Certain tasks trigger a two-choice clarification gate; avoid errors and extra delays.
- Operator composure changes task execution speed; reassurance uses time.
- Exams return findings only after execution.
- Orders use acquisition time, then asynchronous processing/turnaround.
- Results appear in laboratory, ECG and imaging viewers.
- 12-lead and three-lead ECGs, zoomable chest schematic, optional formal imaging read.
- Intervention consequences remain simplified and case-specific.
- Rush and Study speeds, blind case rotation, complete chart/debrief.

MEDIA
assets/c1-12lead.png, c1-3lead.png and c1-xray.jpg etc. See assets/README.txt for case mappings. If an asset is absent, generated schematic content appears and is explicitly labeled illustrative. No authentic clinical images or sounds are bundled.

CLINICAL SAFETY
This is a fictional educational game, not a procedural trainer. Invasive procedures are intentionally abstracted using fictional assisted equipment. Do not use the simulated medication choices, ECG graphics, or treatment response as clinical guidance.

DEPLOYMENT
Host all files together at the same HTTPS location. The manifest and service worker make it home-screen installable after first load. Cache v2 uses network-first updates. Do not edit the existing patient photos into real identifying records without permissions and de-identification.

MONITOR REVISION — V3
- Four separately rendered synthetic channels: lead II ECG, pulse-ox pleth, capnogram and respiratory impedance.
- Signal phases integrate from simulation time rather than jumping with HR/RR changes or DOM remounts.
- Simulation updates each animation frame; visible numerical values update without destroying their DOM nodes.
- All 6 vitals fit a responsive 3x2 layout; pressure values cannot overflow their tiles.
- CO2 is a derived demo model, not measured data; NIBP has no fictitious continuous waveform.
- Mobile navigation no longer uses animated auto-scrolling.

V4 MONITOR HOTFIX
- Replace phase-sampled, subpixel QRS with timestamped beat events.
- The R/Q/S peaks are plotted at exact x-positions, preserving their height.
- Old beats are immutable when rate changes; new beats use the new bpm.
- Updated cache and asset URLs to v4 to bypass stale iPhone PWA files.
- All waveforms are synthetic game visuals, not clinical signals.

V5 — THE OBSERVER / FAIL STATES
- Narrative, non-graphic physical consequences inflicted on Mara: mechanical warning, cut/bruised wrist, traumatic finger loss, fatal relay loss.
- Dangerous choices, missed high-priority care and unverified instructions accumulate concealed pressure; appropriate decisions can reduce future pressure.
- Injuries slow bedside task completion and impair fine-motor actions. No hazard meter or red WRONG ANSWER banner during play.
- Acknowledgement scenes freeze the simulated clock and can be skipped with Return to relay.
- Debrief records what triggered the consequences, including irreversible injuries.
- These are invented narrative events, not real trap designs or medical procedure guidance.
