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
    assessment: { skinTone: 'medium', hair: 'tied', accent: '#a4bba7' },
    airway: { skinTone: 'deep', hair: 'short', accent: '#809ba2' },
    treatment: { skinTone: 'light', hair: 'swept', accent: '#bc8874' }
  });
  const EMS = Object.freeze({ shirt: '#3f586c', shirtLight: '#5b7484', shirtShade: '#2d4356',
    pants: '#354958', pantsShade: '#293b49', pantsLight: '#4a5f6b', black: '#273337',
    reflector: '#b8cac5', glove: '#9bbfc5', gloveShade: '#6f969f', gloveLight: '#bfd5d3' });
  function clinician(options = {}) {
    const role = Object.hasOwn(CLINICIANS, options.role) ? options.role : 'assessment', member = CLINICIANS[role];
    const f = Math.max(0, Math.floor(Number(options.frame) || 0)), working = !!options.working;
    const reach = working ? Math.floor(f / 2) % 2 : 0, blink = f % 40 >= 37;
    const sk = SKIN[options.skinTone] || SKIN[member.skinTone], hair = options.hair || member.hair;
    const s = shape(), r = s.rect, p = s.poly, u = EMS;
    // One uniform and skeleton for the whole ambulance crew. The fixed cell and
    // bottom-center anchor are shared by bedside figures and UI thumbnails.
    // Trousers have separate thighs, knees, cargo pockets and a grounded stance.
    p([[12, 60], [36, 60], [36, 77], [34, 94], [26, 94], [24, 72], [22, 94], [13, 94], [11, 77]], C.ink);
    p([[13, 62], [35, 62], [34, 77], [32, 93], [27, 93], [26, 73], [24, 69], [21, 73], [20, 93], [15, 93], [13, 77]], u.pants);
    p([[13, 65], [17, 66], [17, 77], [18, 92], [15, 92], [13, 77]], u.pantsShade);
    p([[30, 66], [35, 64], [34, 78], [32, 93], [29, 93]], u.pantsShade);
    r(18, 69, 2, 11, u.pantsLight); r(27, 69, 2, 10, u.pantsLight);
    r(12, 70, 7, 10, C.ink); r(13, 71, 5, 8, u.pants); r(13, 71, 5, 2, u.pantsLight);
    r(29, 70, 7, 10, C.ink); r(30, 71, 5, 8, u.pants); r(30, 71, 5, 2, u.pantsLight);
    r(15, 84, 6, 1, u.pantsShade); r(27, 84, 6, 1, u.pantsShade);
    r(15, 90, 6, 2, u.pantsLight); r(27, 90, 6, 2, u.pantsLight);
    // Black ankle boots, with small toe caps instead of broad cartoon feet.
    p([[14, 91], [22, 91], [22, 98], [10, 98], [10, 96], [13, 94]], u.black);
    p([[26, 91], [34, 91], [35, 94], [38, 96], [38, 98], [26, 98]], u.black);
    r(14, 93, 7, 1, u.pantsShade); r(27, 93, 6, 1, u.pantsShade);
    r(12, 96, 8, 1, C.metalDark); r(28, 96, 8, 1, C.metalDark);
    r(10, 98, 12, 1, C.ink); r(26, 98, 12, 1, C.ink);
    // Tucked navy shirt: broad shoulders, short sleeves and a fitted waist.
    p([[16, 32], [21, 30], [27, 30], [32, 32], [39, 35], [40, 42], [36, 47], [35, 62], [13, 62], [12, 47], [7, 42], [8, 35]], C.ink);
    p([[16, 33], [21, 32], [27, 32], [32, 33], [38, 36], [38, 42], [34, 46], [34, 61], [14, 61], [14, 46], [9, 42], [9, 36]], u.shirt);
    p([[16, 34], [20, 34], [23, 38], [27, 34], [32, 35], [31, 59], [17, 59]], u.shirtLight);
    p([[14, 43], [17, 44], [18, 59], [14, 61]], u.shirtShade);
    p([[31, 43], [35, 43], [34, 61], [30, 59]], u.shirtShade);
    r(22, 36, 3, 24, u.shirt); r(24, 38, 1, 22, u.shirtShade);
    // Small pockets and nameplate remain legible at the scene's native size.
    r(16, 47, 7, 8, u.shirtShade); r(17, 49, 5, 5, u.shirt); r(16, 47, 7, 2, u.shirtLight);
    r(27, 47, 6, 8, u.shirtShade); r(28, 49, 4, 5, u.shirt); r(27, 47, 6, 2, member.accent);
    r(27, 40, 6, 2, u.reflector); r(28, 40, 4, 1, C.paper);
    r(15, 44, 20, 2, u.reflector); r(24, 44, 1, 2, u.shirtShade);
    r(24, 41, 1, 1, C.metal); r(24, 50, 1, 1, C.metal); r(24, 56, 1, 1, C.metal);
    // Black duty belt, buckle, clipped radio and a closed equipment pouch.
    r(13, 60, 22, 4, u.black); r(22, 60, 5, 3, C.metalDark); r(23, 61, 3, 1, u.reflector);
    r(13, 60, 3, 4, u.shirtShade); r(31, 60, 3, 4, u.shirtShade);
    r(10, 59, 5, 10, u.black); r(11, 57, 1, 4, u.black); r(11, 61, 3, 2, C.metalDark); r(11, 65, 3, 1, u.shirtLight);
    r(33, 61, 5, 8, u.black); r(34, 62, 3, 2, u.pantsLight);
    // Neck and a navy turn-down collar, with a dark undershirt at the opening.
    r(20, 27, 8, 7, sk.shade); r(22, 28, 5, 6, sk.base);
    p([[20, 33], [24, 36], [28, 33], [27, 38], [21, 38]], u.black);
    p([[18, 32], [22, 34], [23, 38], [18, 36], [16, 34]], u.shirtLight);
    p([[29, 32], [32, 34], [29, 37], [25, 38], [26, 34]], u.shirtLight);
    s.line(18, 35, 22, 38, u.shirtShade); s.line(26, 38, 30, 35, u.shirtShade);
    // Short sleeves expose forearms. Work poses bend at the elbow toward a
    // held instrument; only the hands/instrument move a pixel between frames.
    if (working) {
      p([[8, 42], [14, 43], [12, 52], [19, 56 - reach], [18, 62 - reach], [8, 57], [5, 52]], C.ink);
      p([[8, 44], [12, 44], [10, 52], [18, 57 - reach], [17, 60 - reach], [8, 55], [7, 51]], sk.base);
      s.line(8, 48, 8, 52, sk.light); s.line(9, 54, 15, 58 - reach, sk.shade);
      p([[34, 43], [40, 42], [43, 52], [40, 57], [30, 62 - reach], [28, 56 - reach], [36, 52]], C.ink);
      p([[36, 44], [39, 44], [41, 51], [38, 55], [31, 60 - reach], [30, 57 - reach], [38, 52]], sk.base);
      s.line(39, 48, 40, 51, sk.light); s.line(36, 55, 31, 58 - reach, sk.shade);
    } else {
      p([[8, 42], [14, 43], [12, 58], [11, 64], [5, 64], [5, 55]], C.ink);
      p([[8, 44], [12, 44], [10, 58], [7, 59], [7, 54]], sk.base);
      r(8, 45, 2, 9, sk.light); r(7, 55, 3, 3, sk.shade);
      p([[34, 43], [40, 42], [43, 55], [42, 64], [36, 64], [35, 57]], C.ink);
      p([[36, 44], [39, 44], [41, 55], [40, 59], [37, 58]], sk.base);
      r(38, 46, 1, 8, sk.light); r(37, 55, 3, 3, sk.shade);
      p([[6, 58], [11, 58], [12, 61], [11, 67], [6, 67], [5, 64]], C.ink);
      p([[7, 59], [10, 59], [11, 61], [10, 66], [7, 66], [6, 63]], u.glove);
      r(7, 60, 3, 2, u.gloveLight); r(9, 63, 1, 3, u.gloveShade);
      p([[37, 58], [42, 58], [43, 64], [42, 67], [37, 67], [36, 61]], C.ink);
      p([[38, 59], [41, 59], [42, 63], [41, 66], [38, 66], [37, 61]], u.glove);
      r(38, 60, 3, 2, u.gloveLight); r(38, 63, 1, 3, u.gloveShade);
    }
    // Sleeve caps, shoulder epaulettes and an original small EMS insignia.
    p([[9, 34], [16, 34], [15, 45], [7, 45], [6, 40]], C.ink);
    p([[10, 35], [14, 35], [14, 44], [8, 44], [8, 39]], u.shirt);
    p([[32, 34], [39, 34], [42, 40], [41, 45], [33, 45]], C.ink);
    p([[33, 35], [38, 35], [40, 39], [40, 44], [34, 44]], u.shirt);
    r(9, 35, 7, 2, u.black); r(10, 35, 5, 1, u.shirtLight); r(14, 35, 1, 1, C.metal);
    r(32, 35, 7, 2, u.black); r(33, 35, 5, 1, u.shirtLight); r(33, 35, 1, 1, C.metal);
    r(9, 39, 4, 4, u.shirtShade); r(10, 39, 2, 4, C.paper); r(9, 40, 4, 2, C.paper);
    r(35, 39, 4, 3, member.accent); r(36, 39, 2, 1, C.paper);
    r(8, 44, 6, 1, u.shirtShade); r(34, 44, 6, 1, u.shirtShade);
    // Shoulder microphone cable and clipped speaker, distinct from the badge.
    r(17, 37, 3, 5, u.black); r(18, 38, 1, 2, C.metalDark);
    s.line(17, 42, 15, 45, u.black); s.line(15, 45, 15, 49, u.black);
    // Clean face geometry deliberately avoids the patient's diagnostic lines.
    // Hair and skin vary by crew member, while every face uses the same grid.
    if (['tied', 'bob', 'long'].includes(hair)) {
      p([[27, 3], [32, 3], [35, 6], [35, 10], [32, 13], [28, 11], [26, 7]], C.ink);
      p([[28, 4], [31, 4], [34, 6], [34, 9], [31, 11], [28, 10]], C.hair);
      r(29, 5, 3, 1, C.hairLight);
    }
    p([[19, 7], [28, 7], [32, 10], [33, 21], [31, 26], [27, 30], [21, 30], [17, 27], [15, 22], [15, 12]], C.contour);
    p([[19, 8], [28, 8], [31, 11], [32, 21], [30, 25], [27, 29], [21, 29], [18, 26], [16, 21], [16, 12]], sk.base);
    p([[16, 13], [18, 12], [18, 23], [21, 27], [27, 28], [25, 29], [21, 29], [18, 26], [16, 21]], sk.shade);
    p([[28, 13], [31, 13], [31, 21], [29, 25], [27, 25]], sk.light);
    r(14, 17, 2, 5, sk.shade); r(32, 17, 2, 5, sk.shade);
    if (hair !== 'bald') {
      if (hair === 'short') {
        p([[15, 16], [15, 11], [18, 7], [28, 7], [32, 10], [33, 16], [30, 15], [30, 12], [18, 12], [18, 16]], C.hair);
        r(19, 8, 8, 1, C.hairLight); r(16, 13, 2, 5, C.hair);
      } else if (['tied', 'bob', 'long'].includes(hair)) {
        p([[15, 18], [15, 11], [18, 7], [23, 6], [29, 7], [32, 11], [33, 18], [31, 17], [29, 12], [25, 11], [20, 13], [18, 16], [18, 20]], C.hair);
        s.line(19, 9, 24, 8, C.hairLight); s.line(24, 8, 29, 10, C.hairLight);
      } else {
        p([[15, 18], [15, 11], [18, 7], [25, 6], [28, 4], [30, 8], [33, 11], [33, 18], [31, 17], [30, 13], [25, 11], [20, 14], [18, 14], [18, 18]], C.hair);
        s.line(18, 10, 25, 8, C.hairLight); r(24, 9, 4, 1, C.hairLight);
      }
    } else r(20, 9, 7, 1, sk.light);
    r(19, 16, 3, 1, sk.deep); r(27, 16, 3, 1, sk.deep);
    if (blink) { r(19, 19, 3, 1, C.contour); r(27, 19, 3, 1, C.contour); }
    else { r(19, 18, 3, 1, sk.light); r(27, 18, 3, 1, sk.light); r(20, 18, 1, 2, C.ink); r(28, 18, 1, 2, C.ink); }
    r(24, 19, 1, 4, sk.shade); r(23, 22, 3, 1, sk.shade);
    r(22, 25, 5, 1, sk.lip); r(24, 27, 2, 1, sk.light);
    if (working) {
      // Work props are cradled by the same gloved hands, with no body travel.
      if (role === 'assessment') {
        p([[18, 51 - reach], [31, 53 - reach], [30, 68 - reach], [16, 66 - reach]], C.ink);
        p([[19, 52 - reach], [30, 54 - reach], [29, 67 - reach], [17, 65 - reach]], C.paper);
        r(22, 52 - reach, 5, 2, C.metalDark); r(20, 57 - reach, 7, 1, C.cotShade); r(19, 60 - reach, 7, 1, C.cotShade); r(19, 63 - reach, 6, 1, C.cotShade);
        r(15, 58 - reach, 5, 6, u.gloveShade); r(16, 58 - reach, 3, 5, u.glove);
        r(28, 57 - reach, 5, 5, u.gloveShade); r(29, 57 - reach, 3, 4, u.glove);
        s.line(28, 55 - reach, 25, 59 - reach, u.black); r(28, 55 - reach, 1, 2, C.metal);
      } else if (role === 'airway') {
        // Side-on self-inflating bag and connector held ready at waist height.
        p([[19, 56 - reach], [27, 55 - reach], [31, 58 - reach], [32, 63 - reach], [28, 66 - reach], [20, 66 - reach], [17, 63 - reach], [17, 59 - reach]], C.ink);
        p([[20, 57 - reach], [27, 56 - reach], [30, 59 - reach], [31, 62 - reach], [28, 65 - reach], [20, 65 - reach], [18, 62 - reach], [18, 59 - reach]], C.teal);
        r(21, 57 - reach, 4, 2, C.cot); r(20, 60 - reach, 2, 3, C.cot);
        r(30, 58 - reach, 4, 3, C.metalDark); r(33, 55 - reach, 3, 5, C.tube); r(32, 54 - reach, 5, 2, C.paper);
        r(15, 58 - reach, 5, 5, u.gloveShade); r(16, 58 - reach, 3, 4, u.glove);
        r(27, 60 - reach, 6, 5, u.gloveShade); r(28, 60 - reach, 4, 4, u.glove);
      } else {
        r(15, 61 - reach, 21, 4, C.ink); r(16, 61 - reach, 19, 2, C.metal); r(17, 61 - reach, 17, 1, C.paper);
        r(19, 56 - reach, 4, 5, C.paper); r(20, 55 - reach, 2, 2, C.teal); r(20, 58 - reach, 2, 2, member.accent);
        s.line(26, 56 - reach, 32, 59 - reach, C.ink); s.line(26, 55 - reach, 33, 59 - reach, C.paper); r(25, 54 - reach, 3, 1, C.metalDark);
        r(14, 58 - reach, 5, 6, u.gloveShade); r(15, 58 - reach, 3, 5, u.glove);
        r(31, 59 - reach, 5, 5, u.gloveShade); r(32, 59 - reach, 3, 4, u.glove);
      }
    }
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
