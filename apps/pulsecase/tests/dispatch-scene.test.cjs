const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function runtime(reduced = false, withClinicalApp = false) {
  const events = new Map(), frames = new Map(), observers = [], saved = new Map();
  let frameId = 0, clinicalCalls = 0, drawCalls = 0;
  const on = (target, name, fn) => {
    const key = target + ':' + name;
    if (!events.has(key)) events.set(key, new Set());
    events.get(key).add(fn);
  };
  const off = (target, name, fn) => {
    const key = target + ':' + name;
    events.get(key)?.delete(fn);
    if (!events.get(key)?.size) events.delete(key);
  };
  function element() {
    const attributes = new Map();
    return {
      innerHTML: '', style: {}, disabled: false, textContent: '', focus() {},
      getAttribute: name => attributes.get(name) ?? null,
      setAttribute: (name, value) => attributes.set(name, String(value)),
      replaceChildren() { this.innerHTML = ''; },
    };
  }
  function canvas(width = 600, height = 360) {
    const rect = { width, height };
    const ctx = new Proxy({}, {
      get(object, property) { return property in object ? object[property] : () => { drawCalls += 1; }; },
      set(object, property, value) { object[property] = value; return true; },
    });
    return { ...element(), isConnected: true, getContext: () => ctx, getBoundingClientRect: () => rect, rect };
  }
  const app = element(), overlay = element(), motionButton = element(), title = element(), dispatchCanvas = canvas();
  const sandbox = {
    console, Math, Date, Object, Array, Number, String, Set, Map, JSON,
    performance: { now: () => 0 }, devicePixelRatio: 1,
    localStorage: { getItem: name => saved.get(name) ?? null, setItem: (name, value) => saved.set(name, String(value)) },
    addEventListener: (name, fn) => on('window', name, fn),
    removeEventListener: (name, fn) => off('window', name, fn),
    matchMedia: () => ({ matches: reduced }),
    requestAnimationFrame(fn) { frames.set(++frameId, fn); return frameId; },
    cancelAnimationFrame(id) { frames.delete(id); },
    setTimeout() {}, clearTimeout() {}, scrollTo() {}, scrollBy() {}, scrollY: 0, innerWidth: 1024, innerHeight: 768,
    document: {
      hidden: false, visibilityState: 'visible', activeElement: null,
      body: { classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } } },
      getElementById(id) {
        if (!withClinicalApp) return null;
        if (id === 'app') return app;
        if (id === 'overlay-root') return overlay;
        if (!app.innerHTML.includes('id="dispatch-canvas"')) return null;
        return id === 'dispatch-canvas' ? dispatchCanvas : id === 'dispatch-motion-toggle' ? motionButton : id === 'dispatch-title' ? title : null;
      },
      querySelector: () => null, querySelectorAll: () => [],
      addEventListener: (name, fn) => on('document', name, fn),
      removeEventListener: (name, fn) => off('document', name, fn),
      createElement: () => canvas(),
    },
    OffscreenCanvas: class {
      constructor(width, height) { Object.assign(this, canvas(width, height)); this.width = width; this.height = height; }
    },
    ResizeObserver: class {
      constructor(fn) { this.fn = fn; this.disconnected = false; observers.push(this); }
      observe(target) { this.target = target; }
      disconnect() { this.disconnected = true; }
    },
    tick() { clinicalCalls += 1; }, advance() { clinicalCalls += 1; },
    startCase() { clinicalCalls += 1; }, respondToDispatch() { clinicalCalls += 1; },
    StudyLibrary: { isFocused: () => false, recordCompletion: () => { clinicalCalls += 1; } },
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  for (const filename of ['pixel-art.js', 'travel-scene.js', 'dispatch-scene.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', filename), 'utf8'), context, { filename });
  }
  if (withClinicalApp) {
    require('./load-cases.cjs').loadCases(context);
    for (const filename of ['game.js', 'dispatch-notes.js', 'dispatch.js']) {
      vm.runInContext(fs.readFileSync(path.join(__dirname, '..', filename), 'utf8'), context, { filename });
    }
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8') +
      '\nglobalThis.clinical={startCase,respondToDispatch,cancelDispatch,render,state:()=>g,pending:()=>pendingDispatch};',
      context, { filename: 'app.js' });
  }
  function frame(now) {
    const batch = [...frames];
    for (const [id, fn] of batch) {
      if (!frames.has(id)) continue;
      frames.delete(id); fn(now);
    }
  }
  function emit(target, name) { for (const fn of [...(events.get(target + ':' + name) || [])]) fn(); }
  return {
    api: sandbox.DispatchScene, alias: sandbox.PulseDispatchScene,
    clinical: sandbox.clinical, dispatch: sandbox.PulseDispatch,
    canvas, frame, emit, frames, events, observers, app, motionButton, saved,
    clinicalCalls: () => clinicalCalls, drawCalls: () => drawCalls,
    run: handler => vm.runInContext(handler, context),
  };
}

test('dispatch scene resizes and cleans up its only visual animation loop on remount', () => {
  const r = runtime(), first = r.canvas();
  assert.equal(r.alias, r.api, 'Both public dispatch names must reference the same scene owner');
  assert.equal(r.api.mount(first), true);
  assert.equal(r.api.inspect().speed, 96, 'Dispatch should use the faster drive preset while the reusable renderer keeps its own default');
  assert.equal(first.width, 600); assert.equal(first.height, 360);
  assert.equal(r.frames.size, 1);
  first.rect.width = 350; first.rect.height = 230;
  r.emit('window', 'resize');
  assert.equal(first.width, 350); assert.equal(first.height, 230);
  const second = r.canvas(500, 360), staleFrame = [...r.frames.values()][0];
  r.api.mount(second);
  assert.equal(r.frames.size, 1, 'remount must replace the old loop');
  assert.equal(r.observers[0].disconnected, true, 'old resize observation is removed');
  const distance = r.api.inspect().distance;
  staleFrame(4000);
  assert.equal(r.frames.size, 1);
  assert.equal(r.api.inspect().distance, distance, 'A callback from the previous mount moved the replacement scene');
  r.api.unmount();
  assert.equal(r.frames.size, 0); assert.equal(r.events.size, 0);
  assert.equal(r.api.inspect().mounted, false);
  assert.equal(r.observers[1].disconnected, true);
});

test('dispatch animation never advances clinical time or responds to a call and stops when detached', () => {
  const r = runtime(), canvas = r.canvas();
  r.api.mount(canvas);
  for (let time = 0; time < 70000; time += 100) r.frame(time);
  assert.equal(r.clinicalCalls(), 0, 'reading or looping dispatch must not run the clinical simulation or respond');
  assert.ok(r.drawCalls() > 0, 'the scene was rendered');
  canvas.isConnected = false;
  const before = r.drawCalls();
  r.frame(70016);
  assert.equal(r.frames.size, 0); assert.equal(r.events.size, 0);
  assert.equal(r.drawCalls(), before, 'detached scenes are not drawn');
});

test('reduced motion presents a complete static scene without a background animation loop', () => {
  const r = runtime(true), canvas = r.canvas();
  r.api.mount(canvas);
  assert.ok(r.drawCalls() > 0);
  assert.equal(r.frames.size, 0);
  assert.equal(r.api.inspect().reducedMotion, true);
  r.api.mount(canvas, { reducedMotion: false });
  assert.equal(r.frames.size, 1, 'an explicit presentation option can enable movement');
  r.api.setPaused(true);
  assert.equal(r.frames.size, 0);
  assert.equal(r.api.inspect().paused, true);
  assert.equal(r.clinicalCalls(), 0);
  r.api.unmount();
  assert.equal(r.frames.size, 0);
});

test('the real scenery control pauses only animation and explicit Respond alone begins patient care', () => {
  const r = runtime(false, true), a = r.clinical;
  assert.equal(r.frames.size, 1, 'The existing monitor loop is the only loop before dispatch');
  a.startCase('c5');
  const assignment = a.pending(), originalHTML = r.app.innerHTML;
  assert.equal(a.state(), null); assert.equal(r.api.inspect().mounted, true);
  assert.equal(r.frames.size, 2, 'Dispatch should add one presentation loop to the existing monitor loop');
  assert.ok(originalHTML.includes('Dispatch notes'));
  for (let time = 0; time < 70000; time += 100) r.frame(time);
  assert.equal(a.state(), null); assert.equal(a.pending(), assignment);
  assert.equal(r.saved.has('pulseCasesPlayed'), false);
  const toggleHandler = originalHTML.match(/<button\b[^>]*id="dispatch-motion-toggle"[^>]*onclick="([^"]+)"/)[1];
  assert.equal(r.run(toggleHandler), true);
  assert.equal(r.api.inspect().paused, true);
  assert.equal(r.frames.size, 1, 'Pause scenery must leave the independent monitor loop intact');
  assert.equal(r.motionButton.getAttribute('aria-pressed'), 'true');
  assert.match(r.motionButton.textContent, /Resume/i);
  assert.equal(r.app.innerHTML, originalHTML, 'Toggling scenery unnecessarily rerendered the call notes');
  const distance = r.api.inspect().distance;
  r.frame(300000); assert.equal(r.api.inspect().distance, distance);
  assert.equal(a.state(), null); assert.equal(a.pending(), assignment);
  a.render();
  assert.equal(r.api.inspect().paused, true, 'A normal app refresh discarded the user’s scenery pause');
  assert.equal(r.frames.size, 1);
  const responseHandler = r.app.innerHTML.match(/<button\b[^>]*id="dispatch-respond"[^>]*onclick="([^"]+)"/)[1];
  r.run(responseHandler);
  assert.equal(a.state().caseId, 'c5'); assert.equal(a.state().time, 0);
  assert.equal(a.state().paused, false, 'Scenery pause leaked into the clinical encounter');
  assert.equal(a.pending(), null); assert.equal(r.api.inspect().mounted, false);
  assert.equal(r.frames.size, 1);
  r.frame(300100); assert.ok(a.state().time > 0, 'The clinical clock did not start after explicit response');
  assert.equal(r.saved.has('pulseCasesPlayed'), false);
  a.startCase('c8'); assert.equal(r.api.inspect().mounted, true);
  a.cancelDispatch();
  assert.equal(a.state(), null); assert.equal(a.pending(), null);
  assert.equal(r.api.inspect().mounted, false); assert.equal(r.frames.size, 1);
  assert.equal(r.saved.has('pulseCasesPlayed'), false);
});

test('reduced motion disables only the scenery toggle while notes and response remain usable', () => {
  const r = runtime(true, true), a = r.clinical;
  a.startCase('c1');
  assert.equal(r.api.inspect().reducedMotion, true); assert.equal(r.frames.size, 1);
  assert.equal(r.motionButton.disabled, true);
  assert.equal(r.motionButton.getAttribute('aria-pressed'), 'true');
  assert.match(r.motionButton.textContent, /reduced/i);
  assert.equal(r.dispatch.toggleScenery(), false);
  assert.equal(a.state(), null); assert.equal(a.pending().caseId, 'c1');
  const respond = r.app.innerHTML.match(/<button\b[^>]*id="dispatch-respond"[^>]*>/)[0];
  assert.doesNotMatch(respond, /\bdisabled\b/);
  assert.ok(r.app.innerHTML.includes('Dispatch notes'));
  a.respondToDispatch();
  assert.equal(a.state().caseId, 'c1'); assert.equal(a.state().paused, false);
  assert.equal(r.api.inspect().mounted, false);
  assert.equal(r.frames.size, 1);
});
