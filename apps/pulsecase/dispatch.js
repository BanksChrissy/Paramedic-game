/* Pre-arrival call briefing. This view has no active patient or clinical clock. */
(function () {
  'use strict';
  const html = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const text = value => typeof value === 'string' ? value.trim() : '';
  let sceneryPaused = false;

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
        <section class="dispatch-overview" aria-labelledby="dispatch-title"><div class="dispatch-intro"><span class="dispatch-eyebrow">TEAM 04 · CALL BRIEFING</span><h1 id="dispatch-title" tabindex="-1">You’ve got a call.</h1><p>Review the dispatch notes before patient care begins.</p></div>
          <div class="travel-scene dispatch-scene-stage"><canvas id="dispatch-canvas" class="travel-scene-canvas" role="img" aria-label="Side-view pixel ambulance driving along a road with scrolling scenery. The animation does not advance the call.">Your dispatch notes are available in the call sheet.</canvas><div class="travel-scene-toolbar"><span class="travel-scene-label">DISPATCH / TEAM 04</span><button id="dispatch-motion-toggle" class="travel-scene-toggle" type="button" aria-controls="dispatch-canvas" aria-pressed="${sceneryPaused}" onclick="PulseDispatch.toggleScenery()">${sceneryPaused?'Resume scenery':'Pause scenery'}</button></div></div>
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
    window.DispatchScene?.mount(canvas, { paused: sceneryPaused, onStateChange: syncSceneControls });
    syncSceneControls(window.DispatchScene?.inspect?.());
    document.getElementById('dispatch-title')?.focus?.({ preventScroll: true });
  }

  function syncSceneControls(state) {
    const button = document.getElementById('dispatch-motion-toggle');
    if (!button) return;
    const reduced = !!state?.reducedMotion;
    const paused = !!state?.paused;
    button.disabled = reduced;
    button.textContent = reduced ? 'Motion reduced' : paused ? 'Resume scenery' : 'Pause scenery';
    button.setAttribute('aria-pressed', String(reduced || paused));
    button.setAttribute('aria-label', reduced ? 'Driving animation disabled by reduced motion preference' : paused ? 'Resume driving animation' : 'Pause driving animation');
  }

  function toggleScenery() {
    const scene = window.DispatchScene;
    const state = scene?.inspect?.();
    if (!state?.mounted || state.reducedMotion) return false;
    sceneryPaused = !state.paused;
    scene.setPaused(sceneryPaused);
    syncSceneControls(scene.inspect());
    return true;
  }

  function unmount() { window.DispatchScene?.unmount(); }
  window.PulseDispatch = { notesFor, render, mount, unmount, toggleScenery };
})();
