/* Action pictures: one jointed child, drawn on a 200 x 200 canvas and posed by time (t, in seconds).
   Limb angles are in degrees: 0 hangs down, + swings forward (right). The second number bends the elbow or knee. */
const ACTIONS = (() => {
  const D = Math.PI / 180, S = Math.sin, C = Math.cos, TAU = Math.PI * 2;
  const mix = (a, b, p) => a + (b - a) * Math.max(0, Math.min(1, p));
  const SKIN = '#d99a6c', DARK = '#b97a4e', HAIR = '#3a241c', RED = '#f0402f', BLUE = '#2f6fed', INK = '#2b2d42';
  const line = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); };
  const box = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const poly = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); };
  const bubble = (c, x, y, r) => { dot(c, x, y, r, 'rgba(120,200,255,.45)'); c.strokeStyle = '#3f9fe0'; c.lineWidth = 2; c.stroke(); dot(c, x - r * .35, y - r * .35, r * .2, '#fff'); };
  const ball = (c, x, y, r, a = 0) => { dot(c, x, y, r, '#ffb400'); c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#e07b00'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * .7, r, 0); c.moveTo(0, -r); c.quadraticCurveTo(r * .7, 0, 0, r); c.stroke(); c.restore(); };
  const ground = (c, t = 0, v = 0) => { line(c, [[12, 173], [188, 173]], 5, '#8bc34a'); if (v) for (let i = 0; i < 4; i++) { const x = 188 - ((t * v + i * 50) % 200); if (x > 24) line(c, [[x, 184], [x - 16, 184]], 4, '#c5cad8'); } };
  // Joint angles that put the end of a two-part limb on a chosen point.
  const reach = (x, y, tx, ty, l, bend) => { const dx = tx - x, dy = ty - y, d = Math.min(Math.hypot(dx, dy), l * 1.99), k = Math.acos(d / (2 * l)) * bend; return [(Math.atan2(dx, dy) - k) / D, 2 * k / D]; };

  function kid(c, o) {
    o = { x: 95, y: 112, rot: 0, fa: [18, 12], ba: [-18, 12], fl: [6, 0], bl: [-6, 0], face: 'smile', ...o };
    c.save(); c.translate(o.x, o.y); c.rotate(o.rot * D);
    const limb = (x, y, [a, b], l, w, col, end) => {
      const x1 = x + S(a * D) * l, y1 = y + C(a * D) * l, x2 = x1 + S((a + b) * D) * l, y2 = y1 + C((a + b) * D) * l;
      line(c, [[x, y], [x1, y1], [x2, y2]], w, col); end(x2, y2); return [x2, y2];
    };
    const shoe = (x, y) => { c.fillStyle = INK; c.beginPath(); c.ellipse(x + 4, y, 11, 7, 0, 0, TAU); c.fill(); };
    const hand = col => (x, y) => dot(c, x, y, 6.5, col);
    limb(0, -34, o.ba, 22, 11, DARK, hand(DARK));
    limb(-3, 0, o.bl, 28, 14, '#2256c4', shoe);
    limb(3, 0, o.fl, 28, 14, BLUE, shoe);
    box(c, -14, -44, 28, 48, 12, RED); box(c, -14, -8, 28, 12, 6, BLUE);
    // head
    c.save(); c.translate(3, -46); c.rotate((o.tilt || 0) * D);
    dot(c, 0, -19, 23, HAIR); dot(c, 3, -16, 21, SKIN); dot(c, -14, -14, 5, SKIN);
    c.fillStyle = HAIR; c.beginPath(); c.arc(1, -20, 23, Math.PI * 1.02, Math.PI * 1.93); c.quadraticCurveTo(6, -30, -21, -20); c.fill();
    const eye = x => o.face === 'sleep' || o.face === 'cry'
      ? line(c, [[x - 4, -17], [x, -15], [x + 4, -17]], 2.5, INK) : (dot(c, x, -18, 3.3, INK), dot(c, x + 1, -19, 1.1, '#fff'));
    eye(3); eye(16);
    if (o.face !== 'cry') { dot(c, -2, -9, 3.5, '#ef8f77'); dot(c, 20, -10, 3, '#ef8f77'); }
    c.strokeStyle = '#7a2a1c'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath();
    if (o.face === 'smile') { c.arc(10, -10, 6, .2, Math.PI - .2); c.stroke(); }
    else if (o.face === 'cry') { dot(c, 10, -4, 5.5, '#7a2a1c'); }
    else if (o.face === 'o') { dot(c, 13, -6, 4, '#7a2a1c'); }
    else if (o.face === 'chew') { c.ellipse(11, -6, 5, Math.max(.6, o.chew * 4), 0, 0, TAU); c.fillStyle = '#7a2a1c'; c.fill(); }
    else { c.moveTo(7, -6); c.lineTo(13, -6); c.stroke(); }
    c.restore();
    const h = limb(0, -34, o.fa, 22, 11, SKIN, () => {});
    line(c, [[0, -34], [S(o.fa[0] * D) * 11, -34 + C(o.fa[0] * D) * 11]], 13, RED);
    dot(c, ...h, 6.5, SKIN);
    if (o.hold) o.hold(...h);
    c.restore(); return h;
  }
  const crouch = k => ({ y: 168 - 56 * C(k * D), fl: [k, -2 * k], bl: [k * .8, -1.6 * k] });
  const stride = (ph, a) => ({ fl: [S(ph) * a, -a * .7 * (1 + C(ph)) * .8], bl: [-S(ph) * a, -a * .7 * (1 - C(ph)) * .8] });
  const chair = c => { box(c, 62, 126, 50, 9, 4, '#a0622d'); line(c, [[66, 130], [66, 170]], 7, '#8a5122'); line(c, [[108, 132], [108, 170]], 7, '#8a5122'); line(c, [[64, 128], [58, 74]], 8, '#a0622d'); };
  const wheel = (c, x, y, r, a) => { dot(c, x, y, r, INK); dot(c, x, y, r * .6, '#dfe3ee'); for (let i = 0; i < 3; i++) line(c, [[x + C(a + i * TAU / 6) * r * .6, y + S(a + i * TAU / 6) * r * .6], [x - C(a + i * TAU / 6) * r * .6, y - S(a + i * TAU / 6) * r * .6]], 2.5, '#7d849b'); };

  return {
    jump(c, t) { ground(c); const p = t * .95 % 1, h = p < .6 ? S(p / .6 * Math.PI) : 0, k = p >= .6 ? S((p - .6) / .4 * Math.PI) : 0;
      c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.ellipse(97, 172, 30 - h * 14, 5, 0, 0, TAU); c.fill();
      const o = crouch(k * 45 + h * 28); o.y = (h ? 114 : o.y) - h * 26; kid(c, { ...o, fa: [mix(20, 122, h * 1.6), 10], ba: [mix(-20, -122, h * 1.6), -10] }); },
    run(c, t) { ground(c, t, 210); const ph = t * 10; kid(c, { ...stride(ph, 50), y: 108 - Math.abs(C(ph)) * 6, rot: 9, fa: [-S(ph) * 50, 80], ba: [S(ph) * 50, 80] }); for (let i = 0; i < 3; i++) line(c, [[18 + (i % 2) * 8, 70 + i * 24], [40, 70 + i * 24]], 4, '#c5cad8'); },
    sleep(c, t) { const b = S(t * 2) * 3; box(c, 12, 62, 12, 112, 5, '#8a5122'); box(c, 178, 106, 11, 68, 5, '#8a5122'); box(c, 18, 134, 166, 26, 6, '#c98a4b'); box(c, 20, 116, 160, 24, 9, '#fff'); c.strokeStyle = '#ccd2e2'; c.lineWidth = 2; c.stroke();
      c.save(); c.translate(24, 0); box(c, 0, 98, 52, 26, 12, '#e3e8f6'); c.restore();
      kid(c, { x: 108, y: 116, rot: -90, face: 'sleep', fa: [0, 0], ba: [0, 0] });
      c.fillStyle = BLUE; c.beginPath(); c.moveTo(78, 142); c.lineTo(78, 106); c.quadraticCurveTo(110, 84 - b, 150, 98 - b); c.quadraticCurveTo(178, 100, 181, 142); c.fill(); line(c, [[80, 108], [80, 138]], 9, '#9cc0ff');
      c.fillStyle = INK; for (let i = 0; i < 3; i++) { const p = (t * .35 + i / 3) % 1; c.globalAlpha = S(p * Math.PI); c.font = `700 ${14 + p * 20}px Fredoka, sans-serif`; c.fillText('Z', 66 + p * 34, 76 - p * 48); } c.globalAlpha = 1; },
    eat(c, t) { const p = (S(t * 3.2) + 1) / 2; chair(c); kid(c, { x: 84, y: 122, fl: [82, -80], bl: [78, -76], fa: [mix(62, 76, p), mix(20, 98, p)], ba: [50, 40], face: 'chew', chew: Math.abs(S(t * 9)), hold: (x, y) => { dot(c, x + 5, y - 6, 11, '#e5322d'); dot(c, x - 4, y - 11, 5, '#fff3d6'); line(c, [[x + 6, y - 16], [x + 9, y - 21]], 3, '#5f8d2b'); } });
      box(c, 112, 108, 80, 10, 4, '#c98a4b'); line(c, [[178, 116], [178, 170]], 9, '#a0622d'); c.fillStyle = '#dfe6f5'; c.beginPath(); c.ellipse(156, 105, 25, 6, 0, 0, TAU); c.fill(); dot(c, 148, 97, 8, '#ffb400'); dot(c, 163, 97, 8, '#7ab648'); },
    drink(c, t) { ground(c); const p = Math.max(0, Math.min(1, S(t * 1.8) * 1.5 + .5)); kid(c, { fa: [mix(50, 74, p), mix(50, 98, p)], tilt: -p * 14, face: 'o', hold: (x, y) => { c.save(); c.translate(x + 4, y - 4); c.rotate(-p * .95); poly(c, [[-11, -18], [13, -18], [9, 14], [-7, 14]], '#cfeaff'); poly(c, [[-10, mix(-8, -2, p)], [12, mix(-10, 6, p)], [9, 14], [-7, 14]], '#2d9cf0'); c.strokeStyle = '#1c6fb5'; c.lineWidth = 2.5; c.beginPath(); [[-11, -18], [-7, 14], [9, 14], [13, -18]].forEach(q => c.lineTo(...q)); c.stroke(); c.restore(); } }); },
    kick(c, t) { ground(c); const p = t * .65 % 1, a = p < .25 ? mix(0, -48, p / .25) : p < .36 ? mix(-48, 72, (p - .25) / .11) : mix(72, 0, (p - .5) / .3), f = Math.max(0, (p - .33) / .5);
      ball(c, 112 + f * 130, 160 - S(Math.min(1, f) * Math.PI) * 85, 13, f * 9); kid(c, { x: 74, fl: [a, a < 0 ? -40 : -6], fa: [-a * .6, 12], ba: [a * .6, 12], rot: -a * .08 }); },
    throw(c, t) { ground(c); const p = t * .6 % 1, a = p < .35 ? mix(60, 220, p / .35) : p < .46 ? mix(220, 85, (p - .35) / .11) : mix(85, 60, (p - .6) / .3), f = (p - .42) / .5; const b = f <= 0;
      kid(c, { x: 66, fl: [22, 0], bl: [-22, 0], y: 116, fa: [a, 14], ba: [40, 20], rot: p < .35 ? -8 : 8, hold: (x, y) => b && ball(c, x + 4, y - 8, 12) }); if (f > 0) ball(c, 112 + f * 125, 64 - S(f * 2.4) * 36 + f * f * 90, 12, f * 9); },
    cry(c, t) { ground(c); const j = S(t * 11) * 2; kid(c, { face: 'cry', y: 112, tilt: 6 + j, fa: [30, 24], ba: [-14, 14] }); for (let i = 0; i < 6; i++) { const p = (t * .9 + i / 6) % 1, sd = i % 2 ? 1 : -1; const x = 107 + sd * (8 + p * 20), y = 52 + p * p * 96; c.globalAlpha = 1 - p * .4; dot(c, x, y, 6, '#2d9cf0'); poly(c, [[x - 5, y - 2], [x + 5, y - 2], [x, y - 13]], '#2d9cf0'); } c.globalAlpha = 1; },
    wash(c, t) { ground(c); const j = S(t * 12) * 5; line(c, [[180, 104], [180, 62], [152, 62], [152, 72]], 9, '#8f98ae'); box(c, 146, 77, 11, 34, 4, 'rgba(45,156,240,.65)'); kid(c, { x: 92, fa: [84 + j, 6], ba: [84 - j, 6], tilt: 6 }); for (let i = 0; i < 6; i++) { const p = (t * .5 + i / 6) % 1; bubble(c, 128 + (i * 17) % 42, 88 - p * 44, 4 + (i % 3) * 2.5); } poly(c, [[116, 104], [194, 104], [182, 128], [128, 128]], '#e6ebf7'); line(c, [[116, 104], [194, 104]], 6, '#aeb7cc'); box(c, 146, 126, 18, 46, 3, '#cfd6e6'); },
    drive(c, t) { const y = S(t * 14) * 1.6; line(c, [[8, 174], [192, 174]], 8, INK); for (let i = 0; i < 4; i++) { const x = 200 - ((t * 190 + i * 55) % 220); line(c, [[x, 187], [x + 20, 187]], 5, '#ffcb2e'); }
      c.save(); c.translate(0, y); box(c, 44, 48, 104, 76, 24, '#cfeaff'); c.save(); c.beginPath(); c.rect(40, 20, 120, 92); c.clip(); c.translate(-4, 31); kid(c, { x: 90, y: 104, fa: [72, 12], ba: [72, 12] }); c.restore(); line(c, [[134, 112], [124, 86]], 6, INK); c.strokeStyle = RED; c.lineWidth = 9; c.beginPath(); c.roundRect(44, 46, 104, 76, 24); c.stroke(); box(c, 12, 104, 176, 48, 18, RED); box(c, 18, 112, 160, 7, 3, '#ff8478'); dot(c, 180, 122, 7, '#fff2a8'); c.restore(); wheel(c, 54, 154, 21, t * 14); wheel(c, 146, 154, 21, t * 14); },
    clap(c, t) { ground(c); const p = Math.abs(S(t * 7)); kid(c, { fa: [mix(52, 88, p), 8], ba: [mix(140, 96, p), 4] }); if (p > .75) for (const a of [-60, -20, 20, 60]) line(c, [[146 + C(a * D) * 10, 76 + S(a * D) * 10], [146 + C(a * D) * 24, 76 + S(a * D) * 24]], 4.5, '#ffb400'); },
    swing(c, t) { line(c, [[14, 176], [38, 14], [162, 14], [186, 176]], 9, '#8a5122'); const a = S(t * 2.3) * 34; c.save(); c.translate(100, 14); c.rotate(-a * D); line(c, [[4, 0], [4, 116]], 3.5, '#7d849b'); box(c, -18, 114, 36, 7, 3, INK); kid(c, { x: -2, y: 110, fl: [80 + a * .3, -60 + a * 1.3], bl: [76 + a * .3, -56 + a * 1.3], fa: [100, 66], ba: [100, 66] }); c.restore(); },
    read(c, t) { chair(c); kid(c, { x: 86, y: 122, fl: [82, -80], bl: [78, -76], fa: [48, 48], ba: [54, 48], tilt: 12, face: 'flat' }); c.save(); c.translate(134, 92); poly(c, [[-30, -14], [0, -6], [30, -14], [30, 18], [0, 26], [-30, 18]], '#7a3fd0'); poly(c, [[-26, -17], [0, -9], [0, 21], [-26, 13]], '#fff'); poly(c, [[26, -17], [0, -9], [0, 21], [26, 13]], '#fff'); for (let i = 0; i < 3; i++) { line(c, [[-20, -7 + i * 7], [-6, -3 + i * 7]], 2.5, '#9aa3ba'); line(c, [[20, -7 + i * 7], [6, -3 + i * 7]], 2.5, '#9aa3ba'); } const p = Math.min(1, t * .55 % 1 * 2.2), w = C(p * Math.PI) * 26, h = -S(p * Math.PI) * 16; poly(c, [[0, -9], [w, -17 + h], [w, 13 + h], [0, 21]], '#eef1fa'); c.restore(); },
    dance(c, t) { ground(c); const q = S(t * 6); kid(c, { x: 97 + q * 10, y: 112 - Math.abs(q) * 5, rot: q * 11, fa: [mix(40, 160, (q + 1) / 2), 24], ba: [mix(-160, -40, (q + 1) / 2), -24], fl: [q > 0 ? 38 : 5, q > 0 ? -40 : 0], bl: [q < 0 ? -34 : -6, q < 0 ? 30 : 0] }); for (let i = 0; i < 4; i++) { const p = (t * .4 + i / 4) % 1, x = [22, 170, 40, 156][i], y = 100 - p * 70; c.globalAlpha = S(p * Math.PI); dot(c, x, y, 7, '#7a3fd0'); line(c, [[x + 6, y], [x + 6, y - 22], [x + 15, y - 17]], 4, '#7a3fd0'); } c.globalAlpha = 1; },
    climb(c, t) { const o = t * 34 % 28; line(c, [[116, 6], [116, 194]], 8, '#a0622d'); line(c, [[164, 6], [164, 194]], 8, '#a0622d'); for (let i = 0; i < 8; i++) { const y = i * 28 + o - 14; if (y > 8 && y < 194) line(c, [[116, y], [164, y]], 7, '#c98a4b'); } const q = S(t * 34 / 28 * Math.PI) * 14; kid(c, { x: 96, y: 114, fa: reach(0, -34, 32, -56 + q, 22, 1), ba: reach(0, -34, 30, -56 - q, 22, 1), fl: reach(3, 0, 30, 32 - q, 28, -1), bl: reach(-3, 0, 28, 32 + q, 28, -1), tilt: -12 }); },
    swim(c, t) { box(c, 6, 96, 188, 92, 18, '#8fd3ff'); const y = S(t * 3) * 3; kid(c, { x: 74, y: 116 + y, rot: 82, tilt: -48, fa: [-t * 260 % 360, 0], ba: [-t * 260 % 360 + 180, 0], fl: [S(t * 14) * 16, 0], bl: [-S(t * 14) * 16, 0], face: 'o' }); c.fillStyle = 'rgba(29,132,221,.62)'; c.beginPath(); c.moveTo(6, 188); for (let x = 6; x <= 194; x += 4) c.lineTo(x, 122 + S(x * .08 + t * 5) * 4); c.lineTo(194, 188); c.fill(); for (let i = 0; i < 4; i++) { const p = (t * 1.6 + i / 4) % 1; dot(c, 22 - p * 8 + i * 5, 116 - S(p * Math.PI) * 24, 4, '#fff'); } },
    ride(c, t) { ground(c, t, 170); const a = t * 7, cx = 92, cy = 148; wheel(c, 50, 148, 25, a); wheel(c, 148, 148, 25, a); line(c, [[50, 148], [cx, cy], [130, 104], [74, 108], [50, 148]], 6, '#1d9a57'); line(c, [[74, 108], [cx, cy]], 6, '#1d9a57'); line(c, [[148, 148], [128, 92], [140, 88]], 6, '#1d9a57'); line(c, [[62, 100], [84, 100]], 8, INK); const px = C(a) * 13, py = S(a) * 13; kid(c, { x: 74, y: 94, rot: 0, fl: reach(3, 0, cx + px - 74, cy + py - 94, 28, -1), bl: reach(-3, 0, cx - px - 74, cy - py - 94, 28, -1), fa: reach(0, -34, 62, -6, 22, 1), ba: reach(0, -34, 62, -6, 22, 1) }); },
    slide(c, t) { const p = Math.min(1, t * .55 % 1.25), e = p * p; for (let i = 0; i < 4; i++) line(c, [[14, 104 + i * 20], [36, 104 + i * 20]], 5, '#7d849b'); line(c, [[14, 88], [14, 176]], 6, '#7d849b'); line(c, [[36, 88], [36, 176]], 6, '#7d849b'); const f = u => [30 + u * 140, 92 + 72 * (u * u * (3 - 2 * u))]; line(c, Array.from({ length: 21 }, (_, i) => f(i / 20)), 15, '#f39200'); line(c, Array.from({ length: 21 }, (_, i) => f(i / 20).map((v, k) => v - k * 4)), 5, '#ffc05c'); const [x, y] = f(e * .93); kid(c, { x, y: y - 13, rot: S(e * Math.PI) * 24, fl: [84, -6], bl: [80, -6], fa: [122, 10], ba: [-122, -10], face: 'chew', chew: .9 }); },
    push(c, t) { ground(c, t, 70); const ph = t * 5; box(c, 124, 104, 64, 64, 6, '#c98a4b'); box(c, 150, 104, 12, 64, 0, '#e6b782'); line(c, [[124, 106], [188, 106]], 4, '#a0622d'); kid(c, { x: 66, y: 116, rot: 24, ...stride(ph, 34), fa: [68, 0], ba: [62, 0], face: 'flat' }); },
    open(c, t) { ground(c); const p = Math.max(0, Math.min(1, S(t * 1.7) * 1.4 + .4)); const y = 118 - p * 62; if (p > .1) { for (let i = 0; i < 6; i++) { const a = (-160 + i * 28) * D; line(c, [[150 + C(a) * 24, y + S(a) * 24], [150 + C(a) * 33, y + S(a) * 33]], 4, '#ffcb2e'); } ball(c, 150, y, 17, t); } box(c, 116, 116, 68, 54, 5, '#c98a4b'); box(c, 144, 116, 12, 54, 0, '#e6b782'); c.save(); c.translate(184, 116); c.rotate(p * 1.25); box(c, -70, -12, 72, 13, 3, '#a0622d'); c.restore(); kid(c, { x: 78, fa: [mix(68, 128, p), 10], ba: [mix(62, 122, p), 10] }); },
    paint(c, t) { ground(c); line(c, [[126, 172], [152, 26], [184, 172]], 6, '#a0622d'); box(c, 118, 44, 72, 78, 3, '#fff'); c.strokeStyle = '#a0622d'; c.lineWidth = 4; c.stroke(); const p = t * .28 % 1, k = p * 3; let tip = [130, 60]; [RED, '#ffb400', BLUE].forEach((col, i) => { const u = Math.max(0, Math.min(1, k - i)); if (u > 0) { const pts = Array.from({ length: 12 }, (_, j) => [130 + j / 11 * u * 46, 62 + i * 20 + S(j / 11 * u * 9) * 5]); line(c, pts, 10, col); if (k >= i && k < i + 1) tip = pts[11]; } }); const col = [RED, '#ffb400', BLUE][Math.min(2, k | 0)]; const hx = tip[0] - 14, hy = tip[1] + 14; line(c, [[hx - 8, hy + 8], tip], 5, '#8a5122'); dot(c, ...tip, 7, col); kid(c, { x: 104 + (tip[0] - 150) * .3, fa: reach(0, -34, hx - 104 - (tip[0] - 150) * .3, hy - 112, 22, 1), face: 'smile' }); },
    brush(c, t) { ground(c); const j = S(t * 15) * 4; kid(c, { fa: [78 + j * .5, 92 + j], face: 'chew', chew: .8, hold: (x, y) => { line(c, [[x + 20 + j, y + 1], [x - 14 + j, y - 7]], 6, '#7a3fd0'); line(c, [[x - 14 + j, y - 10], [x - 5 + j, y - 8]], 8, '#fff'); dot(c, x - 13, y - 5, 5, '#fff'); dot(c, x - 6, y - 1, 4.5, '#eef6ff'); dot(c, x - 18, y, 4, '#fff'); } }); for (let i = 0; i < 4; i++) { const p = (t * .5 + i / 4) % 1; bubble(c, 138 + (i * 13) % 34, 66 - p * 44, 4 + i % 3 * 2); } },
    blow(c, t) { ground(c); kid(c, { x: 62, face: 'o', fa: [74, 74], tilt: 4, hold: (x, y) => { line(c, [[x, y + 8], [x + 3, y - 12]], 4, '#7a3fd0'); c.strokeStyle = '#7a3fd0'; c.lineWidth = 3.5; c.beginPath(); c.arc(x + 4, y - 20, 8, 0, TAU); c.stroke(); } }); for (let i = 0; i < 7; i++) { const p = (t * .32 + i / 7) % 1; bubble(c, 100 + p * 82, 56 - p * 26 + S(p * 9 + i) * 12 + (i % 3) * 18 * p, 5 + Math.min(1, p * 3) * (5 + i % 3 * 4)); } },
    fall(c, t) { ground(c); const p = t * .5 % 1, q = Math.max(0, Math.min(1, (p - .22) / .22)), e = q * q; c.fillStyle = '#7d849b'; c.beginPath(); c.arc(92, 172, 11, Math.PI, 0); c.fill(); kid(c, { x: mix(40, 74, p / .22) + e * 6, y: mix(112, 152, e), rot: e * 80, ...(p < .22 ? stride(t * 10, 40) : { fl: [-8 - e * 6, -30], bl: [10, -44] }), fa: [mix(40, 130, e * 2), 10], ba: [mix(-30, 150, e * 2), 10], face: 'o' }); if (q >= 1) for (let i = 0; i < 4; i++) { const a = t * 4 + i * TAU / 4; dot(c, 142 + C(a) * 30, 106 + S(a) * 8, 5, '#ffb400'); } },
    hug(c, t) { ground(c); const q = S(t * 3) * 3; const B = '#c98a4b'; kid(c, { x: 76, tilt: 10, rot: q * .8, face: 'sleep', fa: [0, 0] }); c.save(); c.translate(114 + q * .6, 98); dot(c, -13, -45, 8, B); dot(c, 13, -45, 8, B); c.fillStyle = B; c.beginPath(); c.ellipse(0, 4, 23, 28, 0, 0, TAU); c.fill(); dot(c, 0, -31, 21, B); dot(c, 2, -25, 9, '#efcf9f'); dot(c, -7, -35, 3, INK); dot(c, 9, -35, 3, INK); dot(c, 2, -28, 3, INK); dot(c, -10, 30, 10, B); dot(c, 13, 30, 10, B); c.restore(); line(c, [[78, 80], [98, 99], [128 + q * .6, 97]], 12, SKIN); line(c, [[78, 80], [88, 90]], 13, RED); for (let i = 0; i < 3; i++) { const p = (t * .4 + i / 3) % 1, x = 140 + i * 14, y = 60 - p * 44; c.globalAlpha = S(p * Math.PI); dot(c, x - 5, y, 6, RED); dot(c, x + 5, y, 6, RED); poly(c, [[x - 10.5, y + 2.5], [x + 10.5, y + 2.5], [x, y + 14]], RED); } c.globalAlpha = 1; },
  };
})();
function drawAction(cv, id, t) {
  const c = cv.getContext('2d'), k = cv.width / 200;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(k, 0, 0, k, 0, 0);
  ACTIONS[id](c, t);
}
