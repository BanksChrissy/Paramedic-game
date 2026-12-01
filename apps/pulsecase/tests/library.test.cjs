const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const librarySource = fs.readFileSync(path.join(__dirname, '..', 'library.js'), 'utf8');
const fixtureCases = [
  { id: 'caseA', dx: 'Cardiogenic pulmonary edema', chief: 'Severe difficulty breathing', patient: 'Older adult', report: 'Family reports breathlessness.', category: 'respiratory', categoryLabel: 'Respiratory', goals: ['cpap'], assessmentTargets: ['breathing'], testTargets: ['ecg12'] },
  { id: 'caseB', dx: 'Severe asthma exacerbation', chief: 'Chest tightness and wheezing', patient: 'Young adult', report: 'Symptoms have progressed.', category: 'respiratory', categoryLabel: 'Respiratory', goals: ['albuterol'], assessmentTargets: ['lungs'], testTargets: [] },
  { id: 'caseC', dx: 'Severe hypoglycemia', chief: 'Confusion and weakness', patient: 'Adult', report: 'A coworker noticed confusion.', category: 'metabolic', categoryLabel: 'Metabolic', goals: ['dextrose'], goalOptions: { dextrose: ['dextrose', 'glucagon'] }, assessmentTargets: ['neuro'], testTargets: ['glucose'], reassessmentTargets: ['glucose'] }
];

function createEnvironment({ cases = fixtureCases, stored = new Map(), blockStorage = false } = {}) {
  const localStorage = {
    getItem(key) { if (blockStorage) throw new Error('storage blocked'); return stored.get(key) || null; },
    setItem(key, value) { if (blockStorage) throw new Error('quota exceeded'); stored.set(key, value); }
  };
  const context = { window: { PULSE_CASES: structuredClone(cases), localStorage }, document: { getElementById: () => null }, URL };
  vm.createContext(context);
  vm.runInContext(`
    const CASES = window.PULSE_CASES;
    let mode = 'study', g = null, objectiveSummary = null;
    let renderCalls = 0, startedCase = null;
    const ASSESS = [{id:'breathing',label:'Work of breathing'},{id:'lungs',label:'Lung examination'},{id:'neuro',label:'Neurologic examination'}];
    const TESTS = [{id:'ecg12',label:'12-lead ECG'},{id:'glucose',label:'Finger-stick glucose'}];
    function render() { renderCalls++; }
    function startCase(id) { startedCase = id || 'random'; }
    function studyObjectiveSummary() { return objectiveSummary; }
  `, context);
  vm.runInContext(librarySource, context);
  return {
    library: context.window.StudyLibrary, context, stored,
    setRun(game, summary) {
      context.runInput = game;
      context.summaryInput = summary;
      vm.runInContext('g = runInput; objectiveSummary = summaryInput;', context);
    }
  };
}

function summaryFor(c, overrides = {}) {
  return {
    care: { items: c.goals.map(id => ({ id, met: true })) },
    assessments: { items: c.assessmentTargets.map(id => ({ id, met: true })) },
    tests: { items: c.testTargets.map(id => ({ id, met: true })) },
    reassessment: { met: true, events: [{ id: 'recheck', kind: 'treat', time: 90, afterTreatment: true }] },
    handoff: { met: true, workingDiagnosis: 'Working differential recorded' },
    ...overrides
  };
}
function runFor(c, overrides = {}) {
  return { finished: true, finishReason: 'handoff', effectiveActions: [...c.goals], performed: [...c.goals], observations: [], ordered: {}, score: 100, time: 100, errors: [], mode: 'study', workingDx: 'Working differential', actionHistory: [], ...overrides };
}

test('unknown selection conceals every authored diagnosis in text, accessible labels, and search', () => {
  const actual = { window: {} };
  vm.createContext(actual);
  require('./load-cases.cjs').loadCases(actual);
  const cases = actual.window.PULSE_CASES;
  const { library } = createEnvironment({ cases });
  const output = library.renderHome();
  for (const c of cases) {
    assert.equal(output.includes(c.dx), false, c.id + ' leaks its hidden diagnosis');
  }
  const clean = createEnvironment().library;
  clean.setSearch('Cardiogenic pulmonary edema');
  assert.equal(clean.visibleCases().length, 0, 'Unknown-mode search must not match hidden diagnosis');
  assert.equal(clean.pickCase(fixtureCases), null, 'Empty search must not silently start an unrelated case');
});

test('focused selection reveals pathology deliberately and clears its search on return to unknown mode', () => {
  const { library } = createEnvironment();
  library.setSelectionMode('focused');
  assert.equal(library.isFocused(), true);
  assert.ok(library.renderHome().includes('Cardiogenic pulmonary edema'));
  library.setSearch('Cardiogenic pulmonary edema');
  assert.deepEqual(Array.from(library.visibleCases(), c => c.id), ['caseA']);
  library.setSelectionMode('unknown');
  assert.equal(library.isFocused(), false);
  assert.equal(library.visibleCases().length, 3);
  assert.equal(library.renderHome().includes('Cardiogenic pulmonary edema'), false);
});

test('random selection respects category filters, handles one case, and avoids immediate repetition when possible', () => {
  const { library } = createEnvironment();
  library.setCategory('metabolic');
  assert.equal(library.pickCase(fixtureCases).id, 'caseC');
  assert.equal(library.pickCase(fixtureCases).id, 'caseC');
  library.setCategory('respiratory');
  const first = library.pickCase(fixtureCases), second = library.pickCase(fixtureCases);
  assert.ok(['caseA', 'caseB'].includes(first.id));
  assert.notEqual(first.id, second.id);
  library.setSearch('unmatched phrase');
  assert.equal(library.pickCase(fixtureCases), null);
  assert.ok(library.renderHome().includes('No matching cases'));
  library.resetFilters();
  assert.equal(library.visibleCases().length, 3);
});

test('case launch and random-start controls invoke the existing runtime', () => {
  const { library, context } = createEnvironment();
  library.launch('caseB');
  assert.equal(vm.runInContext('startedCase', context), 'caseB');
  library.launch('missing');
  assert.equal(vm.runInContext('startedCase', context), 'caseB');
  library.startRandom();
  assert.equal(vm.runInContext('startedCase', context), 'random');
  library.setSearch('unmatched');
  vm.runInContext('startedCase = null', context);
  library.startRandom();
  assert.equal(vm.runInContext('startedCase', context), null);
});

test('large banks paginate without narrowing the search or random-selection pool', () => {
  const cases = Array.from({length:31}, (_, i) => ({...fixtureCases[0],id:'paging'+i,chief:'Complaint '+i,dx:'Pathology '+i}));
  const {library} = createEnvironment({cases});
  let output = library.renderHome();
  assert.equal((output.match(/class="study-card"/g) || []).length, 12);
  assert.ok(output.includes('Page 1 / 3'));
  assert.equal(library.visibleCases().length, 31);
  library.setPage(2); output = library.renderHome();
  assert.equal((output.match(/class="study-card"/g) || []).length, 7);
  assert.ok(output.includes('Page 3 / 3'));
  library.setSearch('Complaint 5'); output = library.renderHome();
  assert.equal(library.visibleCases().length, 1);
  assert.ok(output.includes('data-case="paging5"'));
  assert.equal(library.pickCase(cases).id, 'paging5');
});

test('finishing a run counts once and progress survives a reload', () => {
  const env = createEnvironment(), c = fixtureCases[0], run = runFor(c);
  env.setRun(run, summaryFor(c));
  env.library.recordCompletion(run, c);
  env.library.recordCompletion(run, c);
  assert.equal(env.library.progressFor(c.id).attempts, 1);
  assert.equal(env.library.progressFor(c.id).last.status, 'completed');
  const restored = createEnvironment({ stored: env.stored }).library;
  assert.equal(restored.progressFor(c.id).attempts, 1);
  restored.setStatus('completed');
  assert.deepEqual(Array.from(restored.visibleCases(), c => c.id), ['caseA']);
  restored.setStatus('new');
  assert.deepEqual(Array.from(restored.visibleCases(), c => c.id), ['caseB', 'caseC']);
});

test('high scores or care clicks cannot substitute for required reassessment, examination, investigations, and handoff', () => {
  const c = fixtureCases[2];
  for (const missing of [
    { reassessment: { met: false, events: [{ kind: 'treat', id: 'recheck', time: 80, afterTreatment: true }] } },
    { assessments: { items: [{ id: 'neuro', met: false }] } },
    { tests: { items: [{ id: 'glucose', met: false }] } },
    { handoff: { met: false, workingDiagnosis: '' } },
    { care: { items: [{ id: 'dextrose', met: false }] } }
  ]) {
    const env = createEnvironment(), run = runFor(c, { score: 9999 });
    env.setRun(run, summaryFor(c, missing));
    env.library.recordCompletion(run, c);
    assert.equal(env.library.progressFor(c.id).last.status, 'review');
  }
  const env = createEnvironment(), run = runFor(c);
  env.setRun(run, summaryFor(c, { reassessment: { met: false, events: [{ kind: 'treat', id: 'recheck', time: 80, afterTreatment: true }] } }));
  env.library.recordCompletion(run, c);
  const review = env.library.debriefPanel(run, c);
  assert.ok(review.includes('Required follow-up still needed: Finger-stick glucose'));
});

test('harm and collapse remain review-needed even if other objectives were met', () => {
  const c = fixtureCases[0];
  for (const overrides of [{ errors: ['Unsafe decision'] }, { finishReason: 'collapse' }, { finishReason: 'operator_fatal' }]) {
    const env = createEnvironment(), run = runFor(c, overrides);
    env.setRun(run, summaryFor(c));
    env.library.recordCompletion(run, c);
    assert.equal(env.library.progressFor(c.id).last.status, 'review');
  }
});

test('malformed saved data starts clean and blocked storage retains progress for the current session', () => {
  for (const value of ['{invalid json', '[]', '{"version":1,"cases":{"caseA":{"attempts":-4}}}', '{"version":999,"cases":{}}']) {
    const env = createEnvironment({ stored: new Map([['pulsecase.study.progress.v1', value]]) });
    assert.equal(env.library.progressFor('caseA'), null);
    assert.doesNotThrow(() => env.library.renderHome());
    assert.equal(env.library.renderHome().includes('session only'), false);
  }
  const env = createEnvironment({ blockStorage: true }), c = fixtureCases[0], run = runFor(c);
  env.setRun(run, summaryFor(c));
  assert.doesNotThrow(() => env.library.recordCompletion(run, c));
  assert.equal(env.library.progressFor(c.id).attempts, 1);
  assert.ok(env.library.renderHome().includes('session only'));
});

test('authored text is escaped once and references accept only web URLs', () => {
  const c = { ...fixtureCases[0], dx: '<img src=x onerror=alert(1)>', chief: 'Breathing & circulation', sources: [
    { title: 'Clinical threshold > baseline', url: 'https://example.org/guidance' },
    { title: 'Bad link', url: 'javascript:alert(1)' }
  ] };
  const env = createEnvironment({ cases: [c] }), run = runFor(c);
  env.library.setSelectionMode('focused');
  const output = env.library.renderHome();
  assert.equal(output.includes('<img src=x'), false);
  assert.ok(output.includes('&lt;img src=x'));
  env.setRun(run, summaryFor(c));
  const review = env.library.debriefPanel(run, c);
  assert.ok(review.includes('Clinical threshold &gt; baseline'));
  assert.equal(review.includes('&amp;gt;'), false);
  assert.equal(review.includes('javascript:'), false);
  assert.ok(review.includes('rel="noopener noreferrer"'));
});
