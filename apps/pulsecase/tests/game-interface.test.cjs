const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appDir = path.resolve(__dirname, '..');

// Exercise the game shell against the real clinical runtime. The canvas engine
// has its own geometry tests; this harness deliberately has no mounted canvas.
function runtime() {
  const saved = new Map();
  const completions = [];
  const overlay = { innerHTML: '', replaceChildren() { this.innerHTML = ''; } };
  const sandbox = {
    console, Math, Date, Object, Array, Number, String, Set, Map,
    performance: { now: () => 0 },
    localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, String(value)) },
    requestAnimationFrame() {}, cancelAnimationFrame() {}, setTimeout() {}, clearTimeout() {},
    scrollTo() {}, scrollBy() {}, scrollY: 0, innerWidth: 1024, innerHeight: 768,
    addEventListener() {}, removeEventListener() {},
    matchMedia: () => ({ matches: false }),
    document: {
      getElementById: id => id === 'overlay-root' ? overlay : null,
      querySelector: () => null, querySelectorAll: () => [],
      addEventListener() {}, removeEventListener() {},
      body: { classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } } },
      activeElement: null,
    },
    StudyLibrary: {
      isFocused: () => false,
      recordCompletion: (state, clinicalCase) => completions.push({ id: clinicalCase.id, reason: state.finishReason }),
    },
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  require('./load-cases.cjs').loadCases(context);
  for (const file of ['pixel-art.js', 'patient-model.js', 'patient-art.js']) vm.runInContext(fs.readFileSync(path.join(appDir, file), 'utf8'), context, { filename: file });
  vm.runInContext(fs.readFileSync(path.join(appDir, 'game.js'), 'utf8'), context, { filename: 'game.js' });
  vm.runInContext(fs.readFileSync(path.join(appDir, 'app.js'), 'utf8') + `
    globalThis.api = {
      // World integration begins after dispatch; dispatch.test.cjs covers that gate.
      startCase: beginScenario, mainCase, queueCommand, advance, drawMonitor, powerMonitor, vitalDisplay,
      resolveChoice, cancelQueuedTask, abortTask, teamActiveTasks, clinicianState,
      debrief, finish, state: () => g, cases: CASES,
    };
  `, context, { filename: 'app.js' });
  return { ...sandbox.api, game: sandbox.PulseGame, sandbox, completions };
}

function clinicalSnapshot(state) {
  const fields = ['time', 'vitals', 'monitorOn', 'observations', 'ordered', 'performed', 'queue', 'activeTask', 'finished', 'score', 'errors'];
  return JSON.stringify(Object.fromEntries(fields.map(key => [key, state[key]])));
}

test('the game shell preserves unknown encounters and disconnected telemetry across the full bank', () => {
  const a = runtime();
  assert.equal(a.cases.length, 226);
  for (const clinicalCase of a.cases) {
    a.startCase(clinicalCase.id);
    const html = a.mainCase();
    assert.ok(html.includes('id="bedside-canvas"'), `${clinicalCase.id}: mainCase did not render the bedside scene`);
    assert.equal(html.includes(clinicalCase.dx), false, `${clinicalCase.id}: diagnosis leaked into world`);
    assert.equal(html.includes(clinicalCase.key), false, `${clinicalCase.id}: teaching key leaked into world`);
    assert.ok(html.includes('NOT CONNECTED'), `${clinicalCase.id}: monitor standby status missing`);
    assert.equal(a.state().monitorOn, false);
  }
});

test('replaying a case creates a new world session and resets the open clinical panel', () => {
  const a = runtime();
  a.startCase('c5');
  const firstKey = a.game.inspect().sessionKey;
  assert.ok(firstKey, 'The world needs a stable key during one encounter');
  a.game.interact('equipment');
  assert.equal(a.game.inspect().panel, 'clinical');
  assert.equal(a.state().tab, 'care');
  assert.equal(a.game.inspect().sessionKey, firstKey, 'A panel change must not teleport the player');
  a.startCase('c5');
  assert.notEqual(a.game.inspect().sessionKey, firstKey, 'A replay must not reuse the previous player position');
  assert.equal(a.game.inspect().panel, null);
  assert.equal(a.state().time, 0);
});

test('the patient profile survives navigation and the exam portrait does not expose hidden measurements', () => {
  const a = runtime();
  for (const [caseId, expected] of [['c1', 'older-adult-female'], ['sp14', 'infant-unspecified'], ['sp22', 'neonate-unspecified'], ['sp57', 'adolescent-unspecified'], ['c17', 'toddler-male']]) {
    a.startCase(caseId);
    const profile = a.game.inspect().patient, before = clinicalSnapshot(a.state());
    assert.equal(profile.templateId, expected);
    a.game.interact('patient');
    const html = a.mainCase();
    assert.ok(html.includes('id="patient-portrait"'));
    assert.ok(html.includes('Choose an assessment below to collect findings.'));
    assert.equal(html.includes(a.cases.find(c => c.id === caseId).dx), false);
    a.game.close(); a.game.interact('patient');
    assert.equal(JSON.stringify(a.game.inspect().patient), JSON.stringify(profile));
    assert.equal(clinicalSnapshot(a.state()), before);
    assert.equal(a.state().observations.length, 0);
  }
});

test('patient equipment layers follow completed care, never queued orders or held actions', () => {
  const a = runtime(); a.startCase('c1');
  let view;
  a.sandbox.PulseBedside = { unmount() {}, stopMovement() {}, updateOptions(options) { view = options.patientVisual; } };
  a.game.update();
  assert.equal(view.devices.nasalCannula, false); assert.equal(view.devices.iv, false); assert.equal(view.devices.ecg, false);
  a.queueCommand('treat', 'oxygen'); a.queueCommand('treat', 'iv'); a.game.update();
  assert.equal(view.devices.nasalCannula, false, 'A queued oxygen order appeared on the patient');
  assert.equal(view.devices.iv, false, 'A queued IV appeared on the patient');
  for (const task of a.teamActiveTasks()) if (task.status === 'clarify') a.resolveChoice(task.prompt.choices.findIndex(choice => choice[1] === true), task.uid);
  const doneAt = Math.max(...a.teamActiveTasks().map(task => task.finishAt));
  a.advance(doneAt - a.state().time + .01); a.game.update();
  assert.equal(view.devices.nasalCannula, true); assert.equal(view.devices.iv, true);
  a.state().actionHistory.push({ id: 'oxygen_nrb', time: a.state().time, blocked: true }); a.game.update();
  assert.equal(view.devices.oxygenMask, false, 'A held interface change appeared on the patient');
  assert.equal(view.devices.nasalCannula, true);
  a.powerMonitor(true); a.game.update(); assert.equal(view.devices.ecg, true);
});

test('world stations open clinical tools without administering care or automatically handing off', () => {
  const a = runtime();
  a.startCase('c1');
  const before = clinicalSnapshot(a.state());
  const stations = [
    ['patient', 'clinical', 'exam'],
    ['equipment', 'clinical', 'care'],
    ['monitor', 'monitor'],
    ['assessment', 'clinician'],
    ['airway', 'clinician'],
    ['treatment', 'clinician'],
    ['handoff', 'clinical', 'chart'],
  ];
  for (const [station, panel, tab] of stations) {
    a.game.interact(station);
    assert.equal(a.game.inspect().panel, panel, `${station}: wrong panel`);
    if (['assessment', 'airway', 'treatment'].includes(station)) assert.equal(a.game.inspect().clinician, station);
    if (tab) assert.equal(a.state().tab, tab, `${station}: wrong clinical section`);
    assert.equal(clinicalSnapshot(a.state()), before, `${station}: navigation silently changed clinical state`);
    assert.equal(a.completions.length, 0, `${station}: progress recorded before explicit completion`);
    a.game.close();
  }
  a.finish('handoff');
  a.finish('handoff');
  assert.equal(a.completions.length, 1, 'An explicitly ended encounter should be recorded once');
});

test('opening the monitor does not bypass power or arrest signal guards', () => {
  const a = runtime();
  a.startCase('res01');
  a.game.interact('monitor');
  assert.equal(a.state().monitorOn, false);
  assert.equal(a.vitalDisplay('hr').value, '—');
  assert.equal(a.vitalDisplay('bp').unit, 'NOT CONNECTED');
  assert.ok(a.mainCase().includes('NOT CONNECTED'));
  a.powerMonitor(true);
  assert.equal(a.state().monitorOn, true);
  assert.equal(a.vitalDisplay('bp').value, '—');
  assert.equal(a.vitalDisplay('bp').unit, 'UNOBTAINABLE');
  assert.equal(a.vitalDisplay('spo2').unit, 'NO RELIABLE SIGNAL');
  a.game.close();
  assert.equal(a.state().monitorOn, true, 'Closing the monitor window must not disconnect telemetry');
});

test('queued bedside work completes while the player has closed every drawer', () => {
  const a = runtime();
  a.startCase('c1');
  a.game.interact('patient');
  a.queueCommand('assess', 'airway');
  assert.equal(a.state().activeTask.status, 'working');
  const finishAt = a.state().activeTask.finishAt;
  a.game.close();
  assert.equal(a.game.inspect().panel, null);
  assert.equal(a.state().paused, false, 'Closing a drawer should not pause clinical activity');
  // The monitor animation loop also owns clinical time. Drive that real loop
  // with no monitor canvas present, matching the closed-drawer world view.
  for (let frame = 1; frame <= 2000 && a.state().time <= finishAt; frame++) {
    a.drawMonitor(frame * 100);
  }
  assert.ok(a.state().observations.some(item => item.id === 'airway'));
  assert.ok(a.state().completedTasks.some(item => item.id === 'airway'));
  assert.equal(a.state().activeTask, null);
  assert.equal(a.completions.length, 0);
});

test('a team safety confirmation stays visible from the world and opens its clinician’s panel', () => {
  const a = runtime();
  a.startCase('c1');
  a.queueCommand('assess', 'lungs');
  assert.equal(a.state().activeTask.status, 'clarify');
  a.game.close();
  const html = a.mainCase();
  assert.match(html, /(?:reply required|needs confirmation|safety confirmation)/i, 'World must expose the outstanding confirmation');
  a.game.openClinician('airway');
  const replyHTML = a.mainCase();
  assert.ok(replyHTML.includes('resolveChoice('), 'The selected clinician must render actionable clarification choices');
  const correct = a.state().activeTask.prompt.choices.findIndex(choice => choice[1] === true);
  a.resolveChoice(correct);
  assert.equal(a.state().activeTask.status, 'working');
  assert.equal(a.state().errors.length, 0);
});


test('three clinical roles own and report their assigned tasks through completion', () => {
  const a = runtime();
  a.startCase('c18');
  assert.deepEqual(Array.from(a.state().team.members, member => member.id), ['assessment', 'airway', 'treatment']);
  assert.equal(a.state().operator, undefined, 'There is no single operator state');
  a.queueCommand('assess', 'breathing');
  a.queueCommand('test', 'glucose');
  a.queueCommand('treat', 'acetaminophen');
  const assigned = Array.from(a.teamActiveTasks());
  assert.deepEqual(assigned.map(task => task.assignee), ['airway', 'assessment', 'treatment']);
  a.game.open('relay');
  const panel = a.mainCase();
  for (const label of ['Assessment clinician', 'Airway clinician', 'Treatment clinician']) assert.ok(panel.includes(label));
  assert.ok(panel.includes('data-role="airway"'));
  a.game.close();
  assert.ok(assigned.every(task => task.status === 'working'));
  assert.equal(a.state().queue.length, 0, 'Independent clinicians should all start their own task');
  a.advance(Math.max(...assigned.map(task => task.finishAt)) - a.state().time + .01);
  assert.equal(a.teamActiveTasks().length, 0);
  assert.deepEqual(Array.from(a.state().team.members, member => member.completed), [1, 1, 1]);
  assert.deepEqual(Array.from(a.state().completedTasks, task => task.assignee).sort(), ['airway', 'assessment', 'treatment'].sort());
  assert.ok(a.state().comms.some(item => item.speaker === 'AIRWAY'));
  assert.ok(a.state().comms.some(item => item.speaker === 'ASSESSMENT'));
  assert.ok(a.state().comms.some(item => item.speaker === 'TREATMENT'));
});

test('a clinician holds an unsafe clarification until the player corrects the plan', () => {
  const a = runtime();
  a.startCase('c18');
  a.queueCommand('assess', 'lungs');
  const task = a.state().activeTask;
  assert.equal(task.assignee, 'airway');
  a.resolveChoice(task.prompt.choices.findIndex(choice => choice[1] === false));
  assert.equal(task.status, 'clarify');
  assert.equal(task.safetyHold, true);
  assert.equal(a.state().team.communicationErrors, 1);
  a.advance(90);
  assert.equal(a.state().completedTasks.length, 0);
  assert.equal(a.state().observations.length, 0);
  assert.equal(a.state().trap.hold, false);
  a.resolveChoice(task.prompt.choices.findIndex(choice => choice[1] === true));
  assert.equal(task.status, 'working');
  assert.equal(task.safetyHold, false);
  a.advance(task.finishAt - a.state().time + .01);
  assert.equal(a.state().observations.filter(item => item.id === 'lungs').length, 1);
  assert.equal(a.state().team.members.find(member => member.id === 'airway').completed, 1);
});

test('canceling a role-owned queued task does not perform it or credit its clinician', () => {
  const a = runtime();
  a.startCase('c18');
  a.queueCommand('assess', 'breathing');
  a.queueCommand('treat', 'acetaminophen');
  a.queueCommand('treat', 'splint');
  const queued = a.clinicianState('treatment').queue[0];
  assert.equal(queued.id, 'splint');
  a.cancelQueuedTask(queued.uid);
  a.advance(Math.max(...Array.from(a.teamActiveTasks(), task => task.finishAt)) - a.state().time + .01);
  assert.equal(a.state().queue.length, 0);
  assert.equal(a.teamActiveTasks().length, 0);
  assert.equal(a.state().performed.includes('splint'), false);
  assert.equal(a.state().performed.includes('acetaminophen'), true);
  assert.equal(a.state().team.members.find(member => member.id === 'treatment').completed, 1);
});

test('active care and debrief present a clinical team without the former helper or injury narrative', () => {
  const a = runtime();
  a.startCase('c18');
  a.game.open('relay');
  const active = a.mainCase();
  assert.match(active, /Clinical team/);
  assert.doesNotMatch(active, /Mara|untrained|composure|finger|trap activation/i);
  a.finish('handoff');
  const review = a.debrief();
  assert.doesNotMatch(review, /Mara|operator did not survive|finger|trap activation/i);
});


test('specialty respiratory support is owned by the airway clinician', () => {
  const a = runtime();
  for (const [caseMatch, action] of [[c => /neonat/i.test(c.ageGroup || ''), 'newborn_ventilation'], [c => /bronchiolitis/i.test(c.dx), 'gentle_nasal_suction']]) {
    const clinicalCase = a.cases.find(caseMatch);
    assert.ok(clinicalCase, 'An authored specialty case is available');
    a.startCase(clinicalCase.id);
    a.queueCommand('treat', action);
    assert.equal(a.state().activeTask.id, action);
    assert.equal(a.state().activeTask.assignee, 'airway', action + ': wrong clinician');
  }
});

test('an order held after its access prerequisite is canceled earns no delivery credit', () => {
  const a = runtime();
  a.startCase('c5');
  a.queueCommand('treat', 'iv');
  a.queueCommand('treat', 'dextrose');
  assert.equal(a.state().queue[0].assignee, 'treatment');
  a.abortTask();
  const task = a.state().activeTask;
  assert.equal(task.id, 'dextrose');
  a.resolveChoice(task.prompt.choices.findIndex(choice => choice[1] === true));
  a.advance(task.finishAt - a.state().time + .01);
  assert.equal(a.state().performed.includes('dextrose'), false);
  assert.equal(a.state().team.members.find(member => member.id === 'treatment').completed, 0);
  assert.equal(a.state().completedTasks.filter(item => item.id === 'dextrose' && item.status === 'done').length, 0);
  assert.ok(a.state().events.some(event => /not administered|held/i.test(event.message)), 'Nonadministration stays in the audit trail');
});


test('delivered care is counted even when it is nonbeneficial or harmful', () => {
  const a = runtime();
  const deliver = id => {
    a.queueCommand('treat', id);
    const task = a.state().activeTask;
    assert.equal(task.id, id);
    if (task.status === 'clarify') a.resolveChoice(task.prompt.choices.findIndex(choice => choice[1] === true));
    a.advance(task.finishAt - a.state().time + .01);
  };
  a.startCase('c18');
  deliver('oxygen');
  assert.ok(a.state().completedTasks.some(task => task.id === 'oxygen' && task.status === 'done'));
  assert.equal(a.state().team.members.find(member => member.id === 'airway').completed, 1);
  a.startCase('c1');
  deliver('iv');
  deliver('fluids');
  assert.ok(a.state().actionHistory.some(action => action.id === 'fluids' && action.harm));
  assert.ok(a.state().completedTasks.some(task => task.id === 'fluids' && task.status === 'done'));
  assert.equal(a.state().team.members.find(member => member.id === 'treatment').completed, 2);
});
