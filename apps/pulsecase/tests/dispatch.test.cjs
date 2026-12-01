const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appDir = path.resolve(__dirname, '..');
const escapeHTML = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

// Use the real entry functions. Clinical tests use beginScenario directly;
// this suite verifies that UI callers cannot start time before accepting a call.
function runtime() {
  const saved = new Map();
  const completions = [];
  const app = { innerHTML: '' };
  const overlay = { innerHTML: '', replaceChildren() { this.innerHTML = ''; } };
  const sandbox = {
    console, Math, Date, Object, Array, Number, String, Set, Map, JSON,
    performance: { now: () => 0 },
    localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, String(value)) },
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
    StudyLibrary: {
      isFocused: () => false,
      recordCompletion: (state, clinicalCase) => completions.push({ id: clinicalCase.id, reason: state.finishReason }),
    },
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  require('./load-cases.cjs').loadCases(context);
  for (const filename of ['pixel-art.js', 'game.js', 'dispatch-notes.js', 'dispatch.js']) {
    vm.runInContext(fs.readFileSync(path.join(appDir, filename), 'utf8'), context, { filename });
  }
  vm.runInContext(fs.readFileSync(path.join(appDir, 'app.js'), 'utf8') + `
    globalThis.api = {
      startCase, respondToDispatch, cancelDispatch, advance, drawMonitor,
      queueCommand, powerMonitor, finish, state: () => g,
      pending: () => pendingDispatch, cases: CASES,
      setMode: value => { mode = value; },
      debrief,
    };
  `, context, { filename: 'app.js' });
  const api = sandbox.api;
  return {
    ...api, sandbox, saved, completions,
    dispatch: sandbox.PulseDispatch,
    briefing: () => {
      const pending = api.pending();
      assert.ok(pending, 'No pending call to render');
      return app.innerHTML;
    },
  };
}

test('every selected case opens a readable dispatch briefing before a patient is active', () => {
  const a = runtime();
  assert.equal(a.cases.length, 226);
  for (const c of a.cases) {
    assert.equal(a.startCase(c.id), true);
    assert.equal(a.state(), null, `${c.id}: clinical state was started before the briefing`);
    assert.equal(a.pending().caseId, c.id);
    const html = a.briefing();
    assert.ok(html.includes('dispatch-canvas'), `${c.id}: dispatch scene missing`);
    assert.ok(html.includes(escapeHTML(c.patient)), `${c.id}: reported patient missing`);
    const notes = a.dispatch.notesFor(c);
    assert.ok(html.includes(escapeHTML(notes.headline)), `${c.id}: call information missing`);
    assert.ok(notes.report && html.includes(escapeHTML(notes.report)), `${c.id}: dispatch notes missing`);
    assert.ok(html.includes('respondToDispatch('), `${c.id}: explicit response control missing`);
    assert.ok(html.includes('cancelDispatch('), `${c.id}: return control missing`);
    assert.equal(html.includes(escapeHTML(c.dx)), false, `${c.id}: diagnosis leaked`);
    assert.equal(html.includes(escapeHTML(c.key)), false, `${c.id}: teaching key leaked`);
    assert.equal(html.includes('world-canvas'), false, `${c.id}: treatment bay rendered before acceptance`);
  }
  assert.equal(a.completions.length, 0);
  assert.equal(a.saved.has('pulseCasesPlayed'), false);
});

test('reading dispatch cannot advance physiology, run bedside work, or record progress', () => {
  const a = runtime();
  const authored = a.cases.find(c => c.id === 'c1');
  const initialVitals = JSON.stringify(authored.vitals);
  a.startCase('c1');
  const pending = a.pending();
  assert.equal(a.advance(3600), false);
  for (let frame = 1; frame <= 1000; frame++) a.drawMonitor(frame * 1000);
  a.queueCommand('assess', 'airway');
  a.powerMonitor(true);
  a.finish('handoff');
  assert.equal(a.state(), null);
  assert.equal(a.pending(), pending);
  assert.equal(JSON.stringify(authored.vitals), initialVitals);
  assert.equal(a.completions.length, 0);
  assert.equal(a.saved.has('pulseCasesPlayed'), false);
  a.respondToDispatch();
  assert.equal(a.pending(), null);
  assert.equal(a.state().caseId, 'c1');
  assert.equal(a.state().time, 0);
  assert.equal(a.state().monitorOn, false);
  assert.equal(a.state().observations.length, 0);
  assert.equal(a.state().completedTasks.length, 0);
  assert.equal(a.state().stability, authored.stability);
  assert.equal(JSON.stringify(a.state().vitals), initialVitals);
});

test('a random call is selected once and response starts that exact call once', () => {
  const a = runtime();
  let picks = 0;
  a.sandbox.StudyLibrary.pickCase = cases => {
    picks += 1;
    return cases.find(c => c.id === (picks === 1 ? 'c8' : 'c5'));
  };
  assert.equal(a.startCase(), true);
  assert.equal(picks, 1);
  assert.equal(a.pending().caseId, 'c8');
  a.briefing();
  a.drawMonitor(300000);
  assert.equal(picks, 1, 'Reading a call must not reroll it');
  a.respondToDispatch();
  assert.equal(picks, 1, 'Responding must use the selected call instead of rerolling');
  const patient = a.state();
  assert.equal(patient.caseId, 'c8');
  a.advance(1);
  a.respondToDispatch();
  assert.equal(a.state(), patient, 'A repeated response click must not restart the patient');
  assert.equal(a.state().time, 1);
});

test('canceling an assigned call returns without creating an attempt or leaving a live patient', () => {
  const a = runtime();
  a.startCase('c5');
  a.cancelDispatch();
  assert.equal(a.pending(), null);
  assert.equal(a.state(), null);
  assert.equal(a.completions.length, 0);
  assert.equal(a.saved.has('pulseCasesPlayed'), false);
  a.respondToDispatch();
  assert.equal(a.state(), null, 'A canceled briefing must not be accepted later');
  a.startCase('c8');
  assert.equal(a.pending().caseId, 'c8');
  a.respondToDispatch();
  assert.equal(a.state().caseId, 'c8');
});

test('replay returns to dispatch and begins a fresh encounter only after response', () => {
  const a = runtime();
  a.startCase('c5');
  a.respondToDispatch();
  const previous = a.state();
  a.queueCommand('assess', 'airway');
  a.advance(20);
  a.finish('handoff');
  assert.equal(a.completions.length, 1);
  assert.ok(a.debrief().includes("startCase('c5')"), 'Replay must go through the briefing entry');
  a.startCase('c5');
  assert.equal(a.state(), null);
  assert.equal(a.pending().caseId, 'c5');
  assert.equal(a.completions.length, 1);
  a.respondToDispatch();
  assert.notEqual(a.state(), previous);
  assert.equal(a.state().time, 0);
  assert.equal(a.state().observations.length, 0);
  assert.equal(a.state().completedTasks.length, 0);
  assert.equal(a.state().monitorOn, false);
  assert.equal(a.completions.length, 1);
});

test('the briefing preserves chosen pace and deliberately revealed focused-study context', () => {
  const a = runtime();
  a.setMode('rush');
  a.sandbox.StudyLibrary.isFocused = () => true;
  a.startCase('c5');
  assert.equal(a.pending().mode, 'rush');
  assert.equal(a.pending().studyTopicRevealed, true);
  assert.ok(a.briefing().includes(escapeHTML(a.cases.find(c => c.id === 'c5').dx)), 'Focused study should retain its explicitly revealed topic');
  // Acceptance belongs to the assigned call's settings, even if library
  // preferences are subsequently changed by another UI refresh.
  a.setMode('study');
  a.sandbox.StudyLibrary.isFocused = () => false;
  a.respondToDispatch();
  assert.equal(a.state().mode, 'rush');
  assert.equal(a.state().studyTopicRevealed, true);
  a.startCase('c1');
  a.cancelDispatch();
  a.setMode('study');
  a.sandbox.StudyLibrary.isFocused = () => false;
  a.startCase('c5');
  assert.equal(a.pending().studyTopicRevealed, false);
  assert.equal(a.briefing().includes(escapeHTML(a.cases.find(c => c.id === 'c5').dx)), false);
});

test('dispatch rendering ignores bedside-only records and escapes reported information', () => {
  const a = runtime();
  const c = {
    ...a.cases[0], id: 'dispatch-sentinel',
    patient: '<img src=x onerror=alert(1)>',
    dispatch: 'Caller says "help" & waits <outside>',
    chief: 'Reported symptom',
    dx: 'HIDDEN-DIAGNOSIS', key: 'HIDDEN-TEACHING',
    arrival: 'BEDSIDE-ARRIVAL-ONLY',
    exam: { airway: 'BEDSIDE-AIRWAY-ONLY' },
    labs: { note: 'BEDSIDE-LAB-ONLY' },
    teaching: ['HIDDEN-TEACHING-POINT'],
  };
  const html = a.dispatch.render(c, { caseId: c.id, mode: 'study', studyTopicRevealed: false });
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(html.includes('Caller says &quot;help&quot; &amp; waits &lt;outside&gt;'));
  assert.equal(html.includes('<img src=x'), false);
  for (const secret of ['HIDDEN-DIAGNOSIS', 'HIDDEN-TEACHING', 'BEDSIDE-ARRIVAL-ONLY', 'BEDSIDE-AIRWAY-ONLY', 'BEDSIDE-LAB-ONLY', 'HIDDEN-TEACHING-POINT']) {
    assert.equal(html.includes(secret), false, secret + ' leaked into dispatch');
  }
});

test('dispatch notes do not import known bedside measurements, examination results, or monitor interpretations', () => {
  const a = runtime();
  const protectedFindings = [
    ['med02', /severe hypertension was recorded/i],
    ['med07', /low saturation/i],
    ['med20', /\bthirties\b/i],
    ['med23', /\b150\b/],
    ['med24', /wide irregular rhythm/i],
    ['mix07', /little tenderness|examination seems/i],
    ['res02', /monitor rhythm/i],
  ];
  for (const [id, bedsideFinding] of protectedFindings) {
    const c = a.cases.find(item => item.id === id);
    a.startCase(id);
    const notes = a.dispatch.notesFor(c);
    const narrative = [notes.headline, notes.complaint, notes.report].join(' ');
    assert.doesNotMatch(narrative, bedsideFinding, `${id}: confirmed clinical information was presented as dispatch knowledge`);
  }
});

test('invalid and empty selections do not replace a pending call or create an encounter', () => {
  const a = runtime();
  a.startCase('c1');
  const pending = a.pending();
  assert.equal(a.startCase('missing-case'), false);
  assert.equal(a.pending(), pending);
  assert.equal(a.state(), null);
  a.sandbox.StudyLibrary.pickCase = () => null;
  assert.equal(a.startCase(), false);
  assert.equal(a.pending(), pending);
  assert.equal(a.state(), null);
});
