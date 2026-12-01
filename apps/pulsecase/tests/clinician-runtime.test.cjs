const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appDir = path.resolve(__dirname, '..');
const roles = ['assessment', 'airway', 'treatment'];
const key = task => task.kind + ':' + task.id;

// Exercise the real rendered role drawers and clinical engine together. The
// movement/canvas engine has separate geometry and interaction tests.
function runtime() {
  const saved = new Map();
  const app = { innerHTML: '' };
  const overlay = { innerHTML: '', replaceChildren() { this.innerHTML = ''; } };
  const sandbox = {
    console, Math, Date, Object, Array, Number, String, Set, Map, JSON, URL,
    performance: { now: () => 0 },
    localStorage: { getItem: name => saved.get(name) ?? null, setItem: (name, value) => saved.set(name, String(value)) },
    requestAnimationFrame() {}, cancelAnimationFrame() {}, setTimeout() {}, clearTimeout() {},
    scrollTo() {}, scrollBy() {}, scrollY: 0, innerWidth: 1024, innerHeight: 768,
    addEventListener() {}, removeEventListener() {},
    matchMedia: () => ({ matches: false }),
    document: {
      getElementById: id => id === 'app' ? app : id === 'overlay-root' ? overlay : null,
      querySelector: () => null, querySelectorAll: () => [],
      addEventListener() {}, removeEventListener() {},
      body: { classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } } },
      activeElement: null,
    },
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  require('./load-cases.cjs').loadCases(context);
  for (const filename of ['pixel-art.js', 'library.js', 'game.js', 'dispatch-notes.js', 'dispatch.js']) {
    vm.runInContext(fs.readFileSync(path.join(appDir, filename), 'utf8'), context, { filename });
  }
  vm.runInContext(fs.readFileSync(path.join(appDir, 'app.js'), 'utf8') + `
    globalThis.api = {
      startCase, respondToDispatch, cancelDispatch, beginScenario,
      queueCommand, requestClinicianTask, clinicianCatalog, clinicianState,
      teamActiveTasks, selectTeamRole, resolveChoice, abortTask, cancelQueuedTask,
      repeatCommand, commitCareOrder, closeCareOrder, advance, drawMonitor,
      togglePause, finish, mainCase, debrief,
      state: () => g, pending: () => pendingDispatch, draft: () => careDraft,
      catalogs: { assess: ASSESS, test: TESTS, treat: TREAT },
    };
  `, context, { filename: 'app.js' });
  return {
    ...sandbox.api, game: sandbox.PulseGame, library: sandbox.StudyLibrary, saved,
    html: () => app.innerHTML, overlay: () => overlay.innerHTML,
    run: handler => vm.runInContext(handler, context),
  };
}

function clinicalSnapshot(a) {
  const g = a.state();
  return JSON.stringify({
    time: g.time, vitals: g.vitals, active: g.team.active, queue: g.queue,
    completed: g.completedTasks, held: g.heldTasks, performed: g.performed,
    observations: g.observations, ordered: g.ordered, errors: g.errors,
    comms: g.comms, communicationErrors: g.team.communicationErrors,
    score: g.score, memberCounts: g.team.members.map(m => [m.id, m.completed]),
  });
}

function buttons(html) {
  return Array.from(html.matchAll(/<button\b([^>]*)>/g), match => {
    const attrs = Object.fromEntries(Array.from(match[1].matchAll(/([\w-]+)="([^"]*)"/g), attr => [attr[1], attr[2]]));
    return attrs;
  });
}
const taskRows = html => buttons(html).filter(attrs => (attrs.class || '').split(/\s+/).includes('clinician-task'));

function assign(a, role, kind, id) {
  assert.notEqual(a.requestClinicianTask(role, kind, id), false, role + ' rejected ' + kind + ':' + id);
  if (kind === 'treat') {
    assert.equal(a.draft()?.id, id);
    assert.equal(a.draft()?.assignee, role);
    a.commitCareOrder();
  }
  return a.clinicianState(role).active;
}

function confirm(a, task, decision = true) {
  const choice = task.prompt.choices.findIndex(option => option[1] === decision);
  assert.ok(choice >= 0, 'The requested confirmation option exists');
  return a.resolveChoice(choice, task.uid);
}

test('the three clinician catalogs partition every available clinical task exactly once', () => {
  const a = runtime(); a.beginScenario('c18');
  const all = Object.entries(a.catalogs).flatMap(([kind, items]) => Array.from(items, item => kind + ':' + item.id)).sort();
  const offered = [];
  const owners = new Map();
  for (const role of roles) {
    const catalog = Array.from(a.clinicianCatalog(role));
    assert.ok(catalog.length, role + ' has no available tasks');
    for (const task of catalog) {
      assert.equal(task.assignee, role, key(task));
      assert.equal(owners.has(key(task)), false, key(task) + ' appears under more than one clinician');
      owners.set(key(task), role); offered.push(key(task));
    }
  }
  assert.deepEqual(offered.sort(), all, 'A task was lost or duplicated while separating the catalogs');
  for (const [kind, id, expected] of [
    ['assess', 'circulation', 'assessment'], ['test', 'glucose', 'assessment'],
    ['test', 'ecg12', 'assessment'], ['treat', 'recheck', 'assessment'],
    ['treat', 'stroke_alert', 'assessment'], ['assess', 'lungs', 'airway'],
    ['treat', 'bvm', 'airway'], ['treat', 'albuterol', 'airway'],
    ['treat', 'newborn_ventilation', 'airway'], ['treat', 'gentle_nasal_suction', 'airway'],
    ['treat', 'iv', 'treatment'], ['treat', 'acetaminophen', 'treatment'],
    ['treat', 'midazolam_im', 'treatment'], ['treat', 'tourniquet', 'treatment'],
  ]) assert.equal(owners.get(kind + ':' + id), expected, id + ': wrong clinical role');
});

test('clicking each clinician opens only that role’s task catalog without performing care', () => {
  const a = runtime(); a.beginScenario('c18');
  const before = clinicalSnapshot(a);
  for (const role of roles) {
    assert.notEqual(a.game.interact(role), false);
    assert.equal(a.game.inspect().clinician, role);
    const tabs = buttons(a.html()).filter(button => button.onclick?.startsWith('setClinicianTab('));
    assert.ok(tabs.length, role + ': no task-category controls were rendered');
    const offered = [];
    for (const tab of tabs) {
      a.run(tab.onclick);
      const rows = taskRows(a.html());
      assert.ok(rows.length, role + ': no actionable role tasks were rendered');
      assert.ok(rows.every(row => row['data-role'] === role), role + ': another clinician’s tasks leaked into the drawer');
      assert.ok(rows.every(row => row.onclick), role + ': task rows are not actionable');
      offered.push(...rows.map(row => row['data-kind'] + ':' + row['data-task-id']));
    }
    assert.deepEqual(offered.sort(), Array.from(a.clinicianCatalog(role), key).sort());
    assert.equal(clinicalSnapshot(a), before, 'Opening ' + role + ' silently performed or queued care');
    a.game.close();
  }
});

test('rendered task controls preserve their selected clinician through medication confirmation', () => {
  const a = runtime(); a.beginScenario('c18');
  a.game.interact('treatment');
  const row = taskRows(a.html()).find(row => row['data-kind'] === 'treat' && row['data-task-id'] === 'acetaminophen');
  assert.ok(row, 'The treatment drawer must offer the authored medication');
  a.run(row.onclick);
  assert.equal(a.draft()?.assignee, 'treatment');
  assert.equal(a.teamActiveTasks().length, 0, 'Opening an order must not administer it');
  a.selectTeamRole('airway');
  a.commitCareOrder();
  assert.equal(a.clinicianState('treatment').active.id, 'acetaminophen');
  assert.equal(a.clinicianState('airway').active, null);

  a.game.interact('assessment');
  const exam = taskRows(a.html()).find(row => row['data-kind'] === 'assess' && row['data-task-id'] === 'circulation');
  assert.ok(exam); a.run(exam.onclick);
  assert.equal(a.clinicianState('assessment').active.id, 'circulation');

  a.game.interact('airway');
  const breathing = taskRows(a.html()).find(row => row['data-kind'] === 'assess' && row['data-task-id'] === 'breathing');
  assert.ok(breathing); a.run(breathing.onclick);
  assert.equal(a.clinicianState('airway').active.id, 'breathing');
});

test('wrong-role and invalid requests cannot queue work or open a medication draft', () => {
  const a = runtime(); a.beginScenario('c18');
  for (const [role, kind, id] of [
    ['airway', 'treat', 'acetaminophen'], ['treatment', 'assess', 'lungs'],
    ['assessment', 'treat', 'bvm'], ['airway', 'test', 'glucose'],
    ['missing-role', 'treat', 'acetaminophen'], ['assessment', 'missing-kind', 'glucose'],
    ['treatment', 'treat', 'missing-task'],
  ]) {
    const before = clinicalSnapshot(a);
    assert.equal(a.requestClinicianTask(role, kind, id), false, [role, kind, id].join('/'));
    assert.equal(clinicalSnapshot(a), before);
    assert.equal(a.draft(), null);
  }
  const before = clinicalSnapshot(a);
  assert.equal(a.queueCommand('test', 'glucose', { assignee: 'airway' }), false);
  assert.equal(clinicalSnapshot(a), before, 'The queue accepted an owner that the role catalog rejects');
});

test('a full clinician queue leaves the medication draft usable until capacity is available', () => {
  const a = runtime(); a.beginScenario('c18');
  for (const id of ['acetaminophen', 'splint', 'hemorrhage_control', 'tourniquet']) a.queueCommand('treat', id);
  const before = clinicalSnapshot(a);
  a.requestClinicianTask('treatment', 'treat', 'naloxone');
  assert.equal(a.commitCareOrder(), false);
  assert.equal(clinicalSnapshot(a), before, 'A rejected order changed active clinical work');
  assert.equal(a.draft()?.id, 'naloxone', 'The still-visible order dialog lost its draft after rejection');
  assert.equal(a.draft()?.assignee, 'treatment');
  assert.ok(a.overlay().includes('order-sheet'));
  const canceled = a.clinicianState('treatment').queue.find(task => task.id === 'tourniquet');
  a.cancelQueuedTask(canceled.uid);
  assert.equal(a.commitCareOrder(), true);
  assert.equal(a.draft(), null);
  assert.equal(a.clinicianState('treatment').queue.filter(task => task.id === 'naloxone').length, 1);
  assert.equal(a.overlay().includes('order-sheet'), false);
});

test('assessment, airway and treatment work simultaneously and each owns its completion', () => {
  const a = runtime(); a.beginScenario('c18');
  const airway = assign(a, 'airway', 'assess', 'breathing');
  const assessment = assign(a, 'assessment', 'test', 'glucose');
  const treatment = assign(a, 'treatment', 'treat', 'acetaminophen');
  assert.equal(a.teamActiveTasks().length, 3);
  for (const task of [airway, assessment, treatment]) {
    assert.equal(task.status, 'working'); assert.equal(task.started, 0);
  }
  assert.equal(a.state().queue.length, 0, 'Independent clinicians should not wait in a shared queue');
  a.game.close();
  a.advance(Math.min(...[airway, assessment, treatment].map(task => task.finishAt)) + .01);
  assert.equal(a.clinicianState('assessment').active, null);
  assert.equal(a.clinicianState('airway').active, airway);
  assert.equal(a.clinicianState('treatment').active, treatment);
  assert.equal(a.state().completedTasks.length, 1);
  a.advance(Math.max(airway.finishAt, treatment.finishAt) - a.state().time + .01);
  assert.equal(a.teamActiveTasks().length, 0);
  assert.deepEqual(Array.from(a.state().team.members, member => member.completed), [1, 1, 1]);
  assert.deepEqual(Array.from(a.state().completedTasks, task => task.assignee).sort(), roles.slice().sort());
  assert.ok(a.state().completedTasks.every(task => task.status === 'done'));
  assert.equal(a.library.progressFor('c18'), null, 'Task completion must not close the encounter');
});

test('one clinician’s queue stays ordered and its capacity does not block the other clinicians', () => {
  const a = runtime(); a.beginScenario('c18');
  for (const id of ['circulation', 'skin', 'chest', 'history']) a.queueCommand('assess', id);
  const assessment = a.clinicianState('assessment');
  assert.equal(assessment.active.id, 'circulation');
  assert.deepEqual(Array.from(assessment.queue, task => task.id), ['skin', 'chest', 'history']);
  a.queueCommand('assess', 'neuro');
  assert.equal(a.clinicianState('assessment').queue.length, 3, 'Per-clinician capacity was exceeded');
  assign(a, 'airway', 'assess', 'breathing');
  assign(a, 'treatment', 'treat', 'acetaminophen');
  assert.equal(a.teamActiveTasks().length, 3, 'A full assessment queue blocked another clinician');
  while (a.clinicianState('assessment').active) {
    const task = a.clinicianState('assessment').active;
    assert.equal(task.status, 'working');
    a.advance(task.finishAt - a.state().time + .01);
  }
  assert.deepEqual(Array.from(a.state().completedTasks).filter(task => task.assignee === 'assessment').map(task => task.id), ['circulation', 'skin', 'chest', 'history']);
  assert.equal(a.state().queue.length, 0);
  assert.deepEqual(Array.from(a.state().team.members, member => member.completed), [4, 1, 1]);
});

test('a longer clock step processes each clinician’s subsequent tasks at their own deadlines', () => {
  const a = runtime(); a.beginScenario('c18');
  for (const id of ['circulation', 'skin', 'chest']) a.queueCommand('assess', id);
  a.queueCommand('assess', 'breathing'); a.queueCommand('treat', 'oxygen');
  a.queueCommand('treat', 'acetaminophen'); a.queueCommand('treat', 'splint');
  a.advance(34.5);
  assert.equal(a.state().time, 34.5);
  assert.equal(a.teamActiveTasks().length, 0);
  assert.equal(a.state().queue.length, 0);
  assert.deepEqual(Array.from(a.state().team.members, member => member.completed), [3, 2, 2]);
  const expected = { assessment: ['circulation', 'skin', 'chest'], airway: ['breathing', 'oxygen'], treatment: ['acetaminophen', 'splint'] };
  for (const role of roles) {
    const completed = Array.from(a.clinicianState(role).completed);
    assert.deepEqual(completed.map(task => task.id), expected[role]);
    for (const [index, task] of completed.entries()) {
      assert.ok(Math.abs(task.doneAt - task.finishAt) < 1e-9, task.id + ': completion was timestamped at the end of the clock step');
      if (index) assert.equal(task.started, completed[index - 1].doneAt, task.id + ': queued work did not begin when its clinician became available');
    }
  }
});

test('simultaneous safety confirmations require an exact task and never confirm another clinician', () => {
  const a = runtime(); a.beginScenario('c18');
  const airway = assign(a, 'airway', 'assess', 'lungs');
  const treatment = assign(a, 'treatment', 'treat', 'iv');
  const assessment = assign(a, 'assessment', 'test', 'glucose');
  assert.equal(airway.status, 'clarify'); assert.equal(treatment.status, 'clarify');
  const before = clinicalSnapshot(a);
  a.resolveChoice(airway.prompt.choices.findIndex(choice => choice[1] === true));
  assert.equal(clinicalSnapshot(a), before, 'An ambiguous legacy confirmation acted on a task');
  confirm(a, airway);
  assert.equal(airway.status, 'working'); assert.equal(treatment.status, 'clarify');
  const score = a.state().score;
  confirm(a, airway);
  assert.equal(a.state().score, score, 'A double click confirmed the same order twice');
  a.advance(assessment.finishAt - a.state().time + .01);
  assert.ok(a.state().completedTasks.some(task => task.uid === assessment.uid));
  assert.equal(treatment.status, 'clarify', 'Another clinician’s completion resolved the IV confirmation');
});

test('holding an unsafe order does not stop other roles and canceling it only releases its own queue', () => {
  const a = runtime(); a.beginScenario('c18');
  const airway = assign(a, 'airway', 'assess', 'lungs');
  assign(a, 'airway', 'treat', 'oxygen');
  const treatment = assign(a, 'treatment', 'treat', 'iv');
  assign(a, 'treatment', 'treat', 'acetaminophen');
  const queuedTreatment = a.clinicianState('treatment').queue[0];
  const assessment = assign(a, 'assessment', 'test', 'glucose');
  confirm(a, airway, false);
  assert.equal(airway.safetyHold, true); assert.equal(airway.status, 'clarify');
  a.advance(assessment.finishAt - a.state().time + .01);
  assert.equal(a.clinicianState('assessment').active, null);
  assert.equal(a.state().observations.some(item => item.id === 'lungs'), false);
  const before = clinicalSnapshot(a);
  a.abortTask();
  assert.equal(clinicalSnapshot(a), before, 'An ambiguous cancellation acted on a different clinician');
  a.abortTask(airway.uid);
  assert.equal(a.clinicianState('airway').active.id, 'oxygen');
  assert.equal(a.clinicianState('treatment').active, treatment);
  assert.equal(treatment.status, 'clarify');
  assert.equal(a.clinicianState('treatment').queue[0], queuedTreatment);
  a.cancelQueuedTask(queuedTreatment.uid);
  assert.equal(a.clinicianState('treatment').queue.length, 0);
  const oxygen = a.clinicianState('airway').active;
  a.advance(oxygen.finishAt - a.state().time + .01);
  assert.equal(a.clinicianState('treatment').active, treatment);
  assert.equal(a.state().performed.includes('acetaminophen'), false);
  assert.deepEqual(Array.from(a.state().team.members, member => member.completed), [1, 1, 0]);
  assert.equal(a.state().team.communicationErrors, 1);
});

test('a cross-role order whose access prerequisite is canceled is held without delivery credit', () => {
  const a = runtime(); a.beginScenario('c14');
  const access = assign(a, 'treatment', 'treat', 'iv');
  const pathway = assign(a, 'assessment', 'treat', 'dka_pathway');
  assert.equal(pathway.status, 'working');
  a.abortTask(access.uid);
  a.advance(pathway.finishAt - a.state().time + .01);
  assert.equal(a.state().performed.includes('dka_pathway'), false);
  assert.equal(a.state().completedTasks.some(task => task.uid === pathway.uid), false);
  assert.ok(a.state().heldTasks.some(task => task.uid === pathway.uid && task.status === 'held'));
  assert.equal(a.clinicianState('assessment').member.completed, 0);
  assert.ok(a.state().events.some(event => /not administered.*access|access.*held/i.test(event.message)));
});

test('parallel sample collection captures pretreatment data even when several tasks become due together', () => {
  const a = runtime(); a.beginScenario('c5');
  const access = assign(a, 'treatment', 'treat', 'iv'); confirm(a, access);
  a.advance(access.finishAt - a.state().time + .01);
  // Request the slower treatment first so insertion order cannot accidentally
  // replace chronological completion order when one clock step spans both.
  const treatment = assign(a, 'treatment', 'treat', 'dextrose'); confirm(a, treatment);
  const sample = assign(a, 'assessment', 'test', 'glucose');
  assert.ok(sample.finishAt < treatment.finishAt);
  a.advance(treatment.finishAt - a.state().time + 1);
  assert.equal(a.state().ordered.glucose.values.glucose, 32);
  assert.ok(a.state().labs.glucose > 32, 'Dextrose did not update the current patient');
  const completed = Array.from(a.state().completedTasks, task => task.uid);
  assert.ok(completed.indexOf(sample.uid) < completed.indexOf(treatment.uid), 'Tasks completed in role or insertion order instead of clinical time');
});

test('pause stops all clinicians and guards every task confirmation and cancellation', () => {
  const a = runtime(); a.beginScenario('c18');
  const airway = assign(a, 'airway', 'assess', 'lungs');
  assign(a, 'airway', 'treat', 'oxygen');
  const queued = a.clinicianState('airway').queue[0];
  assign(a, 'assessment', 'test', 'glucose');
  assign(a, 'treatment', 'treat', 'acetaminophen');
  a.togglePause();
  const before = clinicalSnapshot(a);
  a.advance(200); a.drawMonitor(30000); confirm(a, airway);
  a.abortTask(airway.uid); a.cancelQueuedTask(queued.uid);
  a.requestClinicianTask('assessment', 'assess', 'circulation');
  assert.equal(clinicalSnapshot(a), before);
  a.togglePause();
  confirm(a, airway);
  assert.equal(airway.status, 'working');
  a.advance(Math.max(...Array.from(a.teamActiveTasks(), task => task.finishAt)) - a.state().time + .01);
  assert.equal(a.clinicianState('assessment').member.completed, 1);
  assert.equal(a.clinicianState('treatment').member.completed, 1);
});

test('replay clears every clinician and stale task handlers cannot affect the new encounter', () => {
  const a = runtime(); a.startCase('c18'); a.respondToDispatch();
  const oldTask = assign(a, 'airway', 'assess', 'lungs');
  assign(a, 'airway', 'treat', 'oxygen');
  const treatment = assign(a, 'treatment', 'treat', 'acetaminophen');
  a.advance(treatment.finishAt - a.state().time + .01);
  const oldTeam = a.state().team;
  a.finish('handoff'); a.finish('handoff');
  assert.equal(a.library.progressFor('c18').attempts, 1);
  a.startCase('c18');
  assert.equal(a.state(), null); assert.equal(a.pending().caseId, 'c18');
  a.advance(100); assert.equal(a.library.progressFor('c18').attempts, 1);
  a.respondToDispatch();
  assert.notEqual(a.state().team, oldTeam);
  assert.equal(a.teamActiveTasks().length, 0); assert.equal(a.state().queue.length, 0);
  assert.equal(a.state().completedTasks.length, 0); assert.equal(a.state().heldTasks.length, 0);
  assert.deepEqual(Array.from(a.state().team.members, member => member.completed), [0, 0, 0]);
  assert.equal(a.game.inspect().panel, null, 'The previous encounter’s clinician drawer remained open');
  const newTask = assign(a, 'airway', 'assess', 'lungs');
  assert.notEqual(newTask.uid, oldTask.uid, 'Task identifiers were reused across encounters');
  const before = clinicalSnapshot(a);
  confirm(a, oldTask); a.abortTask(oldTask.uid); a.repeatCommand(oldTask.uid);
  assert.equal(clinicalSnapshot(a), before, 'A stale confirmation or cancel acted on the replay');
  assert.equal(newTask.status, 'clarify');
  confirm(a, newTask); assert.equal(newTask.status, 'working');
  a.game.returnToLibrary();
  assert.equal(a.state(), null); assert.equal(a.library.progressFor('c18').attempts, 1);
});
