/* Pulse//Case — a small, navigable 2.5D treatment bay.
 * The scene owns presentation and movement only. Clinical state stays in app.js. */
(function () {
  'use strict';
  const COLS = 14, ROWS = 10, HALF_W = 12, HALF_H = 6;
  const PALETTE = window.PulsePixel?.palette || { ink: '#293d4c', paper: '#fff7e9', cream: '#ece9d7', mint: '#a8cbbb', mintLight: '#d7e7d0', mintDark: '#739787', teal: '#447f79', coral: '#d99488', blue: '#7da8c2', navy: '#3e627d', gold: '#dfbc70', floor: '#d6e2ce', floorLight: '#e4ead7', shadow: '#a7bdae', metal: '#b2c9c7', metalShade: '#7e9b9f' };
  const STATIONS = [
    { id: 'patient', title: 'Patient', hint: 'Assess your patient', x: 7.65, y: 5.5, approach: { x: 6, y: 6 }, width: 58, height: 41 },
    { id: 'monitor', title: 'Monitor', hint: 'Open the bedside monitor', x: 4.7, y: 4.8, approach: { x: 4, y: 5 }, width: 24, height: 34 },
    { id: 'equipment', title: 'Care', hint: 'Open tests and care', x: 11.5, y: 3.8, approach: { x: 11, y: 4 }, width: 30, height: 32 },
    { id: 'team', title: 'Team', hint: 'Coordinate your clinical team', x: 10.5, y: 6.7, approach: { x: 9, y: 6 }, width: 24, height: 31 },
    { id: 'handoff', title: 'Chart', hint: 'Prepare your patient handoff', x: 2.6, y: 3.8, approach: { x: 2, y: 4 }, width: 44, height: 33 }
  ];
  const TEAM = [
    { role: 'airway', x: 8.5, y: 2.7 },
    { role: 'treatment', x: 10.5, y: 4.5 },
    { role: 'assessment', x: 10.5, y: 6.7 }
  ];
  const BLOCKS = new Set();
  function blockRect(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) BLOCKS.add(i + ',' + j); }
  blockRect(6, 4, 3, 2); // Standard patient bed.
  blockRect(4, 4, 1, 1); // Bedside monitor.
  blockRect(11, 3, 1, 1); // Treatment cart.
  blockRect(8, 2, 1, 1); // Airway clinician.
  blockRect(10, 4, 1, 1); // Treatment clinician.
  blockRect(10, 6, 1, 1); // Assessment clinician.
  blockRect(1, 2, 3, 2); // Chart workstation.
  blockRect(8, 0, 5, 1); // Rear cabinets.
  blockRect(2, 0, 3, 1); // Handwashing counter.
  blockRect(12, 1, 1, 1); // Corner plant.
  blockRect(0, 8, 1, 1); // Entry plant.

  let live = null, saved = null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const key = (x, y) => x + ',' + y;
  const point = (x, y, z = 0) => ({ x: (x - y) * HALF_W, y: (x + y) * HALF_H - z });
  const unproject = (x, y) => ({ x: x / (2 * HALF_W) + y / (2 * HALF_H), y: y / (2 * HALF_H) - x / (2 * HALF_W) });
  const cell = p => ({ x: Math.floor(p.x), y: Math.floor(p.y) });
  function walkable(x, y) { return x >= 0 && y >= 0 && x < COLS && y < ROWS && !BLOCKS.has(key(x, y)); }
  function clearPoint(x, y) {
    const radius = .13;
    return [[-radius, -radius], [radius, -radius], [-radius, radius], [radius, radius]].every(([a, b]) => walkable(Math.floor(x + a), Math.floor(y + b)));
  }
  function closestWalkable(target) {
    const x = clamp(Math.floor(target.x), 0, COLS - 1), y = clamp(Math.floor(target.y), 0, ROWS - 1);
    if (walkable(x, y)) return { x, y };
    const candidates = [];
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) if (walkable(i, j)) candidates.push({ x: i, y: j, d: Math.hypot(i - x, j - y) });
    candidates.sort((a, b) => a.d - b.d || a.y - b.y || a.x - b.x);
    return candidates[0] || null;
  }
  function pathfind(from, to) {
    const start = closestWalkable(from), goal = closestWalkable(to);
    if (!start || !goal) return [];
    const startKey = key(start.x, start.y), frontier = [start], came = new Map([[startKey, null]]), costs = new Map([[startKey, 0]]);
    let current;
    while (frontier.length) {
      frontier.sort((a, b) => (costs.get(key(a.x, a.y)) + Math.abs(a.x - goal.x) + Math.abs(a.y - goal.y)) - (costs.get(key(b.x, b.y)) + Math.abs(b.x - goal.x) + Math.abs(b.y - goal.y)));
      current = frontier.shift();
      if (current.x === goal.x && current.y === goal.y) break;
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const next = { x: current.x + dx, y: current.y + dy }, id = key(next.x, next.y);
        const nextCost = costs.get(key(current.x, current.y)) + 1;
        if (walkable(next.x, next.y) && (!costs.has(id) || nextCost < costs.get(id))) { costs.set(id, nextCost); came.set(id, current); frontier.push(next); }
      }
    }
    if (!came.has(key(goal.x, goal.y))) return [];
    const route = [];
    current = goal;
    while (current && (current.x !== start.x || current.y !== start.y)) {
      route.unshift({ x: current.x + .5, y: current.y + .5 });
      current = came.get(key(current.x, current.y));
    }
    return route;
  }
  function focusedField() {
    const e = typeof document !== 'undefined' ? document.activeElement : null;
    return !!e && (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.tagName) || e.isContentEditable);
  }
  function blockedInput() {
    return !live || !!live.options.paused || !!document.querySelector('#overlay-root .overlay, #overlay-root .modal, .game-drawer');
  }
  function nearestStation(p = live?.state.player) {
    if (!p) return null;
    let nearest = null, distance = Infinity;
    for (const s of STATIONS) {
      const d = Math.hypot(p.x - s.approach.x - .5, p.y - s.approach.y - .5);
      if (d < distance) { distance = d; nearest = s; }
    }
    return distance <= 1.3 ? nearest : null;
  }
  function inform(force) {
    if (!live) return;
    const nearby = nearestStation(), destination = STATIONS.find(s => s.id === live.state.pending);
    const text = live.options.paused ? (document.querySelector('.game-drawer') ? 'Close the panel to move' : 'Case paused') : destination ? 'Walking to ' + destination.title.toLowerCase() + '…' : nearby ? nearby.hint : 'Tap the floor to walk. Tap a station to interact.';
    const id = nearby?.id || null;
    if (force || text !== live.lastHint || id !== live.lastNear) {
      live.lastHint = text; live.lastNear = id;
      if (typeof live.options.onHint === 'function') live.options.onHint(text, id);
    }
  }
  function travel(target, stationId) {
    if (blockedInput()) return false;
    const state = live.state, goal = closestWalkable(target);
    if (!goal) return false;
    state.path = pathfind(state.player, goal);
    state.destination = { x: goal.x + .5, y: goal.y + .5 };
    state.pending = stationId || null;
    state.manual = { x: 0, y: 0 };
    // A destination in the current tile still walks to its centre before interacting.
    if (!state.path.length && Math.hypot(state.player.x - state.destination.x, state.player.y - state.destination.y) > .05) state.path.push({ ...state.destination });
    if (!state.path.length && state.pending) activatePending();
    inform(true); return true;
  }
  function activatePending() {
    if (!live || !live.state.pending) return;
    const id = live.state.pending;
    live.state.pending = null; live.state.destination = null;
    if (typeof live.options.onInteract === 'function') live.options.onInteract(id);
  }
  function interact(id) {
    if (blockedInput()) return false;
    const station = id ? STATIONS.find(s => s.id === id) : nearestStation();
    if (!station) { inform(true); return false; }
    if (!id || Math.hypot(live.state.player.x - station.approach.x - .5, live.state.player.y - station.approach.y - .5) <= .72) {
      live.state.path = []; live.state.pending = null; live.state.destination = null;
      if (typeof live.options.onInteract === 'function') live.options.onInteract(station.id);
      return true;
    }
    return travel(station.approach, station.id);
  }
  function moveDirection(dx, dy) {
    if (blockedInput()) return;
    live.state.path = []; live.state.pending = null; live.state.destination = null;
    // Public directions are screen directions, not isometric tile axes.
    const length = Math.hypot(dx, dy) || 1;
    live.state.manual = { x: dx / length, y: dy / length };
  }
  function stopMovement() {
    if (live) { live.state.manual = { x: 0, y: 0 }; live.keys.clear(); }
  }
  function update(dt) {
    if (!live) return;
    const state = live.state, p = state.player;
    state.walking = false;
    if (blockedInput()) { state.manual = { x: 0, y: 0 }; return; }
    let sx = state.manual.x, sy = state.manual.y;
    if (live.keys.size) {
      sx = (live.keys.has('ArrowRight') || live.keys.has('d') ? 1 : 0) - (live.keys.has('ArrowLeft') || live.keys.has('a') ? 1 : 0);
      sy = (live.keys.has('ArrowDown') || live.keys.has('s') ? 1 : 0) - (live.keys.has('ArrowUp') || live.keys.has('w') ? 1 : 0);
    }
    if (sx || sy) {
      state.path = []; state.pending = null; state.destination = null;
      let dx = sx + sy * 2, dy = sy * 2 - sx;
      const mag = Math.hypot(dx, dy) || 1, speed = 3.5 * dt;
      dx = dx / mag * speed; dy = dy / mag * speed;
      const before = { ...p };
      if (clearPoint(p.x + dx, p.y)) p.x += dx;
      if (clearPoint(p.x, p.y + dy)) p.y += dy;
      state.walking = Math.hypot(p.x - before.x, p.y - before.y) > .001;
      state.facingBack = sy < 0 || (!sy && sx < 0);
    } else if (state.path.length) {
      const next = state.path[0], dx = next.x - p.x, dy = next.y - p.y, distance = Math.hypot(dx, dy), step = 3.5 * dt;
      state.walking = true;
      state.facingBack = dx + dy < 0;
      if (distance <= step) {
        p.x = next.x; p.y = next.y; state.path.shift();
        if (!state.path.length) { state.destination = null; activatePending(); }
      } else {
        p.x += dx / distance * step; p.y += dy / distance * step;
      }
    }
    state.animation += dt;
    inform(false);
  }

  // Every surface is rasterized on the same native pixel grid as the people.
  // An integer scanline fill and Bresenham outlines avoid antialiased room edges.
  function line(ctx, a, b, color) {
    let x = Math.round(a.x), y = Math.round(a.y);
    const tx = Math.round(b.x), ty = Math.round(b.y), dx = Math.abs(tx - x), dy = -Math.abs(ty - y);
    const sx = x < tx ? 1 : -1, sy = y < ty ? 1 : -1;
    let err = dx + dy;
    ctx.fillStyle = color;
    for (;;) {
      ctx.fillRect(x, y, 1, 1); if (x === tx && y === ty) break;
      const e = 2 * err; if (e >= dy) { err += dy; x += sx; } if (e <= dx) { err += dx; y += sy; }
    }
  }
  function poly(ctx, vertices, fill, stroke) {
    const v = vertices.map(p => ({ x: Math.round(p.x), y: Math.round(p.y) }));
    if (fill) {
      ctx.fillStyle = fill;
      const lo = Math.min(...v.map(p => p.y)), hi = Math.max(...v.map(p => p.y));
      for (let y = lo; y < hi; y++) {
        const edges = [], scan = y + .5;
        for (let i = 0; i < v.length; i++) {
          const a = v[i], b = v[(i + 1) % v.length];
          if ((a.y <= scan && b.y > scan) || (b.y <= scan && a.y > scan)) edges.push(a.x + (scan - a.y) * (b.x - a.x) / (b.y - a.y));
        }
        edges.sort((a, b) => a - b);
        for (let i = 0; i + 1 < edges.length; i += 2) { const x = Math.ceil(edges[i] - .5); ctx.fillRect(x, y, Math.ceil(edges[i + 1] - .5) - x, 1); }
      }
    }
    if (stroke) v.forEach((a, i) => line(ctx, a, v[(i + 1) % v.length], stroke));
  }
  function surface(ctx, x, y, w, d, z, fill, stroke) {
    poly(ctx, [point(x, y, z), point(x + w, y, z), point(x + w, y + d, z), point(x, y + d, z)], fill, stroke);
  }
  function box(ctx, x, y, w, d, h, top, left, right) {
    poly(ctx, [point(x, y + d, h), point(x + w, y + d, h), point(x + w, y + d), point(x, y + d)], left, PALETTE.ink);
    poly(ctx, [point(x + w, y, h), point(x + w, y + d, h), point(x + w, y + d), point(x + w, y)], right, PALETTE.ink);
    surface(ctx, x, y, w, d, h, top, PALETTE.ink);
  }
  function shadow(ctx, x, y, w) {
    poly(ctx, [{ x: x - w / 2, y }, { x, y: y - w / 7 }, { x: x + w / 2, y }, { x, y: y + w / 7 }], PALETTE.shadow);
  }
  function prop(ctx, name, x, y, options = {}) { window.PulsePixel?.drawProp(ctx, name, Math.round(x), Math.round(y), options); }
  function person(ctx, role, x, y, options = {}) { window.PulsePixel?.drawPerson(ctx, Math.round(x), Math.round(y), { role, ...options }); }
  function drawWalls(ctx) {
    const h = 43;
    poly(ctx, [point(0, 0), point(COLS, 0), point(COLS, 0, h), point(0, 0, h)], PALETTE.mint, PALETTE.ink);
    poly(ctx, [point(0, 0), point(0, ROWS), point(0, ROWS, h), point(0, 0, h)], PALETTE.mintLight, PALETTE.ink);
    poly(ctx, [point(0, 0, h), point(COLS, 0, h), point(COLS, -.17, h + 3), point(-.17, -.17, h + 3), point(-.17, ROWS, h + 3), point(0, ROWS, h)], PALETTE.paper, PALETTE.ink);
    // A normal clinical-room door, handwashing area and rear observation window.
    poly(ctx, [point(0, 1.1), point(0, 3.4), point(0, 3.4, 36), point(0, 1.1, 36)], PALETTE.mint, PALETTE.ink);
    poly(ctx, [point(0, 1.4, 31), point(0, 2.6, 31), point(0, 2.6, 20), point(0, 1.4, 20)], PALETTE.paper, PALETTE.mintDark);
    const handle = point(0, 3.05, 17); ctx.fillStyle = PALETTE.ink; ctx.fillRect(Math.round(handle.x), Math.round(handle.y), 3, 1);
    poly(ctx, [point(1.2, 0, 36), point(4.5, 0, 36), point(4.5, 0, 15), point(1.2, 0, 15)], PALETTE.metalShade, PALETTE.ink);
    poly(ctx, [point(1.35, 0, 34), point(4.35, 0, 34), point(4.35, 0, 17), point(1.35, 0, 17)], PALETTE.metal);
    line(ctx, point(2.8, 0, 35), point(2.8, 0, 16), PALETTE.paper);
    line(ctx, point(1.3, 0, 26), point(4.4, 0, 26), PALETTE.paper);
    // Service rail is equipment, not an indication of connected treatment.
    poly(ctx, [point(5.5, 0, 29), point(9.5, 0, 29), point(9.5, 0, 18), point(5.5, 0, 18)], PALETTE.paper, PALETTE.mintDark);
    for (const [x, color] of [[6.2, PALETTE.teal], [7.5, PALETTE.coral], [8.8, PALETTE.blue]]) { const p = point(x, 0, 23); ctx.fillStyle = color; ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 2, 4, 4); }
    const clock = point(0, 6.3, 31);
    ctx.fillStyle = PALETTE.ink; ctx.fillRect(Math.round(clock.x) - 6, Math.round(clock.y) - 6, 13, 13);
    ctx.fillStyle = PALETTE.paper; ctx.fillRect(Math.round(clock.x) - 5, Math.round(clock.y) - 5, 11, 11);
    ctx.fillStyle = PALETTE.mintDark; ctx.fillRect(Math.round(clock.x), Math.round(clock.y) - 3, 1, 4); ctx.fillRect(Math.round(clock.x), Math.round(clock.y), 4, 1);
  }
  function drawFloor(ctx) {
    poly(ctx, [point(0, ROWS), point(COLS, ROWS), point(COLS, 0), point(COLS, 0, -6), point(COLS, ROWS, -6), point(0, ROWS, -6)], PALETTE.mintDark, PALETTE.ink);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) surface(ctx, x, y, 1, 1, 0, (x + y) % 2 ? PALETTE.floor : PALETTE.floorLight, PALETTE.mint);
    surface(ctx, 0, 0, COLS, .12, 3, PALETTE.mintDark); surface(ctx, 0, 0, .12, ROWS, 3, PALETTE.mint);
    surface(ctx, 5.7, 3.1, 5.7, 4.4, .2, PALETTE.floor, PALETTE.mintDark);
    for (let y = 3; y < 7; y++) for (let x = 6; x < 11; x++) surface(ctx, x, y + .1, .95, .9, .4, (x + y) % 2 ? PALETTE.floorLight : PALETTE.floor, PALETTE.mint);
    surface(ctx, 5.5, 8.5, 2.2, .9, 1, PALETTE.mintDark, PALETTE.teal);
    for (let x = 5.7; x < 7.5; x += .3) surface(ctx, x, 8.65, .08, .6, 2, PALETTE.mint);
  }
  const FONT = {
    A:['010','101','111','101','101'], C:['011','100','100','100','011'], E:['111','100','110','100','111'], H:['101','101','111','101','101'], I:['111','010','010','010','111'], M:['10001','11011','10101','10001','10001'], N:['1001','1101','1011','1001','1001'], O:['010','101','101','101','010'], P:['110','101','110','100','100'], R:['110','101','110','101','101'], T:['111','010','010','010','010'], U:['101','101','101','101','111']
  };
  function pixelText(ctx, text, x, y, color) {
    ctx.fillStyle = color;
    for (const c of text.toUpperCase()) { const rows = FONT[c] || ['0','0','0','0','0']; rows.forEach((row, yy) => [...row].forEach((v, xx) => { if (v === '1') ctx.fillRect(x + xx, y + yy, 1, 1); })); x += rows[0].length + 1; }
  }
  function label(ctx, x, y, name, active) {
    const textWidth = [...name.toUpperCase()].reduce((sum, c) => sum + (FONT[c]?.[0].length || 1) + 1, -1);
    const w = textWidth + (active ? 17 : 9), h = 11, left = Math.round(x - w / 2), top = Math.round(y);
    ctx.fillStyle = PALETTE.mintDark; ctx.fillRect(left + 1, top + 1, w, h);
    ctx.fillStyle = active ? PALETTE.gold : PALETTE.ink; ctx.fillRect(left, top, w, h);
    ctx.fillStyle = active ? PALETTE.cream : PALETTE.paper; ctx.fillRect(left + 1, top + 1, w - 2, h - 2);
    pixelText(ctx, name, left + 4, top + 3, PALETTE.ink);
    if (active) { ctx.fillStyle = PALETTE.mintDark; ctx.fillRect(left + w - 10, top + 2, 8, 7); pixelText(ctx, 'E', left + w - 8, top + 3, PALETTE.paper); }
    return { x: left, y: top, w, h };
  }
  const FRAME = { width: 336, height: 216, ox: 142, oy: 58 };
  function makeSurface() {
    let canvas;
    if (typeof OffscreenCanvas === 'function') canvas = new OffscreenCanvas(FRAME.width, FRAME.height);
    else if (typeof document !== 'undefined' && typeof document.createElement === 'function') { canvas = document.createElement('canvas'); canvas.width = FRAME.width; canvas.height = FRAME.height; }
    const ctx = canvas?.getContext?.('2d');
    return ctx ? { canvas, ctx } : null;
  }
  function paintRoom(ctx) {
    ctx.clearRect(0, 0, FRAME.width, FRAME.height);
    ctx.fillStyle = PALETTE.floorLight; ctx.fillRect(0, 0, FRAME.width, FRAME.height);
    ctx.save(); ctx.translate(FRAME.ox, FRAME.oy); ctx.imageSmoothingEnabled = false;
    poly(ctx, [point(-.15, ROWS + .2, -9), point(COLS + .2, ROWS + .2, -9), point(COLS + .2, -.15, -9), point(-.15, -.15, -9)], PALETTE.shadow);
    drawWalls(ctx); drawFloor(ctx);
    const objects = [
      { depth: 7, draw: () => { for (let x = 2; x < 5; x++) box(ctx, x, .12, .95, .8, 15, PALETTE.paper, PALETTE.mintDark, PALETTE.mintLight); const sink = point(3.4, .55, 16); ctx.fillStyle = PALETTE.metalShade; ctx.fillRect(Math.round(sink.x) - 4, Math.round(sink.y) - 2, 8, 4); ctx.fillStyle = PALETTE.paper; ctx.fillRect(Math.round(sink.x) - 3, Math.round(sink.y) - 1, 6, 2); line(ctx, point(3.4, .4, 18), point(3.4, .4, 23), PALETTE.ink); line(ctx, point(3.4, .4, 23), point(3.7, .4, 23), PALETTE.ink); } },
      { depth: 11, draw: () => { for (let x = 8; x < 13; x++) { box(ctx, x, .1, .95, .8, 17, PALETTE.paper, PALETTE.mintDark, PALETTE.mintLight); const handle = point(x + .5, .95, 9); ctx.fillStyle = PALETTE.ink; ctx.fillRect(Math.round(handle.x) - 1, Math.round(handle.y), 3, 1); } } },
      ...[{ x: 12.5, y: 1.7 }, { x: .55, y: 8.7 }].map(s => ({ depth: s.x + s.y, draw: () => { const p = point(s.x, s.y); shadow(ctx, p.x, p.y, 15); prop(ctx, 'plant', p.x, p.y); } })),
      ...STATIONS.filter(s => s.id !== 'team').map(s => ({ depth: s.x + s.y, draw: () => {
        const p = point(s.x, s.y); shadow(ctx, p.x, p.y, s.id === 'patient' ? 53 : s.id === 'handoff' ? 42 : 22);
        if (nearestStation()?.id === s.id) surface(ctx, s.x - .55, s.y - .55, 1.1, 1.1, 1, PALETTE.cream, PALETTE.gold);
        if (s.id === 'patient') window.PulsePixel?.drawPatient(ctx, Math.round(p.x), Math.round(p.y), { variant: ['adult', 'child', 'infant'].includes(live.options.patientVariant) ? live.options.patientVariant : 'adult' });
        else prop(ctx, s.id === 'equipment' ? 'cart' : s.id === 'handoff' ? 'desk' : 'monitor', p.x, p.y, { live: !!live.options.monitorOn });
        if (s.id === 'handoff') { ctx.fillStyle = PALETTE.ink; ctx.fillRect(Math.round(p.x) - 12, Math.round(p.y) - 19, 7, 7); ctx.fillStyle = PALETTE.paper; ctx.fillRect(Math.round(p.x) - 11, Math.round(p.y) - 18, 5, 5); ctx.fillStyle = PALETTE.mintDark; ctx.fillRect(Math.round(p.x) - 10, Math.round(p.y) - 17, 3, 1); }
      } })),
      ...TEAM.map(member => ({ depth: member.x + member.y, draw: () => {
        const p = point(member.x, member.y); shadow(ctx, p.x, p.y, 16);
        if (live.options.teamTaskRole === member.role) { ctx.fillStyle = PALETTE.gold; ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 34, 5, 3); }
        person(ctx, member.role, p.x, p.y);
      } })),
      { depth: live.state.player.x + live.state.player.y, draw: () => {
        const p = point(live.state.player.x, live.state.player.y); shadow(ctx, p.x, p.y, 16);
        person(ctx, 'lead', p.x, p.y, { back: live.state.facingBack, walking: live.state.walking, frame: Math.floor(live.state.animation * 9) % 2 });
        poly(ctx, [{ x: p.x - 3, y: p.y - 34 }, { x: p.x + 3, y: p.y - 34 }, { x: p.x, y: p.y - 31 }], PALETTE.paper, PALETTE.mintDark);
      } }
    ];
    if (live.state.destination) {
      const p = point(live.state.destination.x, live.state.destination.y);
      poly(ctx, [{ x: p.x, y: p.y - 3 }, { x: p.x + 6, y: p.y }, { x: p.x, y: p.y + 3 }, { x: p.x - 6, y: p.y }], PALETTE.paper, PALETTE.gold);
      live.state.path.filter((_, i) => i % 2 === 0).forEach(p => { const q = point(p.x, p.y); ctx.fillStyle = PALETTE.teal; ctx.fillRect(Math.round(q.x) - 1, Math.round(q.y), 2, 1); });
    }
    objects.sort((a, b) => a.depth - b.depth).forEach(o => o.draw());
    live.hits = [];
    const nearby = nearestStation();
    for (const s of STATIONS) {
      const p = point(s.x, s.y), active = nearby?.id === s.id;
      if (active || live.hoveredStation === s.id) { const dx = s.id === 'patient' ? -17 : s.id === 'monitor' ? -24 : s.id === 'handoff' ? -20 : 0; const dy = s.id === 'patient' ? 13 : s.id === 'monitor' ? 9 : 6; live.hits.push({ ...label(ctx, p.x + dx, p.y + dy, s.title, active), id: s.id }); }
      live.hits.push({ x: p.x - s.width / 2, y: p.y - s.height, w: s.width, h: s.height + 3, id: s.id });
    }
    for (const m of TEAM) { const p = point(m.x, m.y); live.hits.push({ x: p.x - 10, y: p.y - 31, w: 20, h: 31, id: 'team' }); }
    ctx.restore();
  }
  function draw(ctx, width, height) {
    if (!live) return;
    ctx.clearRect(0, 0, width, height); ctx.fillStyle = PALETTE.floorLight; ctx.fillRect(0, 0, width, height);
    const topSafe = 56, bottomSafe = 70, roomHeight = Math.max(130, height - topSafe - bottomSafe);
    const scale = Math.min((width - 22) / FRAME.width, roomHeight / FRAME.height);
    const x = Math.round((width - FRAME.width * scale) / 2), y = Math.round(topSafe + (roomHeight - FRAME.height * scale) / 2);
    live.view = { scale, ox: x + FRAME.ox * scale, oy: y + FRAME.oy * scale, width, height };
    if (live.surface) {
      paintRoom(live.surface.ctx); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(live.surface.canvas, 0, 0, FRAME.width, FRAME.height, x, y, FRAME.width * scale, FRAME.height * scale);
    } else { ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); paintRoom(ctx); ctx.restore(); }
  }
  function sizeCanvas() {
    if (!live) return;
    const rect = live.canvas.getBoundingClientRect();
    const width = Math.max(260, Math.round(rect.width || 900)), height = Math.max(260, Math.round(rect.height || 570));
    // Pixel-art rendering deliberately uses CSS pixels, never a smoothed retina raster.
    if (live.canvas.width !== width || live.canvas.height !== height) { live.canvas.width = width; live.canvas.height = height; }
    live.width = width; live.height = height;
  }
  function unmount() {
    if (!live) return;
    saved = live.state;
    if (live.raf != null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(live.raf);
    for (const [target, name, fn, settings] of live.listeners) target.removeEventListener(name, fn, settings);
    if (live.resizeObserver) live.resizeObserver.disconnect();
    live.state.manual = { x: 0, y: 0 };
    live = null;
  }
  function mount(canvas, options = {}) {
    unmount();
    if (!canvas || typeof canvas.getContext !== 'function') return false;
    const ctx = canvas.getContext('2d'); if (!ctx) return false;
    const caseKey = String(options.caseKey || 'preview');
    const state = saved && saved.caseKey === caseKey ? saved : { caseKey, player: { x: 6.5, y: 8.5 }, path: [], pending: null, destination: null, manual: { x: 0, y: 0 }, facingBack: true, walking: false, animation: 0 };
    live = { canvas, ctx, options, state, listeners: [], keys: new Set(), width: 0, height: 0, view: null, surface: makeSurface(), hits: [], lastHint: null, lastNear: null, lastFrame: null, raf: null };
    const mounted = live;
    const listen = (target, name, fn, settings) => { target.addEventListener(name, fn, settings); mounted.listeners.push([target, name, fn, settings]); };
    canvas.style.touchAction = 'none'; canvas.style.imageRendering = 'pixelated';
    if (!canvas.getAttribute('aria-label')) canvas.setAttribute('aria-label', 'Standard patient room with a clinical team. Tap a station to walk there, or use arrow keys and E to interact.');
    if (!canvas.hasAttribute('tabindex')) canvas.setAttribute('tabindex', '0');
    listen(canvas, 'pointerdown', e => {
      if (blockedInput() || !live.view) return;
      if (e.button != null && e.button !== 0) return;
      e.preventDefault(); canvas.focus({ preventScroll: true });
      const rect = canvas.getBoundingClientRect(), view = live.view;
      const x = ((e.clientX - rect.left) * live.width / (rect.width || live.width) - view.ox) / view.scale;
      const y = ((e.clientY - rect.top) * live.height / (rect.height || live.height) - view.oy) / view.scale;
      const hit = live.hits.slice().reverse().find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
      if (hit) interact(hit.id);
      else { const p = unproject(x, y); if (p.x >= 0 && p.x < COLS && p.y >= 0 && p.y < ROWS) travel(p); }
    });
    listen(canvas, 'pointermove', e => {
      if (!live?.view || e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect(), view = live.view;
      const x = ((e.clientX - rect.left) * live.width / (rect.width || live.width) - view.ox) / view.scale, y = ((e.clientY - rect.top) * live.height / (rect.height || live.height) - view.oy) / view.scale;
      const hovered = live.hits.slice().reverse().find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h); live.hoveredStation = hovered?.id || null; canvas.style.cursor = hovered ? 'pointer' : 'crosshair';
    });
    listen(canvas, 'pointerleave', () => { if (live) live.hoveredStation = null; });
    listen(window, 'keydown', e => {
      if (blockedInput() || focusedField() || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(k)) { e.preventDefault(); live.keys.add(k); }
      else if ((k === 'e' || k === ' ') && !e.repeat) { e.preventDefault(); interact(); }
    });
    listen(window, 'keyup', e => { if (live) live.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); });
    listen(window, 'blur', stopMovement);
    listen(window, 'resize', sizeCanvas);
    if (typeof ResizeObserver !== 'undefined') { mounted.resizeObserver = new ResizeObserver(sizeCanvas); mounted.resizeObserver.observe(canvas); }
    sizeCanvas(); inform(true); draw(ctx, mounted.width, mounted.height);
    function frame(now) {
      if (live !== mounted) return;
      if (canvas.isConnected === false) { unmount(); return; }
      const dt = mounted.lastFrame === null ? 0 : clamp((now - mounted.lastFrame) / 1000, 0, .06);
      mounted.lastFrame = now; update(dt);
      if (live !== mounted) return;
      draw(ctx, mounted.width, mounted.height);
      mounted.raf = requestAnimationFrame(frame);
    }
    if (typeof requestAnimationFrame === 'function') mounted.raf = requestAnimationFrame(frame);
    if (typeof options.onReady === 'function') options.onReady();
    return true;
  }
  function updateOptions(options = {}) { if (!live) return false; live.options = { ...live.options, ...options }; if (options.paused) stopMovement(); inform(false); return true; }
  function inspect() {
    const state = live?.state || saved;
    return { mounted: !!live, caseKey: state?.caseKey || null, player: state ? { ...state.player } : null, walking: !!state?.walking, path: state ? state.path.map(p => ({ ...p })) : [], destination: state?.destination ? { ...state.destination } : null, pending: state?.pending || null, nearest: nearestStation()?.id || null, art: 'shared-pixel-grid', scene: 'patient-room', patientVariant: live?.options.patientVariant || 'adult', team: TEAM.map(m => ({ ...m })), stations: STATIONS.map(s => ({ id: s.id, title: s.title, approach: { ...s.approach } })) };
  }
  window.PulseWorld = {
    mount, unmount, interact, moveDirection, stopMovement, updateOptions,
    nearest: () => { const station = nearestStation(); return station ? { id: station.id, title: station.title, hint: station.hint } : null; },
    inspect,
    __test: { COLS, ROWS, point, unproject, walkable, clearPoint, closestWalkable, pathfind, stations: STATIONS.map(s => ({ id: s.id, approach: { ...s.approach } })) }
  };
})();
