const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appDir = path.resolve(__dirname, '..');

// Exercise the game shell against the real clinical runtime. The canvas engine
// has its own geometry tests; this harness deliberately has no mounted canvas.
function runtime() {
  const saved = new Map();
  const completions = [];
  const overlay = { innerHTML: '', replaceChildren() { this.innerHTML = ''; } };
  const sandbox = {
    console, Math, Date, Object, Array, Number, String, Set, Map,
    performance: { now: () => 0 },
    localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, String(value)) },
    requestAnimationFrame() {}, cancelAnimationFrame() {}, setTimeout() {}, clearTimeout() {},
    scrollTo() {}, scrollBy() {}, scrollY: 0, innerWidth: 1024, innerHeight: 768,
    addEventListener() {}, removeEventListener() {},
    matchMedia: () => ({ matches: false }),
    document: {
      getElementById: id => id === 'overlay-root' ? overlay : null,
      querySelector: () => null, querySelectorAll: () => [],
      addEventListener() {}, removeEventListener() {},
      body: { classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } } },
      activeElement: null,
    },
    StudyLibrary: {
      isFocused: () => false,
      recordCompletion: (state, clinicalCase) => completions.push({ id: clinicalCase.id, reason: state.finishReason }),
    },
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  require('./load-cases.cjs').loadCases(context);
  vm.runInContext(fs.readFileSync(path.join(appDir, 'game.js'), 'utf8'), context, { filename: 'game.js' });
  vm.runInContext(fs.readFileSync(path.join(appDir, 'app.js'), 'utf8') + `
    globalThis.api = {
      // World integration begins after dispatch; dispatch.test.cjs covers that gate.
      startCase: beginScenario, mainCase, queueCommand, advance, drawMonitor, powerMonitor, vitalDisplay,
      resolveChoice, finish, state: () => g, cases: CASES,
    };
  `, context, { filename: 'app.js' });
  return { ...sandbox.api, game: sandbox.PulseGame, sandbox, completions };
}

function clinicalSnapshot(state) {
  const fields = ['time', 'vitals', 'monitorOn', 'observations', 'ordered', 'performed', 'queue', 'activeTask', 'finished', 'score', 'errors'];
  return JSON.stringify(Object.fromEntries(fields.map(key => [key, state[key]])));
}

test('the game shell preserves unknown encounters and disconnected telemetry across the full bank', () => {
  const a = runtime();
  assert.equal(a.cases.length, 226);
  for (const clinicalCase of a.cases) {
    a.startCase(clinicalCase.id);
    const html = a.mainCase();
    assert.ok(html.includes('id="world-canvas"'), `${clinicalCase.id}: mainCase did not render the playable world`);
    assert.equal(html.includes(clinicalCase.dx), false, `${clinicalCase.id}: diagnosis leaked into world`);
    assert.equal(html.includes(clinicalCase.key), false, `${clinicalCase.id}: teaching key leaked into world`);
    assert.ok(html.includes('NOT CONNECTED'), `${clinicalCase.id}: monitor standby status missing`);
    assert.equal(a.state().monitorOn, false);
  }
});

test('replaying a case creates a new world session and resets the open clinical panel', () => {
  const a = runtime();
  a.startCase('c5');
  const firstKey = a.game.inspect().sessionKey;
  assert.ok(firstKey, 'The world needs a stable key during one encounter');
  a.game.interact('equipment');
  assert.equal(a.game.inspect().panel, 'clinical');
  assert.equal(a.state().tab, 'care');
  assert.equal(a.game.inspect().sessionKey, firstKey, 'A panel change must not teleport the player');
  a.startCase('c5');
  assert.notEqual(a.game.inspect().sessionKey, firstKey, 'A replay must not reuse the previous player position');
  assert.equal(a.game.inspect().panel, null);
  assert.equal(a.state().time, 0);
});

test('world stations open clinical tools without administering care or automatically handing off', () => {
  const a = runtime();
  a.startCase('c1');
  const before = clinicalSnapshot(a.state());
  const stations = [
    ['patient', 'clinical', 'exam'],
    ['equipment', 'clinical', 'care'],
    ['monitor', 'monitor'],
    ['mara', 'relay'],
    ['handoff', 'clinical', 'chart'],
  ];
  for (const [station, panel, tab] of stations) {
    a.game.interact(station);
    assert.equal(a.game.inspect().panel, panel, `${station}: wrong panel`);
    if (tab) assert.equal(a.state().tab, tab, `${station}: wrong clinical section`);
    assert.equal(clinicalSnapshot(a.state()), before, `${station}: navigation silently changed clinical state`);
    assert.equal(a.completions.length, 0, `${station}: progress recorded before explicit completion`);
    a.game.close();
  }
  a.finish('handoff');
  a.finish('handoff');
  assert.equal(a.completions.length, 1, 'An explicitly ended encounter should be recorded once');
});

test('opening the monitor does not bypass power or arrest signal guards', () => {
  const a = runtime();
  a.startCase('res01');
  a.game.interact('monitor');
  assert.equal(a.state().monitorOn, false);
  assert.equal(a.vitalDisplay('hr').value, '—');
  assert.equal(a.vitalDisplay('bp').unit, 'NOT CONNECTED');
  assert.ok(a.mainCase().includes('NOT CONNECTED'));
  a.powerMonitor(true);
  assert.equal(a.state().monitorOn, true);
  assert.equal(a.vitalDisplay('bp').value, '—');
  assert.equal(a.vitalDisplay('bp').unit, 'UNOBTAINABLE');
  assert.equal(a.vitalDisplay('spo2').unit, 'NO RELIABLE SIGNAL');
  a.game.close();
  assert.equal(a.state().monitorOn, true, 'Closing the monitor window must not disconnect telemetry');
});

test('queued bedside work completes while the player has closed every drawer', () => {
  const a = runtime();
  a.startCase('c1');
  a.game.interact('patient');
  a.queueCommand('assess', 'airway');
  assert.equal(a.state().activeTask.status, 'working');
  const finishAt = a.state().activeTask.finishAt;
  a.game.close();
  assert.equal(a.game.inspect().panel, null);
  assert.equal(a.state().paused, false, 'Closing a drawer should not pause clinical activity');
  // The monitor animation loop also owns clinical time. Drive that real loop
  // with no monitor canvas present, matching the closed-drawer world view.
  for (let frame = 1; frame <= 2000 && a.state().time <= finishAt; frame++) {
    a.drawMonitor(frame * 100);
  }
  assert.ok(a.state().observations.some(item => item.id === 'airway'));
  assert.ok(a.state().completedTasks.some(item => item.id === 'airway'));
  assert.equal(a.state().activeTask, null);
  assert.equal(a.completions.length, 0);
});

test('a clarification stays visible from the world and can be answered through the relay', () => {
  const a = runtime();
  a.startCase('c1');
  a.queueCommand('assess', 'lungs');
  assert.equal(a.state().activeTask.status, 'clarify');
  a.game.close();
  const html = a.mainCase();
  assert.match(html, /(?:reply required|needs (?:an? )?answer|reply to mara)/i, 'World must expose the outstanding reply');
  a.game.open('relay');
  const replyHTML = a.mainCase();
  assert.ok(replyHTML.includes('resolveChoice('), 'Relay drawer must render actionable clarification choices');
  const correct = a.state().activeTask.prompt.choices.findIndex(choice => choice[1] === true);
  a.resolveChoice(correct);
  assert.equal(a.state().activeTask.status, 'working');
  assert.equal(a.state().errors.length, 0);
});
