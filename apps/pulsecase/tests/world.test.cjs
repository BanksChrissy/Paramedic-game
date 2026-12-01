const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
function world() {
  const sandbox = { window: {}, console };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'pixel-art.js'), 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'world.js'), 'utf8'), sandbox);
  return sandbox.window.PulseWorld;
}
test('every standard patient-room station has a collision-free route from entry and every other station', () => {
  const w = world().__test;
  const destinations = [{ id: 'entry', approach: { x: 6, y: 8 } }, ...w.stations];
  for (const from of destinations) for (const to of destinations) {
    assert.ok(w.walkable(to.approach.x, to.approach.y), to.id + ' approach is walkable');
    if (from.id === to.id) continue;
    const route = w.pathfind(from.approach, to.approach);
    assert.ok(route.length, from.id + ' reaches ' + to.id);
    let prior = { x: from.approach.x + .5, y: from.approach.y + .5 };
    for (const p of route) {
      assert.ok(w.clearPoint(p.x, p.y), 'route stays out of furniture');
      assert.equal(Math.abs(p.x - prior.x) + Math.abs(p.y - prior.y), 1, 'route cannot cut a blocked corner');
      prior = p;
    }
    assert.equal(prior.x, to.approach.x + .5);
    assert.equal(prior.y, to.approach.y + .5);
  }
});
test('screen projection round-trips so touch destinations match the floor', () => {
  const w = world().__test;
  for (const x of [0, .5, 6.5, 13.9]) for (const y of [0, .5, 4.2, 9.9]) {
    const p = w.point(x, y), back = w.unproject(p.x, p.y);
    assert.ok(Math.abs(back.x - x) < 1e-9);
    assert.ok(Math.abs(back.y - y) < 1e-9);
  }
});
test('blocked taps select a nearby walkable tile without allowing floor escape', () => {
  const w = world().__test;
  for (const p of [{ x: 2, y: 2 }, { x: 7, y: 5 }, { x: 100, y: -20 }]) {
    const target = w.closestWalkable(p);
    assert.ok(target && w.walkable(target.x, target.y));
    assert.ok(target.x >= 0 && target.x < w.COLS && target.y >= 0 && target.y < w.ROWS);
  }
  assert.equal(w.clearPoint(-.1, 4), false);
  assert.equal(w.clearPoint(14, 4), false);
  assert.equal(w.clearPoint(3.5, 2.5), false, 'chart workstation occupies its authored position');
  assert.equal(w.clearPoint(1.5, 1.5), true, 'the former vehicle footprint is now clear floor');
  assert.ok(w.stations.some(station => station.id === 'team'));
  assert.ok(!w.stations.some(station => station.id === 'mara'));
});

function sceneRuntime() {
  const events = new Map(), callbacks = new Map(); let frameId = 0, now = 0, overlay = false;
  const target = name => ({
    addEventListener(type, fn) { events.set(name + ':' + type, fn); },
    removeEventListener(type, fn) { if (events.get(name + ':' + type) === fn) events.delete(name + ':' + type); }
  });
  const ctx = new Proxy({ measureText: text => ({ width: text.length * 7 }) }, { get(object, property) { return property in object ? object[property] : () => {}; }, set(object, property, value) { object[property] = value; return true; } });
  let canvasId = 0;
  function canvas() {
    const name = 'canvas' + ++canvasId;
    return Object.assign(target(name), { style: {}, width: 900, height: 600, isConnected: true, getContext: () => ctx, getBoundingClientRect: () => ({ width: 900, height: 600, left: 0, top: 0 }), getAttribute() {}, setAttribute() {}, hasAttribute: () => false, focus() {} });
  }
  const sandbox = { window: target('window'), document: { activeElement: null, querySelector: () => overlay ? {} : null },
    requestAnimationFrame(fn) { callbacks.set(++frameId, fn); return frameId; },
    cancelAnimationFrame(id) { callbacks.delete(id); }
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'pixel-art.js'), 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'world.js'), 'utf8'), sandbox);
  function frames(count) { for (let i = 0; i < count; i++) { now += 16; const batch = [...callbacks.values()]; callbacks.clear(); batch.forEach(fn => fn(now)); } }
  return { api: sandbox.window.PulseWorld, canvas, frames, callbacks, events, setOverlay(value) { overlay = value; } };
}
test('interaction waits for the character to reach a station and fires exactly once', () => {
  const r = sceneRuntime(), calls = [];
  r.api.mount(r.canvas(), { caseKey: 'case-one', onInteract: id => calls.push(id) });
  assert.equal(r.api.interact('patient'), true);
  assert.equal(calls.length, 0, 'station cannot activate remotely');
  r.frames(120);
  assert.deepEqual(calls, ['patient']);
  r.frames(120);
  assert.deepEqual(calls, ['patient'], 'the next animation frame cannot repeat interaction');
  assert.equal(r.api.inspect().pending, null);
  assert.equal(r.api.inspect().nearest, 'patient');
});
test('remounts retain case position while cleaning animation and input listeners', () => {
  const r = sceneRuntime();
  r.api.mount(r.canvas(), { caseKey: 'case-one' });
  r.api.interact('equipment'); r.frames(200);
  const before = r.api.inspect().player, listenerCount = r.events.size;
  r.api.mount(r.canvas(), { caseKey: 'case-one' });
  assert.equal(r.api.inspect().player.x, before.x);
  assert.equal(r.api.inspect().player.y, before.y);
  assert.equal(r.callbacks.size, 1, 'one animation loop remains after remount');
  assert.equal(r.events.size, listenerCount, 'old canvas handlers were removed');
  r.api.mount(r.canvas(), { caseKey: 'case-two' });
  assert.equal(r.api.inspect().player.x, 6.5);
  assert.equal(r.api.inspect().player.y, 8.5);
  r.api.unmount();
  assert.equal(r.callbacks.size, 0);
  assert.equal(r.events.size, 0);
});
test('clinical drawers, overlays and explicit pause stop movement and interactions', () => {
  const r = sceneRuntime(), calls = [], hints = [];
  r.api.mount(r.canvas(), { caseKey: 'case-one', onInteract: id => calls.push(id), onHint: text => hints.push(text) });
  const before = r.api.inspect().player;
  r.setOverlay(true);
  assert.equal(r.api.interact('patient'), false);
  r.api.moveDirection(1, 0); r.frames(20);
  assert.equal(r.api.inspect().player.x, before.x);
  assert.equal(r.api.inspect().player.y, before.y);
  assert.deepEqual(calls, []);
  r.api.mount(r.canvas(), { caseKey: 'case-one', paused: true, onHint: text => hints.push(text) });
  assert.equal(hints.at(-1), 'Close the panel to move');
  r.setOverlay(false);
  r.api.mount(r.canvas(), { caseKey: 'case-one', paused: true, onHint: text => hints.push(text) });
  assert.equal(hints.at(-1), 'Case paused');
});
