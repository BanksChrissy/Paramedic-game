const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function runtime(reduced = false) {
  const events = new Map(), frames = new Map(), observers = [];
  let frameId = 0, clinicalCalls = 0;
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
  function canvas(width = 640, height = 360) {
    const rect = { width, height }, attributes = new Map();
    let draws = 0;
    const ctx = new Proxy({}, {
      get(object, property) { return property in object ? object[property] : () => { draws += 1; }; },
      set(object, property, value) { object[property] = value; return true; },
    });
    return {
      width: 0, height: 0, style: {}, isConnected: true, rect,
      getContext: () => ctx, getBoundingClientRect: () => rect,
      getAttribute: name => attributes.get(name) ?? null,
      setAttribute: (name, value) => attributes.set(name, String(value)),
      drawCalls: () => draws,
    };
  }
  const sandbox = {
    console, Math, Object, Array, Number, String, Set, Map,
    performance: { now: () => 0 }, devicePixelRatio: 1,
    requestAnimationFrame(fn) { frames.set(++frameId, fn); return frameId; },
    cancelAnimationFrame(id) { frames.delete(id); },
    addEventListener: (name, fn) => on('window', name, fn),
    removeEventListener: (name, fn) => off('window', name, fn),
    matchMedia: () => ({ matches: reduced }),
    document: {
      hidden: false, visibilityState: 'visible',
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
  };
  sandbox.window = sandbox;
  // This component must be usable without a clinical encounter or case bank.
  for (const name of ['g', 'CASES', 'PULSE_CASES', 'pendingDispatch']) {
    Object.defineProperty(sandbox, name, { get() { throw new Error('Travel presentation accessed clinical state: ' + name); } });
  }
  const context = vm.createContext(sandbox);
  for (const filename of ['pixel-art.js', 'travel-scene.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', filename), 'utf8'), context, { filename });
  }
  function frame(now) {
    const batch = [...frames];
    for (const [id, fn] of batch) {
      if (!frames.has(id)) continue;
      frames.delete(id); fn(now);
    }
  }
  function emit(target, name) { for (const fn of [...(events.get(target + ':' + name) || [])]) fn(); }
  function visibility(hidden) {
    sandbox.document.hidden = hidden;
    sandbox.document.visibilityState = hidden ? 'hidden' : 'visible';
    emit('document', 'visibilitychange');
  }
  return { api: sandbox.PulseTravelScene, canvas, frame, emit, visibility, frames, events, observers, clinicalCalls: () => clinicalCalls };
}

const near = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-8, (message || 'Unexpected value') + ': ' + actual + ' !== ' + expected);
const plain = value => JSON.parse(JSON.stringify(value));

test('travel instances render, resize and destroy all owned scheduling resources', () => {
  const r = runtime(), canvas = r.canvas();
  const scene = r.api.create(canvas, { label: 'Reusable travel preview' });
  assert.ok(scene);
  assert.equal(scene.inspect().mounted, true);
  assert.equal(canvas.width, 640); assert.equal(canvas.height, 360);
  assert.ok(canvas.drawCalls() > 0, 'The initial scene must render before the first animation frame');
  assert.equal(canvas.getAttribute('aria-label'), 'Reusable travel preview');
  assert.equal(r.frames.size, 1);
  for (let n = 0; n < 5; n++) {
    scene.updateOptions({ speed: 30 + n });
    scene.setPaused(false);
    assert.equal(r.frames.size, 1, 'Updating a running scene scheduled a duplicate loop');
  }
  canvas.rect.width = 480; canvas.rect.height = 270;
  r.emit('window', 'resize');
  for (const observer of r.observers.filter(item => !item.disconnected)) observer.fn();
  assert.equal(canvas.width, 480); assert.equal(canvas.height, 270);
  assert.equal(scene.inspect().width, 480); assert.equal(scene.inspect().height, 270);
  const pendingFrame = [...r.frames.values()][0];
  scene.destroy(); scene.destroy();
  assert.equal(scene.inspect().mounted, false);
  assert.equal(r.frames.size, 0); assert.equal(r.events.size, 0);
  assert.ok(r.observers.every(observer => observer.disconnected));
  const draws = canvas.drawCalls();
  pendingFrame(5000);
  assert.equal(canvas.drawCalls(), draws, 'An already-delivered callback drew after destruction');
  assert.equal(r.frames.size, 0, 'A stale callback restarted the destroyed scene');
});

test('invalid canvases fail cleanly and a detached canvas cannot keep animating', () => {
  const r = runtime();
  assert.equal(r.api.create(null), null);
  assert.equal(r.api.create({ getContext: () => null }), null);
  assert.equal(r.frames.size, 0); assert.equal(r.events.size, 0);
  const canvas = r.canvas(), scene = r.api.create(canvas);
  r.frame(0); r.frame(100);
  const before = canvas.drawCalls();
  canvas.isConnected = false; r.frame(200);
  assert.equal(scene.inspect().mounted, false);
  assert.equal(r.frames.size, 0); assert.equal(r.events.size, 0);
  assert.equal(canvas.drawCalls(), before);
});

test('reduced motion and zero speed render static scenes without scheduling animation', () => {
  const r = runtime(true), canvas = r.canvas();
  const scene = r.api.create(canvas);
  assert.equal(scene.inspect().reducedMotion, true);
  assert.equal(scene.inspect().running, false);
  assert.ok(canvas.drawCalls() > 0); assert.equal(r.frames.size, 0);
  scene.updateOptions({ reducedMotion: false });
  assert.equal(r.frames.size, 1);
  r.frame(0); r.frame(100);
  assert.ok(scene.inspect().distance > 0);
  scene.updateOptions({ speed: 0 });
  const distance = scene.inspect().distance;
  assert.equal(r.frames.size, 0); assert.equal(scene.inspect().running, false);
  r.frame(10000); assert.equal(scene.inspect().distance, distance);
  scene.destroy();
  const explicit = r.api.create(r.canvas(), { reducedMotion: false, paused: true });
  assert.equal(explicit.inspect().paused, true); assert.equal(r.frames.size, 0);
  explicit.setPaused(false); assert.equal(r.frames.size, 1);
  explicit.destroy(); assert.equal(r.frames.size, 0);
});

test('manual pause and background visibility stop movement without a resume time jump', () => {
  const r = runtime(), scene = r.api.create(r.canvas(), { speed: 40 });
  r.frame(0); r.frame(100); near(scene.inspect().distance, 4);
  scene.setPaused(true);
  const paused = scene.inspect();
  assert.equal(paused.paused, true); assert.equal(paused.running, false); assert.equal(r.frames.size, 0);
  r.frame(100000); near(scene.inspect().distance, paused.distance);
  scene.setPaused(false); assert.equal(r.frames.size, 1);
  r.frame(200000); near(scene.inspect().distance, paused.distance, 'Resuming included the paused wall-clock interval');
  r.frame(200100); near(scene.inspect().distance, paused.distance + 4);
  r.visibility(true);
  const hidden = scene.inspect();
  assert.equal(hidden.hidden, true); assert.equal(hidden.paused, false); assert.equal(r.frames.size, 0);
  r.visibility(false); assert.equal(r.frames.size, 1);
  r.frame(400000); near(scene.inspect().distance, hidden.distance);
  r.frame(400100); near(scene.inspect().distance, hidden.distance + 4);
  scene.setPaused(true); r.visibility(true); r.visibility(false);
  assert.equal(r.frames.size, 0, 'Returning to the tab overrode a manual pause');
  assert.equal(scene.inspect().paused, true);
  assert.equal(r.clinicalCalls(), 0);
  scene.destroy();
});

test('parallax layers repeat at the distance boundary without losing their scrolling phase', () => {
  const r = runtime(), scene = r.api.create(r.canvas(), { speed: 40 });
  r.frame(0);
  const start = scene.inspect();
  assert.equal(start.loop, 1920);
  assert.equal(start.nativeWidth, 320); assert.equal(start.nativeHeight, 180);
  r.frame(100); const first = scene.inspect();
  const periods = { clouds: 240, hills: 480, buildings: 480, road: 64, foreground: 192 };
  for (let n = 2; n < 480; n++) r.frame(n * 100);
  const beforeWrap = scene.inspect(); near(beforeWrap.distance, 1916);
  r.frame(48000); const wrapped = scene.inspect(); near(wrapped.distance, 0);
  for (const [layer, period] of Object.entries(periods)) {
    near(wrapped.offsets[layer], start.offsets[layer], layer + ' did not return to its original phase');
    const boundaryStep = ((wrapped.offsets[layer] - beforeWrap.offsets[layer]) % period + period) % period;
    near(boundaryStep, first.offsets[layer] - start.offsets[layer], layer + ' jumped at the loop boundary');
  }
  r.frame(48100);
  assert.deepEqual(plain(scene.inspect().offsets), plain(first.offsets), 'The next loop followed a different scenery sequence');
  assert.equal(r.frames.size, 1);
  assert.equal(r.clinicalCalls(), 0, 'A completed visual loop triggered a clinical action');
  scene.destroy();
});

test('reusable instances keep speed, direction, callbacks and lifecycle independent', () => {
  const r = runtime(), firstCanvas = r.canvas(), secondCanvas = r.canvas(480, 270);
  const firstStates = [], secondStates = [], vehicleCalls = [];
  const shared = { speed: 40, theme: 'suburban', direction: 'right' };
  const firstOptions = { ...shared, onStateChange: state => firstStates.push(state), drawVehicle: (ctx, x, y, options) => vehicleCalls.push({ x, y, options }) };
  const secondOptions = { ...shared, direction: 'left', theme: 'open-road', onStateChange: state => secondStates.push(state) };
  const first = r.api.create(firstCanvas, firstOptions);
  const second = r.api.create(secondCanvas, secondOptions);
  assert.equal(r.frames.size, 2);
  r.frame(0); for (let n = 1; n <= 10; n++) r.frame(n * 100);
  near(first.inspect().distance, 40); near(second.inspect().distance, 40);
  near(first.inspect().offsets.road, 40); near(second.inspect().offsets.road, 24);
  assert.equal(first.inspect().theme, 'suburban'); assert.equal(second.inspect().theme, 'open-road');
  assert.ok(vehicleCalls.length > 0, 'A replacement vehicle renderer was not used');
  assert.ok(vehicleCalls.every(call => Number.isFinite(call.x) && Number.isFinite(call.y)));
  first.setPaused(true); const frozen = first.inspect().distance;
  assert.equal(r.frames.size, 1); assert.equal(second.inspect().running, true);
  r.frame(1100); near(first.inspect().distance, frozen); near(second.inspect().distance, 44);
  const secondStateCount = secondStates.length;
  first.updateOptions({ speed: 80, theme: 'open-road', direction: 'left' });
  assert.equal(first.inspect().speed, 80); assert.equal(second.inspect().speed, 40);
  assert.equal(secondStates.length, secondStateCount, 'Updating one scene notified the other scene');
  assert.equal(firstOptions.speed, 40, 'The component mutated its caller’s configuration');
  assert.equal(secondOptions.direction, 'left');
  first.destroy(); assert.equal(r.frames.size, 1);
  assert.equal(second.inspect().mounted, true);
  r.frame(1200); assert.ok(second.inspect().distance > 44);
  assert.ok(firstStates.some(state => state.paused), 'State changes were not reported to the component consumer');
  second.destroy(); assert.equal(r.frames.size, 0); assert.equal(r.events.size, 0);
  assert.ok(r.observers.every(observer => observer.disconnected));
});

test('a delayed animation frame advances by the bounded visual interval instead of catching up', () => {
  const r = runtime(), scene = r.api.create(r.canvas(), { speed: 40 });
  r.frame(0); r.frame(60000);
  near(scene.inspect().distance, 4);
  near(scene.inspect().elapsed, .1);
  assert.equal(r.clinicalCalls(), 0);
  scene.destroy();
});
