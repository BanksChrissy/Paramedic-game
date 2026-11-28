PULSE//CASE — CLINICAL RUSH (PROTOTYPE)

A phone-friendly, blind-pathology clinical simulator. The player receives a patient and only learns the underlying condition at the debrief.

Open index.html in a desktop browser to test. For installation as an iPhone homescreen app, host the four files on a secure HTTPS static website (GitHub Pages or Netlify Drop), then open the URL in Safari and use Share > Add to Home Screen. After the first load, the service worker caches app files for offline use.

Features
- 6 fictional hidden cases: pulmonary edema, hyperkalemia, tension pneumothorax, STEMI, hypoglycemia, sepsis.
- Real-time (accelerated) case clock; declining physiology; Rush and Study speeds.
- Focused assessment and case-specific findings.
- Orderable tests with turnaround times: POC glucose, labs, ECG, and chest imaging.
- Scenario-sensitive treatment response and debrief.
- Generated *illustrative* ECGs, chest diagrams, and synthesized lung sounds. These are not authentic source tracings, radiographs or auscultation recordings.
- Free-text working diagnosis; no pre-spoiling multiple-choice diagnoses.

Limitations
- Single-player prototype, not a clinical trainer validated against real-world outcomes.
- Treatment choices omit doses, clinical contraindication checks and local protocols.
- Numeric patient change and grading are game approximations, not validated physiology.
- Curated real media can be imported in a future case-pack schema; do not use current synthetic visualizations as teaching-quality diagnostic images.
- This is not for patient care.

Files
index.html            Self-contained HTML/CSS/JavaScript app
manifest.webmanifest PWA metadata
sw.js                 Offline cache when hosted over HTTPS
icon.svg              App icon
