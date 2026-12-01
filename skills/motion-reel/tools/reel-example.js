'use strict';
// SBC: Stronger By Choice, motion reel. 1080x1920, 30 fps, 34 s, 120 BPM (beat = 0.5 s).
// Everything is drawn from render(t), so any frame can be rendered on its own.
const W = 1080, H = 1920, DUR = 34;
const COL = { bg: '#10181C', bg2: '#070B0D', panel: '#263438', panel2: '#1A2428', or: '#FF7A1A', orD: '#B8500C', wh: '#FFFFFF', ink: '#10181C' };
const OR = '255,122,26', WH = '255,255,255';

const main = document.getElementById('c');
const MX = main.getContext('2d');
function mk(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const bufA = mk(), bufB = mk(), lay = mk(), heroSnap = mk();
const AX = bufA.getContext('2d'), BX = bufB.getContext('2d'), LX = lay.getContext('2d');
let X = AX;

// ---------- math ----------
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const P = (t, a, b) => cl((t - a) / (b - a));
const E = {
  lin: t => t,
  outExpo: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
  inExpo: t => t <= 0 ? 0 : Math.pow(2, 10 * t - 10),
  inOutExpo: t => t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2,
  outCubic: t => 1 - Math.pow(1 - t, 3),
  inCubic: t => t * t * t,
  inOutCubic: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  outQuint: t => 1 - Math.pow(1 - t, 5),
  outBack: (t, s = 1.70158) => t <= 0 ? 0 : 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
  outElastic: t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI) / 3) + 1,
};
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const bump = (t, times, amt = 1, k = 8) => times.reduce((a, ti) => a + (t >= ti ? amt * Math.exp(-(t - ti) * k) : 0), 0);
const shk = (t, a) => [a * (Math.sin(t * 91.7) + Math.sin(t * 57.3 + 1)) * .5, a * (Math.sin(t * 73.1 + 2) + Math.sin(t * 41.9)) * .5];

// ---------- drawing helpers ----------
const FONTS = { IT: s => `800 ${s}px IT`, I5: s => `500 ${s}px I5`, I6: s => `600 ${s}px I6`, IS: s => `italic 400 ${s}px IS` };
function fill(c) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = c; X.fillRect(0, 0, W, H); X.restore(); }
function grid(t, al = .05, step = 90, drift = 18) {
  X.save(); X.strokeStyle = `rgba(${WH},${al})`; X.lineWidth = 1.5; const o = (t * drift) % step; X.beginPath();
  for (let x = -step + o; x < W + step; x += step) { X.moveTo(x, -200); X.lineTo(x, H + 200); }
  for (let y = -step + o; y < H + step; y += step) { X.moveTo(-200, y); X.lineTo(W + 200, y); }
  X.stroke(); X.restore();
}
function glow(x, y, r, rgb, al) {
  if (al <= 0) return; const g = X.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${al})`); g.addColorStop(1, `rgba(${rgb},0)`);
  X.save(); X.fillStyle = g; X.fillRect(x - r, y - r, 2 * r, 2 * r); X.restore();
}
function camera(cx, cy, s = 1, rot = 0, dx = 0, dy = 0) { X.translate(cx + dx, cy + dy); X.rotate(rot); X.scale(s, s); X.translate(-cx, -cy); }
function setFont(f, s, ls = 0) { X.font = FONTS[f](s); X.letterSpacing = ls + 'px'; }
function tw(str, f, s, ls = 0) { X.save(); setFont(f, s, ls); const w = X.measureText(str).width - (ls > 0 ? ls : 0); X.restore(); return w; }
function fit(str, f, maxw, maxs, ls = 0) { let s = maxs; while (s > 10 && tw(str, f, s, ls) > maxw) s -= 2; return s; }
function T(str, x, y, o = {}) {
  const al = o.al ?? 1; if (al <= 0) return;
  X.save(); setFont(o.f || 'IT', o.s || 100, o.ls || 0);
  X.textAlign = o.a || 'center'; X.textBaseline = o.b || 'alphabetic'; X.globalAlpha *= al;
  if (o.a === 'center' || !o.a) { X.textAlign = 'left'; x -= tw(str, o.f || 'IT', o.s || 100, o.ls || 0) / 2; }
  if (o.shadow) { X.shadowColor = o.shadow; X.shadowBlur = o.sb || 30; }
  if (o.stroke) { X.lineWidth = o.lw || 4; X.strokeStyle = o.stroke; X.lineJoin = 'round'; X.strokeText(str, x, y); }
  if (!o.noFill) { X.fillStyle = o.c || COL.wh; X.fillText(str, x, y); }
  X.restore();
}
// per-letter animation. mode: up | drop | fade | scale | track
function letters(str, x, y, t, t0, o) {
  const f = o.f || 'IT', s = o.s || 100, ls = o.ls || 0, stag = o.stag ?? .04, dur = o.dur ?? .45, mode = o.mode || 'up';
  const total = tw(str, f, s, ls); let cx = (o.a === 'left') ? x : x - total / 2; const n = str.length;
  X.save();
  if (mode === 'up') { X.beginPath(); X.rect(-400, y - s * .98, W + 800, s * 1.3); X.clip(); }
  for (let i = 0; i < n; i++) {
    const ch = str[i]; const w = tw(ch, f, s, 0) + ls; const p = P(t, t0 + i * stag, t0 + i * stag + dur);
    if (p > 0 && ch !== ' ') {
      X.save(); let al = (o.al ?? 1); let dx = 0, dy = 0, sc = 1;
      if (mode === 'up') dy = (1 - E.outExpo(p)) * s * 1.05;
      if (mode === 'drop') { dy = -(1 - E.outBack(p, 2.2)) * s * 1.3; al *= cl(p * 4); }
      if (mode === 'fade') { dy = (1 - E.outCubic(p)) * s * .25; al *= E.outCubic(p); }
      if (mode === 'scale') { sc = E.outBack(p, 2.5); al *= cl(p * 3); }
      if (mode === 'track') { dx = (1 - E.outExpo(p)) * (i - n / 2) * (o.spread || 60); al *= E.outCubic(p); }
      X.translate(cx + w / 2 + dx, y + dy - s * .35); X.scale(sc, sc); X.translate(-(cx + w / 2), -(y - s * .35));
      T(ch, cx, y, { f, s, c: o.c, a: 'left', al, stroke: o.stroke, lw: o.lw, noFill: o.noFill, shadow: o.shadow, sb: o.sb });
      X.restore();
    }
    cx += w;
  }
  X.restore();
}
function withLayer(fn) { const prev = X; X = LX; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, W, H); X.restore(); X.save(); fn(); X.restore(); X = prev; return lay; }
function sweep(layer, p, ang = .35) { // light sweep over a layer's pixels
  if (p <= 0 || p >= 1) return; const c = layer.getContext('2d'); c.save(); c.globalCompositeOperation = 'source-atop';
  const x = lerp(-500, W + 500, E.inOutCubic(p)); const g = c.createLinearGradient(x - 160, 0, x + 160, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.translate(W / 2, H / 2); c.rotate(ang); c.translate(-W / 2, -H / 2); c.fillStyle = g; c.fillRect(-500, -500, W + 1000, H + 1000); c.restore();
}
function rr(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
function ring(x, y, r, lw, color) { X.save(); X.strokeStyle = color; X.lineWidth = lw; X.beginPath(); X.arc(x, y, Math.max(0, r), 0, Math.PI * 2); X.stroke(); X.restore(); }
function bez(p0, p1, p2, p3, u) { const v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; }
function stripes(t, rgb, al, gap = 110, speed = 60) {
  X.save(); X.strokeStyle = `rgba(${rgb},${al})`; X.lineWidth = gap * .38; const o = (t * speed) % gap; X.beginPath();
  for (let x = -H + o; x < W + H; x += gap) { X.moveTo(x, 0); X.lineTo(x + H * .6, H); } X.stroke(); X.restore();
}

// ================= SCENES =================
// 00 PULSE (0-2): a heartbeat dot, an ECG line, "after 40,"
function ecg1(x) {
  return -16 * Math.exp(-Math.pow((x + 48) / 13, 2)) + 26 * Math.exp(-Math.pow((x + 9) / 5, 2)) - 250 * Math.exp(-Math.pow(x / 6.5, 2))
    + 80 * Math.exp(-Math.pow((x - 11) / 6, 2)) - 34 * Math.exp(-Math.pow((x - 72) / 18, 2));
}
const ecg = d => ecg1(d - 170) + ecg1(d - 470);
function s1(t) {
  fill(COL.bg2);
  const cx = 540, cy = 860;
  glow(cx, cy, 560, OR, .08 + .16 * bump(t, [0, 1], 1, 4));
  for (const [p, a] of [[0, .5], [.18, .22], [1, .5], [1.18, .22]]) { const k = (t - p) / 1.3; if (k > 0 && k < 1) ring(cx, cy, 34 + 560 * E.outExpo(k), 3, `rgba(${OR},${(1 - k) * a})`); }
  const lp = P(t, 1.35, 1.9); const ex = lerp(cx, W + 80, E.inOutCubic(lp));
  if (lp > 0) {
    X.save(); X.strokeStyle = COL.or; X.lineWidth = 7; X.lineJoin = 'round'; X.lineCap = 'round'; X.shadowColor = COL.or; X.shadowBlur = 24;
    X.beginPath(); X.moveTo(cx, cy); for (let x = cx; x <= ex; x += 3) X.lineTo(x, cy + ecg(x - cx)); X.stroke(); X.restore();
    // trailing line to the left: flat, already drawn
    X.save(); X.strokeStyle = `rgba(${OR},.35)`; X.lineWidth = 3; X.beginPath(); X.moveTo(cx - 600 * E.outExpo(lp), cy); X.lineTo(cx, cy); X.stroke(); X.restore();
  }
  const sc = E.outBack(P(t, 0, .25), 3) * (1 + bump(t, [0, 1], .7, 9) + bump(t, [.18, 1.18], .4, 9));
  const dx = lp > 0 ? ex : cx, dy = lp > 0 ? cy + ecg(ex - cx) : cy;
  X.save(); X.fillStyle = COL.or; X.shadowColor = COL.or; X.shadowBlur = 44; X.beginPath(); X.arc(dx, dy, 24 * sc, 0, 7); X.fill(); X.restore();
  const out = 1 - P(t, 1.4, 1.7);
  T('STRONGER BY CHOICE', cx, cy - 250, { f: 'I6', s: 26, ls: 12, c: `rgba(${WH},.55)`, al: P(t, .55, 1) * out });
  letters('after 40,', cx, cy + 270, t, .32, { f: 'IS', s: 140, mode: 'fade', stag: .05, dur: .45, al: out });
}

// 01 THE PROBLEM (2-5): stacked kinetic type
const S2L = [['YOUR', 2.0], ['BODY', 2.25], ['STARTS', 2.5], ['MAKING', 3.0], ['CHOICES', 3.5]];
function s2Layout() {
  let y = 300; const rows = [];
  for (const [w, t0] of S2L) { const s = Math.min(245, fit(w, 'IT', 890, 245, -2)); y += s * .8; rows.push({ w, t0, s, y }); y += s * .07; }
  const fs = 170; const fy = y + 130; return { rows, fy, fx: 985, fw: tw('for you.', 'IS', fs), fs };
}
function s2cam(t) { const k = bump(t, [2, 2.5, 3, 3.5, 4], .022, 10); return [540, 900, 1 + .05 * P(t, 2, 5) + k, -.014 * P(t, 2, 5)]; }
function s2(t) {
  fill(COL.bg); grid(t, .045); glow(880, 520, 760, OR, .12);
  const L = s2Layout(); const dim = 1 - .65 * P(t, 4.55, 4.9);
  X.save(); camera(...s2cam(t));
  for (const r of L.rows) {
    const p = E.outExpo(P(t, r.t0, r.t0 + .42)); if (p <= 0) continue;
    const c = r.w === 'CHOICES' ? COL.or : COL.wh;
    X.save(); X.beginPath(); X.rect(0, r.y - r.s * .8, W, r.s * .84); X.clip();
    T(r.w, 95, r.y + (1 - p) * r.s * .95, { f: 'IT', s: r.s, c, a: 'left', ls: -2, al: dim }); X.restore();
    // tick mark that shoots out from each word
    const lp = E.outExpo(P(t, r.t0 + .05, r.t0 + .45)); const ww = tw(r.w, 'IT', r.s, -2);
    X.save(); X.globalAlpha = dim * (1 - P(t, r.t0 + .3, r.t0 + .9)) ; X.fillStyle = COL.or; X.fillRect(95 + ww + 24, r.y - r.s * .36, (W - 95 - ww - 60) * lp, 8); X.restore();
  }
  const fp = E.outExpo(P(t, 4.0, 4.45));
  T('for you.', L.fx, L.fy + (1 - fp) * 50, { f: 'IS', s: L.fs, a: 'right', al: fp });
  X.restore();
}

// 02 THE TURN (5-7): strike-through wipes to orange, "unless YOU CHOOSE."
function s3(t) {
  s2(4.999);
  const L = s2Layout(); const e = E.inOutExpo(P(t, 5.22, 5.6)); const sp = E.outExpo(P(t, 5.0, 5.22));
  X.save(); camera(...s2cam(4.999));
  const bx = L.fx - L.fw - 25, by = L.fy - L.fs * .32, bh = 26, bw = L.fw + 50;
  X.fillStyle = COL.or; X.shadowColor = COL.or; X.shadowBlur = 30;
  if (e <= 0) X.fillRect(bx, by, bw * sp, bh);
  else X.fillRect(lerp(bx, -600, e), lerp(by, -600, e), lerp(bw, W + 1200, e), lerp(bh, H + 1200, e));
  X.restore();
  if (t < 5.6) return;
  fill(COL.or); stripes(t, '255,150,70', .35);
  const [sx, sy] = shk(t, 22 * bump(t, [6.0, 6.25], 1, 9));
  X.save(); camera(540, 980, 1 + .04 * P(t, 5.6, 7), 0, sx, sy);
  const u = E.outCubic(P(t, 5.6, 5.95));
  T('unless', 540, 650 + (1 - u) * 60, { f: 'IS', s: 200, al: u });
  for (const [w, t0, y, ms] of [['YOU', 6.0, 1070, 400], ['CHOOSE.', 6.25, 1340, 300]]) {
    const p = P(t, t0, t0 + .28); if (p <= 0) continue; const s = fit(w, 'IT', 930, ms, -4);
    X.save(); const sc = lerp(1.9, 1, E.outExpo(p)); camera(540, y - s * .35, sc); X.globalAlpha = cl(p * 5);
    T(w, 540 + 8, y + 10, { s, ls: -4, c: 'rgba(120,45,0,0.35)' });
    T(w, 540, y, { s, ls: -4 }); X.restore();
  }
  X.restore();
  // iris into the ident
  const ir = 1250 * E.inExpo(P(t, 6.68, 7.0));
  if (ir > 0) { X.save(); X.beginPath(); X.arc(540, 800, ir, 0, 7); X.clip(); s4(t); X.restore(); ring(540, 800, ir, 10, COL.wh); }
}

// 03 IDENT (7-10): ring draws, SBC drops, burst, wordmark
const PART4 = (() => { const r = rng(7), a = []; for (let i = 0; i < 46; i++) a.push({ ang: r() * Math.PI * 2, sp: 500 + r() * 1100, sz: 6 + r() * 14, rot: r() * 6, wh: r() < .35 }); return a; })();
function s4(t) {
  fill(COL.bg); grid(t, .04); const cx = 540, cy = 800;
  glow(cx, cy, 680, OR, .14 + .25 * bump(t, [7.9], 1, 3));
  const [sx, sy] = shk(t, 16 * bump(t, [7.9], 1, 8));
  X.save(); camera(cx, cy, 1 + .07 * E.inOutCubic(P(t, 7, 10)) + bump(t, [7.9], .07, 7), 0, sx, sy);
  const rp = E.inOutCubic(P(t, 7.0, 7.55));
  X.save(); X.strokeStyle = `rgba(${WH},.22)`; X.lineWidth = 3; X.setLineDash([4, 14]); X.lineDashOffset = -t * 40;
  X.beginPath(); X.arc(cx, cy, 345 * E.outExpo(P(t, 7.0, 7.7)), 0, 7); X.stroke(); X.restore();
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2 - Math.PI / 2; if (i / 72 > rp) break; const l = i % 6 === 0 ? 22 : 10;
    X.save(); X.strokeStyle = `rgba(${WH},${i % 6 === 0 ? .55 : .25})`; X.lineWidth = 3; X.beginPath(); X.moveTo(cx + Math.cos(a) * 308, cy + Math.sin(a) * 308); X.lineTo(cx + Math.cos(a) * (308 + l), cy + Math.sin(a) * (308 + l)); X.stroke(); X.restore(); }
  if (rp > 0) { X.save(); X.strokeStyle = COL.or; X.lineWidth = 24; X.lineCap = 'round'; X.shadowColor = COL.or; X.shadowBlur = 34;
    X.beginPath(); X.arc(cx, cy, 275, -Math.PI / 2, -Math.PI / 2 + rp * Math.PI * 2); X.stroke(); X.restore(); }
  const bp = P(t, 7.9, 8.65);
  if (bp > 0 && bp < 1) for (let i = 0; i < 28; i++) {
    const a = i / 28 * Math.PI * 2 + .11, r0 = 300 + 330 * E.outExpo(bp), r1 = r0 + (50 + (i % 3) * 45) * (1 - bp);
    X.save(); X.strokeStyle = i % 2 ? COL.or : COL.wh; X.lineWidth = 9 * (1 - bp); X.lineCap = 'round'; X.beginPath();
    X.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); X.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); X.stroke(); X.restore(); }
  const pt = t - 7.9;
  if (pt > 0 && pt < 1.4) for (const q of PART4) {
    const d = q.sp * (1 - Math.exp(-3 * pt)) / 3, x = cx + Math.cos(q.ang) * (290 + d), y = cy + Math.sin(q.ang) * (290 + d) + 380 * pt * pt;
    X.save(); X.globalAlpha = cl(1 - pt / 1.4); X.translate(x, y); X.rotate(q.rot + pt * 5); X.fillStyle = q.wh ? COL.wh : COL.or; X.fillRect(-q.sz / 2, -q.sz / 2, q.sz, q.sz); X.restore(); }
  const L = withLayer(() => letters('SBC', cx, cy + 84, t, 7.35, { f: 'IT', s: 236, ls: -6, mode: 'drop', stag: .08, dur: .5 }));
  sweep(L, P(t, 8.95, 9.55)); X.drawImage(L, 0, 0);
  X.fillStyle = COL.or; const lw = 420 * E.outExpo(P(t, 8.05, 8.55)); X.fillRect(cx - lw / 2, 1128, lw, 7);
  letters('STRONGER BY CHOICE', cx, 1232, t, 8.12, { f: 'IT', s: 70, ls: 8, mode: 'up', stag: .022, dur: .5 });
  const tp = E.outCubic(P(t, 8.75, 9.2));
  T('for 40+  ·  lose fat  ·  build muscle  ·  control blood sugar', cx, 1310 + (1 - tp) * 20, { f: 'I6', s: 31, c: `rgba(${WH},.78)`, al: tp });
  X.restore();
}

// 04 GAS TANK (10-14)
const CUBES = (() => { const r = rng(21), a = []; for (let i = 0; i < 9; i++) a.push({ x: 350 + r() * 380, land: 10.85 + i * .27, rot: r() * 3, spin: (r() - .5) * 10 }); return a; })();
function tankLevel(t) { return .07 + CUBES.reduce((a, c) => a + .086 * E.outCubic(P(t, c.land, c.land + .45)), 0); }
function s5(t) {
  fill(COL.bg); grid(t, .04); glow(540, 950, 700, OR, .10 + .1 * P(t, 11, 13.5));
  letters('muscle is your', 540, 335, t, 10.1, { f: 'IS', s: 96, mode: 'fade', stag: .025 });
  const hs = fit('SUGAR GAS TANK', 'IT', 940, 140, -2);
  letters('SUGAR GAS TANK', 540, 480, t, 10.25, { f: 'IT', s: hs, ls: -2, c: COL.or, mode: 'up', stag: .03 });
  const x0 = 260, x1 = 820, y0 = 640, y1 = 1230, r = 80, tc = 935;
  const pop = E.outBack(P(t, 10.05, 10.5), 1.6);
  X.save(); camera(540, tc, pop * (1 + bump(t, CUBES.map(c => c.land), .006, 10)));
  const tankPath = () => { X.beginPath(); X.moveTo(x0, y0); X.lineTo(x0, y1 - r); X.arcTo(x0, y1, x0 + r, y1, r); X.lineTo(x1 - r, y1); X.arcTo(x1, y1, x1, y1 - r, r); X.lineTo(x1, y0); };
  X.save(); tankPath(); X.closePath(); X.fillStyle = 'rgba(38,52,56,.85)'; X.fill(); X.clip();
  const lvl = tankLevel(t); const sy = lerp(y1, y0 + 40, lvl); const agit = .4 + bump(t, CUBES.map(c => c.land), 1.6, 4);
  X.beginPath(); X.moveTo(x0 - 10, H);
  for (let x = x0 - 10; x <= x1 + 10; x += 6) X.lineTo(x, sy + Math.sin(x * .02 + t * 6) * 10 * agit + Math.sin(x * .037 - t * 4.3) * 6 * agit);
  X.lineTo(x1 + 10, H); X.closePath();
  const g = X.createLinearGradient(0, sy, 0, y1); g.addColorStop(0, '#FF8A33'); g.addColorStop(1, '#C2560D'); X.fillStyle = g; X.fill();
  const br = rng(5); for (let i = 0; i < 18; i++) { const bx = x0 + 30 + br() * (x1 - x0 - 60), sp = 60 + br() * 120, ph = br() * 10; const by = y1 - ((t * sp + ph * 80) % (y1 - sy + 1));
    if (by > sy + 15) { X.fillStyle = 'rgba(255,255,255,.25)'; X.beginPath(); X.arc(bx + Math.sin(t * 3 + ph) * 6, by, 4 + (i % 3) * 3, 0, 7); X.fill(); } }
  for (let k = 1; k < 4; k++) { X.fillStyle = `rgba(${WH},.18)`; X.fillRect(x1 - 70, y1 - k * (y1 - y0) / 4, 40, 4); }
  X.restore();
  tankPath(); X.strokeStyle = COL.wh; X.lineWidth = 12; X.lineJoin = 'round'; X.lineCap = 'round'; X.stroke();
  X.fillStyle = COL.wh; X.fillRect(x0 - 26, y0 - 6, 52, 12); X.fillRect(x1 - 26, y0 - 6, 52, 12);
  X.save(); X.globalAlpha = .9; T('MUSCLE', 540, 1170, { f: 'IT', s: 92, ls: 4 }); X.restore();
  // cubes and splashes
  for (const c of CUBES) {
    const fall = .55, tau = t - (c.land - fall);
    if (tau > 0 && tau < fall) { const u = tau / fall; const y = lerp(-120, lerp(y1, y0 + 40, tankLevel(c.land)), u * u);
      X.save(); X.translate(c.x, y); X.rotate(c.rot + c.spin * tau); X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 20; X.fillStyle = COL.wh; rr(-30, -30, 60, 60, 10); X.fill();
      X.shadowBlur = 0; X.strokeStyle = 'rgba(16,24,28,.18)'; X.lineWidth = 3; X.beginPath(); X.moveTo(-30, -8); X.lineTo(30, -8); X.moveTo(-8, -30); X.lineTo(-8, 30); X.stroke(); X.restore(); }
    const st = t - c.land; if (st > 0 && st < .6) { const sy2 = lerp(y1, y0 + 40, tankLevel(c.land)); const rr2 = rng(Math.floor(c.x));
      for (let k = 0; k < 9; k++) { const vx = (rr2() - .5) * 700, vy = -300 - rr2() * 450; const x = c.x + vx * st, y = sy2 + vy * st + 1500 * st * st;
        X.fillStyle = k % 3 ? COL.or : COL.wh; X.globalAlpha = 1 - st / .6; X.beginPath(); X.arc(x, y, 7, 0, 7); X.fill(); X.globalAlpha = 1; } }
  }
  X.restore();
  // fuel gauge
  const gp = E.outBack(P(t, 10.4, 10.8)); const gx = 540, gy = 1440, gr = 130;
  X.save(); camera(gx, gy, gp);
  X.lineCap = 'round'; X.strokeStyle = `rgba(${WH},.18)`; X.lineWidth = 18; X.beginPath(); X.arc(gx, gy, gr, Math.PI, Math.PI * 2); X.stroke();
  const lv = cl((lvl - .07) / .77); X.strokeStyle = COL.or; X.beginPath(); X.arc(gx, gy, gr, Math.PI, Math.PI + Math.PI * lv + .001); X.stroke();
  for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; X.strokeStyle = `rgba(${WH},.6)`; X.lineWidth = 3; X.beginPath(); X.moveTo(gx + Math.cos(a) * (gr - 30), gy + Math.sin(a) * (gr - 30)); X.lineTo(gx + Math.cos(a) * (gr - (i % 5 ? 40 : 52)), gy + Math.sin(a) * (gr - (i % 5 ? 40 : 52))); X.stroke(); }
  const na = Math.PI + lv * Math.PI + Math.sin(t * 30) * .02 * (1 - lv);
  X.strokeStyle = COL.wh; X.lineWidth = 7; X.beginPath(); X.moveTo(gx, gy); X.lineTo(gx + Math.cos(na) * (gr - 20), gy + Math.sin(na) * (gr - 20)); X.stroke();
  X.fillStyle = COL.wh; X.beginPath(); X.arc(gx, gy, 13, 0, 7); X.fill();
  T('E', gx - gr - 42, gy + 10, { f: 'IT', s: 40, c: `rgba(${WH},.6)` }); T('F', gx + gr + 42, gy + 10, { f: 'IT', s: 40, c: lv > .95 ? COL.or : `rgba(${WH},.6)` });
  X.restore();
}

// 05 OFF-RAMP (14-18)
const RAMP = [[330, 850], [580, 850], [640, 1120], [1000, 1135]];
function s6cam(t) { const z = E.inExpo(P(t, 17.45, 18.0)); return [540, 1350, 1 + 5 * z, 0]; }
function s6(t) {
  fill(COL.panel2); grid(t, .035);
  X.save(); camera(...s6cam(t));
  letters('build an', 540, 330, t, 14.1, { f: 'IS', s: 96, mode: 'fade', stag: .03 });
  letters('OFF-RAMP', 540, 500, t, 14.2, { f: 'IT', s: fit('OFF-RAMP', 'IT', 900, 190, -4), ls: -4, c: COL.or, mode: 'up', stag: .035 });
  T('for the sugar traffic', 540, 572, { f: 'I6', s: 36, ls: 2, c: `rgba(${WH},.75)`, al: E.outCubic(P(t, 14.5, 14.9)) });
  // main road
  const rw = E.outExpo(P(t, 14.05, 14.55)) * (W + 100);
  X.fillStyle = '#2C3A3F'; X.fillRect(-50, 745, rw, 150);
  X.fillStyle = `rgba(${WH},.55)`; X.fillRect(-50, 745, rw, 5); X.fillRect(-50, 890, rw, 5);
  X.save(); X.beginPath(); X.rect(-50, 0, rw, H); X.clip(); X.strokeStyle = `rgba(${WH},.6)`; X.lineWidth = 5; X.setLineDash([40, 34]); X.lineDashOffset = t * 260; X.beginPath(); X.moveTo(-50, 820); X.lineTo(W + 50, 820); X.stroke(); X.restore();
  // ramp
  const rp = E.inOutCubic(P(t, 14.85, 15.4));
  if (rp > 0) { const path = () => { X.beginPath(); X.moveTo(...RAMP[0]); X.bezierCurveTo(...RAMP[1], ...RAMP[2], ...RAMP[3]); };
    X.save(); X.lineCap = 'butt'; X.setLineDash([1400 * rp, 5000]);
    path(); X.strokeStyle = `rgba(${WH},.55)`; X.lineWidth = 112; X.stroke(); path(); X.strokeStyle = '#2C3A3F'; X.lineWidth = 102; X.stroke();
    X.setLineDash([26, 26]); X.lineDashOffset = t * 260; path(); X.strokeStyle = `rgba(${OR},${.8 * rp})`; X.lineWidth = 5; X.save(); X.setLineDash([1400 * rp, 5000]); X.restore(); X.stroke(); X.restore();
    X.fillStyle = '#2C3A3F'; X.fillRect(300, 800, 120, 90); }
  // cars
  for (let i = 0; i < 60; i++) {
    const si = 13.2 + i * .085, lane = i % 2 ? 790 : 850, d = (t - si) * 900; if (d < 0) continue; let x = -80 + d, y = lane, a = 0;
    const takes = lane === 850 && si + 410 / 900 > 15.35 && i % 4 !== 0;
    if (takes && x > 330) { const L = 870, u = (x - 330) / L; if (u > 1) continue; [x, y] = bez(...RAMP, u); const [x2, y2] = bez(...RAMP, Math.min(1, u + .01)); a = Math.atan2(y2 - y, x2 - x); }
    if (x > W + 80) continue;
    X.save(); X.translate(x, y); X.rotate(a); X.shadowColor = COL.or; X.shadowBlur = 18; X.fillStyle = COL.or; rr(-34, -14, 68, 28, 12); X.fill();
    X.shadowBlur = 0; X.fillStyle = 'rgba(255,255,255,.85)'; X.fillRect(22, -9, 6, 6); X.fillRect(22, 3, 6, 6); X.restore();
  }
  // sign
  const sg = E.outBack(P(t, 15.35, 15.75), 2.2);
  if (sg > 0) { X.save(); camera(850, 1010, sg); X.fillStyle = COL.or; rr(690, 965, 320, 92, 20); X.fill(); X.strokeStyle = COL.wh; X.lineWidth = 5; rr(700, 975, 300, 72, 14); X.stroke();
    T('MUSCLE', 812, 1031, { f: 'IT', s: 50, ls: 2 }); X.save(); X.translate(960, 1012); X.rotate(.5); X.fillStyle = COL.wh; X.beginPath(); X.moveTo(-20, -8); X.lineTo(6, -8); X.lineTo(6, -20); X.lineTo(26, 0); X.lineTo(6, 20); X.lineTo(6, 8); X.lineTo(-20, 8); X.closePath(); X.fill(); X.restore(); X.restore(); }
  // blood sugar chart
  const cp = E.outCubic(P(t, 14.4, 14.85)); const cx0 = 90, cy0 = 1235, cw = 900, ch = 235;
  X.save(); X.globalAlpha = cp; X.translate(0, (1 - cp) * 40);
  X.fillStyle = 'rgba(38,52,56,.9)'; rr(cx0, cy0, cw, ch, 28); X.fill(); X.strokeStyle = `rgba(${WH},.12)`; X.lineWidth = 2; X.stroke();
  T('BLOOD SUGAR', cx0 + 40, cy0 + 52, { f: 'I6', s: 24, ls: 6, a: 'left', c: `rgba(${WH},.7)` });
  const m = E.inOutCubic(P(t, 15.5, 16.7));
  T('SPIKY', cx0 + cw - 40, cy0 + 52, { f: 'IT', s: 26, ls: 4, a: 'right', c: `rgba(${WH},.6)`, al: 1 - m });
  T('STEADIER', cx0 + cw - 40, cy0 + 52, { f: 'IT', s: 26, ls: 4, a: 'right', c: COL.or, al: m });
  const base = cy0 + 165, ph = t * 160;
  const spike = x => 75 * Math.pow(Math.max(0, Math.sin((x) * .011)), 6) + 45 * Math.pow(Math.max(0, Math.sin(x * .017 + 1)), 8);
  const gent = x => 14 + 9 * Math.sin(x * .008);
  X.save(); X.beginPath(); X.rect(cx0 + 40, cy0 + 70, cw - 80, ch - 80); X.clip();
  X.strokeStyle = `rgba(${WH},.12)`; X.setLineDash([6, 10]); X.lineWidth = 2; X.beginPath(); X.moveTo(cx0, base - 40); X.lineTo(cx0 + cw, base - 40); X.stroke(); X.setLineDash([]);
  X.strokeStyle = COL.or; X.lineWidth = 6; X.lineJoin = 'round'; X.shadowColor = COL.or; X.shadowBlur = 16; X.beginPath();
  for (let x = cx0 + 40; x <= cx0 + cw - 40; x += 4) { const v = lerp(spike(x + ph), gent(x + ph), m); x === cx0 + 40 ? X.moveTo(x, base - v) : X.lineTo(x, base - v); } X.stroke(); X.restore();
  X.restore();
  X.restore();
}

// 06 DEPOSIT (18-22)
const BARS = Array.from({ length: 10 }, (_, i) => ({ x: 150 + i * 80, h: 40 * Math.pow(1.3, i), hit: 18.65 + i * .27 }));
function s7(t) {
  fill(COL.bg); grid(t, .04); glow(800, 800, 700, OR, .12);
  const zi = E.outExpo(P(t, 18, 18.6));
  X.save(); camera(540, 960, lerp(1.25, 1, zi));
  letters('every rep is a', 540, 330, t, 18.05, { f: 'IS', s: 96, mode: 'fade', stag: .025 });
  letters('DEPOSIT', 540, 510, t, 18.15, { f: 'IT', s: fit('DEPOSIT', 'IT', 900, 210, -4), ls: -4, c: COL.or, mode: 'up', stag: .035 });
  const by = 1180;
  X.fillStyle = `rgba(${WH},.3)`; X.fillRect(120, by + 6, 840 * E.outExpo(P(t, 18.2, 18.7)), 4);
  T('TIME →', 960, by + 56, { f: 'I6', s: 24, ls: 6, a: 'right', c: `rgba(${WH},.5)`, al: P(t, 18.4, 18.8) });
  for (const [i, b] of BARS.entries()) {
    const fall = .35, tau = t - (b.hit - fall);
    if (tau > 0 && tau < fall) { const u = tau / fall; const y = lerp(560, by - 26, u * u); X.save(); X.translate(b.x + 30, y); X.scale(Math.cos(tau * 18), 1);
      X.fillStyle = COL.or; X.shadowColor = COL.or; X.shadowBlur = 20; X.beginPath(); X.arc(0, 0, 30, 0, 7); X.fill(); X.shadowBlur = 0; X.strokeStyle = COL.wh; X.lineWidth = 4; X.beginPath(); X.arc(0, 0, 21, 0, 7); X.stroke();
      X.fillStyle = COL.wh; X.fillRect(-10, -3, 20, 6); X.fillRect(-3, -10, 6, 20); X.restore(); }
    const g = E.outBack(P(t, b.hit, b.hit + .4), 2); if (g <= 0) continue; const h = b.h * g;
    const flash = bump(t, [b.hit], 1, 7);
    const gr = X.createLinearGradient(0, by - h, 0, by); gr.addColorStop(0, '#FF8A33'); gr.addColorStop(1, '#A9480A');
    X.fillStyle = gr; rr(b.x, by - h, 60, h, [10, 10, 0, 0]); X.fill();
    if (flash > .02) { X.fillStyle = `rgba(${WH},${flash * .8})`; rr(b.x, by - h, 60, h, [10, 10, 0, 0]); X.fill(); }
    const rg = 1 - P(t, b.hit, b.hit + .5); if (rg > 0) ring(b.x + 30, by - h, 20 + 70 * (1 - rg), 4, `rgba(${OR},${rg})`);
  }
  // compound curve + arrow
  const cp = E.inOutCubic(P(t, 21.05, 21.45));
  if (cp > 0) { const pts = BARS.map(b => [b.x + 30, by - b.h - 34]); const ex = E.inExpo(P(t, 21.5, 22.0));
    pts.push([pts[9][0] + 40, pts[9][1] - 60 - 1600 * ex]);
    X.save(); X.strokeStyle = COL.wh; X.lineWidth = 8; X.lineCap = 'round'; X.lineJoin = 'round'; X.shadowColor = COL.or; X.shadowBlur = 20;
    const n = pts.length - 1, upto = cp * n; X.beginPath(); X.moveTo(...pts[0]); let last = pts[0];
    for (let i = 1; i <= Math.ceil(upto); i++) { const f = Math.min(1, upto - (i - 1)); last = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; X.lineTo(...last); }
    X.stroke(); const prev = pts[Math.max(0, Math.ceil(upto) - 1)]; const a = Math.atan2(last[1] - prev[1], last[0] - prev[0]);
    X.translate(...last); X.rotate(a); X.fillStyle = COL.wh; X.beginPath(); X.moveTo(18, 0); X.lineTo(-16, -18); X.lineTo(-16, 18); X.closePath(); X.fill(); X.restore(); }
  // odometer
  const v = Math.round(1000 * E.inOutCubic(P(t, 18.6, 21.3))); const str = v.toLocaleString('en-US');
  T('REPS BANKED', 540, 1300, { f: 'I6', s: 26, ls: 8, c: `rgba(${WH},.6)`, al: P(t, 18.3, 18.7) });
  const ds = 120, slot = ds * .62; let x = 540 - (str.length * slot) / 2;
  for (const ch of str) { T(ch, x + slot / 2, 1430, { f: 'IT', s: ds, al: P(t, 18.3, 18.7) }); x += ch === ',' ? slot : slot; }
  X.restore();
}

// 07 THE PROMISE (22-25): 12 rapid cards on eighth notes
const ICONS = {
  dumbbell(x, y, s) { X.fillRect(x - s * .5, y - s * .06, s, s * .12); for (const k of [-1, 1]) { X.fillRect(x + k * s * .38 - s * .06, y - s * .28, s * .12, s * .56); X.fillRect(x + k * s * .5 - s * .05, y - s * .18, s * .1, s * .36); } },
  drop(x, y, s) { X.beginPath(); X.moveTo(x, y - s * .5); X.bezierCurveTo(x + s * .45, y, x + s * .38, y + s * .42, x, y + s * .42); X.bezierCurveTo(x - s * .38, y + s * .42, x - s * .45, y, x, y - s * .5); X.fill(); },
  flame(x, y, s) { X.beginPath(); X.moveTo(x, y - s * .5); X.bezierCurveTo(x + s * .5, y - s * .1, x + s * .4, y + s * .45, x, y + s * .45); X.bezierCurveTo(x - s * .4, y + s * .45, x - s * .45, y, x - s * .15, y - s * .2); X.quadraticCurveTo(x - s * .05, y - s * .05, x, y - s * .5); X.fill(); },
  heart(x, y, s) { X.beginPath(); X.moveTo(x, y + s * .4); X.bezierCurveTo(x - s * .6, y, x - s * .45, y - s * .45, x, y - s * .2); X.bezierCurveTo(x + s * .45, y - s * .45, x + s * .6, y, x, y + s * .4); X.fill(); },
};
function s8(t) {
  const k = Math.max(0, Math.min(11, Math.floor((t - 22) / .25))); const lt = t - 22 - k * .25; const u = cl(lt / .25);
  const push = 1 + .06 * u; const cy = 960;
  const big = (w, c, ms, f = 'IT', ls = -6) => ({ s: fit(w, f, 960, ms, ls), w, c, f, ls });
  X.save();
  switch (k) {
    case 0: { fill(COL.bg); grid(t, .05); const o = big('LOSE', COL.wh, 420); const dx = (1 - E.outExpo(cl(lt / .12))) * 900; camera(540, cy, push); T(o.w, 540 + dx, cy + o.s * .36, { s: o.s, ls: -6 }); break; }
    case 1: { fill(COL.or); stripes(t, '255,150,70', .3, 90, 200); const o = big('FAT', COL.wh, 560); camera(540, cy, lerp(1.35, 1, E.outExpo(cl(lt / .15))) * push); T('FAT', 540, cy + o.s * .36, { s: o.s, ls: -6 }); break; }
    case 2: { fill(COL.bg); const o = big('BUILD', COL.or, 340); camera(540, cy, push); for (let e = 4; e >= 1; e--) T('BUILD', 540, cy + o.s * .36 - e * 70 * (1 - E.outExpo(u)) - e * 4, { s: o.s, ls: -6, noFill: true, stroke: `rgba(${OR},${.18 * (5 - e)})`, lw: 3 }); T('BUILD', 540, cy + o.s * .36, { s: o.s, ls: -6, noFill: true, stroke: COL.or, lw: 7 }); break; }
    case 3: { fill(COL.wh); const o = big('MUSCLE', COL.or, 300); camera(540, cy, push); for (let sl = 0; sl < 5; sl++) { const h = o.s / 5, y0 = cy - o.s * .38 + sl * h * .78 - 10; X.save(); X.beginPath(); X.rect(0, y0, W, h * .78 + 1); X.clip(); const dx = (1 - E.outExpo(cl((lt - sl * .02) / .13))) * (sl % 2 ? 1 : -1) * 1000; T('MUSCLE', 540 + dx, cy + o.s * .36, { s: o.s, ls: -6, c: COL.or }); X.restore(); } break; }
    case 4: { fill(COL.bg); grid(t, .06, 60); const o = big('CONTROL', COL.wh, 260); const f = E.outBack(cl(lt / .14), 2); X.translate(540, cy); X.scale(push, push * Math.max(.02, f)); X.translate(-540, -cy); T('CONTROL', 540, cy + o.s * .36, { s: o.s, ls: -6 }); break; }
    case 5: { fill(COL.bg); glow(540, cy, 600, OR, .3); camera(540, cy, push); const sc = E.outBack(cl(lt / .12), 2); X.save(); X.fillStyle = COL.or; X.translate(540, cy - 300); X.scale(sc, sc); X.translate(-540, -(cy - 300)); ICONS.drop(540, cy - 300, 220); X.restore(); const o = big('BLOOD', COL.wh, 330); T('BLOOD', 540, cy + 160 + o.s * .36 - (1 - E.outExpo(cl(lt / .12))) * 80, { s: o.s, ls: -6 }); break; }
    case 6: { fill(COL.or); const r = rng(9); for (let i = 0; i < 14; i++) { const x = r() * W, sp = 2000 + r() * 2000, y = -100 + ((lt + r()) * sp) % (H + 200); X.save(); X.translate(x, y); X.rotate(r() * 3 + lt * 6); X.fillStyle = 'rgba(255,255,255,.9)'; rr(-28, -28, 56, 56, 9); X.fill(); X.restore(); }
      const o = big('SUGAR', COL.wh, 330); camera(540, cy, push); T('SUGAR', 540 + 10, cy + o.s * .36 + 12, { s: o.s, ls: -6, c: 'rgba(120,45,0,.35)' }); T('SUGAR', 540, cy + o.s * .36, { s: o.s, ls: -6 }); break; }
    case 7: { fill(COL.bg2); const names = ['dumbbell', 'flame', 'drop', 'heart']; camera(540, cy, push);
      names.forEach((nm, i) => { const p = E.outBack(cl((lt - i * .03) / .12), 2.4); const x = 300 + (i % 2) * 480, y = cy - 240 + Math.floor(i / 2) * 480; X.save(); X.translate(x, y); X.scale(p, p); X.fillStyle = i % 3 === 0 ? COL.or : COL.panel; rr(-210, -210, 420, 420, 46); X.fill(); X.fillStyle = i % 3 === 0 ? COL.wh : COL.or; ICONS[nm](0, 0, 220); X.restore(); }); break; }
    case 8: { fill(COL.bg); glow(540, cy, 700, OR, .15); camera(540, cy, push); letters('without', 540, cy + 60, 22 + 8 * .25 + lt * 1.6, 22 + 8 * .25, { f: 'IS', s: 260, mode: 'fade', stag: .015, dur: .2 }); break; }
    case 9: { fill(COL.bg); const o = big('GIVING', COL.wh, 300); camera(540, cy, push); for (let e = 6; e >= 1; e--) T('GIVING', 540, cy + o.s * .36 + e * 90 * E.outExpo(u), { s: o.s, ls: -6, noFill: true, stroke: `rgba(${WH},${.5 - e * .07})`, lw: 3 }); T('GIVING', 540, cy + o.s * .36, { s: o.s, ls: -6 }); break; }
    case 10: { fill(COL.or); const o = big('UP', COL.wh, 760); const [sx, sy] = shk(t, 30 * (1 - u)); camera(540, cy, lerp(1.5, 1, E.outExpo(cl(lt / .1))) * push, 0, sx, sy); T('UP', 540, cy + o.s * .36, { s: o.s, ls: -10 }); break; }
    case 11: { fill(COL.bg); glow(540, cy, 700, OR, .2); camera(540, cy, push); const s1z = fit('YOUR LIFE.', 'IT', 940, 200, -4); T('YOUR LIFE.', 540, cy + s1z * .36, { s: s1z, ls: -4 });
      X.fillStyle = COL.or; X.fillRect(540 - 420, cy + s1z * .36 + 40, 840 * E.outExpo(cl(lt / .18)), 14); break; }
  }
  X.restore();
  T(String(k + 1).padStart(2, '0') + ' / 12', 990, 1440, { f: 'I6', s: 22, ls: 4, a: 'right', c: k === 3 ? 'rgba(16,24,28,.5)' : `rgba(${WH},.45)` });
}

// 08 40+ (25-28.8)
function s9(t) {
  fill(COL.bg); grid(t, .035);
  const cy = 640; glow(540, cy, 800, OR, .2 + .12 * bump(t, [25, 25.5, 26, 26.5, 27, 27.5, 28, 28.5], 1, 5));
  for (const b of [25, 25.5, 26, 26.5, 27, 27.5, 28, 28.5]) { const k = (t - b) / 1.6; if (k > 0 && k < 1) ring(540, cy, 200 + 900 * E.outExpo(k), 3, `rgba(${OR},${(1 - k) * .4})`); }
  const [sx, sy] = shk(t, 28 * bump(t, [25], 1, 6));
  X.save(); camera(540, cy, lerp(2.4, 1, E.outExpo(P(t, 25, 25.35))) * (1 + .05 * P(t, 25.35, 28.8)), 0, sx, sy);
  const s = fit('40+', 'IT', 860, 560, -14); const yb = cy + s * .36;
  const ang = lerp(-2.2, -1.0, P(t, 25, 28.8)); const ddx = Math.cos(ang) * 2.4, ddy = -Math.sin(ang) * 2.4;
  for (let d = 34; d >= 1; d--) { const c = Math.round(lerp(150, 60, d / 34)); T('40+', 540 + d * ddx, yb + d * ddy, { s, ls: -14, c: `rgb(${c},${Math.round(c * .38)},${Math.round(c * .06)})` }); }
  const L = withLayer(() => { const g = X.createLinearGradient(0, cy - s * .4, 0, yb); g.addColorStop(0, '#FFB070'); g.addColorStop(.5, COL.or); g.addColorStop(1, '#E8650C'); T('40+', 540, yb, { s, ls: -14, c: g }); });
  sweep(L, P(t, 25.7, 26.3), .3); X.drawImage(L, 0, 0);
  X.restore();
  const rows = [["ISN'T THE END.", 26.15, 1080, 'IT', 120, COL.wh, -2], ['it’s where you', 26.65, 1210, 'IS', 110, COL.wh, 0], ['CHOOSE.', 27.1, 1400, 'IT', 210, COL.or, -6]];
  for (const [w, t0, y, f, ms, c, ls] of rows) { const s2 = fit(w, f, 940, ms, ls); letters(w, 540, y, t, t0, { f, s: s2, ls, c, mode: f === 'IS' ? 'fade' : 'up', stag: .025 }); }
  const lp = E.outExpo(P(t, 27.35, 27.8)); X.fillStyle = COL.wh; X.fillRect(540 - 230 * lp, 1440, 460 * lp, 8);
}

// 09 CTA (28.8-32.2): brand "Comment PLATE" plate
let heroReady = false;
function s10(t) {
  if (!heroReady) { const prev = X; X = heroSnap.getContext('2d'); X.save(); s9(28.79); X.restore(); X = prev; heroReady = true; }
  fill(COL.bg2);
  X.save(); X.filter = 'blur(34px) brightness(0.36)'; const z = 1.1 + .04 * P(t, 28.8, 32.2); X.translate(540, 960); X.scale(z, z); X.translate(-540, -960); X.drawImage(heroSnap, 0, 0); X.restore();
  X.fillStyle = 'rgba(16,24,28,.25)'; X.fillRect(0, 0, W, H);
  const k = E.outBack(P(t, 28.85, 29.2), 2);
  X.save(); camera(540, 400, k); T('SBC', 540, 440, { f: 'IT', s: 150, ls: -4, c: COL.or }); X.restore();
  letters('STRONGER BY CHOICE', 540, 530, t, 28.95, { f: 'IT', s: 58, ls: 8, mode: 'up', stag: .015, dur: .4 });
  T('for 40+  ·  lose fat  ·  build muscle  ·  control blood sugar', 540, 590, { f: 'I5', s: 30, c: `rgba(${WH},.8)`, al: P(t, 29.15, 29.5) });
  const cp = E.outBack(P(t, 29.1, 29.45), 1.8); const fl = Math.sin(t * 2.2) * 6;
  if (cp > 0) {
    X.save(); camera(540, 980, cp, 0, 0, fl);
    X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 60; X.shadowOffsetY = 20; X.fillStyle = COL.wh; rr(110, 700, 860, 560, 54); X.fill(); X.shadowColor = 'transparent';
    X.strokeStyle = COL.or; X.lineWidth = 10; rr(92, 682, 896, 596, 68); X.stroke();
    const typed = 'Comment'.slice(0, Math.floor(7 * P(t, 29.45, 29.9) + .001));
    T(typed, 540, 830, { f: 'IT', s: 92, ls: -1, c: COL.ink });
    if (t < 30.0 && Math.floor(t * 4) % 2 === 0) { const w = tw(typed, 'IT', 92, -1); X.fillStyle = COL.or; X.fillRect(540 + w / 2 + 8, 760, 8, 84); }
    const pp = P(t, 30.0, 30.4); if (pp > 0) { const sc = E.outBack(pp, 3.2); X.save(); camera(540, 980, sc); T('PLATE', 540, 1060, { f: 'IT', s: fit('PLATE', 'IT', 760, 250, -6), ls: -6, c: COL.or }); X.restore();
      const r2 = rng(3); for (let i = 0; i < 18; i++) { const a = r2() * Math.PI * 2, sp = 300 + r2() * 500, tt = t - 30.0; if (tt > .8) break; X.fillStyle = i % 2 ? COL.or : COL.ink; X.globalAlpha = 1 - tt / .8; X.fillRect(540 + Math.cos(a) * sp * tt * 1.2 - 5, 980 + Math.sin(a) * sp * tt + 500 * tt * tt - 5, 10, 10); X.globalAlpha = 1; } }
    T('& I’ll DM you the free guide.', 540, 1180, { f: 'I6', s: 42, c: COL.ink, al: E.outCubic(P(t, 30.45, 30.8)) });
    X.restore();
  }
}
// 10 END (32.2-34): card collapses to the dot, one last heartbeat
function s11(t) {
  const m = E.inOutExpo(P(t, 32.2, 32.65));
  if (m < 1) { s10(t); X.fillStyle = `rgba(7,11,13,${m})`; X.fillRect(0, 0, W, H); } else fill(COL.bg2);
  const w = lerp(896, 56, m), h = lerp(596, 56, m), cx = 540, cy = lerp(980, 900, m);
  if (m > 0) { X.save(); X.fillStyle = m < .5 ? COL.wh : COL.or; if (m >= .5) { X.shadowColor = COL.or; X.shadowBlur = 40; } rr(cx - w / 2, cy - h / 2, w, h, lerp(68, 28, m)); X.fill(); X.restore(); }
  if (m >= 1) {
    const sc = (1 + bump(t, [32.85], .8, 9) + bump(t, [33.03], .45, 9)) * (1 - E.inExpo(P(t, 33.55, 33.9)));
    fill(COL.bg2); glow(540, 900, 520, OR, .18 * bump(t, [32.85], 1, 3) + .04);
    for (const [p, a] of [[32.85, .5], [33.03, .25]]) { const k = (t - p) / 1.2; if (k > 0 && k < 1) ring(540, 900, 30 + 560 * E.outExpo(k), 3, `rgba(${OR},${(1 - k) * a})`); }
    X.save(); X.fillStyle = COL.or; X.shadowColor = COL.or; X.shadowBlur = 44; X.beginPath(); X.arc(540, 900, 28 * sc, 0, 7); X.fill(); X.restore();
    const ta = P(t, 32.95, 33.3) * (1 - P(t, 33.6, 33.9));
    T('STRONGER BY CHOICE', 540, 1110, { f: 'IT', s: 54, ls: 12, al: ta });
    T('your body. your choice.', 540, 1185, { f: 'IS', s: 60, c: `rgba(${WH},.75)`, al: ta });
  }
}

// ================= TIMELINE + COMPOSITE =================
const SC = [
  { s: 0, f: s1, id: '00', name: 'PULSE' }, { s: 2, f: s2, id: '01', name: 'THE PROBLEM' }, { s: 5, f: s3, id: '02', name: 'THE TURN' },
  { s: 7, f: s4, id: '03', name: 'IDENT' }, { s: 10, f: s5, id: '04', name: 'GAS TANK' }, { s: 14, f: s6, id: '05', name: 'OFF-RAMP' },
  { s: 18, f: s7, id: '06', name: 'DEPOSIT' }, { s: 22, f: s8, id: '07', name: 'THE PROMISE' }, { s: 25, f: s9, id: '08', name: '40+' },
  { s: 28.8, f: s10, id: '09', name: 'CTA' }, { s: 32.2, f: s11, id: '10', name: 'END' },
];
const WHIPS = [{ c: 10, dir: 'x', from: 3, to: 4, half: .2 }, { c: 14, dir: 'x', from: 4, to: 5, half: .18 }, { c: 22, dir: 'y', from: 6, to: 7, half: .2 }];
const FLASH = [[18.0, .55], [25.0, .7], [5.6, .25], [7.9, .35]];
function sceneIdx(t) { let i = 0; for (let k = 0; k < SC.length; k++) if (t >= SC[k].s) i = k; return i; }
function drawScene(ctx, i, t) { const prev = X; X = ctx; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.filter = 'none'; SC[i].f(t); X.restore(); X = prev; }

function render(t) {
  const wp = WHIPS.find(w => Math.abs(t - w.c) < w.half);
  MX.save(); MX.setTransform(1, 0, 0, 1, 0, 0); MX.globalAlpha = 1;
  if (wp) {
    drawScene(AX, wp.from, t); drawScene(BX, wp.to, t);
    const D = wp.dir === 'x' ? W : H; const u0 = (t - (wp.c - wp.half)) / (2 * wp.half);
    const off = u => E.inOutExpo(cl(u)) * D; const vel = (off(u0 + .02) - off(u0 - .02)) / .04 * (1 / 30) / (2 * wp.half);
    const N = 12, shutter = .5;
    for (let k = 0; k < N; k++) {
      const o = off(u0) + vel * shutter * (k / (N - 1) - .5); MX.globalAlpha = 1 / (k + 1);
      if (wp.dir === 'x') { MX.drawImage(bufA, -o, 0); MX.drawImage(bufB, D - o, 0); } else { MX.drawImage(bufA, 0, -o); MX.drawImage(bufB, 0, D - o); }
    }
    MX.globalAlpha = 1;
  } else { drawScene(AX, sceneIdx(t), t); MX.drawImage(bufA, 0, 0); }
  MX.restore();
  post(t);
}

const GRAIN = Array.from({ length: 6 }, (_, k) => { const c = mk(360, 640), g = c.getContext('2d'), d = g.createImageData(360, 640), r = rng(100 + k);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; });
function post(t) {
  const X0 = X; X = MX; X.save();
  for (const [ft, a] of FLASH) { const k = t - ft; if (k >= 0 && k < .25) { X.fillStyle = `rgba(255,255,255,${a * (1 - k / .25)})`; X.fillRect(0, 0, W, H); } }
  const v = X.createRadialGradient(540, 900, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); X.fillStyle = v; X.fillRect(0, 0, W, H);
  X.globalCompositeOperation = 'overlay'; X.globalAlpha = .07; X.drawImage(GRAIN[Math.floor(t * 30) % 6], 0, 0, W, H); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1;
  // HUD
  const ha = P(t, 2.0, 2.4) * (1 - P(t, 28.5, 28.8));
  if (ha > 0) {
    const sc = SC[sceneIdx(t)];
    X.globalAlpha = ha;
    X.fillStyle = `rgba(${WH},.12)`; X.fillRect(60, 158, W - 120, 4); X.fillStyle = COL.or; X.fillRect(60, 158, (W - 120) * (t / DUR), 4);
    T('SBC', 60, 132, { f: 'IT', s: 30, a: 'left', c: COL.or });
    T('STRONGER BY CHOICE', 140, 131, { f: 'I6', s: 20, ls: 5, a: 'left', c: `rgba(${WH},.6)` });
    T(`${sc.id} — ${sc.name}`, W - 60, 131, { f: 'I6', s: 20, ls: 5, a: 'right', c: `rgba(${WH},.85)` });
    const fr = Math.floor(t * 30), tc = `00:${String(Math.floor(t)).padStart(2, '0')}:${String(fr % 30).padStart(2, '0')}`;
    T(tc, 60, 1500, { f: 'I5', s: 20, ls: 4, a: 'left', c: `rgba(${WH},.35)` });
    X.globalAlpha = 1;
  }
  X.restore(); X = X0;
}

window.render = render;
window.ready = document.fonts.load('800 50px IT').then(() => Promise.all([document.fonts.load('500 50px I5'), document.fonts.load('600 50px I6'), document.fonts.load('italic 400 50px IS')])).then(() => { render(0); return true; });
