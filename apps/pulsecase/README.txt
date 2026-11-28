PULSE//CASE — THE OPERATOR / OPERATIONS WORKSTATION (V6)

Web app: index.html. No external JS framework or network service needed.
Open under HTTPS for home-screen installation and service worker caching.

PREMISE
You are the remote clinician. Mara is physically with a fictional patient,
without medical training. Pathology remains hidden until the clinical debrief.
Commands must pass through the operator, and time, execution, and human errors
change the course of a scenario.

V6 WORKSTATION OVERHAUL
- Removed generic gradient/card landing page and replaced it with an intake terminal.
- Persistent patient file header, clinical monitor, and separate radio relay.
- Six workstation sections: Case, Exam, Tests, Results, Care, and Chart.
- Dense searchable command registers with category filters, actual order states,
  and received-finding lists rather than oversized card-based buttons.
- Explicit order/result queue with processing times and separate laboratory,
  ECG, and imaging viewers.
- Mara's clarification dialog now presents 3 approaches with distinct outcomes:
  verified, additional verification (safer but slower), and unverified.
- Pending commands can be removed; active clarification can be canceled before
  it is executed, at the cost of time.
- Lab table flags now distinguish low/high and selected critical values.
- Simplified chrome, documentary/typewritten chart appearance, no ornamental icons.
- Mobile dock, return-to-radio alert, and floating telemetry when scrolled.

EXISTING SYSTEMS PRESERVED
- Six blind cases; physiological deterioration; treatment response.
- Continuous synthetic ECG, plethysmography, capnography, respiratory movement,
  and vital values. NIBP is intermittent; no fabricated continuous cuff trace.
- Stable event-timed QRS rendering, preventing bouncing/undersampled peaks.
- Human task queue, reassurance, and composure-linked task performance.
- Fictional trap escalation and persistent non-graphic operator injury; terminal
  failure events; clinical debrief showing cause and consequence.
- Rush/Study speed options and phone-sized layouts.

MEDIA
The assets/README.txt file documents the optional media naming convention.
All included graphics and audio are illustrative synthetic simulations, not
real or validated diagnostic signals. You can provide appropriately licensed,
privacy-safe clinical media to replace placeholders.

CAUTION
This is a fictional decision game, not a validated physiology engine or
procedure trainer. Invasive procedures rely on fictional automated equipment;
no real-world procedural instructions or doses are provided. Not for patient care.
