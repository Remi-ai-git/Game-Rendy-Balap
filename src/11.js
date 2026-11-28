/* ---------- gambar motor & pembalap (koordinat meter, sumbu y ke atas) ---------- */
function hexRGB(hex) { if (!hex || hex[0] !== '#') return [128, 128, 128]; const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function shade(hex, k) { const c = hexRGB(hex); return `rgb(${Math.round(clamp(c[0] * k, 0, 255))},${Math.round(clamp(c[1] * k, 0, 255))},${Math.round(clamp(c[2] * k, 0, 255))})`; }
function mix(h1, h2, t) { const a = hexRGB(h1), b = hexRGB(h2); return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`; }
function rgba(hex, a) { const c = hexRGB(hex); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }
function poly(g, pts) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); }
function line(g, a, b, w, c) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
function panel(g, pts, col, light) {
  // panel bodi dengan gradasi cahaya dari atas + garis kilap
  let y0 = 1e9, y1 = -1e9; for (let i = 1; i < pts.length; i += 2) { y0 = Math.min(y0, pts[i]); y1 = Math.max(y1, pts[i]); }
  const gr = g.createLinearGradient(0, y1, 0, y0); gr.addColorStop(0, shade(col, 1.25)); gr.addColorStop(0.45, col); gr.addColorStop(1, shade(col, 0.62));
  g.fillStyle = gr; poly(g, pts); g.fill();
  if (light !== false) { g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 0.014; g.beginPath(); g.moveTo(pts[0], pts[1]); g.lineTo(pts[2], pts[3]); g.stroke(); }
}
function chrome(g, a, b, w, base) {
  const gr = g.createLinearGradient(a[0], a[1] + w, a[0], a[1] - w); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, base || '#b8bec5'); gr.addColorStop(1, '#5d636b');
  line(g, a, b, w, base || '#b8bec5'); line(g, a, b, w * 0.35, 'rgba(255,255,255,.55)');
}
const FORKCOL = Object.fromEntries(D.FORKS);
const BAR = { rendy: [0.37, 0.76], light: [0.37, 0.64], pit: [0.35, 0.58], mx: [0.36, 0.74], enduro: [0.36, 0.74], trial: [0.36, 0.82], smoto: [0.38, 0.68], moped: [0.26, 0.76], scooter: [0.38, 0.8], sport: [0.46, 0.53], utility: [0.33, 0.7] };
const HEAD = { rendy: [0.45, 0.5], light: [0.42, 0.44], pit: [0.4, 0.4], mx: [0.44, 0.5], enduro: [0.44, 0.5], trial: [0.44, 0.52], smoto: [0.44, 0.48], moped: [0.42, 0.5], scooter: [0.45, 0.55], sport: [0.46, 0.44], utility: [0.42, 0.46] };

function wheelDraw(g, cx, cy, rot, tire, rim, rimCol, t) {
  const R = C.GEO.R, fat = tire === 'fat' || tire === 'paddle';
  // ban
  const tg = g.createRadialGradient(cx, cy, R * 0.55, cx, cy, R); tg.addColorStop(0, '#2b2b2b'); tg.addColorStop(0.8, '#151515'); tg.addColorStop(1, '#0a0a0a');
  g.fillStyle = tg; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
  // tapak
  if (tire === 'street') { g.strokeStyle = '#262626'; g.lineWidth = 0.012; g.beginPath(); g.arc(cx, cy, R - 0.02, 0, TAU); g.stroke(); }
  else {
    const n = tire === 'paddle' ? 12 : tire === 'mudt' ? 16 : tire === 'spike' ? 26 : 22, kl = tire === 'paddle' ? 0.06 : tire === 'mudt' ? 0.045 : 0.03;
    g.fillStyle = tire === 'spike' ? '#c9ced4' : '#1d1d1d';
    for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; g.save(); g.translate(cx + Math.cos(a) * (R - 0.005), cy + Math.sin(a) * (R - 0.005)); g.rotate(a); if (tire === 'spike') { g.beginPath(); g.arc(0.01, 0, 0.012, 0, TAU); g.fill(); } else g.fillRect(-0.01, -kl / 2 - 0.01, tire === 'paddle' ? 0.05 : 0.03, kl); g.restore(); }
  }
  // sisi ban mengkilap
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 0.02; g.beginPath(); g.arc(cx, cy, R * 0.86, Math.PI * 0.6, Math.PI * 1.1); g.stroke();
  const rr = fat ? R * 0.6 : R * 0.72;
  const rc = rim === 'gold' ? '#d4a017' : rim === 'carbon' ? '#1b1b1b' : rimCol;
  if (rim === 'led') { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(rimCol, 0.55); g.lineWidth = 0.09; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke(); g.restore(); }
  g.strokeStyle = rc; g.lineWidth = 0.03; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke();
  if (rim === 'mag' || rim === 'carbon' || rim === 'led') {
    const k = rim === 'carbon' ? 5 : 6;
    g.fillStyle = rim === 'carbon' ? '#262626' : rc;
    for (let i = 0; i < k; i++) { const a = rot + i * TAU / k; g.save(); g.translate(cx, cy); g.rotate(a); poly(g, [0.03, -0.022, rr, -0.035, rr, 0.035, 0.03, 0.022]); g.fill(); g.restore(); }
    if (rim === 'carbon') { g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 0.008; g.beginPath(); g.arc(cx, cy, rr * 0.75, rot, rot + 1.2); g.stroke(); }
  } else {
    g.lineWidth = 0.008; g.strokeStyle = rim === 'gold' ? '#f0d37a' : '#d0d4d8';
    for (let i = 0; i < 18; i++) { const a = rot + i * TAU / 18, b = a + (i % 2 ? 0.35 : -0.35); g.beginPath(); g.moveTo(cx + Math.cos(b) * 0.05, cy + Math.sin(b) * 0.05); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); g.stroke(); }
  }
  // cakram rem + hub
  g.strokeStyle = '#8a8f96'; g.lineWidth = 0.018; g.beginPath(); g.arc(cx, cy, 0.11, 0, TAU); g.stroke();
  g.fillStyle = '#3a3d42'; g.beginPath(); g.arc(cx, cy, 0.055, 0, TAU); g.fill();
  g.fillStyle = rim === 'gold' ? '#d4a017' : '#9aa0a6'; g.beginPath(); g.arc(cx, cy, 0.025, 0, TAU); g.fill();
}

/* bentuk bodi per kategori: main = panel utama (tempat decal) */
const SHAPES = {
  light: { main: [-0.3, 0.06, 0.3, 0.1, 0.42, 0.33, 0.06, 0.35, -0.32, 0.29], seat: [-0.78, 0.36, 0.12, 0.38, 0.14, 0.3, -0.72, 0.27], rf: [-0.62, 0.3, -1.02, 0.42, -0.98, 0.34, -0.6, 0.24], ff: [0.46, 0.06, 0.98, 0.04, 0.94, -0.01, 0.5, 0.0], fp: [0.48, 0.32, 0.62, 0.3, 0.66, 0.62, 0.52, 0.66], batt: [-0.25, -0.18, 0.3, -0.13, 0.36, 0.22, -0.2, 0.27] },
  pit: { main: [-0.26, 0.04, 0.28, 0.08, 0.38, 0.3, 0.04, 0.32, -0.28, 0.26], seat: [-0.66, 0.31, 0.08, 0.33, 0.1, 0.26, -0.6, 0.23], rf: [-0.55, 0.26, -0.92, 0.36, -0.88, 0.3, -0.53, 0.21], ff: [0.46, 0.05, 0.96, 0.03, 0.92, -0.01, 0.5, 0.0], fp: [0.46, 0.3, 0.58, 0.28, 0.62, 0.54, 0.5, 0.58], batt: [-0.22, -0.16, 0.26, -0.12, 0.32, 0.2, -0.18, 0.24] },
  mx: { main: [-0.02, 0.16, 0.3, 0.02, 0.52, 0.3, 0.46, 0.52, 0.02, 0.36], seat: [-0.92, 0.46, 0.2, 0.48, 0.22, 0.39, -0.86, 0.37], rf: [-0.6, 0.36, -1.1, 0.52, -1.06, 0.45, -0.6, 0.3], ff: [0.5, 0.42, 1.04, 0.38, 1.0, 0.33, 0.52, 0.36], fp: [0.5, 0.5, 0.6, 0.48, 0.63, 0.8, 0.5, 0.84], side: [-0.66, 0.14, -0.2, 0.16, -0.16, 0.38, -0.7, 0.36], batt: [-0.22, -0.2, 0.28, -0.16, 0.34, 0.2, -0.16, 0.24] },
  trial: { main: [0.04, 0.3, 0.44, 0.34, 0.42, 0.52, 0.12, 0.5], seat: [-0.6, 0.42, -0.25, 0.44, -0.24, 0.39, -0.58, 0.37], rf: [-0.55, 0.36, -0.9, 0.42, -0.88, 0.38, -0.55, 0.32], ff: [0.5, 0.06, 0.92, 0.04, 0.88, 0.0, 0.52, 0.01], fp: [0.5, 0.52, 0.58, 0.5, 0.6, 0.66, 0.5, 0.68], batt: [-0.2, -0.22, 0.3, -0.18, 0.32, 0.12, -0.18, 0.16] },
  smoto: { main: [-0.05, 0.12, 0.3, 0.0, 0.5, 0.28, 0.44, 0.48, 0.0, 0.34], seat: [-0.86, 0.43, 0.16, 0.45, 0.18, 0.37, -0.8, 0.35], rf: [-0.62, 0.34, -1.0, 0.44, -0.98, 0.38, -0.62, 0.29], ff: [0.42, 0.08, 0.92, 0.07, 0.9, 0.02, 0.44, 0.03], fp: [0.48, 0.44, 0.6, 0.42, 0.62, 0.66, 0.5, 0.7], side: [-0.66, 0.14, -0.2, 0.16, -0.16, 0.36, -0.7, 0.34], batt: [-0.22, -0.2, 0.28, -0.16, 0.34, 0.18, -0.16, 0.22] },
  moped: { main: [0.02, 0.32, 0.46, 0.4, 0.44, 0.56, 0.08, 0.52], seat: [-0.88, 0.3, 0.2, 0.3, 0.2, 0.2, -0.86, 0.19], rf: [-0.95, 0.06, -0.86, 0.22, -0.5, 0.16, -0.48, 0.02], ff: [0.48, 0.1, 0.94, 0.02, 0.9, -0.02, 0.5, 0.04], fp: null, batt: [-0.26, -0.16, 0.3, -0.12, 0.34, 0.18, -0.22, 0.2] },
  scooter: { main: [-1.0, 0.12, -0.05, 0.02, -0.02, 0.36, -0.9, 0.38], apron: [0.4, 0.66, 0.5, 0.62, 0.62, 0.08, 0.42, -0.08, 0.3, 0.0], seat: [-0.9, 0.48, 0.0, 0.5, 0.0, 0.38, -0.88, 0.37], rf: [-0.7, 0.04, -1.02, 0.12, -1.0, 0.06, -0.7, -0.02], ff: [0.44, 0.04, 0.9, 0.02, 0.88, -0.02, 0.46, 0.0], floor: [-0.08, -0.14, 0.38, -0.14, 0.38, -0.06, -0.08, -0.06], fp: null },
  sport: { main: [0.0, -0.12, 0.62, -0.02, 0.74, 0.3, 0.52, 0.6, 0.1, 0.42, -0.1, 0.2], seat: [-0.62, 0.42, 0.05, 0.44, 0.07, 0.36, -0.58, 0.34], tail: [-1.02, 0.54, -0.5, 0.42, -0.4, 0.26, -0.98, 0.42], screen: [0.52, 0.6, 0.66, 0.5, 0.7, 0.38, 0.6, 0.44], ff: [0.46, 0.1, 0.94, 0.08, 0.92, 0.03, 0.48, 0.04], fp: null },
  utility: { main: [-0.5, 0.05, 0.4, 0.05, 0.42, 0.34, -0.48, 0.34], seat: [-0.78, 0.44, 0.08, 0.44, 0.08, 0.36, -0.78, 0.36], rf: [-0.6, 0.16, -0.96, 0.16, -0.96, 0.1, -0.6, 0.1], ff: [0.46, 0.1, 0.92, 0.08, 0.9, 0.03, 0.48, 0.04], fp: null }
};
SHAPES.enduro = SHAPES.mx;
SHAPES.rendy = { main: [-0.05, 0.14, 0.32, -0.02, 0.62, 0.26, 0.52, 0.58, 0.18, 0.47, 0.0, 0.36], side: [-0.72, 0.16, -0.18, 0.18, -0.12, 0.43, -0.76, 0.41], seat: [-0.96, 0.49, 0.18, 0.51, 0.2, 0.42, -0.88, 0.4], rf: [-0.62, 0.38, -1.14, 0.58, -1.1, 0.51, -0.62, 0.32], ff: [0.5, 0.45, 1.06, 0.41, 1.02, 0.36, 0.52, 0.39], fp: [0.5, 0.53, 0.62, 0.51, 0.67, 0.86, 0.52, 0.88], batt: [-0.22, -0.2, 0.28, -0.16, 0.34, 0.2, -0.16, 0.24] };

function decalDraw(g, shape, dec, acc, body, t) {
  if (!dec || dec === 'none') return;
  g.save(); poly(g, shape); g.clip();
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < shape.length; i += 2) { x0 = Math.min(x0, shape[i]); x1 = Math.max(x1, shape[i]); y0 = Math.min(y0, shape[i + 1]); y1 = Math.max(y1, shape[i + 1]); }
  const w = x1 - x0, h = y1 - y0;
  g.fillStyle = acc; g.strokeStyle = acc;
  if (dec === 'rendy') {
    for (let k = 0; k < 3; k++) { const cx = x0 + w * (0.3 + k * 0.18); g.beginPath(); g.moveTo(cx, y0 - 0.1); g.lineTo(cx + 0.06, y0 + h * 0.5); g.lineTo(cx, y1 + 0.1); g.lineTo(cx + 0.03, y1 + 0.1); g.lineTo(cx + 0.09, y0 + h * 0.5); g.lineTo(cx + 0.03, y0 - 0.1); g.fill(); }
    g.lineWidth = 0.012; g.beginPath(); g.moveTo(x0, y0 + h * 0.2); g.lineTo(x1, y0 + h * 0.32); g.stroke();
  }
  else if (dec === 'stripes') { for (let k = 0; k < 2; k++) poly(g, [x0 + w * (0.25 + k * 0.22), y0 - 0.1, x0 + w * (0.36 + k * 0.22), y0 - 0.1, x0 + w * (0.2 + k * 0.22), y1 + 0.1, x0 + w * (0.09 + k * 0.22), y1 + 0.1]), g.fill(); }
  else if (dec === 'flames') { g.beginPath(); g.moveTo(x1 + 0.1, y0); for (let i = 0; i <= 8; i++) { const xx = x1 - i * w / 8; g.quadraticCurveTo(xx - w / 16, y0 + h * (0.55 + 0.35 * ((i % 2) ? 1 : 0.3)), xx - w / 8, y0 + h * (i % 2 ? 0.25 : 0.45)); } g.lineTo(x0, y0 - 0.1); g.closePath(); g.fill(); g.fillStyle = '#ffd23f'; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(x1, y0); for (let i = 0; i <= 6; i++) g.lineTo(x1 - i * w / 6, y0 + h * (i % 2 ? 0.3 : 0.12)); g.lineTo(x0, y0); g.fill(); g.globalAlpha = 1; }
  else if (dec === 'camo') { for (let i = 0; i < 9; i++) { g.fillStyle = i % 3 === 0 ? acc : i % 3 === 1 ? shade(body, 0.55) : shade(acc, 0.6); g.beginPath(); g.ellipse(x0 + C.hash(i, 3) * w, y0 + C.hash(i, 4) * h, 0.05 + C.hash(i, 5) * 0.07, 0.03 + C.hash(i, 6) * 0.04, C.hash(i, 7) * 3, 0, TAU); g.fill(); } }
  else if (dec === 'checker') { const q = 0.06; for (let i = 0; i * q < w + q; i++) for (let j = 0; j * q < h + q; j++) if ((i + j) % 2) g.fillRect(x0 + i * q, y0 + j * q, q, q); }
  else if (dec === 'bolt') { poly(g, [x0 + w * 0.1, y0 + h * 0.55, x0 + w * 0.45, y0 + h * 0.75, x0 + w * 0.42, y0 + h * 0.5, x0 + w * 0.9, y0 + h * 0.45, x0 + w * 0.55, y0 + h * 0.25, x0 + w * 0.58, y0 + h * 0.48]); g.fill(); }
  else if (dec === 'split') { g.fillRect(x0 - 0.1, y0 - 0.1, w + 0.2, h * 0.5 + 0.1); }
  else if (dec === 'batik') { g.lineWidth = 0.018; for (let i = -3; i < 10; i++) { g.beginPath(); const bx = x0 + i * 0.09; g.moveTo(bx, y0 - 0.05); g.bezierCurveTo(bx + 0.08, y0 + h * 0.3, bx - 0.02, y0 + h * 0.6, bx + 0.1, y1 + 0.05); g.stroke(); g.beginPath(); g.arc(bx + 0.045, y0 + h * 0.5, 0.012, 0, TAU); g.fill(); } }
  g.restore();
}

/* gambar motor lengkap; o: {rot, comp, heat, night, brake, turbo, t, number} */
function drawMoto(g, spec, o) {
  o = o || {};
  const cat = spec.cat || 'light', b = spec.build, P = b.paint, X = b.extras || {}, S = SHAPES[cat] || SHAPES.light;
  const cr = o.comp ? o.comp[0] : 0, cf = o.comp ? o.comp[1] : 0, rot = o.rot || [0, 0], t = o.t || 0;
  const wr = [C.GEO.wr[0], C.GEO.wr[1] + cr], wf = [C.GEO.wf[0] + cf * 0.3, C.GEO.wf[1] + cf], hd = HEAD[cat] || HEAD.light, bar = BAR[cat] || BAR.light;
  const body = P.body, acc = P.accent, frame = P.frame, fork = FORKCOL[P.fork] || '#d4a017';
  g.lineCap = 'round'; g.lineJoin = 'round';
  // bendera whip & rak (di belakang)
  if (X.flag) { line(g, [-0.92, 0.44], [-1.12, 2.1], 0.018, '#ddd'); g.fillStyle = acc; const wv = Math.sin(t * 9) * 0.05; poly(g, [-1.12, 2.1, -1.55, 2.0 + wv, -1.12, 1.86]); g.fill(); g.fillStyle = body; poly(g, [-1.12, 2.0, -1.38, 1.95 + wv * 0.7, -1.12, 1.9]); g.fill(); }
  if (X.rack) { line(g, [-0.55, 0.42], [-1.0, 0.5], 0.02, '#777'); line(g, [-0.62, 0.4], [-0.7, 0.2], 0.02, '#777'); g.fillStyle = '#3a3d42'; g.fillRect(-0.98, 0.5, 0.36, 0.22); g.fillStyle = acc; g.fillRect(-0.98, 0.64, 0.36, 0.03); }
  if (X.scrape) drawScrapeBar(g, o.heat || 0);
  // swingarm, rantai/belt, shock
  chrome(g, wr, [-0.08, -0.16], 0.07, mix(frame, '#2a2a2a', 0.5));
  line(g, [0.08, -0.2], wr, 0.016, '#444');
  line(g, [-0.36, -0.26 + cr * 0.5], [-0.18, 0.16], 0.045, '#333');
  g.strokeStyle = fork; g.lineWidth = 0.012; g.beginPath(); for (let i = 0; i <= 7; i++) { const tt = i / 7, x = -0.36 + 0.18 * tt, y = -0.26 + cr * 0.5 + (0.42 - cr * 0.5) * tt; i ? g.lineTo(x + (i % 2 ? 0.035 : -0.035), y) : g.moveTo(x, y); } g.stroke();
  // garpu depan (upside-down)
  const fl = [0.56 + cf * 0.25, 0.02 + cf * 0.7];
  if (cat === 'scooter') line(g, hd, wf, 0.07, '#333');
  else { chrome(g, hd, [0.56, 0.06], cat === 'mx' || cat === 'enduro' ? 0.1 : 0.085, fork); line(g, fl, wf, 0.06, '#2b2b2b'); }
  // roda
  const rcol = b.rim === 'led' ? acc : P.rim;
  wheelDraw(g, wr[0], wr[1], rot[0], b.tire, b.rim, rcol, t);
  wheelDraw(g, wf[0], wf[1], rot[1], b.tire, b.rim, rcol, t);
  // rangka
  if (cat === 'moped') { g.strokeStyle = frame; g.lineWidth = 0.05; g.beginPath(); g.moveTo(hd[0], hd[1]); g.quadraticCurveTo(0.0, 0.05, -0.12, -0.16); g.moveTo(hd[0], hd[1]); g.lineTo(-0.6, 0.18); g.stroke(); }
  else if (cat === 'utility') { g.strokeStyle = frame; g.lineWidth = 0.045; g.strokeRect(-0.5, -0.18, 0.92, 0.52); line(g, hd, [0.42, -0.18], 0.045, frame); }
  else if (cat !== 'scooter' && cat !== 'sport') { chrome(g, hd, [0.28, -0.14], 0.055, frame); chrome(g, hd, [-0.36, 0.3], 0.045, frame); line(g, [-0.36, 0.3], [-0.85, 0.36], 0.035, frame); }
  if (S.batt) { const bg = g.createLinearGradient(0, 0.25, 0, -0.2); bg.addColorStop(0, '#3a3d44'); bg.addColorStop(1, '#16171a'); g.fillStyle = bg; poly(g, S.batt); g.fill(); g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 0.01; for (let i = 0; i < 4; i++) line(g, [-0.15 + i * 0.12, -0.12], [-0.1 + i * 0.12, 0.18], 0.008, 'rgba(255,255,255,.07)'); }
  if (o.turbo && S.batt) { g.fillStyle = 'rgba(80,220,255,.55)'; poly(g, S.batt); g.fill(); }
  // motor listrik
  g.fillStyle = '#4a4e55'; g.beginPath(); g.arc(0.06, -0.21, 0.1, 0, TAU); g.fill(); g.fillStyle = '#7a7f87'; g.beginPath(); g.arc(0.06, -0.21, 0.045, 0, TAU); g.fill();
  if (X.bash) { const bp = g.createLinearGradient(0, -0.1, 0, -0.32); bp.addColorStop(0, '#e6e9ed'); bp.addColorStop(1, '#7d838b'); g.fillStyle = bp; poly(g, [-0.28, -0.24, 0.3, -0.2, 0.38, -0.08, 0.32, -0.3, -0.24, -0.32]); g.fill(); }
  // panel bodi
  if (S.rf) panel(g, S.rf, body);
  if (cat === 'scooter') { panel(g, S.floor, '#333', false); panel(g, S.main, body); decalDraw(g, S.main, b.decal, acc, body); panel(g, S.apron, body); decalDraw(g, S.apron, b.decal === 'split' ? 'none' : b.decal, acc, body); }
  else if (cat === 'sport') { panel(g, S.tail, body); panel(g, S.main, body); decalDraw(g, S.main, b.decal, acc, body); g.fillStyle = 'rgba(120,180,220,.55)'; poly(g, S.screen); g.fill(); g.fillStyle = '#fff8c8'; poly(g, [0.68, 0.24, 0.75, 0.28, 0.72, 0.2, 0.66, 0.18]); g.fill(); }
  else { panel(g, S.main, body); decalDraw(g, S.main, b.decal, acc, body); }
  if (S.side) { panel(g, S.side, body); decalDraw(g, S.side, b.decal, acc, body); }
  if (S.ff) panel(g, S.ff, body);
  if (S.fp && cat === 'rendy') { panel(g, S.fp, body); g.fillStyle = '#fffbe0'; for (const yy of [0.62, 0.76]) { g.beginPath(); g.ellipse(0.6, yy, 0.035, 0.045, 0, 0, TAU); g.fill(); } g.fillStyle = acc; g.fillRect(0.53, 0.68, 0.11, 0.015); }
  else if (S.fp) { panel(g, S.fp, body); if (cat === 'enduro' || cat === 'smoto') { g.fillStyle = '#fffbe0'; g.beginPath(); g.ellipse((S.fp[0] + S.fp[4]) / 2 + 0.03, (S.fp[1] + S.fp[5]) / 2, 0.035, 0.07, 0, 0, TAU); g.fill(); } else { g.fillStyle = '#fff'; poly(g, [S.fp[0] + 0.04, S.fp[1] + 0.06, S.fp[2] - 0.02, S.fp[3] + 0.06, S.fp[4] - 0.02, S.fp[5] - 0.08, S.fp[6] + 0.04, S.fp[7] - 0.08]); g.fill(); } }
  if (cat === 'moped') { g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(0.58, 0.56, 0.07, 0, TAU); g.fill(); g.strokeStyle = '#999'; g.lineWidth = 0.02; g.stroke(); }
  if (cat === 'utility') { g.strokeStyle = '#555'; g.lineWidth = 0.02; g.strokeRect(0.42, 0.42, 0.34, 0.12); g.fillStyle = '#fffbe0'; g.fillRect(0.56, 0.3, 0.06, 0.1); }
  if (X.rocket) { for (const yy of [0.02, 0.16]) { const rg = g.createLinearGradient(0, yy + 0.05, 0, yy - 0.05); rg.addColorStop(0, '#e6e9ed'); rg.addColorStop(1, '#5d636b'); g.fillStyle = rg; g.fillRect(-0.98, yy - 0.045, 0.42, 0.09); g.fillStyle = acc; g.fillRect(-0.62, yy - 0.05, 0.06, 0.1); g.fillStyle = '#333'; g.fillRect(-1.02, yy - 0.035, 0.05, 0.07);
      if (o.turbo) { const fl = 0.35 + 0.15 * Math.sin(t * 40 + yy * 50), pl = b.booster === 'plasma'; g.fillStyle = pl ? 'rgba(90,180,255,.85)' : 'rgba(255,150,40,.9)'; g.beginPath(); g.moveTo(-1.02, yy + 0.04); g.lineTo(-1.02 - fl, yy); g.lineTo(-1.02, yy - 0.04); g.fill(); g.fillStyle = pl ? '#e8f6ff' : '#fff2b0'; g.beginPath(); g.moveTo(-1.02, yy + 0.02); g.lineTo(-1.02 - fl * 0.5, yy); g.lineTo(-1.02, yy - 0.02); g.fill(); } } }
  // jok
  const sg = g.createLinearGradient(0, 0.5, 0, 0.2); sg.addColorStop(0, shade(P.seat, 1.6)); sg.addColorStop(1, P.seat); g.fillStyle = sg; poly(g, S.seat); g.fill();
  if (X.wings) { g.fillStyle = acc; poly(g, [-0.35, 0.36, -0.85, 0.72, -0.95, 0.66, -0.55, 0.36]); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; poly(g, [-0.38, 0.37, -0.8, 0.66, -0.84, 0.64, -0.5, 0.37]); g.fill(); }
  // lampu belakang
  const tl = cat === 'mx' || cat === 'enduro' ? [-1.08, 0.5] : cat === 'sport' ? [-1.0, 0.5] : cat === 'scooter' ? [-1.0, 0.24] : cat === 'moped' ? [-0.9, 0.24] : [-1.02, 0.4];
  if (cat !== 'mx') { g.fillStyle = o.brake ? '#ff2a2a' : '#a01818'; g.fillRect(tl[0] - 0.03, tl[1] - 0.025, 0.06, 0.05); if (o.night) { g.fillStyle = o.brake ? 'rgba(255,40,40,.45)' : 'rgba(255,40,40,.2)'; g.beginPath(); g.arc(tl[0], tl[1], o.brake ? 0.35 : 0.2, 0, TAU); g.fill(); } }
  // papan nomor
  if (X.plate && cat !== 'rendy' && (S.side || S.main)) {
    const sp = S.side || S.main, cx = (sp[0] + sp[2] + sp[4] + sp[6]) / 4, cy = (sp[1] + sp[3] + sp[5] + sp[7]) / 4;
    g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.ellipse(cx, cy, 0.13, 0.085, 0, 0, TAU); g.fill();
    g.save(); g.translate(cx, cy); g.scale(1, -1); g.fillStyle = '#111'; g.font = '900 0.13px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(b.number || 7), 0, 0.005); g.restore();
  }
  if (cat === 'rendy') {
    // strip LED berdenyut, emblem & tulisan RENDY MOTO
    g.save(); g.globalCompositeOperation = 'lighter'; const pl = 0.55 + 0.45 * Math.sin(t * 4);
    g.strokeStyle = rgba(acc, 0.35 + 0.4 * pl); g.lineWidth = 0.03; g.beginPath(); g.moveTo(S.main[0], S.main[1]); g.lineTo(S.main[2], S.main[3]); g.lineTo(S.main[4], S.main[5]); g.stroke();
    g.beginPath(); g.moveTo(S.rf[0], S.rf[1]); g.lineTo(S.rf[2], S.rf[3]); g.stroke(); g.restore();
    const sp = S.side, cx = (sp[0] + sp[2] + sp[4] + sp[6]) / 4, cy = (sp[1] + sp[3] + sp[5] + sp[7]) / 4;
    g.save(); g.translate(cx, cy + 0.02); g.scale(1, -1); g.fillStyle = acc; g.font = 'italic 900 0.085px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RENDY MOTO', 0, 0); g.restore();
    const ex = 0.24, ey = 0.26; g.fillStyle = '#0b0b0d'; g.beginPath(); g.arc(ex, ey, 0.065, 0, TAU); g.fill(); g.strokeStyle = acc; g.lineWidth = 0.015; g.stroke();
    g.save(); g.translate(ex, ey); g.scale(1, -1); g.fillStyle = acc; g.font = '900 0.07px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RM', 0, 0.004); g.restore();
  }
  // stang & handguard
  line(g, hd, bar, 0.035, '#222'); line(g, [bar[0] - 0.04, bar[1]], [bar[0] + 0.04, bar[1] + 0.01], 0.055, '#111');
  if (X.hguard) { g.fillStyle = acc; poly(g, [bar[0] - 0.02, bar[1] + 0.04, bar[0] + 0.12, bar[1] + 0.06, bar[0] + 0.14, bar[1] - 0.04, bar[0] + 0.03, bar[1] - 0.05]); g.fill(); }
  if (X.lightbar) { const lx = (S.fp ? S.fp[2] : 0.6) + 0.02, ly = S.fp ? (S.fp[3] + S.fp[5]) / 2 : 0.5; g.fillStyle = '#222'; g.fillRect(lx - 0.02, ly - 0.12, 0.05, 0.24); g.fillStyle = '#f4ffff'; for (let i = 0; i < 4; i++) g.fillRect(lx - 0.005, ly - 0.1 + i * 0.055, 0.03, 0.035); }
}
function drawScrapeBar(g, heat) {
  const tip = C.GEO.scrape;
  line(g, [-0.7, 0.26], [tip[0] + 0.08, tip[1] + 0.05], 0.05, '#5d636b'); line(g, [-0.7, 0.26], [tip[0] + 0.08, tip[1] + 0.05], 0.022, '#c9ced4');
  line(g, [-0.45, -0.12], [tip[0] + 0.08, tip[1] + 0.02], 0.045, '#5d636b'); line(g, [-0.45, -0.12], [tip[0] + 0.08, tip[1] + 0.02], 0.02, '#aeb4bb');
  line(g, [-0.95, 0.04], [-0.95, 0.18], 0.025, '#5d636b');
  const hr = Math.round(110 + 145 * heat), hg = Math.round(116 + 60 * heat - 40 * heat * heat), hb = Math.round(124 * (1 - heat));
  g.fillStyle = `rgb(${hr},${hg},${hb})`; poly(g, [tip[0] - 0.05, tip[1] - 0.03, tip[0] + 0.2, tip[1] - 0.03, tip[0] + 0.22, tip[1] + 0.05, tip[0] - 0.02, tip[1] + 0.07]); g.fill();
  if (heat > 0.05) { g.fillStyle = `rgba(255,${140 + 80 * heat | 0},40,${0.5 * heat})`; g.beginPath(); g.arc(tip[0] + 0.05, tip[1], 0.1 + 0.2 * heat, 0, TAU); g.fill(); }
}

/* ---- pembalap ---- */
const BASES = {
  stand: { ft: [0.02, -0.1], kn: [0.22, 0.3], hp: [-0.16, 0.56], sh: [0.1, 0.98], el: [0.3, 0.82], ha: [0.37, 0.62], hd: [0.2, 1.17] },
  sit: { ft: [0.14, -0.1], kn: [0.26, 0.36], hp: [-0.3, 0.5], sh: [-0.14, 1.02], el: [0.08, 0.84], ha: [0.3, 0.74], hd: [-0.04, 1.22] },
  tuck: { ft: [-0.18, -0.04], kn: [0.04, 0.3], hp: [-0.36, 0.5], sh: [0.14, 0.84], el: [0.3, 0.64], ha: [0.45, 0.53], hd: [0.32, 0.97] }
};
const BACK = { kn: [-0.06, 0], hp: [-0.16, -0.02], sh: [-0.26, -0.06], el: [-0.12, 0], hd: [-0.28, -0.06] };
const FWD = { kn: [0.05, 0], hp: [0.1, 0.03], sh: [0.16, -0.04], el: [0.08, -0.04], hd: [0.17, -0.05] };
// sendi pembalap tiap gaya (koordinat motor, meter): ft kaki, kn lutut, hp pinggul, sh bahu, el siku, ha tangan, hd kepala
const POSEJ = {
  superman: { ft: [-1.05, 1.05], kn: [-0.7, 0.98], hp: [-0.35, 0.92], sh: [0.1, 0.95], el: [0.28, 0.8], ha: [0.37, 0.62], hd: [0.28, 1.1] },
  heelclicker: { ft: [0.62, 1.0], kn: [0.32, 0.95], hp: [-0.12, 0.6], sh: [-0.02, 1.05], el: [0.2, 0.84], ha: [0.37, 0.62], hd: [0.06, 1.26] },
  nacnac: { ft: [-0.85, 0.95], kn: [-0.45, 0.8], hp: [-0.1, 0.62], sh: [0.15, 1.02], el: [0.3, 0.84], ha: [0.37, 0.62], hd: [0.26, 1.2] },
  cliffhanger: { ft: [0.36, 0.64], kn: [0.28, 0.98], hp: [0.15, 1.35], sh: [0.08, 1.85], el: [-0.12, 2.02], ha: [-0.3, 2.15], hd: [0.13, 2.04] },
  nohander: { ft: [0.02, -0.1], kn: [0.2, 0.32], hp: [-0.16, 0.6], sh: [0.05, 1.05], el: [-0.15, 1.25], ha: [-0.35, 1.42], hd: [0.13, 1.25] },
  cancan: { ft: [0.72, 0.5], kn: [0.38, 0.62], hp: [-0.14, 0.6], sh: [0.1, 1.02], el: [0.3, 0.84], ha: [0.37, 0.62], hd: [0.22, 1.2] },
  seatgrab: { ft: [-1.1, 1.15], kn: [-0.75, 1.05], hp: [-0.4, 0.98], sh: [0.05, 0.92], el: [-0.15, 0.62], ha: [-0.4, 0.42], hd: [0.25, 1.02] },
  lazyboy: { ft: [0.42, 0.58], kn: [0.18, 0.62], hp: [-0.32, 0.5], sh: [-0.85, 0.72], el: [-1.05, 0.98], ha: [-1.12, 1.28], hd: [-1.02, 0.88] },
  kod: { ft: [0.08, 2.75], kn: [0.14, 2.28], hp: [0.2, 1.8], sh: [0.3, 1.15], el: [0.36, 0.9], ha: [0.37, 0.62], hd: [0.45, 1.22] },
  hart: { ft: [0.0, 2.1], kn: [-0.05, 1.6], hp: [-0.1, 1.1], sh: [0.15, 0.95], el: [0.28, 0.8], ha: [0.37, 0.62], hd: [0.32, 1.08] },
  tsunami: { ft: [1.3, 1.95], kn: [0.92, 1.82], hp: [0.52, 1.5], sh: [0.36, 1.02], el: [0.37, 0.82], ha: [0.37, 0.62], hd: [0.56, 0.95] },
  indian: { ft: [-0.95, 1.38], kn: [-0.62, 1.16], hp: [-0.3, 0.95], sh: [0.12, 0.95], el: [0.28, 0.8], ha: [0.37, 0.62], hd: [0.3, 1.1] },
  rocksolid: { ft: [-1.15, 1.32], kn: [-0.72, 1.32], hp: [-0.3, 1.25], sh: [0.15, 1.08], el: [0.3, 0.86], ha: [0.37, 0.62], hd: [0.36, 1.2] },
  barhop: { ft: [0.78, 0.78], kn: [0.56, 1.02], hp: [0.1, 0.96], sh: [0.04, 1.28], el: [0.26, 1.0], ha: [0.37, 0.62], hd: [0.16, 1.45] },
  deadbody: { ft: [-1.1, 0.98], kn: [-0.75, 1.02], hp: [-0.36, 0.98], sh: [0.1, 1.02], el: [0.3, 0.82], ha: [0.37, 0.62], hd: [0.32, 1.06] },
  seatstand: { ft: [-0.26, 0.42], kn: [-0.18, 0.86], hp: [-0.14, 1.3], sh: [0.05, 1.82], el: [0.25, 1.25], ha: [0.37, 0.62], hd: [0.12, 2.0] },
  highchair: { ft: [0.62, 0.74], kn: [0.34, 0.72], hp: [-0.26, 0.46], sh: [-0.24, 1.04], el: [0.04, 0.84], ha: [0.37, 0.62], hd: [-0.14, 1.24] },
  nohandride: { ft: [0.02, -0.1], kn: [0.2, 0.32], hp: [-0.16, 0.6], sh: [0.05, 1.05], el: [-0.15, 1.25], ha: [-0.35, 1.42], hd: [0.13, 1.25] },
  surfing: { ft: [-0.45, 0.42], kn: [-0.36, 0.9], hp: [-0.3, 1.3], sh: [-0.2, 1.8], el: [-0.5, 1.9], ha: [-0.78, 2.0], hd: [-0.14, 2.0] },
  cancanride: { ft: [0.72, 0.5], kn: [0.38, 0.62], hp: [-0.14, 0.6], sh: [0.1, 1.02], el: [0.3, 0.84], ha: [0.37, 0.62], hd: [0.22, 1.2] },
  coaster: { ft: [0.02, -0.06], kn: [-0.18, 0.5], hp: [-0.72, 0.5], sh: [-0.6, 1.04], el: [-0.1, 0.86], ha: [0.37, 0.62], hd: [-0.5, 1.24] }
};
const TUMBLE = { ft: [-0.5, -0.35], kn: [-0.1, -0.25], hp: [-0.25, 0.05], sh: [0.15, 0.3], el: [0.35, 0.1], ha: [0.55, 0.2], hd: [0.32, 0.45] };
function baseFor(cat) { return cat === 'scooter' || cat === 'moped' || cat === 'utility' ? 'sit' : cat === 'sport' ? 'tuck' : 'stand'; }
function riderJoints(b, cat) {
  const J = {}, base = BASES[baseFor(cat)], lb = Math.max(0, -(b.lean || 0)), lf = Math.max(0, b.lean || 0), pa = b.poseAnim || 0, tr = C.TRICKS[b.lastPose || 0], P = POSEJ[tr ? tr.id : 'superman'] || POSEJ.superman;
  const bar = BAR[cat] || BAR.light, dh = [bar[0] - 0.37, bar[1] - 0.62];
  for (const k in base) {
    let x = base[k][0], y = base[k][1];
    if (k === 'ha' && baseFor(cat) === 'stand') { x += dh[0]; y += dh[1]; }
    if ((k === 'el' || k === 'sh' || k === 'hd') && baseFor(cat) === 'stand') { y += dh[1] * (k === 'el' ? 0.7 : 0.4); }
    if (BACK[k]) { x += BACK[k][0] * lb + FWD[k][0] * lf; y += BACK[k][1] * lb + FWD[k][1] * lf; }
    if (pa > 0) { x += (P[k][0] - x) * pa; y += (P[k][1] - y) * pa; }
    J[k] = [x, y];
  }
  return J;
}
function limb(g, a, m, c, w, col) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(m[0], m[1]); g.lineTo(c[0], c[1]); g.stroke(); }
function drawRider(g, b, spec, joints) {
  const cat = spec.cat || 'light', P = spec.build.paint, J = joints || riderJoints(b, cat);
  const jer = P.jersey, pants = P.pants, helm = P.helmet, acc = P.accent;
  g.lineCap = 'round'; g.lineJoin = 'round';
  limb(g, J.hp, [J.kn[0] - 0.05, J.kn[1]], [J.ft[0] - 0.06, J.ft[1]], 0.13, shade(pants, 0.6));
  limb(g, J.sh, [J.el[0] - 0.04, J.el[1]], [J.ha[0] - 0.03, J.ha[1]], 0.1, shade(jer, 0.55));
  // badan
  const tg = g.createLinearGradient(J.hp[0], J.hp[1], J.sh[0] + 0.1, J.sh[1]); tg.addColorStop(0, shade(jer, 0.8)); tg.addColorStop(1, shade(jer, 1.15));
  g.strokeStyle = tg; g.lineWidth = 0.25; g.beginPath(); g.moveTo(J.hp[0], J.hp[1]); g.lineTo(J.sh[0], J.sh[1]); g.stroke();
  g.strokeStyle = acc; g.lineWidth = 0.05; g.beginPath(); g.moveTo(J.hp[0] + (J.sh[0] - J.hp[0]) * 0.3, J.hp[1] + (J.sh[1] - J.hp[1]) * 0.3); g.lineTo(J.hp[0] + (J.sh[0] - J.hp[0]) * 0.75, J.hp[1] + (J.sh[1] - J.hp[1]) * 0.75); g.stroke();
  // kaki
  limb(g, J.hp, J.kn, J.ft, 0.15, pants);
  g.strokeStyle = '#f2f2f2'; g.lineWidth = 0.16; g.beginPath(); const dx = J.ft[0] - J.kn[0], dy = J.ft[1] - J.kn[1]; g.moveTo(J.kn[0] + dx * 0.55, J.kn[1] + dy * 0.55); g.lineTo(J.ft[0], J.ft[1]); g.stroke();
  g.strokeStyle = acc; g.lineWidth = 0.05; g.beginPath(); g.moveTo(J.kn[0] + dx * 0.6, J.kn[1] + dy * 0.6); g.lineTo(J.kn[0] + dx * 0.72, J.kn[1] + dy * 0.72); g.stroke();
  limb(g, J.sh, J.el, J.ha, 0.1, jer);
  g.fillStyle = '#111'; g.beginPath(); g.arc(J.ha[0], J.ha[1], 0.05, 0, TAU); g.fill();
  // helm
  const hx = J.hd[0], hy = J.hd[1];
  const hg = g.createRadialGradient(hx - 0.05, hy + 0.06, 0.02, hx, hy, 0.17); hg.addColorStop(0, shade(helm, 1.5)); hg.addColorStop(1, shade(helm, 0.8));
  g.fillStyle = hg; g.beginPath(); g.arc(hx, hy, 0.16, 0, TAU); g.fill();
  g.fillStyle = acc; g.beginPath(); g.arc(hx, hy, 0.16, 1.9, 2.6); g.lineTo(hx, hy); g.fill();
  g.fillStyle = '#1b1b1b'; poly(g, [hx + 0.04, hy + 0.02, hx + 0.17, hy, hx + 0.16, hy - 0.08, hx + 0.03, hy - 0.06]); g.fill();
  g.fillStyle = 'rgba(120,200,255,.35)'; poly(g, [hx + 0.08, hy + 0.0, hx + 0.15, hy - 0.01, hx + 0.145, hy - 0.04, hx + 0.08, hy - 0.03]); g.fill();
  if (baseFor(cat) === 'stand') { g.fillStyle = shade(helm, 0.8); poly(g, [hx + 0.02, hy + 0.12, hx + 0.26, hy + 0.08, hx + 0.24, hy + 0.04, hx + 0.02, hy + 0.06]); g.fill(); }
  g.fillStyle = '#333'; poly(g, [hx + 0.1, hy - 0.08, hx + 0.2, hy - 0.1, hx + 0.16, hy - 0.17, hx + 0.06, hy - 0.14]); g.fill();
}
