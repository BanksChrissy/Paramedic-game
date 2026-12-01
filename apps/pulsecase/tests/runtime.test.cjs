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
  require('./load-cases.cjs').loadCases(context);
  vm.runInContext(fs.readFileSync(path.join(appDir, 'app.js'), 'utf8') + `
    globalThis.api={
      // Clinical-engine tests start after the separately tested dispatch briefing.
      startCase: beginScenario, queueCommand, applyAction, advance, repeatTest, openTest,
      goalDone, treatmentMatches, criticalProgress, studyObjectiveSummary,
      changeTrapPressure, tick, labTable, mainCase, room, exam, orders, care, debrief, finish,
      state:()=>g, cases:CASES, treatments:TREAT, tests:TESTS, assessments:ASSESS,
      vitalDisplay, testModeled, ecgModeled, monitorSignal, registerPanel,
      setMode:value=>{mode=value}, setTime:value=>{g.time=value},
      overlay:()=>document.getElementById('overlay-root').innerHTML
    };
  `, context);
  const api = sandbox.api;
  api.sandbox = sandbox;
  api.act = (id, kind = 'treat') => api.applyAction({ id, kind, preset: 'standard' });
  api.collect = id => { api.act(id, 'test'); const sample = api.state().ordered[id]; assert.ok(sample, api.state().caseId + ': unavailable test ' + id); api.setTime(sample.ready); return sample; };
  return api;
}

test('the complete planned catalog is present', () => {
  const a = runtime();
  assert.equal(a.cases.length, 226, 'Every planned encounter, including named variants and six resuscitation states, must be registered');
});

test('every authored case has executable care targets and valid initial physiology', () => {
  const a = runtime();
  assert.equal(new Set(a.cases.map(c => c.id)).size, a.cases.length);
  for (const c of a.cases) {
    for (const key of ['hr', 'sbp', 'dbp', 'rr', 'spo2', 'temp']) assert.ok(Number.isFinite(c.vitals[key]), `${c.id}: ${key}`);
    assert.ok(c.arrest ? c.vitals.sbp === 0 && c.vitals.dbp === 0 : c.vitals.sbp > c.vitals.dbp, `${c.id}: pulse pressure`);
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

test('every planned encounter admits a complete accepted care pathway with reassessment and handoff', () => {
  const a = runtime(), failures = [];
  for (const c of a.cases) {
   try {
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
   } catch (error) { failures.push(c.id + ': ' + error.message); }
  }
  assert.deepEqual(failures, []);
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

test('pause stops clinical work, while Study and Challenge keep their pace without personal injury events', () => {
  const a = runtime(); a.startCase('c5'); a.state().paused = true;
  const before = JSON.stringify(a.state());
  a.advance(120); a.queueCommand('assess', 'neuro'); a.act('iv'); a.repeatTest('glucose');
  assert.equal(JSON.stringify(a.state()), before);
  a.state().paused = false; a.changeTrapPressure(100, 'test');
  assert.equal(a.state().trap.stage, 0);
  a.setMode('rush'); a.startCase('c5'); a.changeTrapPressure(50, 'test');
  assert.equal(a.state().trap.stage, 0);
  assert.equal(a.state().trap.hold, false);
  a.setMode('study'); a.startCase('c18'); a.tick(100);
  const studyTime = a.state().time;
  a.setMode('rush'); a.startCase('c18'); a.tick(100);
  assert.ok(Math.abs(a.state().time / studyTime - 2.2 / .85) < 1e-10);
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

test('required examinations and narrative studies have case-specific evidence', () => {
  const a = runtime(), issues = [];
  for (const c of a.cases) {
    for (const id of c.assessmentTargets || []) {
      if (!a.assessments.some(x => x.id === id)) issues.push(c.id + ': unavailable assessment ' + id);
      const finding = id === 'history' ? c.history : c.exam[id];
      if (!finding || finding.startsWith('No additional finding is modeled')) issues.push(c.id + ': missing required finding ' + id);
    }
    for (const id of c.testTargets || []) {
      const test = a.tests.find(t => t.id === id);
      if (test?.kind === 'report' && !c.testReports?.[id] && !(id === 'limb_xray' && c.limbXray)) issues.push(c.id + ': missing required report ' + id);
    }
    if (!c.sources?.length) issues.push(c.id + ': no clinical reference');
  }
  assert.deepEqual(issues, []);
});

test('narrative ECG reports retain collection-time evidence across treatment', () => {
  const a = runtime(); a.startCase('med22');
  const before = a.collect('ecg12');
  a.openTest('ecg12');
  assert.ok(a.overlay().includes('SIMULATED STUDY REPORT'));
  assert.equal(a.overlay().includes('Schematic 12-lead'), false);
  a.act('iv'); a.act('metoprolol');
  const after = a.collect('ecg12');
  assert.notEqual(before.report, after.report);
  assert.equal(before.report, a.cases.find(c => c.id === 'med22').testReports.ecg12);
  a.state().monitorOn = true;
  assert.equal(a.vitalDisplay('hr').unit, 'RHYTHM REPORT');
});

test('ongoing arrest care cannot manufacture ROSC or a reliable cuff and pulse-ox reading', () => {
  const a = runtime();
  for (const id of ['res01', 'res02', 'res03', 'res04']) {
    a.startCase(id); a.state().monitorOn = true;
    a.act('compressions'); a.act('bvm'); a.act('iv'); a.advance(30); a.act('recheck');
    assert.equal(a.state().vitals.sbp, 0, id);
    assert.equal(a.state().vitals.dbp, 0, id);
    assert.equal(a.vitalDisplay('bp').value, '—', id);
    assert.equal(a.vitalDisplay('spo2').unit, 'NO RELIABLE SIGNAL', id);
    assert.ok(a.state().events.some(e => JSON.stringify(e).includes('no spontaneous pulse')), id);
  }
});

test('a nonshockable rhythm does not accept defibrillation as useful care', () => {
  const a = runtime();
  for (const id of ['res03', 'res04']) {
    a.startCase(id); a.act('defib');
    assert.equal(a.state().effectiveActions.includes('defib'), false);
    assert.equal(a.state().errors.length, 1);
  }
});

test('apnea has no exhaled CO2 reading until ventilation is supported', () => {
  const a = runtime(); a.startCase('res06'); a.state().monitorOn = true;
  assert.equal(a.vitalDisplay('etco2').value, '—');
  a.act('oxygen'); assert.equal(a.state().vitals.rr, 0);
  a.act('bvm');
  assert.equal(a.state().vitals.rr, 10);
  assert.notEqual(a.vitalDisplay('etco2').value, '—');
});

test('an unauthored additional investigation is not reported as normal', () => {
  const a = runtime(); a.startCase('res06');
  a.collect('bnp'); a.openTest('bnp');
  assert.ok(a.overlay().includes('This is not a normal or negative result.'));
  assert.equal(a.overlay().includes('45 pg/mL'), false);
  a.collect('xray'); a.openTest('xray');
  assert.equal(a.overlay().includes('Schematic chest image'), false);
});

test('newborn values are not labeled using adult laboratory or vital-sign ranges', () => {
  const a = runtime(); a.startCase('sp25'); a.state().monitorOn = true;
  assert.equal(a.vitalDisplay('bp').status, '');
  a.collect('glucose');
  const report = a.labTable('glucose');
  assert.ok(report.includes('Age-specific range not modeled'));
  assert.equal(report.includes('70–100 fasting'), false);
});

test('register search persists through action-driven renders and stays separate by care section', () => {
  const a = runtime(); a.startCase('res06');
  a.state().registerQueries.test = 'glucose';
  const initial = a.orders();
  a.act('airway', 'assess');
  const refreshed = a.orders();
  assert.ok(initial.includes('value="glucose"'));
  assert.ok(refreshed.includes('value="glucose"'));
  assert.match(refreshed, /data-search="12-lead ecg monitoring  " hidden/);
  a.state().registerQueries['treat-med'] = 'naloxone';
  assert.ok(a.care().includes('value="naloxone"'));
  a.state().careSection = 'procedure';
  assert.equal(a.care().includes('value="naloxone"'), false);
});

test('prioritized care remains reachable with action time, result delays, and deterioration active', () => {
  const a = runtime(), failures = [];
  for (const c of a.cases) {
    try {
      a.startCase(c.id);
      const timed = (id, kind='treat') => {
        const catalog = kind === 'assess' ? a.assessments : kind === 'test' ? a.tests : a.treatments;
        const item = catalog.find(x => x.id === id);
        assert.ok(item, c.id + ': unavailable timed action ' + id);
        a.advance(item.cost + 12); // execution plus a conservative relay allowance
        assert.equal(a.state().finished, false, c.id + ': deteriorated before ' + id);
        a.act(id, kind);
      };
      const collectReady = id => {
        if (!(a.state().testHistory[id] || []).length) timed(id, 'test');
        const sample = a.state().ordered[id];
        if (sample.ready > a.state().time) a.advance(sample.ready - a.state().time);
      };
      const satisfy = (goal, stack=[]) => {
        if (a.goalDone(goal)) return;
        assert.ok(!stack.includes(goal), c.id + ': cyclic care prerequisite');
        const choices = c.goalOptions?.[goal] || [goal];
        const item = choices.map(id => a.treatments.find(x => x.id === id)).find(Boolean);
        assert.ok(item, c.id + ': missing action ' + goal);
        const req = c.actionRequirements?.[item.id] || {};
        for (const id of req.assessments || []) if (!a.state().observations.some(o => o.id === id)) timed(id, 'assess');
        for (const prerequisite of req.goals || []) satisfy(prerequisite, [...stack, goal]);
        for (const id of req.tests || []) collectReady(id);
        if (item.iv && !a.state().performed.some(id => ['iv','iv2','io'].includes(id))) timed('iv');
        timed(item.id);
        assert.equal(a.goalDone(goal), true, c.id + ': timed care was not accepted for ' + goal);
      };
      for (const id of ['airway','breathing','circulation']) if ((c.assessmentTargets || []).includes(id)) timed(id,'assess');
      for (const goal of c.criticalGoals || []) satisfy(goal);
      for (const id of c.assessmentTargets || []) if (!a.state().observations.some(o => o.id === id)) timed(id,'assess');
      for (const goal of c.goals) satisfy(goal);
      // Collect other required studies together so processing can overlap.
      for (const id of c.testTargets || []) if (!a.state().testHistory[id]?.length) timed(id,'test');
      const pending = Object.values(a.state().ordered).map(s => s.ready - a.state().time);
      if (pending.length && Math.max(...pending) > 0) a.advance(Math.max(...pending));
      for (const id of c.reassessmentTargets?.length ? c.reassessmentTargets : ['vitals']) {
        if (id === 'vitals') timed('recheck');
        else if (a.tests.some(t => t.id === id)) { timed(id,'test'); const s=a.state().ordered[id]; if(s.ready>a.state().time)a.advance(s.ready-a.state().time); }
        else timed(id,'assess');
      }
      assert.equal(a.state().finished, false, c.id + ': could not reach handoff');
      assert.equal(a.state().errors.length, 0, c.id + ': timed path produced harm');
      a.state().workingDx = c.dx; a.finish('handoff');
      assert.equal(a.studyObjectiveSummary().reassessment.met, true, c.id + ': timed follow-up missing');
    } catch (error) { failures.push(c.id + ': ' + error.message); }
  }
  assert.deepEqual(failures, []);
});

test('myxedema care requires delivered ventilation and adrenal coverage before thyroid replacement', () => {
  const a = runtime(); a.startCase('med57');
  a.act('advanced_airway');
  assert.equal(a.goalDone('ventilation'), false);
  a.act('bvm');
  assert.equal(a.goalDone('ventilation'), true);
  assert.ok(a.state().vitals.rr > 9);
  a.act('iv'); a.act('thyroid_replacement');
  assert.equal(a.goalDone('thyroid_replacement'), false);
  a.act('hydrocortisone'); a.act('thyroid_replacement');
  assert.equal(a.goalDone('thyroid_replacement'), true);
});

test('adrenal-crisis completion includes correction and repeat measurement of its low glucose', () => {
  const a = runtime(); a.startCase('med55'); a.collect('glucose');
  a.act('iv'); a.act('hydrocortisone'); a.act('fluids'); a.act('consult');
  assert.ok(a.studyObjectiveSummary().care.met < a.studyObjectiveSummary().care.total);
  a.act('dextrose');
  assert.ok(a.state().labs.glucose > 70);
  a.act('circulation','assess'); a.act('circulation','assess');
  assert.equal(a.studyObjectiveSummary().reassessment.met, false);
  a.collect('glucose');
  assert.equal(a.studyObjectiveSummary().reassessment.met, true);
});
