/* RENDY MOTO X — core: data motor, lintasan, terrain, fisika & AI */
(function (root) {
'use strict';
const TAU = Math.PI * 2;
function rng(seed) { let s = (Math.imul(seed | 0, 2654435761) >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function hash(i, seed) { let h = Math.imul(i | 0, 374761393) ^ Math.imul((seed | 0) + 1, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function wrapA(a) { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; }
function ease(a, b, t) { return a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1))); }

/* ---------- LOKASI ---------- */
const SURF_PHYS = { cobble: [1.0, 0.07], rock: [1.08, 0.08], salt: [1.06, 0.03], lava: [0.85, 0.9], bluefire: [0.85, 0.9], boost: [1.1, 0.02], bounce: [1.0, 0.04], dirt: [1, 0.06], sand: [0.82, 0.32], mud: [0.66, 0.26], asphalt: [1.12, 0.03], snow: [0.76, 0.12], ice: [0.3, 0.02], moon: [0.95, 0.06], grass: [1.02, 0.05], water: [0.74, 0.55], oil: [0.36, 0.03] };
const GT = (typeof window !== 'undefined' && window.GameTracks) || (typeof require !== 'undefined' ? require('./tracks.js') : null);
const TRACKS = GT.TRACKS, TRAINING = GT.TRAINING;
function windAt(trk, t) { return trk.wind ? trk.wind * (0.65 * Math.sin(t * 0.23) + 0.35 * Math.sin(t * 0.71 + 1.3)) : 0; }

/* ---------- TERRAIN ---------- */
function Terrain(def) {
  const L = def.length, res = 0.25, n = Math.round(L / res);
  const h = new Float32Array(n);
  const r = rng(def.seed);
  const hc = def.hillCount || 3, maxF = Math.max(3, Math.floor(L / 80));
  for (let k = 0; k < hc; k++) {
    const amp = def.hillAmp * (0.5 + 0.5 * r()), fcap = Math.max(1, Math.floor(0.28 * L / (TAU * amp))), f = 1 + Math.floor(r() * Math.min(maxF, fcap)), ph = r() * TAU;
    for (let i = 0; i < n; i++) h[i] += amp * Math.sin(TAU * f * i / n + ph);
  }
  for (let i = 0; i < n; i++) { const x = i * res; h[i] *= ease(0, 1, x / 60) * ease(0, 1, (L - x) / 60); }
  // fitur lintasan
  const feats = [], fw = def.feat, tot = Object.values(fw).reduce((a, b) => a + b, 0);
  const pick = () => { let v = r() * tot; for (const k in fw) { v -= fw[k]; if (v <= 0) return k; } return 'bump'; };
  const J = def.jumpH;
  let x = 80;
  while (x < L - 120) {
    const type = pick();
    let shape;
    const H = J[0] + r() * (J[1] - J[0]);
    if (type === 'jump') shape = kicker(H, H * 2.6 + 4, 3 + r() * 6, H * 3.5 + 6, r() < 0.5 ? 0.55 : 0.0);
    else if (type === 'table') shape = table(H, H * 2.4 + 4, 8 + r() * 10, H * 3 + 6);
    else if (type === 'whoops') shape = whoops(0.45 + r() * 0.35, 3 + r() * 1.5, 5 + Math.floor(r() * 5));
    else if (type === 'bump') { const BH = H * (0.8 + r() * 0.8); shape = bump(BH, Math.max(22 + r() * 30, BH * 4.5)); }
    else if (type === 'valley') { const VD = 4 + r() * 5; shape = valley(VD, VD * 3.8 + r() * 10); }
    else if (type === 'mega') { const M = 7 + r() * 6; shape = kicker(M, M * 2.8, M * 1.1, M * 6, 0.5); }
    if (x + shape.len > L - 90) break;
    const i0 = Math.round(x / res), i1 = Math.round((x + shape.len) / res);
    for (let i = i0; i <= i1 && i < n; i++) { const u = i * res - x; if (u >= 0 && u <= shape.len) h[i] += shape.f(u); }
    feats.push({ type, x, len: shape.len });
    x += shape.len + def.spacing[0] + r() * (def.spacing[1] - def.spacing[0]);
  }
  // rintangan (props) & zona permukaan di celah antar fitur
  const gaps = []; let prevEnd = 75;
  for (const f of feats) { if (f.x - prevEnd > 10) gaps.push([prevEnd + 4, f.x - 4]); prevEnd = f.x + f.len; }
  if (L - 95 - prevEnd > 10) gaps.push([prevEnd + 4, L - 95]);
  const take = len => { const ok = gaps.filter(g => g[1] - g[0] >= len); if (!ok.length) return -1; const g = ok[Math.floor(r() * ok.length)]; const x = g[0] + r() * (g[1] - g[0] - len); gaps.push([x + len + 3, g[1]]); g[1] = x - 3; return x; };
  const props = [], zones = [];
  for (const pd of (def.props || [])) for (let k = 0; k < pd.n; k++) {
    const P = { log: [0.42, 0.9], driftwood: [0.34, 0.8], pipe: [0.55, 1.1], boulder: [0.85, 2.2], barrier: [0.8, 1.6], hay: [1.0, 2.4] }[pd.t] || [0.5, 1];
    const w = P[1] + 1.2, x0 = take(w + 4); if (x0 < 0) break;
    const cx = x0 + 2 + w / 2, ph = P[0], pw = P[1];
    const i0 = Math.round((cx - pw) / res), i1 = Math.round((cx + pw) / res);
    for (let i = i0; i <= i1; i++) { const u = (i * res - cx) / (pw / 2); if (Math.abs(u) <= 1) { const v = pd.t === 'barrier' || pd.t === 'hay' ? Math.min(1, (1 - Math.abs(u)) * 3.2) : Math.sqrt(1 - u * u); h[((i % n) + n) % n] += ph * v; } }
    props.push({ t: pd.t, x: cx, w: pw, h: ph });
  }
  for (const zd of (def.zones || [])) for (let k = 0; k < zd.n; k++) {
    const len = zd.len[0] + r() * (zd.len[1] - zd.len[0]), x0 = take(len); if (x0 < 0) break;
    zones.push({ t: zd.t, x0, x1: x0 + len });
  }
  zones.sort((a, b) => a.x0 - b.x0);
  // koin & baterai: di puncak lompatan dan di celah lintasan
  const picks = [];
  for (const f of feats) { if (f.type === 'whoops' || f.type === 'valley') continue; const cx = f.x + f.len * 0.42; for (let k = -1; k <= 1; k++) picks.push({ x: cx + k * 1.6, dy: 2.2 + (1 - Math.abs(k)) * 0.5, t: 'coin' }); }
  for (let k = 0; k < 4; k++) { const x0 = take(8); if (x0 < 0) break; const isB = k % 2 === 1; for (let j = 0; j < (isB ? 1 : 4); j++) picks.push({ x: x0 + 2 + j * 1.4, dy: 0.9, t: isB ? 'batt' : 'coin' }); }
  picks.forEach((p, i) => p.i = i);
  // haluskan (periodik)
  for (let p = 0; p < 3; p++) {
    const c = new Float32Array(h);
    for (let i = 0; i < n; i++) h[i] = 0.25 * c[(i - 1 + n) % n] + 0.5 * c[i] + 0.25 * c[(i + 1) % n];
  }
  this.L = L; this.res = res; this.n = n; this.h = h; this.feats = feats; this.def = def; this.props = props; this.zones = zones; this.picks = picks;
}
Terrain.prototype.height = function (x) {
  const u = x / this.res; let i = Math.floor(u); const f = u - i; const n = this.n;
  i %= n; if (i < 0) i += n; let j = i + 1; if (j >= n) j = 0;
  return this.h[i] + (this.h[j] - this.h[i]) * f;
};
Terrain.prototype.surfaceAt = function (x) {
  const xm = ((x % this.L) + this.L) % this.L;
  for (const z of this.zones) if (xm >= z.x0 && xm < z.x1) return z.t;
  return this.def.surface || 'dirt';
};
Terrain.prototype.slope = function (x) { return (this.height(x + 0.3) - this.height(x - 0.3)) / 0.6; };

function kicker(H, Lr, G, LL, fill) {
  const D = 2.4, F = H * fill, U = Math.max(3, (H * 0.9 - F) * 2.4);
  return { len: Lr + D + G + U + LL, f(u) {
    if (u < Lr) return H * Math.pow(u / Lr, 1.6); u -= Lr;
    if (u < D) return ease(H, F, u / D); u -= D;
    if (u < G) return F; u -= G;
    if (u < U) return ease(F, H * 0.9, u / U); u -= U;
    return ease(H * 0.9, 0, u / LL);
  } };
}
function table(H, Lr, T, LL) { return { len: Lr + T + LL, f(u) { if (u < Lr) return ease(0, H, u / Lr); u -= Lr; if (u < T) return H; return ease(H, 0, (u - T) / LL); } }; }
function whoops(A, P, n) { return { len: P * n, f(u) { const s = Math.sin(Math.PI * u / P); return A * s * s; } }; }
function bump(H, W) { return { len: W, f(u) { const s = Math.sin(Math.PI * u / W); return H * s * s; } }; }
function valley(Dp, W) { return { len: W, f(u) { const s = Math.sin(Math.PI * u / W); return -Dp * s * s; } }; }

/* ---------- FISIKA MOTOR ---------- */
const GEO = { scrape: [-1.3, -0.12], wr: [-0.62, -0.38], wf: [0.68, -0.38], R: 0.34, head: [-0.1, 1.12], torso: [0.0, 0.62], bar: [0.38, 0.58] };
// Daftar gaya freestyle. air=true: di udara (lepas sebelum mendarat!), air=false: di darat
const TRICKS = [
  { id: 'superman', name: 'Superman', air: true, pts: 400, lv: 2, desc: 'Kaki lepas dari motor, tubuh lurus ke belakang seperti terbang.' },
  { id: 'heelclicker', name: 'Heel Clicker', air: true, pts: 380, lv: 2, desc: 'Kedua kaki diangkat melewati stang lalu tumit diadu.' },
  { id: 'nacnac', name: 'Nac-Nac', air: true, pts: 380, lv: 2, desc: 'Satu kaki diayun ke belakang melewati jok.' },
  { id: 'cliffhanger', name: 'Cliffhanger', air: true, pts: 600, lv: 4, desc: 'Kaki dikait di stang, badan berdiri tinggi, tangan lepas.' },
  { id: 'nohander', name: 'No Hander', air: true, pts: 350, lv: 1, desc: 'Kedua tangan lepas dari stang dan direntangkan.' },
  { id: 'cancan', name: 'Can-Can', air: true, pts: 360, lv: 2, desc: 'Satu kaki diayun ke depan melewati motor.' },
  { id: 'seatgrab', name: 'Superman Seat Grab', air: true, pts: 520, lv: 3, desc: 'Superman sambil satu tangan memegang jok.' },
  { id: 'lazyboy', name: 'Lazy Boy', air: true, pts: 650, lv: 4, desc: 'Rebahan di jok, kaki di stang, tangan ke atas kepala.' },
  { id: 'kod', name: 'Kiss of Death', air: true, pts: 800, lv: 5, desc: 'Handstand vertikal di atas stang, kaki menunjuk ke langit.' },
  { id: 'hart', name: 'Hart Attack', air: true, pts: 700, lv: 4, desc: 'Superman dengan kaki lurus ke atas.' },
  { id: 'tsunami', name: 'Tsunami', air: true, pts: 850, lv: 5, desc: 'Handstand condong ke depan melewati stang.' },
  { id: 'indian', name: 'Indian Air', air: true, pts: 600, lv: 3, desc: 'Superman sambil kaki menggunting di udara.' },
  { id: 'rocksolid', name: 'Rock Solid', air: true, pts: 900, lv: 5, desc: 'Seluruh badan lepas dari motor, hanya tangan di stang.' },
  { id: 'barhop', name: 'Bar Hop', air: true, pts: 550, lv: 3, desc: 'Kedua kaki dimasukkan di antara lengan, melewati stang.' },
  { id: 'deadbody', name: 'Dead Body', air: true, pts: 750, lv: 4, desc: 'Tubuh rebah lurus menghadap langit di atas motor.' },
  { id: 'hop', name: 'Bunny Hop', air: false, kind: 'hop', pts: 100, lv: 1, desc: 'Lompat kecil di tanah tanpa ramp. Bisa dirangkai dengan trik udara.' },
  { id: 'burnout', name: 'Burnout', air: false, kind: 'burnout', pts: 80, lv: 1, desc: 'Rem depan dikunci, ban belakang berputar di tempat. Tahan saat pelan.' },
  { id: 'seatstand', name: 'Seat Stander', air: false, kind: 'pose', pts: 150, lv: 3, desc: 'Berdiri di atas jok sambil melaju. Poin 2x saat wheelie.' },
  { id: 'highchair', name: 'High Chair', air: false, kind: 'pose', pts: 140, lv: 3, desc: 'Duduk dengan kaki di atas stang. Poin 2x saat wheelie.' },
  { id: 'nohandride', name: 'No Hand Ride', air: false, kind: 'pose', pts: 100, lv: 2, desc: 'Lepas tangan sambil melaju. Poin 2x saat wheelie.' },
  { id: 'surfing', name: 'Surfing', air: false, kind: 'pose', pts: 160, lv: 4, desc: 'Berdiri menyamping di jok seperti berselancar.' },
  { id: 'cancanride', name: 'Can-Can Ride', air: false, kind: 'pose', pts: 110, lv: 2, desc: 'Satu kaki diayun ke depan sambil melaju.' },
  { id: 'coaster', name: 'Coaster', air: false, kind: 'pose', pts: 130, lv: 2, desc: 'Duduk jauh di belakang jok. Paling seru saat wheelie panjang.' }
];
const POSES = TRICKS.map(t => t.name);
const AIR_IDX = TRICKS.map((t, i) => t.air ? i : -1).filter(i => i >= 0), GROUND_IDX = TRICKS.map((t, i) => t.air ? -1 : i).filter(i => i >= 0);
const K = 2600, CD = 55, INERTIA = 0.42;
const GD = (typeof window !== 'undefined' && window.GameData) || (typeof require !== 'undefined' ? require('./data.js') : null);
const TIRES = GD ? GD.TIRE_GRIP : { std: {} }, TROLL = GD ? GD.TIRE_ROLL : {};
const NOIN = { gas: 0, brake: 0, lean: 0, trick: false };

function Bike(o) {
  this.spec = o.spec; this.T = o.terrain; this.trk = o.track; this.name = o.name; this.color = o.color || o.spec.color;
  this.isAI = !!o.isAI; this.skill = o.skill || 0.9; this.assist = o.assist !== false; this.aiTricks = !!o.aiTricks;
  this.score = 0; this.events = []; this.lapTimes = []; this.finished = false; this.finishTime = 0; this.lapIdx = 0; this.lapStart = 0;
  this.wheelRot = [0, 0]; this.comp = [0, 0]; this.scrapeOn = o.scrape != null ? !!o.scrape : !!o.spec.scrape; this.surf = 'dirt'; this.turbo = 0.35; this.turboOn = false; this.combo = 0; this.lastAward = -99; this.clock = 0; this.scrapeBest = 0; this.boost = 1; this.nextPose = 0; this.airList = o.airList || AIR_IDX.slice(0, 5); this.groundList = o.groundList || GROUND_IDX.slice(0, 4); this.cycA = 0; this.cycG = 0; this.gpose = -1; this.crashes = 0; this.bestCombo = 0; this.maxAir = 0;
  this.reset(o.x || 0);
}
Bike.prototype.reset = function (x, v0) {
  const T = this.T; this.x = x; this.a = Math.atan(T.slope(x));
  const ca = Math.cos(this.a), sa = Math.sin(this.a); let y = -1e9;
  for (const o of [GEO.wr, GEO.wf]) { const ox = o[0] * ca - o[1] * sa, oy = o[0] * sa + o[1] * ca; y = Math.max(y, T.height(x + ox) + GEO.R - oy + 0.02); }
  this.y = y; this.vx = (v0 || 0) * ca; this.vy = (v0 || 0) * sa; this.w = 0;
  this.crashed = false; this.crashT = 0; this.air = 0; this.rot = 0; this.pose = -1; this.poseT = 0; this.poseAnim = 0; this.tricksDone = []; this.gpose = -1; this.gposeT = 0; this.gposeW = 0; this.hopped = false; this.hopCd = 0; this.burnout = false;
  this.wheelieT = 0; this.stoppieT = 0; this.scrapeT = 0; this.scraping = false; this.scrapeC = false; this.rC = this.fC = true; this.pending = null; this.rider = null; this.invuln = 0.8; this.prevTrick = false;
  this.gas = 0; this.lean = 0;
};
Bike.prototype.contact = function (cx, cy) {
  const T = this.T, R = GEO.R, hc = T.height(cx);
  if (cy < hc) { const s = T.slope(cx), nl = Math.hypot(1, s); return { pen: hc - cy + R, nx: -s / nl, ny: 1 / nl }; }
  let best = 1e9, bx = 0, by = 0;
  for (let k = -4; k <= 4; k++) { const sx = cx + k * R / 4, sy = T.height(sx), d2 = (cx - sx) * (cx - sx) + (cy - sy) * (cy - sy); if (d2 < best) { best = d2; bx = sx; by = sy; } }
  if (best >= R * R) return null;
  const d = Math.sqrt(best) || 1e-6;
  return { pen: R - d, nx: (cx - bx) / d, ny: (cy - by) / d };
};
Bike.prototype.landingPredict = function () {
  let px = this.x, py = this.y, vx = this.vx, vy = this.vy, t = 0; const g = this.trk.gravity, T = this.T;
  for (; t < 5; t += 0.05) { vy -= g * 0.05; px += vx * 0.05; py += vy * 0.05; if (py - 0.72 < T.height(px)) break; }
  return { x: px, t: t };
};
Bike.prototype.step = function (dt, inp) {
  const s = this.spec, T = this.T, g = this.trk.gravity, R = GEO.R;
  if (this.crashed) { inp = NOIN; this.crashT -= dt; this.updRider(dt); if (this.crashT <= 0) { this.respawn(); return; } }
  const gas = inp.gas || 0, brake = inp.brake || 0, lean = inp.lean || 0;
  this.gas = gas; this.lean = lean; this.clock += dt;
  this.turboOn = !!inp.turbo && this.turbo > 0.01 && !this.crashed && gas > 0;
  if (this.turboOn) this.turbo = Math.max(0, this.turbo - dt * 0.2 * (s.turboDrain || 1) / (s.turboCap || 1));
  if (this.bounceCd > 0) this.bounceCd -= dt;
  const kS = K * (s.suspK || 1), cS = CD * Math.sqrt(s.suspK || 1), tire = s.tire || 'std', TG = TIRES[tire] || TIRES.std; let hard = false;
  const ca = Math.cos(this.a), sa = Math.sin(this.a);
  let fx = -0.0042 * (s.drag || 1) * this.vx * Math.abs(this.vx), fy = -g, tq = 0; let lavaHit = false, boostHit = false;
  let rC = false, fC = false;
  for (let wi = 0; wi < 2; wi++) {
    const o = wi ? GEO.wf : GEO.wr;
    const ox = o[0] * ca - o[1] * sa, oy = o[0] * sa + o[1] * ca;
    const c = this.contact(this.x + ox, this.y + oy);
    if (!c) { this.comp[wi] = 0; if (wi === 0) this.wheelRot[0] -= gas * 25 * dt; continue; }
    if (wi === 0) rC = true; else fC = true;
    const pen = Math.min(c.pen, 0.35); this.comp[wi] = pen;
    const rx = ox - c.nx * R, ry = oy - c.ny * R;
    const vpx = this.vx - this.w * ry, vpy = this.vy + this.w * rx;
    const vn = vpx * c.nx + vpy * c.ny;
    if (this.air > 0.3 && vn < -17 * (s.suspTol || 1) && this.invuln <= 0) hard = true;
    let Fn = kS * pen - cS * vn; if (Fn < 0) Fn = 0; if (Fn > 400) Fn = 400;
    const tx = c.ny, ty = -c.nx, vt = vpx * tx + vpy * ty;
    const sf = T.surfaceAt(this.x + ox), SP = SURF_PHYS[sf] || SURF_PHYS.dirt; if (wi === 0) this.surf = sf;
    if (sf === 'lava' || sf === 'bluefire') lavaHit = true;
    if (sf === 'boost' && wi === 0) boostHit = true;
    if (sf === 'bounce' && vn < -1.2 && !(this.bounceCd > 0) && !this.crashed) { const k = 5.5 + Math.min(14, -vn * 0.85); this.vx += c.nx * k; this.vy += c.ny * k; this.bounceCd = 0.35; this.events.push({ text: '', pts: 0, type: 'bounce' }); }
    let Ft = 0;
    if (this.burnout) { Ft = -clamp(vt * 8, -1e9, 1e9); if (wi === 0) this.wheelRot[0] -= 45 * dt; }
    else if (wi === 1 && gas > 0 && s.drive2) Ft += gas * s.accel * 0.45 * Math.max(0, 1 - vt / (s.vmax * this.boost));
    if (!this.burnout && wi === 0 && gas > 0) { const tb = this.turboOn ? 1 + 0.3 * (s.turboPow || 1) : 1; Ft += gas * s.accel * (this.turboOn ? 1 + 0.55 * (s.turboPow || 1) : 1) * Math.max(0, 1 - vt / (s.vmax * this.boost * tb)); }
    if (brake > 0) { if (vt > 0.5) Ft -= brake * s.brake * 0.5; else if (wi === 0 && vt > -4) Ft -= brake * 3.5; }
    Ft -= vt * SP[1] * (TROLL[tire] || 1) * 0.5;
    const lim = 1.6 * SP[0] * (TG[sf] || 1) * s.grip * Fn; if (Ft > lim) Ft = lim; else if (Ft < -lim) Ft = -lim;
    const Fnx = c.nx * Fn, Fny = c.ny * Fn, Ftx = tx * Ft, Fty = ty * Ft;
    fx += Fnx + Ftx; fy += Fny + Fty;
    tq += rx * Fny - ry * Fnx + 0.45 * (rx * Fty - ry * Ftx);
    this.wheelRot[wi] -= vt / R * dt;
  }
  // scrape bar: titik logam di belakang, menyentuh tanah saat wheelie tinggi
  this.scraping = false; this.scrapeC = false;
  if (this.scrapeOn) {
    const o = GEO.scrape, ox = o[0] * ca - o[1] * sa, oy = o[0] * sa + o[1] * ca, px = this.x + ox, py = this.y + oy, gh = T.height(px) + 0.03;
    if (py < gh) {
      const s2 = T.slope(px), nl = Math.hypot(1, s2), nx = -s2 / nl, ny = 1 / nl, pen = Math.min((gh - py) * ny, 0.3);
      const vpx = this.vx - this.w * oy, vpy = this.vy + this.w * ox, vn = vpx * nx + vpy * ny, tx = ny, ty = -nx, vt = vpx * tx + vpy * ty;
      let Fn = K * 0.9 * pen - CD * 2.2 * vn; if (Fn < 0) Fn = 0; if (Fn > 400) Fn = 400;
      const Ft = -Math.sign(vt) * Math.min(0.28 * Fn, Math.abs(vt) * 8);
      const Fx = nx * Fn + tx * Ft, Fy = ny * Fn + ty * Ft;
      fx += Fx; fy += Fy; tq += ox * Fy - oy * Fx - this.w * 1.5;
      this.scrapeC = true; this.scraping = Math.abs(vt) > 1.5 && !this.crashed; this.scrapePt = [px, gh - 0.03]; this.scrapeVt = vt;
    }
  }
  const grounded = rC || fC || this.scrapeC;
  if (boostHit && !this.crashed) { const tx = Math.cos(this.a), ty = Math.sin(this.a); fx += tx * 15; fy += ty * 15; this.onBoost = 0.4; } else if (this.onBoost > 0) this.onBoost -= dt;
  if (lavaHit && !this.crashed) this.lavaT = (this.lavaT || 0) + dt; else this.lavaT = Math.max(0, (this.lavaT || 0) - dt * 2);
  if (brake > 0 && (rC || fC) && s.brakeRegen && Math.hypot(this.vx, this.vy) > 2) this.turbo = Math.min(1, this.turbo + dt * 0.07 * s.brakeRegen);
  if (!grounded && s.lift) fy += s.lift * Math.min(1, Math.hypot(this.vx, this.vy) / 20) * Math.min(1.2, g * 0.12);
  if (grounded) {
    tq += -lean * s.leanG * 0.62 * (this.scrapeC && lean < 0 ? 0.25 : 1);
    if (rC && !this.scrapeC && lean < 0 && gas > 0) tq += -lean * gas * 3.2 * Math.min(1, 0.25 + Math.hypot(this.vx, this.vy) / 10); // tarik gas + condong belakang = angkat roda depan
    if (this.assist && !this.crashed) {
      const rel = wrapA(this.a - Math.atan(T.slope(this.x)));
      const lim = this.scrapeOn ? 1.15 : 1.0; if (rel > lim && lean >= 0) tq -= (rel - lim) * 22;
      if (rel < -0.75 && lean <= 0) tq += (-0.75 - rel) * 22;
    }
  } else {
    fx += windAt(this.trk, this.clock) * 0.9;
    tq += -lean * s.leanAir - this.w * (lean === 0 ? (s.airDamp || 1) : 1) + gas * 1.2 - brake * 2.0;
    if (this.assist && lean === 0 && this.pose < 0 && !this.crashed) {
      const lp = this.landingPredict(), rel = wrapA(Math.atan(T.slope(lp.x)) - this.a);
      tq += rel * 5 - this.w * 1.2;
    }
  }
  this.vx += fx * dt; this.vy += fy * dt; this.w += tq / INERTIA * dt;
  this.w = clamp(this.w, -14, 14);
  this.x += this.vx * dt; this.y += this.vy * dt; this.a += this.w * dt;
  this.rC = rC; this.fC = fC;
  if (this.invuln > 0) this.invuln -= dt;
  if (this.crashed) return;
  if (hard) { this.crash('Suspensi jebol! Mendarat terlalu keras'); return; }
  if (this.lavaT > 1.3) { this.lavaT = 0; this.crash(this.surf === 'bluefire' ? 'Terbakar api biru!' : 'Terbakar lava!'); return; }
  const sp = Math.hypot(this.vx, this.vy);
  if (this.isAI && !this.lockAI) { if (sp < 1.2) { this.stuckT = (this.stuckT || 0) + dt; if (this.stuckT > 2.5) { this.stuckT = 0; this.reset(this.x + 14, 8); return; } } else this.stuckT = 0; }
  // gaya freestyle: pilih trik (dari tombol cepat atau putaran daftar)
  if (this.hopCd > 0) this.hopCd -= dt;
  const pressed = inp.trick && !this.prevTrick;
  let tid = inp.trickId;
  if (pressed && (tid == null || tid < 0)) { const lst = grounded ? this.groundList : this.airList; if (lst && lst.length) { tid = grounded ? lst[this.cycG++ % lst.length] : lst[this.cycA++ % lst.length]; } }
  if (pressed) this.want = (tid != null && TRICKS[tid]) ? tid : null;
  if (!inp.trick) this.want = null;
  if (this.want != null && this.pose < 0 && this.gpose < 0) {
    const tr = TRICKS[this.want];
    if (tr.air && !grounded && this.air > 0.12) { this.pose = this.want; this.poseT = 0; this.want = null; }
    else if (!tr.air && grounded) {
      if (tr.kind === 'hop') { if (!(this.hopCd > 0) && (rC || fC)) { this.vx -= sa * 1.2; this.vy += 5.4; this.hopCd = 0.7; this.hopped = true; this.want = null; } }
      else { this.gpose = this.want; this.gposeT = 0; this.gposeW = 0; this.want = null; }
    }
  }
  if (!inp.trick && this.pose >= 0) { if (this.poseT >= 0.4) this.tricksDone.push(this.pose); this.pose = -1; }
  if (this.gpose >= 0 && (!inp.trick || !grounded)) this.endGround();
  this.prevTrick = !!inp.trick;
  if (this.pose >= 0) this.poseT += dt;
  if (this.gpose >= 0) { const tr = TRICKS[this.gpose]; if (tr.kind === 'burnout' ? sp < 5 : sp > 2) this.gposeT += dt; if (rC && !fC) this.gposeW += dt; }
  this.burnout = this.gpose >= 0 && TRICKS[this.gpose].kind === 'burnout' && grounded && sp < 5;
  const act = this.pose >= 0 ? this.pose : (this.gpose >= 0 && TRICKS[this.gpose].kind === 'pose' ? this.gpose : -1);
  if (act >= 0) { this.lastPose = act; this.poseAnim = Math.min(1, this.poseAnim + dt * 6); } else this.poseAnim = Math.max(0, this.poseAnim - dt * 6);
  if (!grounded) { this.air += dt; this.rot += this.w * dt; }
  else {
    if (this.pose >= 0 && this.air > 0.15) { this.crash('Lepas trik sebelum mendarat!'); return; }
    if (this.air > 0.45 || (this.hopped && this.air > 0.2)) this.landing(); else if (this.air > 0.05) this.hopped = false;
    this.air = 0; this.rot = 0; this.tricksDone = [];
  }
  // wheelie / stoppie
  if (rC && !fC && sp > 2) this.wheelieT += dt; else { if (this.wheelieT > 1.0 && grounded) this.award(Math.round(this.wheelieT * 90), 'Wheelie ' + this.wheelieT.toFixed(1) + 's', 'wheelie'); this.wheelieT = 0; }
  if (fC && !rC && sp > 2) this.stoppieT += dt; else { if (this.stoppieT > 0.7 && grounded) this.award(Math.round(this.stoppieT * 120), 'Stoppie ' + this.stoppieT.toFixed(1) + 's', 'wheelie'); this.stoppieT = 0; }
  if (this.scraping) this.scrapeT += dt; else { if (this.scrapeT > 0.6) { if (this.scrapeT > this.scrapeBest) this.scrapeBest = this.scrapeT; this.award(Math.round(this.scrapeT * 170), 'Scrape Wheelie ' + this.scrapeT.toFixed(1) + 's', 'scrape'); } this.scrapeT = 0; }
  if (this.pending) { this.pending.t -= dt; if (this.pending.t <= 0) { const p = this.pending; this.pending = null; this.award(p.pts, p.text, 'trick'); } }
  // cek jatuh
  if (this.invuln <= 0) {
    for (const o of [GEO.head, GEO.torso, GEO.bar]) {
      const px = this.x + o[0] * ca - o[1] * sa, py = this.y + o[0] * sa + o[1] * ca;
      if (py < T.height(px) + 0.04) { this.crash('JATUH!'); return; }
    }
  }
};
Bike.prototype.endGround = function () {
  const tr = TRICKS[this.gpose], t = this.gposeT, w = this.gposeW; this.gpose = -1; this.burnout = false;
  if (tr.kind === 'burnout') { if (t > 1) this.award(Math.round(t * tr.pts), 'Burnout ' + t.toFixed(1) + 's', 'wheelie'); return; }
  if (t > 0.6) this.award(Math.round(t * tr.pts + Math.min(w, t) * tr.pts), tr.name + (w > 0.5 ? ' Wheelie' : '') + ' ' + t.toFixed(1) + 's', 'wheelie');
};
Bike.prototype.landing = function () {
  const names = []; let pts = Math.round(this.air * 45);
  const flips = Math.floor((Math.abs(this.rot) + 0.55) / TAU);
  if (this.hopped) { names.push('Bunny Hop'); pts += 100; this.hopped = false; }
  if (flips > 0) { names.push((flips === 2 ? 'Double ' : flips === 3 ? 'Triple ' : flips > 3 ? flips + 'x ' : '') + (this.rot > 0 ? 'Backflip' : 'Frontflip')); pts += flips * 650 + (flips > 1 ? flips * 300 : 0); }
  const uniq = new Set(this.tricksDone);
  for (const t of this.tricksDone) { names.push(TRICKS[t].name); pts += TRICKS[t].pts; }
  if (uniq.size >= 2) { names.push('Multi-Trik x' + uniq.size); pts += uniq.size * 200; }
  if (this.air > 1.6) names.push('Big Air ' + this.air.toFixed(1) + 's');
  const rel = Math.abs(wrapA(this.a - Math.atan(this.T.slope(this.x))));
  if (rel < 0.2 && (flips || this.tricksDone.length)) { names.push('Perfect Landing'); pts += 150; }
  if (this.air > this.maxAir) this.maxAir = this.air;
  if (names.length || this.air > 0.9) this.pending = { pts, text: names.length ? names.join(' + ') : 'Air ' + this.air.toFixed(1) + 's', t: 0.3 };
};
Bike.prototype.award = function (pts, text, type) {
  if (this.clock - this.lastAward < 3.5) this.combo++; else this.combo = 1;
  this.lastAward = this.clock; const m = Math.min(5, this.combo);
  if (m > 1) { pts *= m; text += '  COMBO x' + m; }
  this.turbo = Math.min(1, this.turbo + pts / 1600 * (this.spec.turboRegen || 1));
  this.score += pts; if (pts > this.bestCombo) this.bestCombo = pts;
  this.events.push({ text, pts, type, combo: m });
};
Bike.prototype.crash = function (msg) {
  this.crashed = true; this.crashT = this.spec.airbag ? 0.9 : 1.7; this.combo = 0; this.scrapeT = 0; this.pending = null; this.pose = -1; this.gpose = -1; this.burnout = false; this.hopped = false; this.wheelieT = 0; this.stoppieT = 0; this.crashes++;
  const ca = Math.cos(this.a), sa = Math.sin(this.a);
  this.rider = { x: this.x + GEO.torso[0] * ca - GEO.torso[1] * sa, y: this.y + GEO.torso[0] * sa + GEO.torso[1] * ca, vx: this.vx * 0.8, vy: Math.abs(this.vy) * 0.3 + 3, a: this.a, w: 6 * (Math.random() < 0.5 ? -1 : 1) };
  this.events.push({ text: msg, pts: 0, type: 'crash' });
};
Bike.prototype.updRider = function (dt) {
  const r = this.rider; if (!r) return;
  r.vy -= this.trk.gravity * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.w * dt;
  const gh = this.T.height(r.x) + 0.22;
  if (r.y < gh) { r.y = gh; r.vy = Math.abs(r.vy) * 0.3; r.vx *= 0.75; r.w *= 0.6; }
};
Bike.prototype.respawn = function () {
  const T = this.T; let x = this.x - 3;
  for (let k = 0; k < 80; k++) { const xx = x - k * 0.5; const sfx = T.surfaceAt(xx); if (sfx !== 'lava' && sfx !== 'bluefire' && Math.abs(T.slope(xx)) < 0.3 && Math.abs(T.slope(xx - 1.5)) < 0.35 && Math.abs(T.slope(xx + 1.5)) < 0.35) { x = xx; break; } }
  this.reset(x, 4);
};

/* ---------- AI ---------- */
function aiControl(b) {
  const inp = { gas: 0, brake: 0, lean: 0, trick: false };
  if (b.crashed) return inp;
  const T = b.T;
  let gas = b.skill;
  if (b.rC || b.fC) {
    const target = Math.atan(T.slope(b.x + 0.8)), rel = wrapA(b.a - target);
    inp.lean = clamp(rel * 3.2 + b.w * 0.35, -1, 1);
    if (rel > 0.35) gas *= 0.35;
    if (b.aiTricks && b.wheelieT === 0 && Math.abs(T.slope(b.x)) < 0.05 && Math.abs(T.slope(b.x + 12)) < 0.05 && hash(Math.floor(b.x / 40), 7) < 0.15) inp.lean = clamp(rel > 0.45 ? 0.3 : -0.8, -1, 1);
  } else {
    const lp = b.landingPredict(), target = Math.atan(T.slope(lp.x)), rel = wrapA(b.a - target);
    inp.lean = clamp(rel * 2.6 + b.w * 0.55, -1, 1);
    gas = 0.3;
    if (b.aiTricks && b.air > 0.2 && lp.t > 0.7 && Math.abs(rel) < 0.6) { inp.trick = true; inp.lean = clamp(rel * 2.6 + b.w * 0.55, -1, 1); }
  }
  inp.gas = gas;
  inp.turbo = b.turbo > 0.35 && (b.rC || b.fC) && Math.abs(T.slope(b.x + 6)) < 0.15 && b.skill > 0.85;
  return inp;
}

const api = { TRICKS, AIR_IDX, GROUND_IDX, GROUPS: GT.GROUPS, badges: GT.badges, SURF_PHYS, windAt, TRACKS, TRAINING, POSES, GEO, Terrain, Bike, aiControl, hash, clamp, wrapA, rng };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GameCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
