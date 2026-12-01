const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function runtime(reduced = false) {
  const events = new Map(), frames = new Map(), observers = [];
  let frameId = 0, clinicalCalls = 0, drawCalls = 0;
  const ctx = new Proxy({}, {
    get(object, property) { return property in object ? object[property] : () => { drawCalls += 1; }; },
    set(object, property, value) { object[property] = value; return true; }
  });
  const sandbox = {
    window: {
      addEventListener(name, fn) { events.set(name, fn); },
      removeEventListener(name, fn) { if (events.get(name) === fn) events.delete(name); },
      matchMedia: () => ({ matches: reduced })
    },
    requestAnimationFrame(fn) { frames.set(++frameId, fn); return frameId; },
    cancelAnimationFrame(id) { frames.delete(id); },
    ResizeObserver: class {
      constructor(fn) { this.fn = fn; this.disconnected = false; observers.push(this); }
      observe() {}
      disconnect() { this.disconnected = true; }
    },
    tick() { clinicalCalls += 1; },
    advance() { clinicalCalls += 1; }
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'pixel-art.js'), 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'dispatch-scene.js'), 'utf8'), sandbox);
  function canvas(width = 600, height = 520) {
    const rect = { width, height };
    return { style: {}, isConnected: true, getContext: () => ctx, getBoundingClientRect: () => rect, getAttribute() {}, setAttribute() {}, rect };
  }
  function frame(now) { const batch = [...frames.values()]; frames.clear(); batch.forEach(fn => fn(now)); }
  return { api: sandbox.window.DispatchScene, canvas, frame, frames, events, observers, clinicalCalls: () => clinicalCalls, drawCalls: () => drawCalls };
}

test('dispatch scene resizes and cleans up its only visual animation loop on remount', () => {
  const r = runtime(), first = r.canvas();
  assert.equal(r.api.mount(first), true);
  assert.equal(first.width, 600); assert.equal(first.height, 520);
  assert.equal(r.frames.size, 1); assert.equal(r.events.size, 1);
  first.rect.width = 350; first.rect.height = 230;
  r.events.get('resize')();
  assert.equal(first.width, 350); assert.equal(first.height, 230);
  const second = r.canvas(500, 360);
  r.api.mount(second);
  assert.equal(r.frames.size, 1, 'remount must replace the old loop');
  assert.equal(r.observers[0].disconnected, true, 'old resize observation is removed');
  assert.equal(r.events.size, 1);
  r.api.unmount();
  assert.equal(r.frames.size, 0); assert.equal(r.events.size, 0);
  assert.equal(r.observers[1].disconnected, true);
});

test('dispatch animation never advances clinical time and stops when its canvas is detached', () => {
  const r = runtime(), canvas = r.canvas();
  r.api.mount(canvas);
  for (let time = 0; time < 60000; time += 100) r.frame(time);
  assert.equal(r.clinicalCalls(), 0, 'reading dispatch must not run clinical simulation');
  assert.ok(r.drawCalls() > 0, 'the scene was rendered');
  canvas.isConnected = false;
  const before = r.drawCalls();
  r.frame(60016);
  assert.equal(r.frames.size, 0); assert.equal(r.events.size, 0);
  assert.equal(r.drawCalls(), before, 'detached scenes are not drawn');
});

test('reduced motion presents a complete static scene without a background animation loop', () => {
  const r = runtime(true), canvas = r.canvas();
  r.api.mount(canvas);
  assert.ok(r.drawCalls() > 0);
  assert.equal(r.frames.size, 0);
  r.api.mount(canvas, { reducedMotion: false });
  assert.equal(r.frames.size, 1, 'an explicit presentation option can enable movement');
  r.api.unmount();
  assert.equal(r.frames.size, 0);
});
