const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appDir = path.resolve(__dirname, '..');
function runtime() {
  const saved = new Map();
  const overlay = { innerHTML: '', replaceChildren() {} };
  const sandbox = {
    console, Math, Date, Object, Array, Number, String, Set, Map,
    performance: { now: () => 0 },
    localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, String(value)) },
    requestAnimationFrame() {}, setTimeout() {},
    scrollTo() {}, scrollBy() {}, scrollY: 0,
    matchMedia: () => ({ matches: false }),
    document: {
      getElementById: id => id === 'overlay-root' ? overlay : null,
      querySelector: () => null,
      body: { classList: { toggle() {} } },
      activeElement: null,
    },
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(appDir, 'cases.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(appDir, 'app.js'), 'utf8') + `
    globalThis.api={
      startCase, queueCommand, applyAction, advance, repeatTest, openTest,
      goalDone, treatmentMatches, criticalProgress, studyObjectiveSummary,
      changeTrapPressure, labTable, mainCase, room, exam, orders, care, debrief, finish,
      state:()=>g, cases:CASES, treatments:TREAT, tests:TESTS,
      setMode:value=>{mode=value}, setTime:value=>{g.time=value},
      overlay:()=>document.getElementById('overlay-root').innerHTML
    };
  `, context);
  const api = sandbox.api;
  api.sandbox = sandbox;
  api.act = (id, kind = 'treat') => api.applyAction({ id, kind, preset: 'standard' });
  api.collect = id => { api.act(id, 'test'); const sample = api.state().ordered[id]; api.setTime(sample.ready); return sample; };
  return api;
}

test('every authored case has executable care targets and valid initial physiology', () => {
  const a = runtime();
  assert.equal(a.cases.length, 18);
  assert.equal(new Set(a.cases.map(c => c.id)).size, a.cases.length);
  for (const c of a.cases) {
    for (const key of ['hr', 'sbp', 'dbp', 'rr', 'spo2', 'temp']) assert.ok(Number.isFinite(c.vitals[key]), `${c.id}: ${key}`);
    assert.ok(c.vitals.sbp > c.vitals.dbp, `${c.id}: pulse pressure`);
    assert.ok(c.goals.length, `${c.id}: no care objectives`);
    for (const goal of c.goals) {
      const choices = [goal, ...(c.goalOptions?.[goal] || [])];
      assert.ok(choices.some(id => a.treatments.some(t => t.id === id)), `${c.id}: unreachable ${goal}`);
    }
    for (const id of c.testTargets || []) assert.ok(a.tests.some(t => t.id === id), `${c.id}: unavailable test ${id}`);
  }
});

test('specific selection and replay reset all patient, result, and task state', () => {
  const a = runtime();
  assert.equal(a.startCase('c5'), true);
  assert.equal(a.state().mode, 'study');
  a.collect('glucose'); a.act('iv'); a.act('dextrose'); a.collect('glucose');
  const previous = a.state();
  assert.ok(previous.labs.glucose > 32);
  assert.equal(a.startCase('c5'), true);
  assert.notEqual(a.state(), previous);
  assert.equal(a.state().labs.glucose, 32);
  assert.equal(a.state().performed.length, 0);
  assert.equal(Object.keys(a.state().ordered).length, 0);
  assert.equal(a.state().monitorOn, false);
  assert.equal(a.state().time, 0);
  assert.equal(a.state().queue.length, 0);
  assert.equal(a.state().activeTask, null);
  assert.equal(a.cases.find(c => c.id === 'c5').labs.glucose, 32);
});

test('filtered random selection respects an empty filter and validates explicit identifiers', () => {
  const a = runtime();
  a.sandbox.StudyLibrary = { pickCase: cases => cases.find(c => c.id === 'c8'), isFocused: () => false };
  assert.equal(a.startCase(), true);
  assert.equal(a.state().caseId, 'c8');
  a.sandbox.StudyLibrary.pickCase = () => null;
  const before = a.state();
  assert.equal(a.startCase(), false);
  assert.equal(a.state(), before);
  assert.equal(a.startCase('not-a-case'), false);
  assert.equal(a.state(), before);
});

test('unknown encounters do not render their hidden diagnosis or teaching key', () => {
  const a = runtime();
  for (const c of a.cases) {
    a.startCase(c.id);
    const html = a.mainCase() + a.orders() + a.care();
    assert.equal(html.includes(c.dx), false, `${c.id}: diagnosis leaked`);
    assert.equal(html.includes(c.key), false, `${c.id}: learning answer leaked`);
    assert.ok(a.room().includes(c.arrival.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')), `${c.id}: initial impression missing`);
    assert.ok(html.includes('NOT CONNECTED'), `${c.id}: standby vitals missing`);
  }
});

test('a pretreatment glucose report stays unchanged when a later sample improves', () => {
  const a = runtime(); a.startCase('c5');
  const first = a.collect('glucose');
  assert.equal(first.values.glucose, 32);
  a.act('neuro', 'assess');
  const initialExam = a.state().observations.at(-1).text;
  a.act('iv'); a.act('dextrose');
  assert.ok(a.state().labs.glucose > 70);
  assert.equal(first.values.glucose, 32);
  assert.ok(a.labTable('glucose').includes('32'));
  a.act('neuro', 'assess');
  assert.equal(a.state().observations.length, 2);
  assert.equal(a.state().observations[0].text, initialExam);
  assert.notEqual(a.state().observations[1].text, initialExam);
  const second = a.collect('glucose');
  assert.ok(second.values.glucose > 70);
  assert.equal(a.state().testHistory.glucose.length, 2);
  assert.equal(a.state().testHistory.glucose[0].values.glucose, 32);
  a.openTest('glucose', 0);
  assert.ok(a.overlay().includes('32'));
  assert.ok(a.overlay().includes('SAMPLE 1'));
  a.openTest('glucose', 1);
  assert.ok(a.overlay().includes('SAMPLE 2'));
});

test('a generic vital recheck cannot substitute for repeat glucose', () => {
  const a = runtime(); a.startCase('c5');
  a.collect('glucose'); a.act('iv'); a.act('dextrose'); a.act('recheck');
  assert.equal(a.studyObjectiveSummary().reassessment.met, false);
  a.act('glucose', 'test');
  assert.equal(a.studyObjectiveSummary().reassessment.met, false, 'processing result credited before it exists');
  a.setTime(a.state().ordered.glucose.ready);
  assert.equal(a.studyObjectiveSummary().reassessment.met, true);
});

test('blood-count results flag the authored anemia in the bleeding case', () => {
  const a = runtime(); a.startCase('c15'); a.collect('cbc');
  const report = a.labTable('cbc');
  assert.ok(report.includes('Hemoglobin'));
  assert.ok(report.includes('LOW'));
});

test('ECG recordings preserve pretreatment morphology while new recordings reflect treatment', () => {
  const a = runtime(); a.startCase('c2');
  const first = a.collect('ecg3');
  assert.equal(first.ecgType, 'hyperk');
  a.act('iv'); a.act('calcium');
  const second = a.collect('ecg3');
  assert.notEqual(second.ecgType, first.ecgType);
  assert.equal(first.ecgType, 'hyperk');
  assert.equal(a.state().labs.k, a.cases.find(c => c.id === 'c2').labs.k, 'calcium must not remove potassium');
});

test('unrelated specialist requests and harmful treatments do not satisfy care goals', () => {
  const a = runtime(); a.startCase('c6'); a.act('dialysis');
  assert.equal(a.goalDone('consult'), false);
  a.act('iv'); a.act('fluid_challenge');
  assert.equal(a.goalDone('fluids'), true);
  a.startCase('c5'); a.act('decompress');
  assert.ok(a.state().performed.includes('decompress'));
  assert.equal(a.state().effectiveActions.includes('decompress'), false);
  assert.equal(a.goalDone('dextrose'), false);
});

test('oxygen alone does not restore ventilation in the opioid case', () => {
  const a = runtime(); a.startCase('c9');
  const beforeRate = a.state().vitals.rr;
  a.act('oxygen');
  assert.equal(a.goalDone('ventilate'), false);
  assert.equal(a.state().vitals.rr, beforeRate);
  a.act('bvm');
  assert.equal(a.goalDone('ventilate'), true);
  assert.ok(a.state().vitals.spo2 > a.cases.find(c => c.id === 'c9').vitals.spo2);
});

test('IM seizure treatment is an effective route without waiting for vascular access', () => {
  const a = runtime(); a.startCase('c13'); a.act('midazolam_im');
  assert.equal(a.goalDone('seizure_control'), true);
  assert.equal(a.state().performed.includes('iv'), false);
  assert.equal(a.state().errors.length, 0);
});

test('hypercapnic respiratory failure requires bilevel support, and airway referral does not replace ongoing-care escalation', () => {
  const a = runtime(); a.startCase('c8'); a.act('cpap');
  assert.equal(a.goalDone('bipap'), false);
  a.act('bipap');
  assert.equal(a.goalDone('bipap'), true);
  for (const id of ['c7', 'c8', 'c10', 'c13', 'c17']) {
    a.startCase(id); a.act('advanced_airway');
    assert.equal(a.goalDone('consult'), false, `${id}: an airway request satisfied disposition`);
  }
});

test('unsupported wheeze and stridor audio never present generic noise as an auscultation finding', () => {
  const a = runtime();
  for (const id of ['c7', 'c8', 'c10', 'c17']) {
    a.startCase(id); a.act('lungs', 'assess');
    assert.ok(a.exam().includes('Text findings available; audio not modeled.'), id);
    assert.equal(a.exam().includes('playLungSound()'), false, id);
  }
});

test('the DKA insulin/electrolyte pathway waits for appropriate diagnostic prerequisites', () => {
  const a = runtime(); a.startCase('c14'); a.act('iv'); a.act('dka_pathway');
  assert.equal(a.goalDone('dka_pathway'), false);
  assert.equal(a.state().performed.includes('dka_pathway'), false);
  a.collect('chem'); a.collect('glucose'); a.act('dka_pathway');
  assert.equal(a.goalDone('dka_pathway'), false, 'initial fluid resuscitation must be under way');
  a.act('fluids'); a.act('dka_pathway');
  assert.equal(a.goalDone('dka_pathway'), true);
});

test('all eighteen cases admit a complete accepted care pathway with reassessment and handoff', () => {
  const a = runtime();
  for (const c of a.cases) {
    a.startCase(c.id);
    for (const id of c.assessmentTargets || []) a.act(id, 'assess');
    for (const id of c.testTargets || []) a.collect(id);
    const satisfy = (goal, stack = []) => {
      if (a.goalDone(goal)) return;
      assert.ok(!stack.includes(goal), `${c.id}: cyclic prerequisite for ${goal}`);
      const choices = c.goalOptions?.[goal] || [goal];
      const id = choices.find(choice => a.treatments.some(t => t.id === choice));
      const item = a.treatments.find(t => t.id === id);
      assert.ok(item, `${c.id}: missing action for ${goal}`);
      const requirements = c.actionRequirements?.[id] || {};
      for (const testId of requirements.tests || []) {
        if (!(a.state().testHistory[testId] || []).some(s => s.ready <= a.state().time)) a.collect(testId);
      }
      for (const examId of requirements.assessments || []) a.act(examId, 'assess');
      for (const prerequisite of requirements.goals || []) satisfy(prerequisite, [...stack, goal]);
      if (item.iv && !a.state().performed.some(done => ['iv', 'iv2', 'io'].includes(done))) a.act('iv');
      a.act(id);
      assert.equal(a.goalDone(goal), true, `${c.id}: ${id} did not address ${goal}`);
    };
    for (const goal of c.goals) satisfy(goal);
    for (const id of c.reassessmentTargets?.length ? c.reassessmentTargets : ['vitals']) {
      if (id === 'vitals') a.act('recheck');
      else if (a.tests.some(t => t.id === id)) {
        if (!a.state().testHistory[id]?.length) a.collect(id);
        a.collect(id);
      } else a.act(id, 'assess');
    }
    a.state().workingDx = c.dx;
    a.finish('handoff');
    const summary = a.studyObjectiveSummary();
    for (const key of ['assessments', 'tests', 'care']) assert.equal(summary[key].met, summary[key].total, `${c.id}: incomplete ${key}`);
    assert.equal(summary.reassessment.met, true, `${c.id}: reassessment not recognized`);
    assert.equal(summary.handoff.met, true, `${c.id}: handoff not recognized`);
    assert.equal(a.state().errors.length, 0, `${c.id}: accepted care produced errors: ${a.state().errors.join('; ')}`);
    assert.equal(a.state().finishReason, 'handoff');
  }
});

test('handoff completion requires a recorded working explanation', () => {
  const a = runtime(); a.startCase('c18');
  a.state().workingDx = '   ';
  a.finish('handoff');
  assert.equal(a.studyObjectiveSummary().handoff.met, false);
  a.startCase('c18');
  a.state().workingDx = 'Painful ankle injury with intact distal perfusion';
  a.finish('handoff');
  assert.equal(a.studyObjectiveSummary().handoff.met, true);
});

test('a stable injury remains stable without an arbitrary collapse countdown', () => {
  const a = runtime(); a.startCase('c18');
  const before = JSON.stringify(a.state().vitals);
  const stability = a.state().stability;
  a.advance(1800);
  assert.equal(JSON.stringify(a.state().vitals), before);
  assert.equal(a.state().stability, stability);
  assert.equal(a.state().finished, false);
  a.act('acetaminophen');
  assert.equal(a.goalDone('analgesia'), true);
  assert.equal(a.state().performed.includes('iv'), false);
});

test('pause stops progression, collection, and treatment; Study and Rush consequences remain distinct', () => {
  const a = runtime(); a.startCase('c5'); a.state().paused = true;
  const before = JSON.stringify(a.state());
  a.advance(120); a.queueCommand('assess', 'neuro'); a.act('iv'); a.repeatTest('glucose');
  assert.equal(JSON.stringify(a.state()), before);
  a.state().paused = false; a.changeTrapPressure(100, 'test');
  assert.equal(a.state().trap.stage, 0);
  a.setMode('rush'); a.startCase('c5'); a.changeTrapPressure(50, 'test');
  assert.equal(a.state().trap.stage, 2);
  assert.equal(a.state().trap.hold, true);
});

test('each completed encounter records progress once and replay starts a separate encounter', () => {
  const a = runtime(); let saves = 0;
  a.sandbox.StudyLibrary = { recordCompletion: () => saves++, isFocused: () => false };
  a.startCase('c18'); a.finish('handoff'); a.finish('handoff');
  assert.equal(saves, 1);
  assert.ok(a.debrief().includes('Replay this case'));
  assert.ok(a.debrief().includes('Return to case library'));
  a.startCase('c18'); a.finish('handoff');
  assert.equal(saves, 2);
});
