/* Sensory rewards, each an endless canvas scene the child can also touch.
   new Stage(canvas).play(kind, sprite): sprite is the picture just learned, so it joins the show. */
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];

const Sound = (() => {
  let ac, last = 0;
  const on = () => { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); } if (ac?.state === 'suspended') ac.resume().catch(() => {}); return ac; };
  const tone = (f, at, dur, type, vol, to) => { const a = ac; if (!a || a.state !== 'running') return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05); };
  const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047];
  return {
    on,
    note(u, vol = .09) { const n = performance.now(); if (n - last < 45) return; last = n; tone(SCALE[Math.max(0, Math.min(10, u * 11 | 0))], 0, .3, 'triangle', vol); },
    chime() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .4, 'triangle', .13)); },
    pop() { tone(420, 0, .1, 'sine', .16, 1100); },
    soft() { tone(230, 0, .14, 'sine', .07); },
    vroom() { tone(70, 0, 1.2, 'triangle', .22, 210); },
  };
})();

class Stage {
  constructor(cv, { mute = false } = {}) {
    this.cv = cv; this.c = cv.getContext('2d'); this.mute = mute; this.raf = 0;
    cv.addEventListener('pointerdown', e => { const b = cv.getBoundingClientRect(); this.scene?.tap?.(e.clientX - b.left, e.clientY - b.top); });
    this.ro = new ResizeObserver(() => { if (this.scene && (cv.clientWidth !== this.W || cv.clientHeight !== this.H)) this.play(this.kind, this.sprite); });
    this.ro.observe(cv);
  }
  play(kind, sprite) {
    const { cv, c } = this, dpr = Math.min(devicePixelRatio || 1, 2);
    this.W = cv.clientWidth; this.H = cv.clientHeight; if (!this.W || !this.H) return;
    cv.width = this.W * dpr; cv.height = this.H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.K = Math.min(this.W, this.H) / 500; this.kind = kind; this.sprite = sprite; this.t = 0;
    this.scene = this[kind](sprite); this.resume();
  }
  resume() {
    cancelAnimationFrame(this.raf); if (!this.scene) return;
    let last = performance.now();
    const loop = now => { const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 30)); last = now; this.t += dt; this.scene.update(dt); this.scene.draw(); this.raf = requestAnimationFrame(loop); };
    this.raf = requestAnimationFrame(loop);
  }
  pause() { cancelAnimationFrame(this.raf); }
  stop() { this.pause(); this.scene = null; }
  sfx(k, ...a) { if (!this.mute) Sound[k](...a); }

  /* ---- drawing helpers ---- */
  fill(top, bottom) { const { c, W, H } = this, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bottom); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  path(pts, w, col) { const c = this.c; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
  pic(img, x, y, size, rot = 0) { if (!img || (img.complete === false) || img.naturalWidth === 0) return; const c = this.c; c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(img, -size / 2, -size / 2, size, size); c.restore(); }
  ball(b) {
    if (b.img) return this.pic(b.img, b.x, b.y, b.r * 2.25, b.rot);
    const c = this.c; c.save(); c.translate(b.x, b.y);
    const g = c.createRadialGradient(-b.r * .35, -b.r * .4, b.r * .08, 0, 0, b.r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b.col); g.addColorStop(1, b.col);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, b.r, 0, 7); c.fill(); c.rotate(b.rot); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = b.r * .2; c.beginPath(); c.arc(0, 0, b.r * .58, 0, 2.2); c.stroke(); c.restore();
  }

  /* ---- small physics world: balls against lines and pegs ---- */
  world(bounce) {
    const s = this, { W, H } = s, w = { segs: [], balls: [], e: bounce };
    w.seg = (x1, y1, x2, y2, note) => { const q = { x1, y1, x2, y2, note, hit: 0 }; w.segs.push(q); return q; };
    w.add = o => { w.balls.push({ r: s.K * rand(12, 18), col: pick(Stage.COLORS), vx: 0, vy: 0, rot: 0, ...o }); if (w.balls.length > 46) w.balls.splice(w.balls.findIndex(b => !b.img), 1); };
    w.step = dt => {
      const h = dt / 4, bs = w.balls;
      for (const q of w.segs) q.hit = Math.max(0, q.hit - dt * 3);
      for (let k = 0; k < 4; k++) {
        for (const b of bs) {
          b.vy += H * 1.7 * h; b.x += b.vx * h; b.y += b.vy * h;
          for (const q of w.segs) {
            const ex = q.x2 - q.x1, ey = q.y2 - q.y1, L = ex * ex + ey * ey, u = L ? Math.max(0, Math.min(1, ((b.x - q.x1) * ex + (b.y - q.y1) * ey) / L)) : 0;
            const px = q.x1 + ex * u, py = q.y1 + ey * u, dx = b.x - px, dy = b.y - py, R = b.r + (q.r || 0), d = Math.hypot(dx, dy);
            if (d >= R || !d) continue;
            const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = px + nx * R; b.y = py + ny * R;
            if (vn < 0) { b.vx -= (1 + w.e) * vn * nx; b.vy -= (1 + w.e) * vn * ny; if (-vn > H * .18) { q.hit = 1; s.sfx('note', q.note ?? .2, Math.min(.1, -vn / H * .12)); } }
          }
          if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .5; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .5; }
          if (b.y > H - b.r) { b.y = H - b.r; if (b.vy > H * .3) s.sfx('note', .1, .05); b.vy *= -.5; b.vx *= .985; }
        }
        for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r, d2 = dx * dx + dy * dy; if (d2 >= R * R || !d2) continue;
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, o = (R - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
          const v = ((b.vx - a.vx) * nx + (b.vy - a.vy) * ny) * .7; if (v < 0) { a.vx += v * nx; a.vy += v * ny; b.vx -= v * nx; b.vy -= v * ny; }
        }
      }
      for (const b of bs) b.rot += b.vx / b.r * dt;
    };
    return w;
  }

  /* Balls fall through pegs that light up and ring. Touch anywhere to drop another. */
  drop(sprite) {
    const { W, H, K } = this, w = this.world(.55), rows = 6, cols = Math.max(5, Math.round(W / (92 * K))); let next = 0, n = 0;
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols + r % 2; i++) { const x = (i + (r % 2 ? 0 : .5)) * W / cols, q = w.seg(x, H * (.24 + r * .095), x, H * (.24 + r * .095), x / W); q.r = 9 * K; q.col = Stage.COLORS[(i + r) % 8]; }
    return {
      update: dt => { next -= dt; if (next < 0 && n < 34) { next = .2; const im = sprite && n % 7 === 1; w.add({ x: W * rand(.15, .85), y: -40 * K, ...(im && { img: sprite, r: 34 * K }) }); n++; } w.step(dt); },
      tap: (x, y) => { this.sfx('pop'); w.add({ x, y: Math.min(y, H * .8), r: 20 * K }); },
      draw: () => { this.fill('#1673d1', '#58c4f5'); const c = this.c; for (const q of w.segs) { c.fillStyle = q.hit ? '#fff' : q.col; c.beginPath(); c.arc(q.x1, q.y1, q.r * (1 + q.hit * .7), 0, 7); c.fill(); } w.balls.forEach(b => this.ball(b)); },
    };
  }

  /* Marbles roll down xylophone ramps into a cup. */
  run(sprite) {
    const { W, H, K } = this, w = this.world(.2), ramps = []; let next = 0, n = 0;
    for (let i = 0; i < 5; i++) { const y = H * (.17 + i * .145), d = H * .075; ramps.push(i % 2 ? w.seg(W * .97, y, W * .2, y + d, .85 - i * .17) : w.seg(W * .03, y, W * .8, y + d, .85 - i * .17)); }
    const L = W * .72, R = W * .99, T = H * .86; w.seg(L, T, L + 12 * K, H); w.seg(R, T, R - 12 * K, H);
    const add = o => w.add({ x: W * rand(.06, .14), y: -20 * K, vx: 40 * K, r: K * rand(12, 16), ...o });
    return {
      update: dt => { next -= dt; if (next < 0 && n < 26) { next = .34; add(sprite && n % 6 === 1 ? { img: sprite, r: 25 * K } : {}); n++; } w.step(dt); },
      tap: () => { this.sfx('pop'); add({ y: H * .06 }); },
      draw: () => { this.fill('#ff8a2b', '#ffc04a'); ramps.forEach((q, i) => { this.path([[q.x1, q.y1 + 4 * K], [q.x2, q.y2 + 4 * K]], 16 * K, '#7b3410'); this.path([[q.x1, q.y1 + 2 * K], [q.x2, q.y2 + 2 * K]], 9 * K, q.hit ? '#fff' : Stage.COLORS[i]); }); w.balls.forEach(b => this.ball(b)); const c = this.c; c.fillStyle = 'rgba(22,115,209,.45)'; c.beginPath(); c.moveTo(L, T); c.lineTo(R, T); c.lineTo(R - 12 * K, H); c.lineTo(L + 12 * K, H); c.fill(); this.path([[L, T], [L + 12 * K, H - 3 * K], [R - 12 * K, H - 3 * K], [R, T]], 7 * K, '#1258a5'); },
    };
  }

  /* Cars race down a hill and around a loop. Touch to send another. */
  car(sprite) {
    const { W, H, K } = this, base = H * .84, R = Math.min(H * .2, W * .2), cx = W * .56, pts = [];
    for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([W * -.12 + (cx + W * .12) * u, H * .24 + (base - H * .24) * (1 - (1 - Math.min(1, u * 1.18)) ** 2.4)]); }
    const loopA = pts.length; for (let i = 1; i <= 60; i++) { const a = Math.PI / 2 - i / 60 * Math.PI * 2; pts.push([cx + Math.cos(a) * R, base - R + Math.sin(a) * R]); }
    const loopB = pts.length; pts.push([W * 1.25, base]);
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const at = s => { let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const a = pts[i - 1], b = pts[i], u = (s - cum[i - 1]) / (cum[i] - cum[i - 1]); return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, a: Math.atan2(b[1] - a[1], b[0] - a[0]), i }; };
    const cars = []; let next = 0, n = 0;
    const send = () => { const lastCar = cars[cars.length - 1]; if (lastCar && lastCar.s < 95 * K) return; this.sfx('vroom'); cars.push({ s: 0, col: Stage.CARS[n % 5], load: n % 2 === 0 && sprite, i: 0 }); n++; };
    const clouds = [[.16, .11, 1], [.56, .16, .8], [.86, .08, 1.1]];
    const draw = m => { const c = this.c, p = at(m.s), k = K * 1.35; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(k, k);
      if (m.load) this.pic(m.load, 0, -72, 48);
      c.fillStyle = m.col; c.beginPath(); c.roundRect(-34, -37, 70, 23, 9); c.fill(); c.beginPath(); c.roundRect(-20, -53, 39, 24, 10); c.fill();
      c.fillStyle = '#d6f1ff'; c.beginPath(); c.roundRect(-15, -48, 14, 12, 3); c.roundRect(2, -48, 13, 12, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-29, -32, 58, 3.5); c.fillStyle = '#fff2a8'; c.beginPath(); c.arc(32, -27, 4, 0, 7); c.fill();
      for (const x of [-19, 20]) { c.save(); c.translate(x, -14); c.rotate(m.s / (11 * k)); c.fillStyle = '#23253a'; c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fill(); c.fillStyle = '#e8ebf5'; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); c.strokeStyle = '#23253a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.moveTo(0, -6); c.lineTo(0, 6); c.stroke(); c.restore(); }
      c.restore(); m.i = p.i; };
    const strip = (a, b) => { const q = pts.slice(a, b); this.path(q, 17 * K, '#33364d'); this.c.setLineDash([13 * K, 15 * K]); this.path(q, 3 * K, '#ffcb2e'); this.c.setLineDash([]); };
    return {
      update: dt => { next -= dt; if (next < 0) { next = 1.25; send(); } for (const m of cars) m.s += Math.sqrt((150 * K) ** 2 + 1.5 * H * Math.max(0, at(m.s).y - H * .24)) * dt; while (cars[0]?.s >= cum[cum.length - 1] - 1) cars.shift(); },
      tap: send,
      draw: () => {
        this.fill('#2aa5ea', '#a8e2fb'); const c = this.c, t = this.t;
        c.fillStyle = '#fff'; for (const [x, y, z] of clouds) { const X = ((x * W + t * 9 * z) % (W + 140 * K)) - 70 * K, r = K * z; c.beginPath(); c.arc(X, y * H, 24 * r, 0, 7); c.arc(X + 28 * r, y * H - 11 * r, 29 * r, 0, 7); c.arc(X + 58 * r, y * H, 22 * r, 0, 7); c.fill(); }
        c.fillStyle = '#7ccf5b'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * .7); c.quadraticCurveTo(W * .3, H * .52, W * .55, H * .72); c.quadraticCurveTo(W * .8, H * .56, W, H * .68); c.lineTo(W, H); c.fill();
        c.fillStyle = '#4fae3c'; c.beginPath(); c.moveTo(0, H); for (let i = 0; i < loopA; i++) c.lineTo(pts[i][0], pts[i][1] + 5 * K); c.lineTo(W, base + 5 * K); c.lineTo(W, H); c.fill();
        c.strokeStyle = '#e53a2b'; c.lineWidth = 7 * K; c.beginPath(); c.arc(cx, base - R, R + 13 * K, 0, 7); c.stroke();
        strip(0, loopA); strip(loopB - 1, pts.length); strip(loopA - 1, loopB);
        cars.forEach(draw);
      },
    };
  }

  /* Bubbles carry pictures upward. Touch to pop them. */
  bubble(sprite) {
    const { W, H, K } = this; let list = [], bits = [], next = 0, n = 0;
    const pop = b => { b.dead = true; this.sfx('pop'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; bits.push({ x: b.x, y: b.y, vx: Math.cos(a) * 190 * K, vy: Math.sin(a) * 190 * K, l: .5, col: pick(Stage.COLORS) }); } if (b.img) bits.push({ x: b.x, y: b.y, vx: 0, vy: -90 * K, l: 1.8, img: b.img, r: b.r }); };
    const add = y => { list.push({ x: W * rand(.1, .9), y, r: K * rand(34, 66), v: K * rand(60, 115), p: rand(0, 6), img: n % 3 === 0 ? sprite : null }); n++; };
    for (let i = 0; i < 9; i++) add(H * rand(.35, 1.1));
    return {
      update: dt => { next -= dt; if (next < 0) { next = .42; add(H + 70 * K); } for (const b of list) { b.y -= b.v * dt; b.x += Math.sin(this.t * 1.8 + b.p) * 26 * K * dt; if (b.y < H * .14) pop(b); } list = list.filter(b => !b.dead); for (const q of bits) { q.x += q.vx * dt; q.y += q.vy * dt; if (q.img) q.vy += H * .9 * dt; q.l -= dt; } bits = bits.filter(q => q.l > 0); },
      tap: (x, y) => { const b = [...list].reverse().find(b => Math.hypot(b.x - x, b.y - y) < b.r * 1.25); if (b) { pop(b); list = list.filter(q => !q.dead); } },
      draw: () => { this.fill('#0d8f8a', '#5fd6b8'); const c = this.c; for (const b of list) { if (b.img) this.pic(b.img, b.x, b.y, b.r * 1.25, Math.sin(this.t * 2 + b.p) * .15); const g = c.createRadialGradient(b.x - b.r * .3, b.y - b.r * .3, b.r * .2, b.x, b.y, b.r); g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(.8, 'rgba(190,240,255,.25)'); g.addColorStop(1, 'rgba(255,190,240,.75)'); c.fillStyle = g; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.5 * K; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(b.x - b.r * .42, b.y - b.r * .46, b.r * .17, b.r * .1, -.7, 0, 7); c.fill(); } for (const q of bits) { if (q.img) this.pic(q.img, q.x, q.y, q.r * 1.4); else { c.globalAlpha = q.l * 2; c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, 6 * K, 0, 7); c.fill(); c.globalAlpha = 1; } } },
    };
  }
}
Stage.COLORS = ['#f0402f', '#ffcb2e', '#35b14f', '#ff7a1a', '#8b46d6', '#ff5fa8', '#19c2c9', '#ffffff'];
Stage.CARS = ['#f0402f', '#ffb400', '#8b46d6', '#18a058', '#ff5fa8'];
