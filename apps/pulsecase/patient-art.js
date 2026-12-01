/* Original patient art: one layered pixel rig, shared by every age/sex preset.
 * Portraits and room sprites use the same profile, pose and equipment state.
 * No diagnosis, measurements or treatment effects are inferred here. */
(function () {
  'use strict';
  const C = Object.freeze({ ink: '#303b3b', contour: '#50544b', paper: '#eee9d8', linen: '#d6d6bc', linenShade: '#b5b99e',
    cot: '#8b9e93', cotShade: '#5e756e', metal: '#adb8ac', metalDark: '#667d78', teal: '#557d73', tealShade: '#385b55',
    shirt: '#aab9a2', shirtLight: '#cbd1b4', shirtShade: '#7d9280', blanket: '#64887d', blanketLight: '#82a193', blanketShade: '#486b64',
    hair: '#50443b', hairLight: '#736251', gray: '#a2a298', grayShade: '#737d77', tape: '#e8d5ac', tube: '#bed4c5', lead: '#728f93', white: '#f1e7d4' });
  const SKIN = Object.freeze({
    light: { base: '#d6a482', shade: '#b77e63', light: '#e8be96', deep: '#925f50', lip: '#a27063' },
    medium: { base: '#ad7958', shade: '#89583f', light: '#c6936b', deep: '#694639', lip: '#87574a' },
    deep: { base: '#79543f', shade: '#5b4034', light: '#996e50', deep: '#43352d', lip: '#69473b' }
  });
  const RIGS = Object.freeze({
    neonate: { head: [17, 20], top: 57, shoulder: 25, body: 29, hand: 14, blanket: 104 },
    infant: { head: [21, 25], top: 45, shoulder: 31, body: 34, hand: 19, blanket: 106 },
    toddler: { head: [24, 29], top: 34, shoulder: 38, body: 39, hand: 23, blanket: 109 },
    child: { head: [25, 32], top: 25, shoulder: 44, body: 45, hand: 28, blanket: 111 },
    adolescent: { head: [26, 35], top: 17, shoulder: 51, body: 51, hand: 33, blanket: 114 },
    adult: { head: [28, 37], top: 13, shoulder: 58, body: 54, hand: 36, blanket: 116 },
    'older-adult': { head: [27, 37], top: 17, shoulder: 54, body: 50, hand: 33, blanket: 116 }
  });
  const bounds = Object.freeze({ portrait: Object.freeze({ width: 128, height: 144, anchorX: 64, anchorY: 144 }), world: Object.freeze({ width: 58, height: 48, anchorX: 29, anchorY: 48 }), clinician: Object.freeze({ width: 48, height: 100, anchorX: 24, anchorY: 100 }) });
  const poses = Object.freeze(['reclined', 'supine', 'seated']);
  const cache = new Map();
  function shape() {
    const pixels = [];
    function rect(x, y, w, h, color) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (w > 0 && h > 0) pixels.push({ x, y, w, h, color }); }
    function poly(points, color) {
      const lo = Math.floor(Math.min(...points.map(p => p[1]))), hi = Math.ceil(Math.max(...points.map(p => p[1])));
      for (let y = lo; y < hi; y++) {
        const hits = [], line = y + .5;
        for (let i = 0; i < points.length; i++) { const a = points[i], b = points[(i + 1) % points.length]; if ((a[1] <= line && b[1] > line) || (b[1] <= line && a[1] > line)) hits.push(a[0] + (line - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
        hits.sort((a, b) => a - b);
        for (let i = 0; i + 1 < hits.length; i += 2) { const x = Math.ceil(hits[i] - .5); rect(x, y, Math.ceil(hits[i + 1] - .5) - x, 1, color); }
      }
    }
    function line(x1, y1, x2, y2, color) { let x = Math.round(x1), y = Math.round(y1); x2 = Math.round(x2); y2 = Math.round(y2); const dx = Math.abs(x2 - x), sx = x < x2 ? 1 : -1, dy = -Math.abs(y2 - y), sy = y < y2 ? 1 : -1; let e = dx + dy; while (true) { rect(x, y, 1, 1, color); if (x === x2 && y === y2) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x += sx; } if (e2 <= dx) { e += dx; y += sy; } } }
    return { pixels, rect, poly, line };
  }
  function config(options = {}) {
    const profile = window.PulsePatientModel?.resolve(options) || { ageBand: RIGS[options.ageBand] ? options.ageBand : 'adult', sex: options.sex || 'unspecified', skinTone: SKIN[options.skinTone] ? options.skinTone : 'medium', hair: options.hair || 'swept', grayHair: options.ageBand === 'older-adult' };
    const frame = Math.max(0, Math.floor(Number(options.frame) || 0));
    const breathing = ['normal', 'labored', 'none', 'unassessed'].includes(options.breathing) ? options.breathing : 'unassessed';
    const lift = breathing === 'normal' ? (frame % 16 >= 7 && frame % 16 < 11 ? 1 : 0) : breathing === 'labored' ? [0, 1, 2, 1, 0, 0, 0, 0][frame % 8] : 0;
    const expression = ['neutral', 'pain', 'unresponsive'].includes(options.expression) ? options.expression : 'neutral';
    const skinState = ['baseline', 'pale', 'flushed', 'cyanosed'].includes(options.skinState) ? options.skinState : 'baseline';
    return { ...profile, pose: poses.includes(options.pose) ? options.pose : 'reclined', breathing, expression, skinState,
      lift, blink: expression === 'unresponsive' || frame % 40 === 37 || frame % 40 === 38, devices: { oxygenMask: !!options.devices?.oxygenMask, nasalCannula: !options.devices?.oxygenMask && !!options.devices?.nasalCannula, iv: !!options.devices?.iv, ecg: !!options.devices?.ecg } };
  }
  function skinFor(o) {
    const p = { ...SKIN[o.skinTone] };
    if (o.skinState === 'pale') { p.base = ({ light: '#d4b599', medium: '#ac9475', deep: '#887664' })[o.skinTone]; p.light = p.base; }
    if (o.skinState === 'flushed') p.base = ({ light: '#d9957d', medium: '#b77459', deep: '#825040' })[o.skinTone];
    if (o.skinState === 'cyanosed') p.lip = '#78858e';
    return p;
  }
  function rigFor(o) {
    const a = RIGS[o.ageBand], young = ['neonate', 'infant'].includes(o.ageBand);
    const mature = ['adolescent', 'adult', 'older-adult'].includes(o.ageBand);
    const shoulder = a.shoulder + (mature && o.sex === 'male' ? 4 : mature && o.sex === 'female' ? -2 : 0);
    const top = a.top + (o.pose === 'supine' ? 9 : o.pose === 'seated' ? -5 : 0) - o.lift;
    const hw = a.head[0] + (mature && o.sex === 'male' ? 2 : 0), hh = a.head[1];
    const cx = 64, hx = cx - Math.floor(hw / 2), neckY = top + hh - 2, shoulderY = neckY + 6;
    const hipY = Math.min(124, shoulderY + a.body);
    return { cx, hx, top, hw, hh, neckY, shoulder, shoulderY, hipY, young, mature, blanketY: Math.min(125, a.blanket + (o.pose === 'supine' ? 4 : 0)),
      face: { x: cx, y: top + Math.floor(hh / 2) }, mouth: { x: cx, y: top + Math.floor(hh * .79) }, chest: { x: cx, y: shoulderY + 17 - o.lift },
      leftHand: { x: cx - Math.floor(shoulder / 2) + 4, y: young ? top + hh + 12 : hipY - 3 }, rightHand: { x: cx + Math.floor(shoulder / 2) - 4, y: young ? top + hh + 12 : hipY - 3 } };
  }
  function face(s, o, rig, scale = 1) {
    const { hx: x, top: y, hw: w, hh: h, cx } = rig, r = s.rect, p = s.poly, sk = skinFor(o);
    const bald = o.hair === 'bald', hair = o.grayHair ? C.grayShade : C.hair, hairHi = o.grayHair ? C.gray : C.hairLight;
    const long = ['bob', 'long'].includes(o.hair) && !rig.young;
    if (long) { p([[x - 3, y + 6], [x + 3, y - 2], [x + w - 2, y - 2], [x + w + 4, y + 6], [x + w + 5, y + h + 9], [x - 5, y + h + 9]], C.ink); p([[x - 2, y + 7], [x + 4, y], [x + w - 3, y], [x + w + 3, y + 7], [x + w + 3, y + h + 7], [x - 3, y + h + 7]], hair); r(x - 2, y + 10, 2, h - 4, hairHi); }
    const jaw = rig.mature && o.sex === 'male' ? 4 : rig.young ? 3 : 5;
    const points = rig.young ? [[x + 5, y], [x + w - 5, y], [x + w - 1, y + 4], [x + w, y + h - 7], [x + w - 2, y + h - 3], [cx + 3, y + h - 1], [cx - 3, y + h - 1], [x + 2, y + h - 3], [x, y + h - 7], [x + 1, y + 4]] : [[x + 5, y], [x + w - 5, y], [x + w - 1, y + 5], [x + w, y + h - 12], [x + w - jaw, y + h - 3], [cx + 3, y + h], [cx - 3, y + h], [x + jaw, y + h - 3], [x, y + h - 12], [x + 1, y + 5]];
    p(points, C.contour);
    p(points.map(([xx, yy]) => [xx < cx ? xx + 1 : xx > cx ? xx - 1 : xx, yy < y + h / 2 ? yy + 1 : yy - 1]), sk.base);
    p([[x + 2, y + 7], [x + 5, y + 5], [x + 5, y + h - 10], [cx - 2, y + h - 3], [x + jaw, y + h - 4], [x + 1, y + h - 13]], sk.shade);
    p([[x + w - 5, y + 6], [x + w - 2, y + 10], [x + w - 2, y + h - 13], [x + w - 6, y + h - 7], [x + w - 5, y + h - 14]], sk.light);
    const eyesY = y + Math.round(h * .45), left = cx - Math.max(4, Math.round(w * .23)), right = cx + Math.max(3, Math.round(w * .19));
    r(x - 1, eyesY - 1, 2, 6, sk.shade); r(x + w - 1, eyesY - 1, 2, 6, sk.shade);
    if (!bald) {
      p([[x, y + 8], [x, y + 3], [x + 4, y - 1], [x + w - 5, y - 1], [x + w, y + 4], [x + w, y + 10], [x + w - 3, y + 6], [cx + 3, y + 5], [cx - 2, y + 8], [x + 4, y + 6], [x + 3, y + 12]], hair);
      if (o.hair === 'swept' || long) { p([[x + 4, y + 1], [cx + 4, y - 3], [x + w - 3, y + 1], [cx + 4, y + 3], [cx - 3, y + 7], [x + 5, y + 6]], hair); s.line(x + 4, y + 2, cx + 3, y, hairHi); }
      else { r(x + 5, y + 1, w - 11, 1, hairHi); r(x + 2, y + 5, 2, 7, hair); r(x + w - 3, y + 5, 2, 7, hair); }
    } else { r(x + 6, y + 2, Math.max(2, w - 12), 1, sk.light); }
    // Eyelid, pupil and brow are independent layers, not a fixed face bitmap.
    for (const ex of [left, right]) {
      if (!rig.young) r(ex - 1, eyesY - 2, 5, 1, sk.deep);
      if (o.blink || o.expression === 'pain') r(ex - 1, eyesY + 1, 5, 1, C.contour);
      else { r(ex - 1, eyesY, 5, 2, sk.light); r(ex + 1, eyesY, 2, 2, C.ink); r(ex - 1, eyesY, 5, 1, sk.deep); }
    }
    if (o.expression === 'pain') { s.line(left - 1, eyesY - 3, left + 3, eyesY - 1, sk.deep); s.line(right - 1, eyesY - 1, right + 3, eyesY - 3, sk.deep); }
    const noseY = eyesY + 2;
    if (rig.young) { r(cx, noseY + 1, 2, 1, sk.shade); r(x + 3, noseY + 2, 2, 2, sk.light); r(x + w - 5, noseY + 2, 2, 2, sk.light); }
    else { s.line(cx + 1, noseY, cx + 1, noseY + Math.round(h * .13), sk.shade); r(cx - 1, noseY + Math.round(h * .13), 4, 1, sk.shade); r(cx + 1, noseY + 1, 1, 3, sk.light); }
    r(rig.mouth.x - (rig.young ? 1 : 3), rig.mouth.y, rig.young ? 3 : 6, o.expression === 'pain' ? 2 : 1, o.expression === 'pain' ? sk.deep : sk.lip);
    r(rig.mouth.x - 1, rig.mouth.y + 2, 3, 1, sk.light);
    if (o.ageBand === 'older-adult') {
      r(cx - 6, y + 10, 11, 1, sk.shade); r(cx - 4, y + 8, 8, 1, sk.shade);
      r(left - 1, eyesY + 4, 4, 1, sk.shade); r(right, eyesY + 4, 4, 1, sk.shade);
      s.line(cx - 6, rig.mouth.y - 3, cx - 7, rig.mouth.y + 2, sk.shade); s.line(cx + 6, rig.mouth.y - 3, cx + 7, rig.mouth.y + 2, sk.shade);
    }
    if (o.ageBand === 'neonate') { p([[x, y + 6], [x + 1, y + 2], [x + 5, y - 1], [x + w - 5, y - 1], [x + w - 1, y + 2], [x + w, y + 6]], C.linen); r(x, y + 5, w, 2, C.paper); r(x + 4, y + 1, w - 8, 1, C.paper); }
    return sk;
  }
  function portrait(o) {
    const s = shape(), r = s.rect, p = s.poly, a = rigFor(o), sk = skinFor(o), { cx, shoulderY: sy, shoulder: sw, hipY } = a;
    const left = cx - Math.floor(sw / 2), right = cx + Math.floor(sw / 2);
    // Shared cot/pillow layer: every template is anchored at the same bed foot.
    p([[28, 7], [100, 7], [111, 115], [104, 140], [24, 140], [17, 115]], C.ink);
    p([[30, 9], [98, 9], [108, 115], [102, 138], [26, 138], [20, 115]], C.cotShade);
    p([[33, 12], [95, 12], [103, 111], [96, 132], [32, 132], [25, 111]], C.linenShade);
    p([[35, 13], [93, 13], [100, 107], [94, 126], [34, 126], [28, 107]], C.linen);
    const py = Math.max(14, a.top - 5), ph = a.hh + 10;
    p([[39, py], [88, py], [92, py + ph - 4], [87, py + ph], [37, py + ph], [34, py + 5]], C.linenShade);
    p([[40, py + 1], [86, py + 1], [90, py + ph - 5], [86, py + ph - 2], [38, py + ph - 2], [36, py + 6]], C.paper);
    r(40, py + 3, 44, 1, C.white);
    // Torso and arms reuse the same skeleton, with age-driven limb lengths.
    p([[left + 9, sy], [cx - 6, sy - 4], [cx + 6, sy - 4], [right - 9, sy], [right, sy + 9], [right - 4, hipY], [left + 4, hipY], [left, sy + 9]], C.contour);
    p([[left + 10, sy + 1], [cx - 6, sy - 3], [cx + 6, sy - 3], [right - 10, sy + 1], [right - 2, sy + 10], [right - 5, hipY - 1], [left + 5, hipY - 1], [left + 2, sy + 10]], C.shirt);
    p([[left + 11, sy + 2], [cx - 8, sy - 1], [cx, sy + 7], [cx + 8, sy - 1], [right - 11, sy + 2], [right - 9, hipY - 1], [left + 9, hipY - 1]], C.shirtLight);
    p([[left + 2, sy + 10], [left + 6, sy + 8], [left + 11, hipY - 5], [left + 4, hipY]], C.shirtShade);
    p([[right - 2, sy + 10], [right - 6, sy + 8], [right - 11, hipY - 5], [right - 4, hipY]], C.shirtShade);
    // Neck, collar and center seam stay aligned when breathing moves the torso.
    p([[cx - 5, a.neckY - 3], [cx + 5, a.neckY - 3], [cx + 6, sy], [cx, sy + 6], [cx - 6, sy]], sk.shade);
    p([[cx - 3, a.neckY], [cx + 4, a.neckY], [cx + 4, sy], [cx, sy + 4], [cx - 4, sy]], sk.base);
    s.line(cx - 7, sy, cx, sy + 7, C.shirtShade); s.line(cx, sy + 7, cx + 7, sy, C.shirtShade); r(cx, sy + 8, 1, Math.max(1, hipY - sy - 9), C.shirtShade);
    for (const hand of [a.leftHand, a.rightHand]) { r(hand.x - 3, hand.y - 3, 7, 10, C.contour); r(hand.x - 2, hand.y - 3, 5, 9, sk.base); r(hand.x - 1, hand.y - 2, 3, 1, sk.light); r(hand.x - 2, hand.y + 4, 5, 1, sk.shade); }
    face(s, o, a);
    const by = a.young ? a.top + a.hh : a.blanketY, bottom = o.ageBand === 'neonate' ? Math.min(131, by + 36) : o.ageBand === 'infant' ? Math.min(134, by + 45) : 135;
    const bw = a.young ? sw + 10 : sw + 14, bl = cx - Math.floor(bw / 2), br = cx + Math.floor(bw / 2);
    p([[bl, by], [br, by], [br + 1, bottom - 6], [br - 4, bottom], [bl + 4, bottom], [bl - 1, bottom - 6]], C.contour);
    p([[bl + 1, by + 1], [br - 1, by + 1], [br - 1, bottom - 7], [br - 5, bottom - 2], [bl + 5, bottom - 2], [bl + 1, bottom - 7]], C.blanket);
    r(bl + 2, by + 2, bw - 4, 3, C.blanketLight);
    p([[bl + 3, by + 6], [cx - 4, by + 12], [cx + 12, bottom - 4], [cx + 9, bottom - 3], [cx - 7, by + 14]], C.blanketShade);
    if (a.young) { s.line(br - 2, by + 6, cx - 8, bottom - 8, C.blanketLight); s.line(br - 3, by + 6, cx - 9, bottom - 8, C.blanketLight); for (const hand of [a.leftHand, a.rightHand]) { r(hand.x - 2, hand.y - 1, 4, 4, sk.base); r(hand.x - 1, hand.y - 1, 2, 1, sk.light); } }
    r(18, 91, 4, 32, C.ink); r(19, 92, 2, 30, C.metal); r(106, 91, 4, 32, C.ink); r(107, 92, 2, 30, C.metal);
    r(20, 100, 3, 16, C.metalDark); r(104, 100, 3, 16, C.metalDark);
    devices(s, o, a, false);
    return s.pixels;
  }
  function devices(s, o, a, small) {
    const r = s.rect, p = s.poly, mouth = a.mouth, chest = a.chest;
    if (o.devices.ecg) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [1, 1]]) { const x = chest.x + dx * (small ? 2 : 11), y = chest.y + dy * (small ? 3 : 13); r(x - 1, y - 1, small ? 2 : 4, small ? 2 : 4, C.white); r(x, y, 1, 1, C.lead); s.line(x, y + 2, small ? 48 : 109, small ? 31 : 113, C.lead); }
    }
    if (o.devices.nasalCannula) {
      const half = small ? 3 : Math.round(a.hw / 2);
      s.line(mouth.x - half, mouth.y - 3, mouth.x, mouth.y - 2, C.tube); s.line(mouth.x, mouth.y - 2, mouth.x + half, mouth.y - 3, C.tube);
      s.line(mouth.x + half, mouth.y - 3, mouth.x + half + (small ? 2 : 7), chest.y + 8, C.tube);
      r(mouth.x - 1, mouth.y - 3, 1, 2, C.tube); r(mouth.x + 1, mouth.y - 3, 1, 2, C.tube);
    }
    if (o.devices.oxygenMask) {
      const w = small ? 5 : Math.max(8, Math.round(a.hw * .46)), h = small ? 4 : 10, x = mouth.x - Math.floor(w / 2), y = mouth.y - (small ? 2 : 4);
      r(mouth.x - Math.floor(a.hw / 2), y + 2, a.hw, 1, C.cotShade);
      p([[x + 2, y], [x + w - 2, y], [x + w, y + h - 3], [x + w - 2, y + h], [x + 2, y + h], [x, y + h - 3]], C.metalDark);
      p([[x + 2, y + 1], [x + w - 2, y + 1], [x + w - 1, y + h - 3], [x + w - 2, y + h - 1], [x + 2, y + h - 1], [x + 1, y + h - 3]], C.tube);
      r(mouth.x, y + h - 1, 2, small ? 4 : 8, C.white); s.line(mouth.x + 1, y + h + 4, small ? 43 : 99, small ? 34 : 123, C.tube);
    }
    if (o.devices.iv) { const hand = a.rightHand; r(hand.x - 2, hand.y - 1, small ? 3 : 6, small ? 2 : 3, C.tape); r(hand.x, hand.y - 2, 1, small ? 3 : 5, C.lead); s.line(hand.x + 1, hand.y, small ? 53 : 116, small ? 22 : 74, C.tube); }
  }
  function world(o) {
    const s = shape(), r = s.rect, p = s.poly, sk = skinFor(o);
    r(10, 25, 3, 12, C.ink); r(44, 35, 3, 9, C.ink); r(10, 26, 2, 10, C.metal); r(44, 36, 2, 7, C.metal);
    r(8, 35, 7, 5, C.ink); r(42, 42, 7, 5, C.ink); r(10, 36, 3, 3, C.metalDark); r(44, 43, 3, 3, C.metalDark);
    p([[12, 28], [14, 28], [45, 41], [43, 41]], C.metalDark); p([[12, 36], [14, 36], [44, 30], [44, 33]], C.metal);
    p([[1, 19], [20, 9], [57, 28], [38, 42], [1, 24]], C.ink); p([[3, 18], [20, 10], [55, 28], [38, 37]], C.paper);
    p([[3, 21], [37, 38], [37, 40], [3, 23]], C.metal); p([[39, 38], [56, 29], [56, 31], [39, 40]], C.metalDark);
    p([[5, 18], [18, 11], [30, 17], [17, 24]], C.linenShade); p([[7, 17], [18, 12], [28, 17], [17, 22]], C.paper);
    const rank = ['neonate', 'infant', 'toddler', 'child', 'adolescent', 'adult', 'older-adult'].indexOf(o.ageBand), tiny = rank < 2, small = rank < 4;
    const w = tiny ? 8 : small ? 10 : o.sex === 'male' ? 13 : 12, h = tiny ? 8 : small ? 11 : 14;
    const x = tiny ? 20 : small ? 16 : 12, y = (tiny ? 14 : small ? 11 : 6) + (o.pose === 'supine' ? 3 : o.pose === 'seated' ? -2 : 0) - (o.lift > 0 ? 1 : 0);
    const start = x + w - 3, end = tiny ? 38 : small ? 42 : 49, feetY = tiny ? 24 : small ? 27 : 30;
    p([[start - 1, y + h - 1], [start + 5, y + h - 4], [end, feetY - 3], [end - 6, feetY + 3], [start - 3, y + h + 3]], C.ink);
    p([[start, y + h - 1], [start + 5, y + h - 3], [end - 2, feetY - 3], [end - 6, feetY + 2], [start - 2, y + h + 2]], C.shirtLight);
    p([[start + 6, y + h + 2], [start + 11, y + h], [end - 2, feetY - 3], [end - 6, feetY + 2]], C.blanket);
    p([[start + 6, y + h + 2], [end - 7, feetY + 1], [end - 6, feetY + 2], [start + 5, y + h + 3]], C.blanketShade);
    const hair = o.grayHair ? C.grayShade : C.hair;
    if (['bob', 'long'].includes(o.hair) && !tiny) r(x - 1, y + 3, w + 2, h - 1, hair);
    p([[x + 3, y], [x + w - 3, y], [x + w, y + 3], [x + w - 1, y + h - 4], [x + w - 4, y + h], [x + 4, y + h], [x + 1, y + h - 4], [x, y + 3]], C.contour);
    p([[x + 3, y + 1], [x + w - 3, y + 1], [x + w - 1, y + 3], [x + w - 2, y + h - 4], [x + w - 4, y + h - 1], [x + 4, y + h - 1], [x + 2, y + h - 4], [x + 1, y + 3]], sk.base);
    r(x + 2, y + 3, 1, h - 6, sk.shade); r(x + w - 3, y + 3, 1, h - 5, sk.light);
    if (o.hair !== 'bald') { r(x + 2, y, w - 4, 2, hair); r(x + 1, y + 2, 2, tiny ? 1 : 4, hair); r(x + w - 3, y + 2, 2, tiny ? 1 : 3, hair); if (o.grayHair) r(x + 3, y, w - 6, 1, C.gray); }
    const ey = y + Math.floor(h * .45); r(x + 3, ey, o.blink ? 2 : 1, 1, C.ink); r(x + w - 4, ey, o.blink ? 2 : 1, 1, C.ink);
    r(x + Math.floor(w / 2), ey + 2, 1, 2, sk.shade); r(x + Math.floor(w / 2) - 1, y + h - 3, 3, 1, sk.lip);
    if (o.ageBand === 'older-adult') { r(x + 3, y + 3, w - 6, 1, sk.shade); r(x + 2, ey + 2, 2, 1, sk.shade); }
    r(start - 3, y + h + 1, 3, 3, sk.base);
    devices(s, o, { hw: w, mouth: { x: x + Math.floor(w / 2), y: y + h - 3 }, chest: { x: start + 3, y: y + h }, rightHand: { x: start - 2, y: y + h + 2 } }, true);
    r(47, 29, 1, 7, C.ink); r(53, 26, 1, 7, C.ink); p([[47, 29], [54, 25], [54, 27], [47, 31]], C.ink); p([[48, 29], [53, 26], [53, 27], [48, 30]], C.paper);
    return s.pixels;
  }
  const CLINICIANS = Object.freeze({
    assessment: { sex: 'female', skinTone: 'medium', hair: 'bob', shirt: '#82937a', light: '#aeb99b', shade: '#596f60', badge: '#cad2b5' },
    airway: { sex: 'male', skinTone: 'deep', hair: 'short', shirt: '#758f99', light: '#a6b5b6', shade: '#526e78', badge: '#ccdad4' },
    treatment: { sex: 'female', skinTone: 'light', hair: 'swept', shirt: '#aa8977', light: '#cfb49a', shade: '#7b6259', badge: '#e5cfb0' }
  });
  function clinician(options = {}) {
    const role = Object.hasOwn(CLINICIANS, options.role) ? options.role : 'assessment', u = CLINICIANS[role];
    const f = Math.max(0, Math.floor(Number(options.frame) || 0)), working = !!options.working, reach = working ? Math.floor(f / 2) % 2 : 0;
    const o = { ageBand: 'adult', sex: u.sex, skinTone: SKIN[options.skinTone] ? options.skinTone : u.skinTone, hair: options.hair || u.hair, grayHair: false, blink: f % 40 >= 37, expression: 'neutral', skinState: 'baseline' };
    const s = shape(), r = s.rect, p = s.poly, sk = skinFor(o), pants = '#526562', pantsShade = '#3d504e';
    // Full human silhouette. All providers share this skeleton and face renderer
    // with the patient kit; only uniforms, hair and work props change by role.
    p([[12, 61], [36, 61], [36, 76], [34, 94], [25, 94], [24, 71], [23, 94], [13, 94], [11, 75]], C.ink);
    p([[13, 62], [34, 62], [34, 75], [32, 93], [27, 93], [25, 70], [22, 70], [21, 93], [15, 93], [13, 75]], pants);
    p([[13, 65], [17, 67], [18, 89], [15, 93], [13, 75]], pantsShade);
    p([[28, 67], [34, 65], [33, 79], [32, 93], [29, 93]], pantsShade);
    r(20, 74, 1, 14, C.cotShade); r(26, 74, 1, 14, C.cotShade);
    p([[12, 92], [22, 92], [23, 98], [10, 98], [10, 96]], C.ink);
    p([[26, 92], [34, 92], [38, 96], [38, 98], [25, 98]], C.ink);
    r(12, 94, 8, 1, C.metalDark); r(27, 94, 7, 1, C.metalDark);
    r(11, 98, 12, 1, C.contour); r(25, 98, 12, 1, C.contour);
    // Shoulder seams, narrow collar and trousers avoid the old oversized head.
    p([[16, 32], [20, 30], [28, 30], [33, 33], [39, 38], [36, 48], [35, 64], [13, 64], [12, 48], [8, 39]], C.ink);
    p([[16, 33], [20, 32], [28, 32], [32, 34], [37, 39], [34, 48], [34, 62], [14, 62], [14, 47], [10, 39]], u.shirt);
    p([[17, 34], [22, 36], [26, 36], [32, 35], [31, 61], [17, 61]], u.light);
    p([[11, 40], [15, 42], [17, 61], [14, 62], [13, 47]], u.shade);
    p([[33, 40], [37, 39], [34, 48], [34, 62], [31, 61]], u.shade);
    r(21, 28, 7, 7, sk.shade); r(22, 28, 5, 6, sk.base);
    p([[18, 33], [23, 36], [21, 39], [17, 35]], C.paper);
    p([[29, 33], [25, 36], [27, 39], [31, 35]], C.paper);
    r(23, 37, 2, 24, u.shade); r(24, 41, 1, 1, C.paper); r(24, 47, 1, 1, C.paper); r(24, 53, 1, 1, C.paper);
    r(27, 42, 6, 7, u.shade); r(28, 42, 4, 5, u.badge); r(29, 43, 2, 1, C.ink); r(29, 45, 2, 1, u.shade);
    r(14, 61, 20, 3, C.ink); r(22, 61, 5, 3, C.metalDark); r(23, 62, 3, 1, C.paper);
    r(32, 61, 4, 7, C.ink); r(33, 62, 2, 4, u.shade);
    if (working) {
      // Shared two-frame reach; the task engine decides when a provider works.
      p([[9, 38], [14, 40], [12, 52], [18, 57 - reach], [16, 63 - reach], [6, 57], [5, 52]], C.ink);
      p([[9, 40], [12, 41], [10, 53], [16, 58 - reach], [15, 61 - reach], [7, 56], [7, 52]], u.shirt);
      p([[35, 40], [39, 38], [42, 53], [40, 58], [31, 64 - reach], [28, 59 - reach], [35, 53]], C.ink);
      p([[36, 41], [38, 40], [40, 53], [38, 57], [32, 61 - reach], [30, 59 - reach], [37, 54]], u.shirt);
      r(15, 57 - reach, 5, 5, C.tube); r(28, 58 - reach, 5, 5, C.tube);
      if (role === 'assessment') {
        p([[18, 51 - reach], [31, 53 - reach], [29, 68 - reach], [16, 65 - reach]], C.ink);
        p([[19, 52 - reach], [30, 54 - reach], [28, 66 - reach], [17, 64 - reach]], C.paper);
        r(22, 52 - reach, 5, 2, C.metalDark); r(20, 57 - reach, 7, 1, C.cotShade); r(20, 60 - reach, 6, 1, C.cotShade); r(19, 63 - reach, 7, 1, C.cotShade);
        r(16, 59 - reach, 3, 4, C.tube); r(28, 60 - reach, 3, 4, C.tube);
      } else if (role === 'airway') {
        p([[21, 55 - reach], [28, 55 - reach], [31, 59 - reach], [31, 64 - reach], [28, 67 - reach], [21, 67 - reach], [18, 64 - reach], [18, 59 - reach]], C.ink);
        p([[21, 56 - reach], [27, 56 - reach], [30, 59 - reach], [30, 63 - reach], [27, 66 - reach], [22, 66 - reach], [19, 63 - reach], [19, 60 - reach]], C.teal);
        r(23, 54 - reach, 4, 3, C.tube); r(21, 59 - reach, 3, 5, C.cot); r(29, 59 - reach, 3, 5, C.tube);
      } else {
        r(15, 61 - reach, 21, 4, C.ink); r(16, 61 - reach, 19, 2, C.metal); r(18, 57 - reach, 4, 4, C.paper); r(19, 56 - reach, 2, 2, C.teal);
        s.line(25, 55 - reach, 31, 59 - reach, C.ink); s.line(26, 55 - reach, 32, 59 - reach, C.paper); r(24, 54 - reach, 3, 1, C.metalDark);
      }
    } else {
      p([[9, 38], [14, 40], [12, 59], [10, 64], [5, 63], [5, 54]], C.ink);
      p([[9, 40], [12, 41], [10, 59], [7, 59], [7, 53]], u.shirt);
      p([[35, 40], [39, 38], [43, 54], [42, 64], [37, 64], [35, 59]], C.ink);
      p([[36, 41], [38, 40], [41, 54], [40, 60], [37, 60]], u.shirt);
      r(6, 60, 5, 8, C.contour); r(7, 60, 3, 7, sk.base); r(8, 61, 1, 3, sk.light);
      r(37, 61, 5, 8, C.contour); r(38, 61, 3, 7, sk.base); r(39, 62, 1, 3, sk.light);
    }
    const rig = { hx: 15, top: 4, hw: 18, hh: 25, cx: 24, young: false, mature: true, mouth: { x: 24, y: 24 } };
    face(s, o, rig);
    if (role === 'airway') { r(16, 22, 16, 1, C.cotShade); p([[19, 21], [29, 21], [30, 25], [28, 28], [21, 28], [18, 25]], C.paper); r(20, 24, 8, 1, C.linenShade); }
    if (role === 'assessment') { s.line(17, 34, 17, 44, C.ink); s.line(17, 44, 20, 47, C.ink); s.line(20, 47, 22, 45, C.ink); r(19, 46, 3, 3, C.metalDark); }
    return s.pixels;
  }
  function drawClinician(ctx, x, y, options = {}) {
    if (!ctx || typeof ctx.fillRect !== 'function') return false;
    const b = bounds.clinician, scale = Math.max(1, Math.floor(Number(options.scale) || 1));
    const left = Math.round(x) - b.anchorX * scale, top = Math.round(y) - b.anchorY * scale;
    const frame = Math.max(0, Math.floor(Number(options.frame) || 0));
    const key = 'clinician' + JSON.stringify({ role: options.role, skinTone: options.skinTone, hair: options.hair, working: !!options.working, reach: Math.floor(frame / 2) % 2, blink: frame % 40 >= 37 });
    let pixels = cache.get(key);
    if (!pixels) { pixels = clinician(options); if (cache.size >= 256) cache.delete(cache.keys().next().value); cache.set(key, pixels); }
    let color = null;
    for (const v of pixels) { if (color !== v.color) { color = v.color; ctx.fillStyle = color; } ctx.fillRect(left + v.x * scale, top + v.y * scale, v.w * scale, v.h * scale); }
    return true;
  }
  function paint(ctx, x, y, options, view) {
    if (!ctx || typeof ctx.fillRect !== 'function') return false;
    const o = config(options), key = view + JSON.stringify(o); let pixels = cache.get(key);
    if (!pixels) { pixels = view === 'portrait' ? portrait(o) : world(o); if (cache.size >= 256) cache.delete(cache.keys().next().value); cache.set(key, pixels); }
    const b = bounds[view], scale = Math.max(1, Math.floor(Number(options?.scale) || 1)), left = Math.round(x) - b.anchorX * scale, top = Math.round(y) - b.anchorY * scale;
    let color = null;
    for (const v of pixels) { if (color !== v.color) { color = v.color; ctx.fillStyle = color; } ctx.fillRect(left + v.x * scale, top + v.y * scale, v.w * scale, v.h * scale); }
    return true;
  }
  function describe(options = {}) { const o = config(options), a = rigFor(o); return { templateId: o.templateId || o.ageBand + '-' + o.sex, pose: o.pose, bounds: bounds.portrait, landmarks: { face: a.face, mouth: a.mouth, chest: a.chest, leftHand: a.leftHand, rightHand: a.rightHand }, layers: ['cot', 'pillow', 'body', 'arms', 'neck', 'hair', 'face', 'blanket', 'equipment'] }; }
  window.PulsePatientArt = Object.freeze({ bounds, poses, palette: C, describe, drawClinician,
    drawPortrait: (ctx, x, y, options = {}) => paint(ctx, x, y, options, 'portrait'),
    drawWorld: (ctx, x, y, options = {}) => paint(ctx, x, y, options, 'world') });
})();
