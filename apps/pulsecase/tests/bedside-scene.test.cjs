const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appDir = path.resolve(__dirname, '..');
const plain = value => JSON.parse(JSON.stringify(value));

// Real pixel renderers, bounded animation frames, and browser input events are
// exercised without allowing the presentation to reach the clinical engine.
function runtime(reduced = false) {
  const events = new Map(), frames = new Map(), observers = [], patientDraws = [], clinicianDraws = [];
  let frameId = 0, canvasId = 0, draws = 0;
  const target = name => ({
    addEventListener(type, handler) {
      const key = name + ':' + type;
      if (!events.has(key)) events.set(key, new Set());
      events.get(key).add(handler);
    },
    removeEventListener(type, handler) {
      const key = name + ':' + type;
      events.get(key)?.delete(handler);
      if (!events.get(key)?.size) events.delete(key);
    },
  });
  function canvas(width = 900, height = 560, left = 23, top = 41) {
    const id = 'canvas' + ++canvasId, attributes = new Map();
    const rect = { width, height, left, top };
    const ctx = new Proxy({ measureText: text => ({ width: String(text).length * 6 }) }, {
      get(object, key) { return key in object ? object[key] : () => { draws += 1; }; },
      set(object, key, value) { object[key] = value; return true; },
    });
    return { ...target(id), id, rect, width: 0, height: 0, style: {}, isConnected: true,
      getContext: () => ctx, getBoundingClientRect: () => rect,
      getAttribute: key => attributes.get(key) ?? null,
      setAttribute: (key, value) => attributes.set(key, String(value)),
      hasAttribute: key => attributes.has(key), focus() {}, setPointerCapture() {}, releasePointerCapture() {},
    };
  }
  const media = { ...target('media'), matches: reduced };
  const sandbox = { console, Math, Number, String, Object, Array, Set, Map, JSON,
    ...target('window'), devicePixelRatio: 1, performance: { now: () => 0 },
    matchMedia: () => media,
    requestAnimationFrame(handler) { frames.set(++frameId, handler); return frameId; },
    cancelAnimationFrame(id) { frames.delete(id); },
    document: { ...target('document'), hidden: false, visibilityState: 'visible',
      querySelector: () => null, activeElement: null, createElement: () => canvas(),
    },
    OffscreenCanvas: class {
      constructor(width, height) { Object.assign(this, canvas(width, height, 0, 0)); this.width = width; this.height = height; }
    },
    ResizeObserver: class {
      constructor(handler) { this.handler = handler; this.disconnected = false; observers.push(this); }
      observe(value) { this.target = value; }
      disconnect() { this.disconnected = true; }
    },
  };
  sandbox.window = sandbox;
  for (const name of ['g', 'CASES', 'PULSE_CASES', 'pendingDispatch', 'advance', 'queueCommand', 'respondToDispatch']) {
    Object.defineProperty(sandbox, name, { get() { throw new Error('Bedside presentation accessed clinical state: ' + name); } });
  }
  const context = vm.createContext(sandbox);
  for (const filename of ['pixel-art.js', 'patient-model.js', 'patient-art.js']) {
    vm.runInContext(fs.readFileSync(path.join(appDir, filename), 'utf8'), context, { filename });
  }
  const originalArt = sandbox.PulsePatientArt;
  sandbox.PulsePatientArt = { ...originalArt, drawClinician(ctx, x, y, options) {
    clinicianDraws.push({ x, y, options: plain(options) });
    return originalArt.drawClinician(ctx, x, y, options);
  }, drawPortrait(ctx, x, y, options) {
    patientDraws.push({ x, y, options: plain(options) });
    return originalArt.drawPortrait(ctx, x, y, options);
  } };
  vm.runInContext(fs.readFileSync(path.join(appDir, 'bedside-scene.js'), 'utf8'), context, { filename: 'bedside-scene.js' });
  const emit = (name, type, event = {}) => { for (const handler of [...(events.get(name + ':' + type) || [])]) handler(event); };
  function frame(now) {
    for (const [id, handler] of [...frames]) {
      if (!frames.has(id)) continue;
      frames.delete(id); handler(now);
    }
  }
  function tap(canvas, point) {
    const view = sandbox.PulseBedside.inspect().view;
    const event = { button: 0, pointerId: 1, pointerType: 'touch',
      clientX: canvas.rect.left + view.ox + point.x * view.scale,
      clientY: canvas.rect.top + view.oy + point.y * view.scale,
      preventDefault() {},
    };
    emit(canvas.id, 'pointerdown', event); emit(canvas.id, 'pointerup', event); emit(canvas.id, 'click', event);
  }
  function visibility(hidden) {
    sandbox.document.hidden = hidden;
    sandbox.document.visibilityState = hidden ? 'hidden' : 'visible';
    emit('document', 'visibilitychange');
  }
  return { api: sandbox.PulseBedside, catalog: sandbox.PulsePatientModel.catalog,
    canvas, frame, tap, emit, visibility, events, frames, observers, patientDraws, clinicianDraws,
    draws: () => draws, setReduced(value) { media.matches = value; emit('media', 'change', { matches: value }); },
  };
}

const center = hit => ({ x: hit.x + hit.w / 2, y: hit.y + hit.h / 2 });
const hitFor = (r, id) => r.api.inspect().hits.find(hit => hit.id === id);

test('fixed bedside targets open the selected patient or clinician immediately, including after a portrait resize', () => {
  const r = runtime(), canvas = r.canvas(), calls = [];
  r.api.mount(canvas, { onInteract: id => calls.push(id) });
  assert.equal(r.api.inspect().mounted, true);
  for (const dimensions of [[900, 560], [390, 700], [1024, 520]]) {
    [canvas.rect.width, canvas.rect.height] = dimensions;
    r.emit('window', 'resize');
    for (const observer of r.observers.filter(value => !value.disconnected)) observer.handler();
    for (const id of ['assessment', 'airway', 'treatment', 'patient']) {
      const hit = hitFor(r, id);
      assert.ok(hit && hit.w > 0 && hit.h > 0, id + ' has a visible touch target');
      const before = calls.length;
      r.tap(canvas, center(hit));
      assert.equal(calls.length, before + 1, id + ' fires once immediately, without walking');
      assert.equal(calls.at(-1), id, id + ' retains its target after resize');
    }
  }
  const before = calls.length;
  r.tap(canvas, { x: -20, y: -20 }); r.frame(0); r.frame(100);
  assert.equal(calls.length, before, 'empty scenery and later frames do not start a task');
  assert.equal(typeof r.api.moveDirection, 'undefined');
  assert.equal(typeof r.api.interactNearest, 'undefined');
  assert.equal('player' in r.api.inspect(), false);
  assert.equal('path' in r.api.inspect(), false);
});

test('a clinician takes priority wherever their rendered target overlaps the patient', () => {
  const r = runtime(), canvas = r.canvas(), calls = [];
  r.api.mount(canvas, { onInteract: id => calls.push(id) });
  const patient = hitFor(r, 'patient');
  for (const id of ['assessment', 'airway', 'treatment']) {
    const role = hitFor(r, id);
    const left = Math.max(patient.x, role.x), right = Math.min(patient.x + patient.w, role.x + role.w);
    const top = Math.max(patient.y, role.y), bottom = Math.min(patient.y + patient.h, role.y + role.h);
    if (right > left && bottom > top) {
      r.tap(canvas, { x: (left + right) / 2, y: (top + bottom) / 2 });
      assert.equal(calls.at(-1), id, 'patient bounds must not swallow a clinician tap');
    }
  }
});

test('patient templates, equipment and independently working clinicians update without moving the team or remounting', () => {
  const r = runtime(), canvas = r.canvas();
  const original = Object.freeze({ ageBand: 'adult', sex: 'female', skinTone: 'medium' });
  r.api.mount(canvas, { patientAppearance: original, teamTaskRoles: ['assessment', 'airway'] });
  assert.deepEqual(r.clinicianDraws.map(draw => draw.options.role).sort(), ['airway', 'assessment', 'treatment'], 'all three fixed clinicians are actually rendered');
  const fixed = plain(r.api.inspect().team.map(({ role, x, y }) => ({ role, x, y })));
  const observers = r.observers.length, listeners = r.events.size;
  assert.deepEqual(Array.from(r.api.inspect().team.filter(member => member.working), member => member.role).sort(), ['airway', 'assessment']);
  for (const profile of r.catalog) {
    for (const pose of ['reclined', 'supine', 'seated']) {
      const visual = { pose, breathing: pose === 'supine' ? 'none' : 'normal', expression: pose === 'supine' ? 'unresponsive' : 'neutral', devices: { oxygenMask: true, iv: true, ecg: true } };
      r.api.updateOptions({ patientAppearance: profile, patientVisual: visual, teamTaskRoles: ['treatment'] });
      const last = r.patientDraws.at(-1);
      assert.equal(last.options.ageBand, profile.ageBand);
      assert.equal(last.options.sex, profile.sex);
      assert.equal(last.options.pose, pose);
      assert.equal(last.options.breathing, visual.breathing);
      assert.equal(last.options.devices.oxygenMask, true);
    }
  }
  r.frame(0); r.frame(100);
  assert.deepEqual(plain(r.api.inspect().team.map(({ role, x, y }) => ({ role, x, y }))), fixed);
  assert.deepEqual(Array.from(r.api.inspect().team.filter(member => member.working), member => member.role), ['treatment']);
  assert.equal(r.observers.length, observers, 'visual updates do not replace the canvas owner');
  assert.equal(r.events.size, listeners);
  assert.equal(r.frames.size, 1, 'visual updates must not duplicate the animation loop');
  assert.deepEqual(original, { ageBand: 'adult', sex: 'female', skinTone: 'medium' });
});

test('explicit pause blocks interaction and motion, while reduced motion leaves direct selection usable', () => {
  const r = runtime(), canvas = r.canvas(), calls = [];
  r.api.mount(canvas, { onInteract: id => calls.push(id) });
  r.frame(0); r.frame(100);
  r.api.updateOptions({ paused: true });
  assert.equal(r.frames.size, 0);
  const pausedDraws = r.draws();
  r.tap(canvas, center(hitFor(r, 'assessment'))); r.frame(100000);
  assert.deepEqual(calls, []); assert.equal(r.draws(), pausedDraws);
  r.api.updateOptions({ paused: false });
  assert.equal(r.frames.size, 1);
  r.setReduced(true);
  assert.equal(r.frames.size, 0);
  r.tap(canvas, center(hitFor(r, 'assessment')));
  assert.deepEqual(calls, ['assessment'], 'motion preference does not disable clinical selection');
  r.setReduced(false); assert.equal(r.frames.size, 1);
});

test('reduced motion and hidden documents render safely without background animation', () => {
  const reduced = runtime(true), first = reduced.canvas();
  reduced.api.mount(first, {});
  assert.ok(reduced.draws() > 0); assert.equal(reduced.frames.size, 0);
  reduced.api.unmount(); assert.equal(reduced.events.size, 0);
  const r = runtime(), canvas = r.canvas();
  r.api.mount(canvas, {}); r.frame(0); r.frame(100);
  r.visibility(true); assert.equal(r.frames.size, 0);
  const hiddenDraws = r.draws(); r.frame(900000);
  assert.equal(r.draws(), hiddenDraws);
  r.visibility(false); assert.equal(r.frames.size, 1);
  r.frame(900000);
  assert.equal(r.frames.size, 1, 'resuming retains only one scene loop');
});

test('remount, detachment and repeated cleanup release owned listeners and animation callbacks', () => {
  const r = runtime(), first = r.canvas(), second = r.canvas();
  r.api.mount(first, {});
  const stale = [...r.frames.values()][0], initialListeners = r.events.size;
  r.api.mount(second, {});
  assert.equal(r.frames.size, 1); assert.equal(r.events.size, initialListeners);
  assert.ok(![...r.events.keys()].some(key => key.startsWith(first.id + ':')));
  assert.equal(r.observers[0].disconnected, true);
  const before = r.draws(); stale(1000);
  assert.equal(r.draws(), before, 'a stale scene callback must not draw into the replacement');
  assert.equal(r.frames.size, 1, 'a stale callback must not spawn another loop');
  second.isConnected = false; r.frame(2000);
  assert.equal(r.api.inspect().mounted, false);
  assert.equal(r.frames.size, 0); assert.equal(r.events.size, 0);
  assert.ok(r.observers.every(observer => observer.disconnected));
  r.api.unmount(); r.api.unmount();
  assert.equal(r.frames.size, 0); assert.equal(r.events.size, 0);
  assert.doesNotThrow(() => r.api.mount(null));
  assert.equal(r.api.inspect().mounted, false);
});

function clinicalRuntime() {
  const saved = new Map(), overlay = { innerHTML: '', replaceChildren() { this.innerHTML = ''; } };
  const sandbox = { console, Math, Date, Number, String, Object, Array, Set, Map, JSON,
    performance: { now: () => 0 },
    localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, String(value)) },
    requestAnimationFrame() {}, cancelAnimationFrame() {}, setTimeout() {}, clearTimeout() {},
    scrollTo() {}, scrollBy() {}, scrollY: 0, innerWidth: 1024, innerHeight: 768,
    addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }),
    document: { activeElement: null, getElementById: id => id === 'overlay-root' ? overlay : null,
      querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {},
      body: { classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } } },
    },
    StudyLibrary: { isFocused: () => false, recordCompletion() {} },
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  require('./load-cases.cjs').loadCases(context);
  for (const filename of ['pixel-art.js', 'patient-model.js', 'patient-art.js', 'game.js']) {
    vm.runInContext(fs.readFileSync(path.join(appDir, filename), 'utf8'), context, { filename });
  }
  vm.runInContext(fs.readFileSync(path.join(appDir, 'app.js'), 'utf8') +
    '\nglobalThis.api={beginScenario,mainCase,state:()=>g};', context, { filename: 'app.js' });
  return { ...sandbox.api, game: sandbox.PulseGame };
}

test('patient care opens on the bedside view with direct clinician controls and no navigation UI', () => {
  const r = clinicalRuntime();
  r.beginScenario('c1');
  const markup = r.mainCase();
  assert.match(markup, /id="bedside-canvas"/, 'bedside artwork is present in the default encounter');
  assert.equal(r.game.inspect().panel, null, 'the bedside is the default view, not a drawer that must be opened');
  assert.doesNotMatch(markup, /game-dpad|Movement controls|Move (up|down|left|right)|WASD|arrow keys|Tap the floor|Tap to walk|world-interact|id="world-canvas"/i);
  for (const role of ['assessment', 'airway', 'treatment']) {
    assert.ok(markup.includes("PulseGame.openClinician('" + role + "')"), role + ' has a direct accessible action');
    r.game.openClinician(role);
    assert.equal(r.game.inspect().panel, 'clinician');
    assert.equal(r.game.inspect().clinician, role);
    r.game.close();
  }
  r.game.visit('patient');
  assert.equal(r.game.inspect().panel, 'clinical');
  assert.equal(r.game.inspect().tab, 'exam');
  assert.equal(r.state().time, 0, 'opening bedside tools must not run clinical time');
  assert.equal(r.state().queue.length, 0, 'navigation alone must not enqueue care');
  r.game.open('help');
  assert.doesNotMatch(r.mainCase(), /game-dpad|Movement controls|WASD|arrow keys|Tap the floor|Tap to walk|clock and movement/i);
});
