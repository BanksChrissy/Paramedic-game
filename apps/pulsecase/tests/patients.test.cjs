const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
function runtime() {
  const context = vm.createContext({ window: {} });
  for (const file of ['patient-model.js', 'patient-art.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
  return { context, model: context.window.PulsePatientModel, art: context.window.PulsePatientArt };
}
const plain = value => JSON.parse(JSON.stringify(value));
function pixels(art, view, options) { const result = []; const ctx = { fillStyle: '', fillRect(x, y, w, h) { result.push([x, y, w, h, this.fillStyle]); } }; const b = art.bounds[view]; art[view === 'portrait' ? 'drawPortrait' : 'drawWorld'](ctx, b.anchorX, b.anchorY, options); return result; }

test('patient templates cover age boundaries and do not mistake pregnancy weeks for patient age', () => {
  const { model } = runtime();
  for (const [patient, band] of [['6-hour-old newborn, 2.6 kg', 'neonate'], ['12-day-old infant born at 35 weeks, 2.4 kg', 'neonate'], ['Term newborn, 1 minute after birth', 'neonate'], ['28-day-old infant', 'infant'], ['4-month-old infant', 'infant'], ['12-month-old child', 'toddler'], ['20-month-old child', 'toddler'], ['5-year-old child', 'child'], ['12-year-old child', 'adolescent'], ['18-year-old woman', 'adult'], ['65-year-old man', 'older-adult'], ['26-year-old woman, 34 weeks pregnant', 'adult']]) {
    assert.equal(model.resolve({ patient }).ageBand, band, patient);
  }
  assert.equal(model.resolve({ patient: 'Pregnant patient, 28 weeks', ageGroup: 'adult' }).ageYears, null);
  assert.equal(model.resolve({ ageYears: 0 }).ageBand, 'neonate');
  assert.equal(model.resolve({ ageYears: 64.9 }).ageBand, 'adult');
});

test('explicit demographics and appearance override descriptors without guessing unspecified sex', () => {
  const { model } = runtime();
  assert.equal(model.resolve({ patient: '68-year-old woman' }).sex, 'female');
  assert.equal(model.resolve({ patient: '3-year-old boy' }).sex, 'male');
  assert.equal(model.resolve({ patient: '28-year-old adult', dx: 'Ectopic pregnancy', ageGroup: 'obstetric' }).sex, 'unspecified');
  const profile = model.resolve({ patient: '68-year-old woman', demographics: { ageYears: 16, sex: 'male' }, appearance: { skinTone: 'deep', hair: 'bald' } });
  assert.equal(profile.ageBand, 'adolescent'); assert.equal(profile.sex, 'male'); assert.equal(profile.skinTone, 'deep'); assert.equal(profile.hair, 'bald');
  assert.equal(model.resolve({ patient: '68-year-old woman', demographics: { sex: 'unspecified' } }).sex, 'unspecified');
  assert.equal(model.catalog.length, 21);
  assert.equal(new Set(model.catalog.map(p => p.templateId)).size, 21);
  assert.ok(Object.isFrozen(model.catalog));
});

test('appearance parsing does not use accompanying people or malformed explicit ages', () => {
  const { model } = runtime();
  for (const value of [false, true, [], {}, '   ']) {
    const profile = model.resolve({ demographics: { ageYears: value }, patient: '68-year-old woman' });
    assert.equal(profile.ageYears, 68, 'Invalid explicit age must fall back to the patient descriptor');
    assert.equal(profile.ageBand, 'older-adult');
  }
  for (const patient of ['Adult patient with a 3-day-old newborn', 'Parent, accompanied by a 3-year-old boy', 'Adult patient, 32 weeks pregnant']) {
    const profile = model.resolve({ patient });
    assert.equal(profile.ageYears, null, patient);
    assert.equal(profile.ageBand, 'adult', patient);
    assert.equal(profile.sex, 'unspecified', patient);
  }
  assert.equal(model.resolve({ patient: '30-year-old adult, accompanied by a woman' }).sex, 'unspecified');
  assert.equal(model.resolve({ patient: '30-year-old adult rescued by a man' }).sex, 'unspecified');
  assert.equal(model.resolve({ patient: '30-year-old transgender woman' }).sex, 'female');
  assert.equal(model.resolve({ patient: '30-year-old transgender man' }).sex, 'male');
  assert.equal(model.resolve({ patient: '30-year-old nonbinary adult' }).sex, 'unspecified');
});

test('all authored encounters get a stable age and sex template without using pathology', () => {
  const { model, context } = runtime(), cases = require('./load-cases.cjs').loadCases(context);
  assert.equal(cases.length, 226);
  for (const c of cases) {
    const before = JSON.stringify(c), first = model.resolve(c), publicOnly = model.resolve({ id: c.id, patient: c.patient, ageGroup: c.ageGroup });
    assert.ok(first.ageYears !== null, c.id + ': patient age was not parsed');
    assert.ok(model.catalog.some(p => p.templateId === first.templateId), c.id + ': missing template');
    assert.deepEqual(plain(first), plain(publicOnly), c.id + ': hidden clinical content altered appearance');
    assert.deepEqual(plain(first), plain(model.resolve(c)), c.id + ': appearance changed on repeat');
    assert.equal(JSON.stringify(c), before, c.id + ': resolving appearance mutated the case');
  }
  assert.equal(model.resolve(cases.find(c => c.id === 'sp14')).ageBand, 'infant');
  assert.equal(model.resolve(cases.find(c => c.id === 'sp22')).ageBand, 'neonate');
  assert.equal(model.resolve(cases.find(c => c.id === 'sp57')).ageBand, 'adolescent');
  assert.equal(model.resolve(cases.find(c => c.id === 'c1')).templateId, 'older-adult-female');
});

test('all patient poses and equipment fit their common portrait and room cells on the integer pixel grid', () => {
  const { model, art } = runtime();
  for (const profile of model.catalog) for (const pose of art.poses) for (const view of ['portrait', 'world']) {
    const b = art.bounds[view];
    for (const frame of [0, 2, 8, 37]) {
      const commands = pixels(art, view, { ...profile, pose, frame, breathing: 'labored', devices: { oxygenMask: true, iv: true, ecg: true } });
      assert.ok(commands.length > 30);
      for (const [x, y, w, h, color] of commands) {
        assert.ok([x, y, w, h].every(Number.isInteger), profile.templateId + ': fractional pixels');
        assert.ok(w > 0 && h > 0 && x >= 0 && y >= 0 && x + w <= b.width && y + h <= b.height, `${profile.templateId} ${pose} ${view}: pixel outside cell ${[x, y, w, h]}`);
        assert.match(color, /^#[0-9a-f]{6}$/i);
      }
      const rig = art.describe({ ...profile, pose, frame });
      for (const point of Object.values(rig.landmarks)) assert.ok(point.x >= 0 && point.x < 128 && point.y >= 0 && point.y < 144);
    }
  }
});

test('shared breathing, expressions, poses, tones and equipment alter pixels while retaining fixed export anchors', () => {
  const { art } = runtime(), base = { ageBand: 'adult', sex: 'female', skinTone: 'medium', breathing: 'normal', frame: 0 };
  const original = pixels(art, 'portrait', base);
  for (const change of [{ frame: 8 }, { frame: 37 }, { pose: 'supine' }, { pose: 'seated' }, { expression: 'pain' }, { skinTone: 'deep' }, { skinState: 'pale' }, { devices: { nasalCannula: true } }, { devices: { oxygenMask: true } }, { devices: { iv: true } }, { devices: { ecg: true } }]) {
    assert.notDeepEqual(pixels(art, 'portrait', { ...base, ...change }), original, JSON.stringify(change) + ': layer did not change artwork');
    assert.deepEqual(plain(art.describe({ ...base, ...change }).bounds), plain(art.bounds.portrait));
  }
  assert.deepEqual(pixels(art, 'portrait', { ...base, breathing: 'none', expression: 'unresponsive', frame: 0 }), pixels(art, 'portrait', { ...base, breathing: 'none', expression: 'unresponsive', frame: 8 }), 'No-breathing state animated the chest');
  assert.deepEqual(pixels(art, 'portrait', base), original, 'A different render mutated the shared template');
});

test('fixed bedside clinicians share a stable cell and animate work without moving their anchor', () => {
  const { art } = runtime(), b = art.bounds.clinician;
  const draw = options => {
    const result = [], ctx = { fillStyle: '', fillRect(x, y, w, h) { result.push([x, y, w, h, this.fillStyle]); } };
    assert.equal(art.drawClinician(ctx, b.anchorX, b.anchorY, options), true);
    return result;
  };
  assert.deepEqual(plain(b), { width: 48, height: 100, anchorX: 24, anchorY: 100 });
  const uniforms = new Set();
  for (const role of ['assessment', 'airway', 'treatment']) {
    const idle = draw({ role, frame: 0 });
    uniforms.add(JSON.stringify(idle));
    assert.notDeepEqual(draw({ role, working: true, frame: 0 }), idle, role + ': task has no visual work state');
    assert.notDeepEqual(draw({ role, working: true, frame: 2 }), draw({ role, working: true, frame: 0 }), role + ': work animation is static');
    assert.notDeepEqual(draw({ role, frame: 37 }), idle, role + ': blink is static');
    for (const skinTone of ['light', 'medium', 'deep']) for (const working of [false, true]) for (const frame of [0, 2, 37]) {
      for (const [x, y, w, h, color] of draw({ role, skinTone, working, frame })) {
        assert.ok([x, y, w, h].every(Number.isInteger), role + ': fractional pixels');
        assert.ok(w > 0 && h > 0 && x >= 0 && y >= 0 && x + w <= b.width && y + h <= b.height, role + ': artwork escapes its fixed cell');
        assert.match(color, /^#[0-9a-f]{6}$/i);
      }
    }
    assert.deepEqual(draw({ role, frame: 0 }), idle, role + ': a work state changed the idle template');
  }
  assert.equal(uniforms.size, 3, 'Providers must remain visually distinct by role');
  assert.equal(art.drawClinician(null, 0, 0), false);
});
