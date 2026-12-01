/* Pulse//Case V19. Direct bedside care over the existing clinical engine. */
(function () {
  'use strict';
  let session = 0;
  const ui = { sessionKey: '', panel: null, clinician: 'assessment', focusPanel: false, scroll: {}, patient: null };
  let portraitFrame = '';
  const panels = new Set(['clinical', 'clinician', 'relay', 'monitor', 'help', 'exit']);
  const tabs = new Set(['room', 'exam', 'orders', 'results', 'care', 'chart']);
  const stationNames = { patient: 'Patient', monitor: 'Monitor', equipment: 'Care cart', assessment: 'Assessment', airway: 'Airway', treatment: 'Treatment', team: 'Team', handoff: 'Handoff' };
  const $ = id => document.getElementById(id);
  const active = () => typeof g !== 'undefined' && g && !g.finished;
  const html = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  function reset(caseId) {
    session += 1;
    ui.sessionKey = String(caseId) + ':' + session;
    ui.panel = null;
    ui.clinician = 'assessment';
    ui.focusPanel = false;
    ui.scroll = {};
    ui.patient = window.PulsePatientModel?.resolve(window.PULSE_CASES?.find(c => c.id === caseId) || {}) || null;
    portraitFrame = '';
  }

  function open(panel, tab) {
    if (!active() || !panels.has(panel)) return false;
    if (tabs.has(tab)) g.tab = tab;
    ui.panel = panel;
    ui.focusPanel = true;
    render();
    return true;
  }

  function openClinician(role) {
    if (!active() || g.paused || !TEAM_ROLES.some(member => member.id === role)) return false;
    ui.clinician = role;
    selectTeamRole(role);
    return open('clinician');
  }

  function close() {
    ui.panel = null;
    ui.focusPanel = false;
    if (active()) render();
    $('bedside-' + (ui.clinician || 'patient'))?.focus?.({ preventScroll: true });
  }

  function interact(station) {
    if (!active() || g.paused || g.trap?.hold) return false;
    switch (station) {
      case 'patient': return open('clinical', 'exam');
      case 'monitor': return open('monitor');
      case 'equipment': return open('clinical', 'care');
      case 'assessment':
      case 'airway':
      case 'treatment': return openClinician(station);
      case 'team': return open('relay');
      case 'handoff': return open('clinical', 'chart');
      default: return false;
    }
  }

  function visit(station) {
    return interact(station);
  }



  function returnToLibrary() {
    unmount();
    ui.panel = null;
    g = null;
    modal = null;
    careDraft = null;
    render();
    window.scrollTo(0, 0);
  }

  function stationIcon(id, extra = '') {
    return '<span class="game-sprite-icon game-sprite-' + id + ' ' + extra + '" aria-hidden="true">' + (window.PulsePixel?.icon?.(id) || '') + '</span>';
  }

  function miniVitals() {
    return `<button class="world-vitals ${g.monitorOn ? 'is-live' : ''}" type="button" onclick="PulseGame.open('monitor')" aria-label="Open patient monitor">
      <span class="world-vitals-title">MONITOR <small id="world-monitor-status">${g.monitorOn ? 'SIMULATED' : 'NOT CONNECTED'}</small></span>
      ${['hr', 'spo2', 'bp', 'rr'].map(id => `<span><small>${({ hr: 'HR', spo2: 'SpO₂', bp: 'BP', rr: 'RR' })[id]}</small><b id="world-vital-${id}">${html(vitalDisplay(id).value)}</b></span>`).join('')}
    </button>`;
  }

  function relayStatus() {
    const tasks = teamActiveTasks(), pending = tasks.filter(task => task.status === 'clarify');
    const working = tasks.filter(task => task.status === 'working').length;
    const next = pending[0];
    return `<button class="world-relay ${next ? 'needs-reply' : ''}" id="world-relay" type="button" onclick="${next ? `PulseGame.openClinician('${next.assignee}')` : `PulseGame.open('relay')`}" aria-label="${next ? teamRole(next).short + ' needs confirmation. Open clinician tasks' : 'Open clinical team'}">
      ${stationIcon('team')}
      <span><small>TEAM / ${pending.length ? pending.length + ' TO CONFIRM' : working ? working + ' WORKING' : 'READY'}</small><b>${next ? html(teamRole(next).short) + ' needs confirmation' : working ? working + (working === 1 ? ' clinician working' : ' clinicians working') : 'Select a clinician'}</b><span id="world-task-detail">${g.queue.length ? g.queue.length + ' tasks queued' : 'Tap a clinician to choose their tasks.'}</span></span>
      <i aria-hidden="true">${next ? '!' : '•••'}</i>
    </button>`;
  }

  function bedsideControls() {
    return `<div class="bedside-hotspots" aria-label="Bedside care team">
      <button class="bedside-spot bedside-patient-spot" id="bedside-patient" type="button" aria-label="Open patient exam" onclick="PulseGame.interact('patient')"><span class="bedside-spot-label"><b>Examine patient</b><small>Assessment & findings</small></span></button>
      ${TEAM_ROLES.map(member => {
        const state = clinicianState(member.id), selected = ui.panel === 'clinician' && ui.clinician === member.id;
        return `<button class="bedside-spot bedside-clinician ${state.active?.status === 'clarify' ? 'needs-reply' : state.active ? 'is-working' : ''}" id="bedside-${member.id}" data-role="${member.id}" type="button" aria-label="Open ${member.label} tasks" aria-pressed="${selected}" onclick="PulseGame.openClinician('${member.id}')"><span class="bedside-spot-label"><b>${member.short}</b><small id="clinician-state-${member.id}">${state.active?.status === 'clarify' ? 'Needs confirmation' : clinicianStatus(member.id)}${state.queue.length ? ' · ' + state.queue.length + ' queued' : ''}</small></span></button>`;
      }).join('')}
    </div>`;
  }

  function patientVisual() {
    const c = getCase(), authored = c.visual || {}, completed = g.performed || [];
    const oxygen = (g.actionHistory || []).filter(action => !action.blocked && ['oxygen', 'oxygen_nrb', 'hfno', 'cpap', 'bipap'].includes(action.id)).slice(-1)[0]?.id;
    return { ...authored, pose: c.arrest ? 'supine' : authored.pose || 'reclined', expression: c.arrest ? 'unresponsive' : authored.expression || 'neutral',
      breathing: c.arrest ? 'none' : authored.breathing || 'unassessed',
      frame: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : Math.floor(g.time * 4),
      devices: { ...authored.devices, nasalCannula: ['oxygen', 'hfno'].includes(oxygen), oxygenMask: ['oxygen_nrb', 'cpap', 'bipap'].includes(oxygen), iv: completed.some(id => ['iv', 'iv2'].includes(id)), ecg: !!g.monitorOn } };
  }

  function patientPortrait() {
    if (!window.PulsePatientArt || !ui.patient) return '';
    return `<section class="bedside-patient" aria-label="Patient appearance"><canvas id="patient-portrait" width="256" height="288" role="img" aria-label="Pixel portrait of the current patient">${html(getCase().patient)}</canvas><div><span class="bedside-kicker">BEDSIDE VIEW</span><h3>${html(getCase().patient)}</h3><p>Choose an assessment below to collect findings.</p></div></section>`;
  }

  function paintPatientPortrait() {
    const canvas = $('patient-portrait');
    if (!canvas || !ui.patient || !window.PulsePatientArt) return;
    const visual = patientVisual(), key = JSON.stringify(visual);
    if (portraitFrame === key && canvas.dataset?.painted === ui.sessionKey) return;
    const ctx = canvas.getContext?.('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, 256, 288); ctx.imageSmoothingEnabled = false;
    window.PulsePatientArt.drawPortrait(ctx, 128, 288, { ...ui.patient, ...visual, scale: 2 });
    portraitFrame = key; if (canvas.dataset) canvas.dataset.painted = ui.sessionKey;
  }

  function clinicalPanel() {
    const portrait = g.tab === 'exam' ? patientPortrait() : '';
    return `<section class="desk game-clinical" aria-label="Clinical workstation">
      ${portrait || `<div class="desk-top"><div class="module-kicker">BEDSIDE WORKSTATION</div><div class="desk-name">${({ room: 'DISPATCH & CASE', exam: 'PHYSICAL EXAM', orders: 'DIAGNOSTIC TESTS', results: 'RESULTS', care: 'CARE & ORDERS', chart: 'CHART & HANDOFF' })[g.tab]}</div><span class="desk-time mono" id="desk-clock">${niceTime(g.time)}</span></div>${deskStatus()}`}
      <nav class="tabs" aria-label="Workstation sections">${navButtons()}</nav>
      <div class="desk-body" id="desk-body">${tabContent()}</div>
    </section>`;
  }

  function helpPanel() {
    return `<div class="game-paper-panel"><h3>Care at the bedside.</h3><p>The patient and your three clinicians stay in fixed positions inside the ambulance.</p>
      <dl class="game-control-guide"><div><dt>Patient</dt><dd>Select the patient to open assessments and findings.</dd></div><div><dt>Clinicians</dt><dd>Assessment is on the left, airway is at the head of the cot, and treatment is on the right. Select a clinician to open their own tasks, queue, confirmations and completed work.</dd></div><div><dt>Clinical care</dt><dd>Each clinician works independently. One safety confirmation does not stop the others. Equipment appears after the corresponding task is completed.</dd></div><div><dt>Quick access</dt><dd>The bottom toolbar opens exam, tests, care, results, team and handoff directly. The monitor starts in standby.</dd></div><div><dt>Time</dt><dd>Clinical time continues while you read or give orders. Pause stops the encounter.</dd></div><div><dt>Finish</dt><dd>Use Handoff to enter your differential and explicitly close the case. The debrief reveals the pathology and reviews your decisions.</dd></div></dl>
      <button class="game-primary" type="button" onclick="PulseGame.close()">Back to the patient</button></div>`;
  }

  function exitPanel() {
    return `<div class="game-paper-panel"><h3>Return to dispatch?</h3><p>This encounter is still in progress. End it with a debrief to record your attempt, or leave without saving this encounter.</p><div class="game-exit-actions"><button class="game-primary" type="button" onclick="finish('handoff')">End encounter & review</button><button class="game-plain" type="button" onclick="PulseGame.returnToLibrary()">Leave this encounter</button><button class="game-plain" type="button" onclick="PulseGame.close()">Keep playing</button></div></div>`;
  }

  function drawer() {
    if (!ui.panel) return '';
    const title = ui.panel === 'clinician' ? teamRole(ui.clinician).label : { clinical: 'Patient care', relay: 'Clinical team', monitor: 'Patient monitor', help: 'How to play', exit: 'Dispatch' }[ui.panel];
    let content = '';
    if (ui.panel === 'clinical') content = clinicalPanel();
    else if (ui.panel === 'clinician') content = renderClinician(ui.clinician);
    else if (ui.panel === 'relay') content = renderOperator();
    else if (ui.panel === 'monitor') content = monitorHTML();
    else if (ui.panel === 'help') content = helpPanel();
    else if (ui.panel === 'exit') content = exitPanel();
    return `<aside class="game-drawer game-drawer-${ui.panel}" aria-label="${title}"><div class="game-drawer-header"><div><span>AMBULANCE 04</span><h2>${title}</h2></div><button class="game-close" id="game-drawer-close" onclick="PulseGame.close()" type="button" aria-label="Close ${title}">×</button></div><div class="game-drawer-content" data-panel="${ui.panel}" data-tab="${ui.panel === 'clinician' ? ui.clinician : g.tab}">${content}</div><div class="game-drawer-foot"><span>Clinical time is running</span><button type="button" onclick="togglePause()">Pause encounter</button></div></aside>`;
  }

  function renderCase(c, game) {
    if (!ui.sessionKey) reset(c.id);
    const gameStatus = statusText();
    const focused = game.studyTopicRevealed;
    return `<main class="game-screen ${ui.panel ? 'has-drawer' : ''}" aria-label="Pulse Case playable medical simulation">
      <header class="game-header"><div class="game-wordmark"><span class="game-cross" aria-hidden="true">+</span><div>PULSE<span>//</span>CASE<small>PARAMEDIC FIELD SIM</small></div></div><div class="game-session-tag"><span class="game-pixel-lamp"></span>AMBULANCE 04 <span>· ${game.mode === 'rush' ? 'CHALLENGE' : 'STUDY'}</span></div><div class="game-header-controls"><span class="game-time"><small>ELAPSED</small><b id="clock">${niceTime(game.time)}</b></span><button class="game-icon-button" type="button" onclick="togglePause()" aria-label="Pause encounter"><span class="game-pause-glyph" aria-hidden="true"></span></button><button class="game-icon-button game-help-button" type="button" onclick="PulseGame.open('help')" aria-label="How to play">?</button><button class="game-dispatch-button" type="button" onclick="PulseGame.open('exit')">Dispatch</button></div></header>
      <section class="game-patient-bar" aria-label="Current patient"><div class="game-patient-copy"><span class="game-case-tag">${focused ? 'FOCUSED PRACTICE' : 'UNKNOWN PATIENT'}</span><h1>${html(c.chief)}</h1><p>${html(c.patient)}</p></div><div class="game-patient-state"><span id="status-label" style="color:${statusColor()}">${html(gameStatus)}</span><span class="game-reserve"><span id="reserve-fill" style="width:${Math.round(game.stability)}%;background:${statusColor()}"></span></span><button type="button" onclick="PulseGame.open('clinical','room')">Read dispatch</button></div></section>
      <div class="game-workspace"><section class="game-stage bedside-stage" aria-label="Ambulance bedside">
        <canvas id="bedside-canvas" role="img" aria-label="Large bedside view of the patient and three fixed clinicians inside the ambulance.">Use the patient, clinician, and clinical controls to continue.</canvas>
        <div class="bedside-stage-heading"><span>AMBULANCE / BEDSIDE</span><p>Select the patient or a clinician.</p></div>
        <div class="bedside-monitor">${miniVitals()}</div>
        ${bedsideControls()}
      </section>${drawer()}</div>
      <nav class="game-actionbar" aria-label="Clinical shortcuts"><div class="game-actionbar-label"><b>QUICK CARE</b><span>Open directly</span></div><button type="button" onclick="PulseGame.open('clinical','exam')" aria-label="Open patient exam">${stationIcon('patient')}<span>Examine</span></button><button type="button" onclick="PulseGame.open('clinical','orders')">${stationIcon('tests')}<span>Tests</span></button><button type="button" onclick="PulseGame.open('clinical','care')">${stationIcon('care')}<span>Care</span></button><button type="button" onclick="PulseGame.open('clinical','results')">${stationIcon('results')}<span>Results <b id="world-results-count">${readyResultsCount() || ''}</b></span></button><button type="button" onclick="PulseGame.open('relay')" aria-label="Open clinical team">${stationIcon('team')}<span>Team</span><i class="game-reply-dot" ${teamActiveTasks().some(task => task.status === 'clarify') ? '' : 'hidden'}></i></button><button type="button" onclick="PulseGame.open('clinical','chart')" aria-label="Open chart and handoff">${stationIcon('handoff')}<span>Handoff</span></button></nav>
      <footer class="game-footer"><span>Fictional patient · scripted clinical responses</span><span>Select a clinician to assign tasks</span></footer>
    </main>`;
  }

  function layoutBedside(layout) {
    const { scale, ox, oy } = layout.view;
    for (const hit of layout.hits) {
      const button = $('bedside-' + hit.id);
      if (!button?.style) continue;
      button.style.left = Math.round(ox + hit.x * scale) + 'px';
      button.style.top = Math.round(oy + hit.y * scale) + 'px';
      button.style.width = Math.round(hit.w * scale) + 'px';
      button.style.height = Math.round(hit.h * scale) + 'px';
    }
  }

  function mount() {
    const canvas = $('bedside-canvas');
    if (!active() || !canvas) return;
    window.PulseBedside?.mount(canvas, {
      caseKey: ui.sessionKey,
      patientAppearance: ui.patient,
      patientVisual: patientVisual(),
      teamTaskRoles: teamActiveTasks().filter(task => task.status === 'working').map(task => task.assignee),
      paused: !!g.paused || !!g.trap?.hold,
      onInteract: interact,
      onLayout: layoutBedside
    });
    if (ui.focusPanel) { ui.focusPanel = false; $('game-drawer-close')?.focus?.({ preventScroll: true }); }
    const scrollPane = document.querySelector('.game-drawer-content');
    if (scrollPane) scrollPane.scrollTop = ui.scroll[scrollPane.dataset.panel + ':' + scrollPane.dataset.tab] || 0;
    update();
  }

  function unmount() {
    const scrollPane = document.querySelector('.game-drawer-content');
    if (scrollPane) ui.scroll[scrollPane.dataset.panel + ':' + scrollPane.dataset.tab] = scrollPane.scrollTop;
    window.PulseBedside?.unmount();
  }

  function update() {
    if (!active()) return;
    window.PulseBedside?.updateOptions?.({ teamTaskRoles: teamActiveTasks().filter(task => task.status === 'working').map(task => task.assignee),
      patientVisual: patientVisual(), paused: !!g.paused || !!g.trap?.hold });
    paintPatientPortrait();
    for (const id of ['hr', 'spo2', 'bp', 'rr']) {
      const element = $('world-vital-' + id);
      if (element) element.textContent = vitalDisplay(id).value;
    }
    const detail = $('world-task-detail');
    if (detail) detail.textContent = g.queue.length ? g.queue.length + ' tasks queued' : 'Tap a clinician to choose their tasks.';
    for (const member of TEAM_ROLES) { const state = clinicianState(member.id), label = $('clinician-state-' + member.id); if (label) label.textContent = (state.active?.status === 'clarify' ? 'Needs confirmation' : clinicianStatus(member.id)) + (state.queue.length ? ' · ' + state.queue.length + ' queued' : ''); }
    const count = $('world-results-count');
    if (count) count.textContent = readyResultsCount() || '';
  }

  if (typeof window.addEventListener === 'function') window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && ui.panel && active() && !document.querySelector('.overlay')) { event.preventDefault(); close(); }
  });

  window.PulseGame = { reset, renderCase, mount, unmount, open, openClinician, close, visit, interact, returnToLibrary, update, inspect: () => ({ sessionKey: ui.sessionKey, panel: ui.panel, clinician: ui.clinician, patient: ui.patient ? { ...ui.patient } : null, tab: active() ? g.tab : null }) };
})();
