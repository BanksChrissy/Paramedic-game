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
test('every ambulance-compartment station has a collision-free route from entry and every other station', () => {
  const w = world().__test;
  const destinations = [{ id: 'entry', approach: { x: Math.floor(w.ENTRY.x), y: Math.floor(w.ENTRY.y) } }, ...w.stations];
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
  for (const x of [0, .5, 6.5, w.COLS - .1]) for (const y of [0, .5, 4.2, w.ROWS - .1]) {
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
  assert.equal(w.clearPoint(8.5, 3.5), false, 'the secured stretcher blocks movement');
  assert.equal(w.clearPoint(12.5, 7.5), false, 'the side bench blocks movement');
  assert.equal(w.clearPoint(12.5, 1.5), false, 'the supply worktop blocks movement');
  assert.equal(w.clearPoint(w.ENTRY.x, w.ENTRY.y), true, 'rear-compartment entry is clear floor');
  for (const role of ['assessment', 'airway', 'treatment']) assert.ok(w.stations.some(station => station.id === role && station.direct));
  assert.ok(!w.stations.some(station => ['mara', 'team'].includes(station.id)));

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
  assert.equal(r.api.inspect().player.x, 2.5);
  assert.equal(r.api.inspect().player.y, 6.5);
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


test('each clinician can be selected immediately without walking or firing another role', () => {
  const r = sceneRuntime(), calls = [];
  r.api.mount(r.canvas(), { caseKey: 'clinicians', onInteract: id => calls.push(id) });
  const start = r.api.inspect().player;
  r.api.interact('patient');
  assert.equal(r.api.inspect().pending, 'patient', 'a patient visit is initially a walking task');
  for (const role of ['assessment', 'airway', 'treatment']) {
    assert.equal(r.api.interact(role), true);
    assert.equal(calls.at(-1), role);
    assert.equal(r.api.inspect().pending, null, 'direct selection cancels the old destination');
    assert.equal(r.api.inspect().path.length, 0);
    assert.deepEqual(r.api.inspect().player, start, 'selection must not move the player');
  }
  assert.deepEqual(calls, ['assessment', 'airway', 'treatment']);
  r.frames(100);
  assert.deepEqual(calls, ['assessment', 'airway', 'treatment'], 'no delayed callback survives the selection');
});

test('rendered clinician hit targets select their own role and stay clear of patient and monitor', () => {
  const r = sceneRuntime(), calls = [];
  r.api.mount(r.canvas(), { caseKey: 'targets', onInteract: id => calls.push(id) });
  const state = r.api.inspect(), view = state.view;
  const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const targets = ['assessment', 'airway', 'treatment'].map(role => state.hits.find(hit => hit.id === role));
  const bedside = ['patient', 'monitor'].map(id => state.hits.find(hit => hit.id === id));
  for (const target of targets) {
    assert.ok(target && target.w >= 34 && target.h >= 38, 'touch target expands the visible clinician');
    for (const other of bedside) assert.equal(overlaps(target, other), false, target.id + ' does not steal a bedside tap');
    for (const other of targets) if (target.id !== other.id) assert.equal(overlaps(target, other), false, 'clinician targets remain distinct');
    const handler = r.events.get('canvas1:pointerdown');
    handler({ button: 0, clientX: view.ox + (target.x + target.w / 2) * view.scale, clientY: view.oy + (target.y + target.h / 2) * view.scale, preventDefault() {} });
    assert.equal(calls.at(-1), target.id, 'the rendered hit area matches the role');
  }
  assert.deepEqual(calls, ['assessment', 'airway', 'treatment']);
});

test('the scene displays independently working clinicians without changing movement or patient age', () => {
  const r = sceneRuntime();
  r.api.mount(r.canvas(), { caseKey: 'working', patientVariant: 'infant', monitorOn: false, teamTaskRoles: ['assessment', 'airway'] });
  assert.equal(r.api.inspect().scene, 'ambulance-interior');
  assert.equal(r.api.inspect().patientVariant, 'infant');
  assert.deepEqual(Array.from(r.api.inspect().team.filter(m => m.working), m => m.role).sort(), ['airway', 'assessment']);
  const before = r.api.inspect().player;
  r.frames(30);
  assert.deepEqual(r.api.inspect().player, before, 'team animations do not move the player');
  r.api.updateOptions({ teamTaskRoles: ['treatment'] });
  assert.deepEqual(Array.from(r.api.inspect().team.filter(m => m.working), m => m.role), ['treatment']);
  r.api.updateOptions({ teamTaskRoles: undefined, teamTaskRole: 'airway' });
  assert.deepEqual(Array.from(r.api.inspect().team.filter(m => m.working), m => m.role), ['airway'], 'legacy single-role presentation still works');
});
