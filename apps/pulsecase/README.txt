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
Host these files together on an HTTPS static site. sw.js caches the version 10 assets.

V9.1 iOS home-screen fix: non-translucent iOS status bar + standalone safe-area clearance.

V10 iPad workstation regression fix (Nov 30, 2026)
- Resolved conflicting legacy grid placement between the vertical navigation rail and the new tab bar.
- Patient header is a stable three-column grid with name, severity and clock.
- Tablet workstation uses an explicit 4-row grid: heading, status, tabs, scrollable content.
- Monitor standby now hides ALL numeric vitals until enabled (including during live refresh).
- Responsive layouts tested at 1024x768, 1366x1024, 820x1180 and 390x844.
- Tested tab switching, medication modal, 40 medications, 32 interventions, test search, and results.
