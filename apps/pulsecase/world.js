/* Pulse//Case — a navigable 2.5D ambulance patient compartment.
 * The scene owns presentation and movement only. Clinical state stays in app.js. */
(function () {
  'use strict';
  const COLS = 14, ROWS = 8, HALF_W = 12, HALF_H = 6;
  const PALETTE = window.PulsePixel?.palette || { ink: '#293d4c', paper: '#fff7e9', cream: '#ece9d7', mint: '#a8cbbb', mintLight: '#d7e7d0', mintDark: '#739787', teal: '#447f79', coral: '#d99488', blue: '#7da8c2', navy: '#3e627d', gold: '#dfbc70', floor: '#d6e2ce', floorLight: '#e4ead7', shadow: '#a7bdae', metal: '#b2c9c7', metalShade: '#7e9b9f' };
  const ENTRY = { x: 2.5, y: 6.5 };
  const TEAM = [
    { role: 'airway', title: 'Airway', x: 3.4, y: 4.1, approach: { x: 3, y: 5 } },
    { role: 'assessment', title: 'Assessment', x: 7, y: 7.6, approach: { x: 7, y: 6 } },
    { role: 'treatment', title: 'Treatment', x: 11.2, y: 2.6, approach: { x: 10, y: 2 } }
  ];
  const STATIONS = [
    { id: 'patient', title: 'Patient', hint: 'Assess your patient', x: 8.1, y: 4.4, approach: { x: 6, y: 5 }, width: 58, height: 48 },
    { id: 'monitor', title: 'Monitor', hint: 'Open the mounted patient monitor', x: 5.5, y: .65, z: 16, approach: { x: 5, y: 1 }, width: 24, height: 24 },
    { id: 'equipment', title: 'Care', hint: 'Open the secured treatment supplies', x: 12.8, y: 1.1, approach: { x: 12, y: 2 }, width: 28, height: 33 },
    { id: 'handoff', title: 'Chart', hint: 'Prepare your patient handoff', x: 2, y: .8, z: 16, approach: { x: 2, y: 1 }, width: 24, height: 18 },
    ...TEAM.map(m => ({ id: m.role, title: m.title, hint: 'Assign work to the ' + m.role + ' clinician', x: m.x, y: m.y, approach: m.approach, width: 34, height: 38, direct: true }))
  ];
  const BLOCKS = new Set();
  function blockRect(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) BLOCKS.add(i + ',' + j); }
  blockRect(7, 3, 3, 2); // Secured stretcher.
  blockRect(0, 0, 14, 1); // Side-wall base cabinetry and equipment mounts.
  blockRect(9, 1, 5, 1); // Supply worktop along the forward side wall.
  blockRect(9, 7, 5, 1); // Attendant bench against the open-side cutaway.
  blockRect(1, 2, 1, 1); // Secured oxygen cylinder bracket.
  blockRect(3, 4, 1, 1); // Airway clinician at the head end.
  blockRect(7, 7, 1, 1); // Assessment clinician alongside the stretcher.
  blockRect(11, 2, 1, 1); // Treatment clinician at the supply side.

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
    const text = live.options.paused ? (document.querySelector('.game-drawer') ? 'Close the panel to move' : 'Case paused') : destination ? 'Walking to ' + destination.title.toLowerCase() + '…' : nearby ? nearby.hint : 'Tap a clinician to assign work. Tap the floor to move.';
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
    if (station.direct || !id || Math.hypot(live.state.player.x - station.approach.x - .5, live.state.player.y - station.approach.y - .5) <= .72) {
      live.state.path = []; live.state.pending = null; live.state.destination = null; live.state.walking = false; stopMovement();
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
    const h = 51;
    // Rear double doors and a long ambulance-side wall form the cutaway cabin.
    poly(ctx, [point(0, 0), point(COLS, 0), point(COLS, 0, h), point(0, 0, h)], PALETTE.mintLight, PALETTE.ink);
    poly(ctx, [point(0, 0), point(0, ROWS), point(0, ROWS, h), point(0, 0, h)], PALETTE.cream, PALETTE.ink);
    poly(ctx, [point(0, 0, h), point(COLS, 0, h), point(COLS, -.2, h + 3), point(-.2, -.2, h + 3), point(-.2, ROWS, h + 3), point(0, ROWS, h)], PALETTE.paper, PALETTE.ink);
    for (const [a, b] of [[.65, 3.8], [4.2, 7.35]]) {
      poly(ctx, [point(0, a, 2), point(0, b, 2), point(0, b, 46), point(0, a, 46)], PALETTE.paper, PALETTE.metalShade);
      poly(ctx, [point(0, a + .35, 40), point(0, b - .35, 40), point(0, b - .35, 24), point(0, a + .35, 24)], PALETTE.ink, PALETTE.ink);
      poly(ctx, [point(0, a + .45, 38), point(0, b - .45, 38), point(0, b - .45, 26), point(0, a + .45, 26)], PALETTE.blue, PALETTE.metalShade);
      line(ctx, point(0, a + .55, 35), point(0, b - .65, 31), PALETTE.metal);
      line(ctx, point(.03, a + .25, 14), point(.03, b - .25, 14), PALETTE.metalShade);
    }
    line(ctx, point(.02, 4, 3), point(.02, 4, 47), PALETTE.ink);
    for (const y of [3.4, 4.6]) { const q = point(.06, y, 18); ctx.fillStyle = PALETTE.ink; ctx.fillRect(Math.round(q.x), Math.round(q.y) - 3, 2, 7); ctx.fillStyle = PALETTE.gold; ctx.fillRect(Math.round(q.x), Math.round(q.y) - 2, 1, 5); }
    // Flush overhead cabinets; each latch and supply window shares the pixel grid.
    for (let x = 1.3; x < 13; x += 2.15) {
      poly(ctx, [point(x, 0, 47), point(x + 1.95, 0, 47), point(x + 1.95, 0, 31), point(x, 0, 31)], PALETTE.paper, PALETTE.ink);
      poly(ctx, [point(x + .15, 0, 44), point(x + 1.8, 0, 44), point(x + 1.8, 0, 35), point(x + .15, 0, 35)], PALETTE.metal, PALETTE.metalShade);
      const latch = point(x + 1.6, .02, 33); ctx.fillStyle = PALETTE.ink; ctx.fillRect(Math.round(latch.x), Math.round(latch.y), 2, 1);
      for (const dx of [.4, .9, 1.35]) { const supply = point(x + dx, .02, 38); ctx.fillStyle = dx === .9 ? PALETTE.coral : PALETTE.paper; ctx.fillRect(Math.round(supply.x), Math.round(supply.y) - 2, 3, 4); }
    }
    // A long ceiling light and a separate grab rail identify a vehicle interior.
    line(ctx, point(1, .25, 52), point(12.8, .25, 52), PALETTE.metalShade);
    line(ctx, point(1, .25, 51), point(12.8, .25, 51), PALETTE.paper);
    line(ctx, point(2.2, .55, 27), point(8.4, .55, 27), PALETTE.gold);
    for (const x of [2.2, 5.3, 8.4]) line(ctx, point(x, .55, 27), point(x, 0, 28), PALETTE.ink);
    // Outlet panel is equipment only; it conveys no connected therapy.
    poly(ctx, [point(6.8, .03, 23), point(8.6, .03, 23), point(8.6, .03, 15), point(6.8, .03, 15)], PALETTE.paper, PALETTE.metalShade);
    for (const [x, color] of [[7.2, PALETTE.teal], [8, PALETTE.coral]]) { const q = point(x, .04, 19); ctx.fillStyle = color; ctx.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 1, 3, 3); }
  }
  function drawFloor(ctx) {
    // Ribbed nonslip cabin floor and cot loading track, with no room tiles.
    poly(ctx, [point(0, ROWS), point(COLS, ROWS), point(COLS, 0), point(COLS, 0, -7), point(COLS, ROWS, -7), point(0, ROWS, -7)], PALETTE.paper, PALETTE.ink);
    surface(ctx, 0, 0, COLS, ROWS, 0, PALETTE.metal, PALETTE.ink);
    for (let x = .4; x < COLS; x += .55) line(ctx, point(x, .2), point(x, ROWS - .2), PALETTE.shadow);
    surface(ctx, 0, 0, COLS, .15, 3, PALETTE.metalShade); surface(ctx, 0, 0, .15, ROWS, 3, PALETTE.metalShade);
    for (const y of [3.2, 4.85]) { surface(ctx, .3, y, 10.8, .13, 1, PALETTE.metalShade); surface(ctx, .3, y + .05, 10.8, .05, 2, PALETTE.paper); }
    // The rear threshold and short open-side sill make the body cutaway explicit.
    surface(ctx, .1, .3, .4, ROWS - .6, 2, PALETTE.ink, PALETTE.ink);
    for (let y = .5; y < ROWS - .5; y += .5) surface(ctx, .12, y, .35, .22, 3, PALETTE.gold);
    surface(ctx, 0, ROWS - .12, COLS, .12, 3, PALETTE.paper, PALETTE.metalShade);
  }
  const FONT = {
    A:['010','101','111','101','101'], S:['011','100','010','001','110'], W:['10001','10001','10101','11011','10001'], Y:['101','101','010','010','010'], C:['011','100','100','100','011'], E:['111','100','110','100','111'], H:['101','101','111','101','101'], I:['111','010','010','010','111'], M:['10001','11011','10101','10001','10001'], N:['1001','1101','1011','1001','1001'], O:['010','101','101','101','010'], P:['110','101','110','100','100'], R:['110','101','110','101','101'], T:['111','010','010','010','010'], U:['101','101','101','101','111']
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
  const FRAME = { width: 312, height: 208, ox: 110, oy: 58 };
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
    const working = workingRoles();
    const objects = [
      { depth: 3, draw: () => { for (let x = 1; x < 4; x++) { box(ctx, x, .12, .95, .75, 13, PALETTE.paper, PALETTE.metalShade, PALETTE.metal); const q = point(x + .5, .9, 7); ctx.fillStyle = PALETTE.ink; ctx.fillRect(Math.round(q.x), Math.round(q.y), 3, 1); } } },
      { depth: 4.4, draw: () => { const q = point(1.5, 2.6); ctx.fillStyle = PALETTE.ink; ctx.fillRect(Math.round(q.x) - 4, Math.round(q.y) - 25, 9, 25); ctx.fillStyle = PALETTE.mint; ctx.fillRect(Math.round(q.x) - 3, Math.round(q.y) - 23, 7, 21); ctx.fillStyle = PALETTE.metalShade; ctx.fillRect(Math.round(q.x) - 3, Math.round(q.y) - 12, 7, 3); ctx.fillRect(Math.round(q.x) - 3, Math.round(q.y) - 4, 7, 2); ctx.fillStyle = PALETTE.gold; ctx.fillRect(Math.round(q.x) - 2, Math.round(q.y) - 27, 5, 3); } },
      { depth: 13.1, draw: () => { for (let x = 9; x < 14; x++) { box(ctx, x, .12, .95, 1.3, 15, PALETTE.paper, PALETTE.metalShade, PALETTE.metal); const q = point(x + .5, 1.5, 8); ctx.fillStyle = PALETTE.ink; ctx.fillRect(Math.round(q.x) - 1, Math.round(q.y), 3, 1); } } },
      { depth: 20, draw: () => { box(ctx, 9, 7.05, 4.85, .85, 10, PALETTE.navy, PALETTE.metalShade, PALETTE.metal); for (let x = 9.15; x < 13.5; x += 1.2) { surface(ctx, x, 7.1, 1.05, .7, 11, PALETTE.blue, PALETTE.ink); const q = point(x + .5, 7.83, 10); ctx.fillStyle = PALETTE.gold; ctx.fillRect(Math.round(q.x), Math.round(q.y), 2, 3); } } },
      ...STATIONS.filter(s => !s.direct).map(s => ({ depth: s.x + s.y, draw: () => {
        const q = point(s.x, s.y, s.z || 0);
        if (!s.z) shadow(ctx, q.x, q.y, s.id === 'patient' ? 53 : 22);
        if (nearestStation()?.id === s.id && !s.z) surface(ctx, s.x - .55, s.y - .55, 1.1, 1.1, 1, PALETTE.cream, PALETTE.gold);
        if (s.id === 'patient') window.PulsePixel?.drawPatient(ctx, Math.round(q.x), Math.round(q.y), { variant: ['adult', 'child', 'infant'].includes(live.options.patientVariant) ? live.options.patientVariant : 'adult', ...live.options.patientAppearance, ...live.options.patientVisual, stretcher: true });
        else prop(ctx, s.id === 'equipment' ? 'cart' : s.id === 'handoff' ? 'tablet' : 'mounted-monitor', q.x, q.y, { live: !!live.options.monitorOn });
      } })),
      ...TEAM.map(member => ({ depth: member.x + member.y, draw: () => {
        const q = point(member.x, member.y), busy = working.has(member.role), frame = Math.floor(live.state.animation * 3) % 2;
        shadow(ctx, q.x, q.y, 16);
        if (busy) { ctx.fillStyle = PALETTE.gold; ctx.fillRect(Math.round(q.x) - 5, Math.round(q.y) - 36, 3, 2); ctx.fillRect(Math.round(q.x), Math.round(q.y) - 36, 3, 2); if (frame) ctx.fillRect(Math.round(q.x) + 5, Math.round(q.y) - 36, 3, 2); }
        person(ctx, member.role, q.x, q.y, { working: busy, frame });
      } })),
      { depth: live.state.player.x + live.state.player.y, draw: () => {
        const q = point(live.state.player.x, live.state.player.y); shadow(ctx, q.x, q.y, 16);
        person(ctx, 'lead', q.x, q.y, { back: live.state.facingBack, walking: live.state.walking, frame: Math.floor(live.state.animation * 9) % 2 });
        poly(ctx, [{ x: q.x - 3, y: q.y - 34 }, { x: q.x + 3, y: q.y - 34 }, { x: q.x, y: q.y - 31 }], PALETTE.paper, PALETTE.mintDark);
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
    for (const s of STATIONS.filter(s => !s.direct)) {
      const q = point(s.x, s.y, s.z || 0), active = nearby?.id === s.id;
      if (active || live.hoveredStation === s.id) { const dx = s.id === 'patient' ? 0 : s.id === 'monitor' ? 0 : 0; const dy = s.id === 'patient' ? 7 : 5; live.hits.push({ ...label(ctx, q.x + dx, q.y + dy, s.title, active), id: s.id }); }
      live.hits.push({ x: q.x - s.width / 2, y: q.y - s.height, w: s.width, h: s.height + 3, id: s.id });
    }
    // Role hit targets are distinct and have priority over all furnishing targets.
    // Each expands the exact 20×31 sprite to34×38native pixels without covering
    // the patient or mounted monitor. Tapping never queues a walking route.
    for (const s of STATIONS.filter(s => s.direct)) {
      const q = point(s.x, s.y), active = nearby?.id === s.id;
      if (active || live.hoveredStation === s.id) live.hits.push({ ...label(ctx, q.x, q.y + 7, s.title, active), id: s.id });
      live.hits.push({ x: q.x - s.width / 2, y: q.y - s.height, w: s.width, h: s.height + 3, id: s.id });
    }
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
    const state = saved && saved.caseKey === caseKey ? saved : { caseKey, player: { ...ENTRY }, path: [], pending: null, destination: null, manual: { x: 0, y: 0 }, facingBack: true, walking: false, animation: 0 };
    live = { canvas, ctx, options, state, listeners: [], keys: new Set(), width: 0, height: 0, view: null, surface: makeSurface(), hits: [], lastHint: null, lastNear: null, lastFrame: null, raf: null };
    const mounted = live;
    const listen = (target, name, fn, settings) => { target.addEventListener(name, fn, settings); mounted.listeners.push([target, name, fn, settings]); };
    canvas.style.touchAction = 'none'; canvas.style.imageRendering = 'pixelated';
    if (!canvas.getAttribute('aria-label')) canvas.setAttribute('aria-label', 'Ambulance patient compartment. Tap the assessment, airway or treatment clinician to assign work. Tap the floor to walk, or use arrow keys and E.');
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
  function workingRoles() { const roles = Array.isArray(live?.options.teamTaskRoles) ? live.options.teamTaskRoles : [live?.options.teamTaskRole]; return new Set(roles.filter(role => TEAM.some(member => member.role === role))); }
  function updateOptions(options = {}) { if (!live) return false; live.options = { ...live.options, ...options }; if (options.paused) stopMovement(); inform(false); return true; }
  function inspect() {
    const state = live?.state || saved;
    return { mounted: !!live, caseKey: state?.caseKey || null, player: state ? { ...state.player } : null, walking: !!state?.walking, path: state ? state.path.map(p => ({ ...p })) : [], destination: state?.destination ? { ...state.destination } : null, pending: state?.pending || null, nearest: nearestStation()?.id || null, art: 'shared-pixel-grid', scene: 'ambulance-interior', patientVariant: live?.options.patientVariant || 'adult', patientAppearance: live?.options.patientAppearance ? { ...live.options.patientAppearance } : null, team: TEAM.map(m => ({ ...m, working: workingRoles().has(m.role) })), view: live?.view ? { ...live.view } : null, hits: live ? live.hits.map(hit => ({ ...hit })) : [], stations: STATIONS.map(s => ({ id: s.id, title: s.title, direct: !!s.direct, approach: { ...s.approach } })) };
  }
  window.PulseWorld = {
    mount, unmount, interact, moveDirection, stopMovement, updateOptions,
    nearest: () => { const station = nearestStation(); return station ? { id: station.id, title: station.title, hint: station.hint } : null; },
    inspect,
    __test: { COLS, ROWS, ENTRY, FRAME, point, unproject, walkable, clearPoint, closestWalkable, pathfind, stations: STATIONS.map(s => ({ ...s, approach: { ...s.approach } })) }
  };
})();
