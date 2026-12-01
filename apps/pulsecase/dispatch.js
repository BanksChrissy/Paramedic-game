/* Pre-arrival call briefing. This view has no active patient or clinical clock. */
(function () {
  'use strict';
  const html = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const text = value => typeof value === 'string' ? value.trim() : '';

  function notesFor(c) {
    const authored = window.PULSE_DISPATCH_NOTES?.[c.id] || {};
    return {
      headline: text(authored.headline) || text(c.dispatch) || text(c.chief) || 'Patient assistance requested',
      complaint: text(authored.complaint) || text(c.chief),
      patient: text(c.patient) || 'Patient details not yet available',
      report: text(authored.report) || text(c.report) || text(c.dispatch) || 'Further information will be available on arrival.'
    };
  }

  function render(c, assignment) {
    const note = notesFor(c);
    const index = (window.PULSE_CASES || []).findIndex(item => item.id === c.id);
    const number = index < 0 ? 'NEW' : String(index + 1).padStart(3, '0');
    const focused = !!assignment?.studyTopicRevealed;
    const pace = assignment?.mode === 'rush' ? 'Challenge' : 'Study';
    return `<main class="dispatch-screen" aria-label="Dispatch briefing">
      <header class="dispatch-header"><div class="dispatch-wordmark"><span class="dispatch-cross" aria-hidden="true">+</span><div>PULSE<span>//</span>CASE<small>PARAMEDIC FIELD SIM</small></div></div><nav class="dispatch-steps" aria-label="Encounter stages"><span aria-current="step">Dispatch</span><span>Patient care</span><span>Debrief</span></nav><button type="button" class="dispatch-back" onclick="cancelDispatch()">Back to calls</button></header>
      <div class="dispatch-layout">
        <section class="dispatch-overview" aria-labelledby="dispatch-title"><div class="dispatch-intro"><span class="dispatch-eyebrow">TEAM 04 · CALL BRIEFING</span><h1 id="dispatch-title" tabindex="-1">You’ve got a call.</h1><p>Review the incoming report with your clinical team.</p></div>
          <div class="dispatch-scene-stage"><canvas id="dispatch-canvas" role="img" aria-label="Pixel-art team briefing room with clinicians, a dispatch desk and radio.">Your dispatch notes are available in the call sheet.</canvas><span class="dispatch-scene-label">BRIEFING ROOM</span></div>
          <div class="dispatch-radio"><span class="dispatch-radio-icon" aria-hidden="true"><i></i><i></i><i></i><i></i></span><div><span>DISPATCH / TEAM 04</span><p>“Team 04, a call is waiting. Review your assignment and respond when ready.”</p></div><span class="dispatch-radio-state">RECEIVED</span></div>
        </section>
        <section class="dispatch-sheet" aria-labelledby="dispatch-call-title"><div class="dispatch-sheet-top"><span>CALL ${number}</span><span class="dispatch-assigned"><i aria-hidden="true"></i>ASSIGNED</span></div>
          <div class="dispatch-sheet-body"><span class="dispatch-eyebrow">DISPATCH COMPLAINT</span><h2 id="dispatch-call-title">${html(note.headline)}</h2>
            <div class="dispatch-patient-details"><div><span>REPORTED PATIENT</span><b>${html(note.patient)}</b></div><div><span>UNIT</span><b>Team 04</b></div></div>
            ${note.complaint && note.complaint.toLowerCase() !== note.headline.toLowerCase() ? `<div class="dispatch-problem"><span class="dispatch-field-label">PRESENTING PROBLEM</span><p>${html(note.complaint)}</p></div>` : ''}
            <section class="dispatch-notes" aria-labelledby="dispatch-notes-heading"><div><span class="dispatch-note-icon" aria-hidden="true">≡</span><h3 id="dispatch-notes-heading">Dispatch notes</h3></div><p>${html(note.report)}</p></section>
            <p class="dispatch-verification">Initial information is unverified. Confirm the details when you reach the patient.</p>
            ${focused ? `<div class="dispatch-study-focus"><span>FOCUSED STUDY</span><p>${html(c.dx)}</p></div>` : ''}
          </div>
          <div class="dispatch-response"><div class="dispatch-time-note"><span class="dispatch-wait-icon" aria-hidden="true"></span><div><b>Take a moment to prepare.</b><span>The clinical clock starts when you respond.</span></div></div><button id="dispatch-respond" type="button" class="dispatch-respond" onclick="respondToDispatch()"><span class="dispatch-response-icon" aria-hidden="true">${window.PulsePixel?.icon('team') || ''}</span><span>Respond to call</span></button><div class="dispatch-response-meta"><span>${pace} mode</span><span>Next: ambulance interior</span></div></div>
        </section>
      </div>
    </main>`;
  }

  function mount() {
    const canvas = document.getElementById('dispatch-canvas');
    if (!canvas) return;
    window.DispatchScene?.mount(canvas, { reducedMotion: !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches });
    document.getElementById('dispatch-title')?.focus?.({ preventScroll: true });
  }

  function unmount() { window.DispatchScene?.unmount(); }
  window.PulseDispatch = { notesFor, render, mount, unmount };
})();
