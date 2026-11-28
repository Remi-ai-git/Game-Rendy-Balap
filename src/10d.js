/* ---------- landmark kota wisata dunia (siluet realistis & sederhana) ---------- */
function lmFill(c) { ctx.fillStyle = c; }
function landmarkAt(kind, x, base, u, col, i, trk) {
  const night = trk.night, lit = night ? 'rgba(255,214,120,.9)' : 'rgba(255,255,255,.18)', dark = shade(col, 0.72), lite = shade(col, 1.18);
  ctx.save();
  switch (kind) {
    case 'eiffel': {
      const H = 300 * u, W = 62 * u; lmFill(col); ctx.beginPath(); ctx.moveTo(x - W, base); ctx.quadraticCurveTo(x - W * 0.42, base - H * 0.35, x - W * 0.12, base - H * 0.72); ctx.lineTo(x - 3 * u, base - H); ctx.lineTo(x + 3 * u, base - H); ctx.lineTo(x + W * 0.12, base - H * 0.72); ctx.quadraticCurveTo(x + W * 0.42, base - H * 0.35, x + W, base); ctx.lineTo(x + W * 0.58, base); ctx.quadraticCurveTo(x, base - H * 0.22, x - W * 0.58, base); ctx.closePath(); ctx.fill();
      lmFill(dark); ctx.fillRect(x - W * 0.64, base - H * 0.3, W * 1.28, 6 * u); ctx.fillRect(x - W * 0.3, base - H * 0.58, W * 0.6, 5 * u); ctx.fillRect(x - 5 * u, base - H * 0.9, 10 * u, 4 * u); ctx.fillRect(x - 1 * u, base - H - 16 * u, 2 * u, 16 * u);
      ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1 * u; for (let k = 1; k < 9; k++) { const y = base - H * k / 10, hw = W * (1 - k / 10) * 0.8; ctx.beginPath(); ctx.moveTo(x - hw, y); ctx.lineTo(x + hw * 0.4, y - H * 0.05); ctx.moveTo(x + hw, y); ctx.lineTo(x - hw * 0.4, y - H * 0.05); ctx.stroke(); }
      if (night) { for (let k = 0; k < 40; k++) if (C.hash(k, Math.floor(T0 * 6)) < 0.5) { const yy = base - C.hash(k, 3) * H * 0.95, hw = W * (1 - (base - yy) / H) * 0.9; lmFill('#fff6c8'); ctx.fillRect(x + (C.hash(k, 4) - 0.5) * 2 * hw, yy, 2 * u, 2 * u); } const bg = ctx.createRadialGradient(x, base - H, 0, x, base - H, 60 * u); bg.addColorStop(0, 'rgba(255,230,150,.6)'); bg.addColorStop(1, 'rgba(255,230,150,0)'); lmFill(bg); circ(x, base - H, 60 * u); ctx.fill(); }
      break; }
    case 'bigben': {
      lmFill(col); ctx.fillRect(x + 30 * u, base - 70 * u, 230 * u, 70 * u); for (let k = 0; k < 12; k++) { ctx.fillRect(x + 34 * u + k * 19 * u, base - 84 * u, 4 * u, 14 * u); ctx.beginPath(); ctx.moveTo(x + 33 * u + k * 19 * u, base - 84 * u); ctx.lineTo(x + 36 * u + k * 19 * u, base - 92 * u); ctx.lineTo(x + 39 * u + k * 19 * u, base - 84 * u); ctx.fill(); }
      lmFill(dark); for (let k = 0; k < 20; k++) ctx.fillRect(x + 38 * u + k * 11 * u, base - 58 * u, 4 * u, 40 * u);
      lmFill(col); ctx.fillRect(x - 14 * u, base - 230 * u, 28 * u, 230 * u); lmFill(lite); ctx.fillRect(x - 16 * u, base - 250 * u, 32 * u, 22 * u);
      lmFill('#f8f4e0'); circ(x, base - 239 * u, 9 * u); ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 1.3 * u; ctx.beginPath(); ctx.moveTo(x, base - 239 * u); ctx.lineTo(x + 5 * u, base - 241 * u); ctx.moveTo(x, base - 239 * u); ctx.lineTo(x, base - 246 * u); ctx.stroke();
      lmFill(dark); ctx.fillRect(x - 13 * u, base - 272 * u, 26 * u, 22 * u); lmFill('#3d4a52'); ctx.beginPath(); ctx.moveTo(x - 15 * u, base - 272 * u); ctx.lineTo(x, base - 320 * u); ctx.lineTo(x + 15 * u, base - 272 * u); ctx.fill(); ctx.fillRect(x - 0.8 * u, base - 332 * u, 1.6 * u, 14 * u);
      if (night) { const g = ctx.createRadialGradient(x, base - 239 * u, 0, x, base - 239 * u, 30 * u); g.addColorStop(0, 'rgba(255,240,180,.7)'); g.addColorStop(1, 'rgba(255,240,180,0)'); lmFill(g); circ(x, base - 239 * u, 30 * u); ctx.fill(); }
      break; }
    case 'londoneye': {
      const cy = base - 130 * u, R = 112 * u, a0 = T0 * 0.08; ctx.strokeStyle = '#d8dde2'; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(x - 40 * u, base); ctx.lineTo(x, cy); ctx.lineTo(x - 10 * u, base); ctx.stroke();
      ctx.lineWidth = 2.4 * u; circ(x, cy, R); ctx.stroke(); ctx.lineWidth = 0.8 * u; ctx.strokeStyle = 'rgba(230,235,240,.7)';
      for (let k = 0; k < 32; k++) { const a = a0 + k * TAU / 32; ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke(); lmFill(night ? '#7fd6ff' : '#e8eef4'); ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * R, cy + Math.sin(a) * R + 3 * u, 4 * u, 2.6 * u, 0, 0, TAU); ctx.fill(); }
      break; }
    case 'liberty': {
      lmFill('#8a8472'); ctx.beginPath(); ctx.moveTo(x - 60 * u, base); ctx.lineTo(x - 50 * u, base - 22 * u); ctx.lineTo(x + 50 * u, base - 22 * u); ctx.lineTo(x + 60 * u, base); ctx.fill();
      lmFill('#b8ad94'); ctx.fillRect(x - 22 * u, base - 92 * u, 44 * u, 70 * u); lmFill('#a49a82'); ctx.fillRect(x - 26 * u, base - 96 * u, 52 * u, 6 * u);
      lmFill(col); ctx.beginPath(); ctx.moveTo(x - 14 * u, base - 96 * u); ctx.lineTo(x - 9 * u, base - 170 * u); ctx.lineTo(x + 9 * u, base - 172 * u); ctx.lineTo(x + 15 * u, base - 96 * u); ctx.fill();
      circ(x, base - 180 * u, 7 * u); ctx.fill(); for (let k = -3; k <= 3; k++) { const a = -Math.PI / 2 + k * 0.32; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 6 * u, base - 182 * u + Math.sin(a) * 6 * u); ctx.lineTo(x + Math.cos(a) * 15 * u, base - 182 * u + Math.sin(a) * 15 * u); ctx.lineWidth = 2 * u; ctx.strokeStyle = col; ctx.stroke(); }
      ctx.lineWidth = 5 * u; ctx.beginPath(); ctx.moveTo(x + 6 * u, base - 165 * u); ctx.lineTo(x + 12 * u, base - 222 * u); ctx.stroke(); lmFill(dark); ctx.fillRect(x - 14 * u, base - 150 * u, 9 * u, 14 * u);
      lmFill('#ffcf4a'); ctx.beginPath(); ctx.moveTo(x + 7 * u, base - 224 * u); ctx.quadraticCurveTo(x + 12 * u, base - 245 * u, x + 13 * u + Math.sin(T0 * 7) * 2 * u, base - 246 * u); ctx.quadraticCurveTo(x + 18 * u, base - 234 * u, x + 17 * u, base - 224 * u); ctx.fill();
      break; }
    case 'colosseum': {
      const W = 300 * u, H = 110 * u; lmFill(col); ctx.beginPath(); ctx.moveTo(x - W / 2, base); ctx.lineTo(x - W / 2, base - H); ctx.lineTo(x + W * 0.1, base - H); ctx.lineTo(x + W * 0.2, base - H * 0.72); ctx.lineTo(x + W * 0.35, base - H * 0.62); ctx.lineTo(x + W / 2, base - H * 0.4); ctx.lineTo(x + W / 2, base); ctx.fill();
      lmFill(dark); for (let r = 0; r < 3; r++) for (let k = 0; k < 16; k++) { const ax = x - W / 2 + 10 * u + k * 18 * u, ay = base - 12 * u - r * 30 * u; if (ax > x + W * 0.1 + (r === 2 ? -5 : r === 1 ? 50 : 120) * u) continue; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax, ay - 14 * u); ctx.arc(ax + 5 * u, ay - 14 * u, 5 * u, Math.PI, 0); ctx.lineTo(ax + 10 * u, ay); ctx.fill(); }
      lmFill(lite); ctx.fillRect(x - W / 2, base - H, W * 0.6, 4 * u); for (let r = 1; r < 4; r++) ctx.fillRect(x - W / 2, base - r * 30 * u + 2 * u, W * 0.7, 2 * u);
      break; }
    case 'opera': {
      lmFill('#b8a88c'); ctx.fillRect(x - 40 * u, base - 16 * u, 260 * u, 16 * u);
      const shells = [[0, 95, 50], [55, 110, 55], [115, 80, 45], [160, 60, 35]];
      shells.forEach((s0, k) => { const sx = x + s0[0] * u, sh = s0[1] * u, sw = s0[2] * u; const g = ctx.createLinearGradient(sx, base - sh, sx + sw, base); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d8d2c4'); lmFill(g); ctx.beginPath(); ctx.moveTo(sx, base - 16 * u); ctx.quadraticCurveTo(sx + sw * 0.1, base - sh, sx + sw * 0.9, base - sh - 6 * u); ctx.quadraticCurveTo(sx + sw * 0.6, base - sh * 0.4, sx + sw, base - 16 * u); ctx.fill(); ctx.strokeStyle = 'rgba(160,150,130,.5)'; ctx.lineWidth = 0.8 * u; for (let q = 1; q < 5; q++) { ctx.beginPath(); ctx.moveTo(sx + sw * q / 5, base - 16 * u); ctx.quadraticCurveTo(sx + sw * 0.4, base - sh * 0.7, sx + sw * 0.9, base - sh - 4 * u); ctx.stroke(); } });
      break; }
    case 'harbourbridge': {
      const L = 420 * u, top = base - 120 * u; ctx.strokeStyle = '#5a6168'; ctx.lineWidth = 6 * u; ctx.beginPath(); ctx.moveTo(x, base - 40 * u); ctx.quadraticCurveTo(x + L / 2, top - 70 * u, x + L, base - 40 * u); ctx.stroke(); ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(x + 10 * u, base - 48 * u); ctx.quadraticCurveTo(x + L / 2, top - 30 * u, x + L - 10 * u, base - 48 * u); ctx.stroke();
      ctx.lineWidth = 1 * u; for (let k = 1; k < 16; k++) { const t = k / 16, xx = x + L * t, yy = base - 40 * u - (1 - (2 * t - 1) ** 2) * (L * 0.24); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, base - 38 * u); ctx.stroke(); }
      lmFill('#5a6168'); ctx.fillRect(x - 10 * u, base - 40 * u, L + 20 * u, 5 * u); lmFill('#c8bca0'); ctx.fillRect(x - 24 * u, base - 82 * u, 22 * u, 82 * u); ctx.fillRect(x + L + 2 * u, base - 82 * u, 22 * u, 82 * u);
      break; }
    case 'christ': {
      lmFill('#4a6b44'); ctx.beginPath(); ctx.moveTo(x - 160 * u, base); ctx.quadraticCurveTo(x - 40 * u, base - 140 * u, x - 6 * u, base - 196 * u); ctx.lineTo(x + 8 * u, base - 196 * u); ctx.quadraticCurveTo(x + 60 * u, base - 120 * u, x + 170 * u, base); ctx.fill();
      lmFill(col); ctx.fillRect(x - 5 * u, base - 210 * u, 12 * u, 14 * u); ctx.beginPath(); ctx.moveTo(x - 4 * u, base - 210 * u); ctx.lineTo(x - 5 * u, base - 252 * u); ctx.lineTo(x + 7 * u, base - 252 * u); ctx.lineTo(x + 6 * u, base - 210 * u); ctx.fill();
      ctx.fillRect(x - 28 * u, base - 250 * u, 58 * u, 5 * u); circ(x + 1 * u, base - 258 * u, 4.5 * u); ctx.fill();
      break; }
    case 'sugarloaf': {
      lmFill('#55704a'); ctx.beginPath(); ctx.moveTo(x - 60 * u, base); ctx.bezierCurveTo(x - 50 * u, base - 170 * u, x + 40 * u, base - 180 * u, x + 70 * u, base); ctx.fill(); lmFill('rgba(255,255,255,.08)'); ctx.beginPath(); ctx.ellipse(x - 10 * u, base - 110 * u, 20 * u, 50 * u, 0.2, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#333'; ctx.lineWidth = 0.8 * u; ctx.beginPath(); ctx.moveTo(x, base - 150 * u); ctx.lineTo(x - 260 * u, base - 60 * u); ctx.stroke(); const p = (T0 * 0.05) % 1; lmFill('#e8e8e8'); ctx.fillRect(x - p * 260 * u - 4 * u, base - 150 * u + p * 90 * u, 8 * u, 7 * u);
      break; }
    case 'mosque': {
      lmFill(col); ctx.fillRect(x - 70 * u, base - 60 * u, 140 * u, 60 * u); ctx.beginPath(); ctx.arc(x, base - 60 * u, 52 * u, Math.PI, 0); ctx.fill(); lmFill(lite); ctx.fillRect(x - 54 * u, base - 66 * u, 108 * u, 6 * u);
      lmFill('#8a9098'); ctx.beginPath(); ctx.arc(x, base - 66 * u, 48 * u, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(x - 60 * u, base - 50 * u, 24 * u, Math.PI, 0); ctx.arc(x + 60 * u, base - 50 * u, 24 * u, Math.PI, 0); ctx.fill(); lmFill('#c8a040'); ctx.fillRect(x - 1 * u, base - 128 * u, 2 * u, 14 * u);
      for (const mx of [-100, -84, 84, 100]) { lmFill(col); ctx.fillRect(x + mx * u - 3 * u, base - 170 * u, 6 * u, 170 * u); ctx.fillRect(x + mx * u - 5 * u, base - 120 * u, 10 * u, 3 * u); ctx.fillRect(x + mx * u - 5 * u, base - 150 * u, 10 * u, 3 * u); lmFill('#8a9098'); ctx.beginPath(); ctx.moveTo(x + mx * u - 3.5 * u, base - 170 * u); ctx.lineTo(x + mx * u, base - 196 * u); ctx.lineTo(x + mx * u + 3.5 * u, base - 170 * u); ctx.fill(); }
      lmFill(dark); for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(x - 60 * u + k * 15 * u, base - 30 * u, 4 * u, Math.PI, 0); ctx.lineTo(x - 56 * u + k * 15 * u, base - 16 * u); ctx.lineTo(x - 64 * u + k * 15 * u, base - 16 * u); ctx.fill(); }
      break; }
    case 'tajmahal': {
      lmFill(shade(col, 0.92)); ctx.fillRect(x - 140 * u, base - 18 * u, 280 * u, 18 * u);
      lmFill(col); ctx.fillRect(x - 62 * u, base - 92 * u, 124 * u, 74 * u); lmFill(shade(col, 0.85)); ctx.beginPath(); ctx.moveTo(x - 18 * u, base - 18 * u); ctx.lineTo(x - 18 * u, base - 66 * u); ctx.quadraticCurveTo(x, base - 84 * u, x + 18 * u, base - 66 * u); ctx.lineTo(x + 18 * u, base - 18 * u); ctx.fill();
      lmFill(col); ctx.fillRect(x - 26 * u, base - 106 * u, 52 * u, 14 * u); ctx.beginPath(); ctx.moveTo(x - 30 * u, base - 106 * u); ctx.bezierCurveTo(x - 46 * u, base - 150 * u, x - 8 * u, base - 168 * u, x, base - 182 * u); ctx.bezierCurveTo(x + 8 * u, base - 168 * u, x + 46 * u, base - 150 * u, x + 30 * u, base - 106 * u); ctx.fill(); lmFill('#c8a040'); ctx.fillRect(x - 1 * u, base - 196 * u, 2 * u, 14 * u);
      for (const cx of [-46, 46]) { lmFill(col); ctx.beginPath(); ctx.arc(x + cx * u, base - 92 * u, 11 * u, Math.PI, 0); ctx.fill(); }
      for (const mx of [-130, 130]) { lmFill(col); ctx.fillRect(x + mx * u - 4 * u, base - 140 * u, 8 * u, 122 * u); ctx.beginPath(); ctx.arc(x + mx * u, base - 140 * u, 6 * u, Math.PI, 0); ctx.fill(); lmFill(shade(col, 0.85)); for (const yy of [-60, -95, -125]) ctx.fillRect(x + mx * u - 6 * u, base + yy * u, 12 * u, 2.5 * u); }
      break; }
    case 'greatwall': {
      const pts = []; for (let k = -10; k <= 60; k++) { const xx = x - 300 * u + k * 12 * u, yy = base - 40 * u - Math.abs(Math.sin(k * 0.18 + i)) * 90 * u - Math.sin(k * 0.07) * 30 * u; pts.push([xx, yy]); }
      lmFill('#5f8a4a'); ctx.beginPath(); ctx.moveTo(pts[0][0], base); pts.forEach(p => ctx.lineTo(p[0], p[1] + 8 * u)); ctx.lineTo(pts[pts.length - 1][0], base); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 7 * u; ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
      lmFill(col); pts.forEach((p, k) => { if (k % 2 === 0) ctx.fillRect(p[0] - 1.5 * u, p[1] - 7 * u, 3 * u, 3 * u); if (k % 14 === 4) { ctx.fillRect(p[0] - 9 * u, p[1] - 22 * u, 18 * u, 22 * u); lmFill(dark); ctx.fillRect(p[0] - 3 * u, p[1] - 16 * u, 6 * u, 7 * u); lmFill(col); } });
      break; }
    case 'mbs': {
      for (let k = 0; k < 3; k++) { const tx = x + k * 50 * u; lmFill(k === 1 ? col : shade(col, 0.9)); ctx.beginPath(); ctx.moveTo(tx - 16 * u, base); ctx.lineTo(tx - 12 * u, base - 190 * u); ctx.lineTo(tx + 14 * u, base - 190 * u); ctx.lineTo(tx + 18 * u, base); ctx.fill(); lmFill(night ? 'rgba(255,214,120,.5)' : 'rgba(120,160,190,.35)'); for (let r = 0; r < 18; r++) ctx.fillRect(tx - 12 * u, base - 10 * u - r * 10 * u, 24 * u, 2 * u); }
      lmFill('#e8ecef'); ctx.beginPath(); ctx.moveTo(x - 24 * u, base - 194 * u); ctx.lineTo(x + 150 * u, base - 196 * u); ctx.quadraticCurveTo(x + 156 * u, base - 204 * u, x + 140 * u, base - 206 * u); ctx.lineTo(x - 20 * u, base - 204 * u); ctx.fill(); lmFill('#3f8a3a'); ctx.fillRect(x - 10 * u, base - 210 * u, 130 * u, 4 * u);
      const mx = x + 220 * u; lmFill('#f2f2ee'); ctx.fillRect(mx - 8 * u, base - 30 * u, 16 * u, 30 * u); ctx.beginPath(); ctx.ellipse(mx, base - 44 * u, 10 * u, 16 * u, 0, 0, TAU); ctx.fill(); circ(mx + 4 * u, base - 62 * u, 8 * u); ctx.fill();
      ctx.strokeStyle = 'rgba(170,220,255,.8)'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(mx + 11 * u, base - 60 * u); ctx.quadraticCurveTo(mx + 40 * u, base - 70 * u, mx + 55 * u, base); ctx.stroke();
      break; }
    case 'petronas': {
      for (const tx of [x, x + 80 * u]) { let y = base, w = 30 * u; const segs = [110, 60, 40, 30, 20]; lmFill(col); segs.forEach((h, k) => { ctx.fillRect(tx - w / 2, y - h * u, w, h * u); y -= h * u; w *= 0.84; }); ctx.fillRect(tx - 1 * u, y - 40 * u, 2 * u, 40 * u); lmFill('rgba(255,255,255,.25)'); ctx.fillRect(tx - 2 * u, base - 260 * u, 3 * u, 255 * u); if (night) { lmFill('rgba(255,240,200,.55)'); for (let r = 0; r < 26; r++) ctx.fillRect(tx - 10 * u, base - 8 * u - r * 9.5 * u, 20 * u, 1.6 * u); } }
      lmFill(dark); ctx.fillRect(x + 12 * u, base - 130 * u, 56 * u, 5 * u); ctx.beginPath(); ctx.moveTo(x + 30 * u, base - 125 * u); ctx.lineTo(x + 40 * u, base - 100 * u); ctx.lineTo(x + 50 * u, base - 125 * u); ctx.strokeStyle = dark; ctx.lineWidth = 1.5 * u; ctx.stroke();
      break; }
    case 'watarun': {
      const prang = (px, H, W) => { lmFill(col); ctx.beginPath(); ctx.moveTo(px - W, base); for (let k = 0; k <= 8; k++) { const y = base - H * k / 8, w = W * (1 - k / 9) * (k % 2 ? 0.92 : 1); ctx.lineTo(px - w, y); } ctx.lineTo(px, base - H - 18 * u); for (let k = 8; k >= 0; k--) { const y = base - H * k / 8, w = W * (1 - k / 9) * (k % 2 ? 0.92 : 1); ctx.lineTo(px + w, y); } ctx.fill(); lmFill('rgba(200,90,60,.45)'); for (let k = 1; k < 8; k++) for (let q = -3; q <= 3; q++) { circ(px + q * W * (1 - k / 9) * 0.25, base - H * k / 8, 1.2 * u); ctx.fill(); } };
      prang(x - 70 * u, 90 * u, 16 * u); prang(x + 70 * u, 90 * u, 16 * u); prang(x, 170 * u, 32 * u);
      break; }
    case 'sagrada': {
      const sp = [[-60, 150], [-40, 175], [-20, 190], [0, 210], [20, 192], [40, 172], [60, 150], [90, 120]];
      lmFill(col); ctx.fillRect(x - 80 * u, base - 70 * u, 190 * u, 70 * u);
      sp.forEach(s0 => { const sx = x + s0[0] * u, H = s0[1] * u; lmFill(col); ctx.beginPath(); ctx.moveTo(sx - 9 * u, base - 60 * u); ctx.quadraticCurveTo(sx - 6 * u, base - H * 0.8, sx, base - H); ctx.quadraticCurveTo(sx + 6 * u, base - H * 0.8, sx + 9 * u, base - 60 * u); ctx.fill(); lmFill(dark); for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(sx, base - 70 * u - k * (H - 80 * u) / 7, 2 * u, 3 * u, 0, 0, TAU); ctx.fill(); } lmFill('#e8c060'); circ(sx, base - H - 2 * u, 3 * u); ctx.fill(); });
      ctx.strokeStyle = '#e0a800'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(x + 130 * u, base); ctx.lineTo(x + 130 * u, base - 220 * u); ctx.lineTo(x + 40 * u, base - 220 * u); ctx.moveTo(x + 130 * u, base - 220 * u); ctx.lineTo(x + 160 * u, base - 220 * u); ctx.stroke();
      break; }
    case 'goldengate': {
      const L = 440 * u, T1 = x, T2 = x + L, H = 200 * u, deck = base - 46 * u;
      ctx.strokeStyle = col; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(T1 - 180 * u, deck); ctx.quadraticCurveTo(T1 - 60 * u, deck - 40 * u, T1, base - H); ctx.quadraticCurveTo((T1 + T2) / 2, deck + 40 * u, T2, base - H); ctx.quadraticCurveTo(T2 + 60 * u, deck - 40 * u, T2 + 180 * u, deck); ctx.stroke();
      ctx.lineWidth = 0.8 * u; for (let k = 1; k < 30; k++) { const t = k / 30, xx = T1 + L * t, yy = (base - H) + (1 - (2 * t - 1) ** 2 * -1 + 0) * 0 + ((2 * t - 1) ** 2) * (H - 46 * u) * 0 + (1 - (1 - (2 * t - 1) ** 2)) * (deck - (base - H)) * 0; const cy = base - H + (deck + 40 * u - (base - H)) * 2 * t * (1 - t) * 2 * 0.5; ctx.beginPath(); ctx.moveTo(xx, Math.min(deck, cy)); ctx.lineTo(xx, deck); ctx.stroke(); }
      lmFill(col); ctx.fillRect(T1 - 220 * u, deck, L + 440 * u, 6 * u);
      for (const tx of [T1, T2]) { ctx.fillRect(tx - 9 * u, base - H, 5 * u, H); ctx.fillRect(tx + 4 * u, base - H, 5 * u, H); for (const yy of [0.1, 0.35, 0.6]) ctx.fillRect(tx - 9 * u, base - H + H * yy, 18 * u, 5 * u); }
      break; }
    case 'venice': {
      const cols = ['#c86a3a', '#e0b060', '#b0503a', '#e8c890', '#a84a30', '#d89a60'];
      for (let k = 0; k < 7; k++) { const bx = x - 160 * u + k * 46 * u, bh = (60 + C.hash(k + i, 3) * 40) * u; lmFill(cols[k % 6]); ctx.fillRect(bx, base - bh, 44 * u, bh); lmFill('#5a3a28'); for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { const wx = bx + 6 * u + q * 13 * u, wy = base - bh + 10 * u + r * 18 * u; if (wy > base - 12 * u) continue; ctx.beginPath(); ctx.moveTo(wx, wy + 10 * u); ctx.lineTo(wx, wy + 3 * u); ctx.arc(wx + 3 * u, wy + 3 * u, 3 * u, Math.PI, 0); ctx.lineTo(wx + 6 * u, wy + 10 * u); ctx.fill(); } }
      lmFill('#a8503a'); ctx.fillRect(x + 180 * u, base - 190 * u, 26 * u, 190 * u); lmFill('#e8dcc0'); ctx.fillRect(x + 178 * u, base - 210 * u, 30 * u, 20 * u); lmFill('#3f6a4a'); ctx.beginPath(); ctx.moveTo(x + 176 * u, base - 210 * u); ctx.lineTo(x + 193 * u, base - 250 * u); ctx.lineTo(x + 210 * u, base - 210 * u); ctx.fill();
      const gx = x + ((T0 * 15 * u) % (400 * u)) - 200 * u; lmFill('#111'); ctx.beginPath(); ctx.moveTo(gx - 26 * u, base + 4 * u); ctx.quadraticCurveTo(gx, base + 12 * u, gx + 26 * u, base); ctx.lineTo(gx + 22 * u, base + 6 * u); ctx.lineTo(gx - 22 * u, base + 8 * u); ctx.fill(); ctx.fillRect(gx + 10 * u, base - 14 * u, 3 * u, 14 * u);
      break; }
    case 'santorini': {
      lmFill('#8a6a52'); ctx.beginPath(); ctx.moveTo(x - 220 * u, base); ctx.lineTo(x - 160 * u, base - 150 * u); ctx.lineTo(x + 140 * u, base - 160 * u); ctx.lineTo(x + 220 * u, base); ctx.fill();
      for (let k = 0; k < 22; k++) { const hx = x - 170 * u + (k % 8) * 42 * u + (Math.floor(k / 8) % 2) * 20 * u, hy = base - 150 * u + Math.floor(k / 8) * 34 * u + 4 * u; lmFill(col); ctx.fillRect(hx, hy, 30 * u, 24 * u); lmFill('#7fb8e0'); ctx.fillRect(hx + 8 * u, hy + 10 * u, 6 * u, 8 * u); if (C.hash(k, 9) < 0.3) { lmFill('#1f5fb0'); ctx.beginPath(); ctx.arc(hx + 15 * u, hy, 10 * u, Math.PI, 0); ctx.fill(); ctx.fillRect(hx + 14 * u, hy - 16 * u, 2 * u, 6 * u); } }
      break; }
    case 'stbasil': {
      const domes = [[-60, 90, '#2f8a4a'], [-30, 120, '#d0302b'], [0, 170, '#e0a800'], [30, 125, '#1f5fb0'], [60, 95, '#d0302b'], [-90, 70, '#e0a800'], [90, 72, '#2f8a4a']];
      lmFill('#b84a3a'); ctx.fillRect(x - 110 * u, base - 60 * u, 220 * u, 60 * u);
      domes.forEach((d0, k) => { const dx = x + d0[0] * u, H = d0[1] * u; lmFill('#c8604a'); ctx.fillRect(dx - 9 * u, base - H + 20 * u, 18 * u, H - 20 * u); const g = ctx.createLinearGradient(dx - 14 * u, 0, dx + 14 * u, 0); g.addColorStop(0, d0[2]); g.addColorStop(0.5, '#fff'); g.addColorStop(1, d0[2]); lmFill(k % 2 ? d0[2] : g); ctx.beginPath(); ctx.moveTo(dx - 12 * u, base - H + 20 * u); ctx.bezierCurveTo(dx - 20 * u, base - H, dx - 4 * u, base - H - 10 * u, dx, base - H - 20 * u); ctx.bezierCurveTo(dx + 4 * u, base - H - 10 * u, dx + 20 * u, base - H, dx + 12 * u, base - H + 20 * u); ctx.fill(); lmFill('#e0c060'); ctx.fillRect(dx - 0.8 * u, base - H - 30 * u, 1.6 * u, 10 * u); });
      break; }
    case 'nseoul': {
      lmFill('#4f7a3e'); ctx.beginPath(); ctx.moveTo(x - 200 * u, base); ctx.quadraticCurveTo(x, base - 120 * u, x + 200 * u, base); ctx.fill();
      lmFill(col); ctx.fillRect(x - 5 * u, base - 230 * u, 10 * u, 140 * u); ctx.beginPath(); ctx.ellipse(x, base - 228 * u, 16 * u, 10 * u, 0, 0, TAU); ctx.fill(); lmFill(night ? '#7fd6ff' : '#9ab0c0'); ctx.fillRect(x - 15 * u, base - 232 * u, 30 * u, 4 * u); lmFill('#d0302b'); ctx.fillRect(x - 1.2 * u, base - 290 * u, 2.4 * u, 52 * u);
      break; }
    case 'pisa': {
      lmFill(shade(col, 0.95)); ctx.fillRect(x + 40 * u, base - 60 * u, 180 * u, 60 * u); ctx.beginPath(); ctx.arc(x + 150 * u, base - 60 * u, 24 * u, Math.PI, 0); ctx.fill(); lmFill(dark); for (let k = 0; k < 14; k++) ctx.fillRect(x + 48 * u + k * 12 * u, base - 48 * u, 3 * u, 30 * u);
      ctx.translate(x, base); ctx.rotate(0.1); lmFill(col); ctx.fillRect(-18 * u, -165 * u, 36 * u, 165 * u); ctx.fillRect(-14 * u, -185 * u, 28 * u, 20 * u); lmFill(dark); for (let r = 0; r < 7; r++) { ctx.fillRect(-18 * u, -r * 23 * u - 3 * u, 36 * u, 2 * u); for (let q = 0; q < 5; q++) ctx.fillRect(-15 * u + q * 7 * u, -r * 23 * u - 18 * u, 3 * u, 12 * u); }
      break; }
    case 'parthenon': {
      lmFill('#a8957a'); ctx.beginPath(); ctx.moveTo(x - 200 * u, base); ctx.lineTo(x - 140 * u, base - 70 * u); ctx.lineTo(x + 150 * u, base - 74 * u); ctx.lineTo(x + 210 * u, base); ctx.fill();
      const b2 = base - 72 * u; lmFill(col); ctx.fillRect(x - 100 * u, b2 - 10 * u, 200 * u, 10 * u); for (let k = 0; k < 9; k++) ctx.fillRect(x - 94 * u + k * 23 * u, b2 - 70 * u, 10 * u, 60 * u); ctx.fillRect(x - 104 * u, b2 - 84 * u, 208 * u, 14 * u); ctx.beginPath(); ctx.moveTo(x - 104 * u, b2 - 84 * u); ctx.lineTo(x, b2 - 110 * u); ctx.lineTo(x + 60 * u, b2 - 95 * u); ctx.lineTo(x + 60 * u, b2 - 84 * u); ctx.fill();
      lmFill('rgba(0,0,0,.12)'); for (let k = 0; k < 9; k++) ctx.fillRect(x - 86 * u + k * 23 * u, b2 - 70 * u, 2 * u, 60 * u);
      break; }
    case 'machupicchu': {
      lmFill('#3f6a3a'); ctx.beginPath(); ctx.moveTo(x + 40 * u, base); ctx.lineTo(x + 110 * u, base - 230 * u); ctx.quadraticCurveTo(x + 130 * u, base - 250 * u, x + 150 * u, base - 225 * u); ctx.lineTo(x + 240 * u, base); ctx.fill(); lmFill('rgba(255,255,255,.08)'); ctx.beginPath(); ctx.moveTo(x + 110 * u, base - 230 * u); ctx.lineTo(x + 100 * u, base - 120 * u); ctx.lineTo(x + 120 * u, base - 180 * u); ctx.fill();
      lmFill('#5a8a4a'); ctx.beginPath(); ctx.moveTo(x - 200 * u, base); ctx.lineTo(x - 140 * u, base - 90 * u); ctx.lineTo(x + 60 * u, base - 96 * u); ctx.lineTo(x + 100 * u, base); ctx.fill();
      for (let r = 0; r < 4; r++) { lmFill(col); ctx.fillRect(x - 150 * u + r * 12 * u, base - 30 * u - r * 16 * u, 180 * u - r * 24 * u, 4 * u); }
      for (let k = 0; k < 9; k++) { const rx = x - 120 * u + k * 20 * u, ry = base - 98 * u - (k % 3) * 6 * u; lmFill(col); ctx.fillRect(rx, ry, 14 * u, 12 * u); lmFill('#6a5a3a'); ctx.beginPath(); ctx.moveTo(rx - 2 * u, ry); ctx.lineTo(rx + 7 * u, ry - 8 * u); ctx.lineTo(rx + 16 * u, ry); ctx.fill(); }
      break; }
    case 'tablemountain': {
      lmFill(col); ctx.beginPath(); ctx.moveTo(x - 300 * u, base); ctx.lineTo(x - 220 * u, base - 160 * u); ctx.lineTo(x + 200 * u, base - 166 * u); ctx.lineTo(x + 260 * u, base - 90 * u); ctx.lineTo(x + 320 * u, base); ctx.fill();
      lmFill('rgba(0,0,0,.12)'); for (let k = 0; k < 10; k++) ctx.fillRect(x - 200 * u + k * 40 * u, base - 160 * u, 3 * u, 120 * u);
      lmFill('rgba(255,255,255,.9)'); for (let k = 0; k < 12; k++) { circ(x - 210 * u + k * 36 * u, base - 166 * u + Math.sin(T0 + k) * 2 * u, 16 * u); ctx.fill(); } ctx.fillRect(x - 220 * u, base - 170 * u, 420 * u, 10 * u);
      lmFill('rgba(255,255,255,.35)'); ctx.fillRect(x - 200 * u, base - 160 * u, 380 * u, 30 * u);
      break; }
    case 'vegas': {
      lmFill('#2a2a3a'); ctx.fillRect(x + 140 * u, base - 260 * u, 8 * u, 260 * u); ctx.beginPath(); ctx.ellipse(x + 144 * u, base - 255 * u, 18 * u, 10 * u, 0, 0, TAU); ctx.fill(); lmFill('#ff2d95'); ctx.fillRect(x + 128 * u, base - 258 * u, 32 * u, 2 * u); ctx.fillRect(x + 143 * u, base - 300 * u, 2 * u, 40 * u);
      lmFill('#1a1a24'); ctx.beginPath(); ctx.moveTo(x + 200 * u, base); ctx.lineTo(x + 260 * u, base - 90 * u); ctx.lineTo(x + 320 * u, base); ctx.fill(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; lmFill('rgba(180,220,255,.25)'); ctx.beginPath(); ctx.moveTo(x + 258 * u, base - 90 * u); ctx.lineTo(x + 250 * u, base - 900 * u); ctx.lineTo(x + 270 * u, base - 900 * u); ctx.lineTo(x + 262 * u, base - 90 * u); ctx.fill(); ctx.restore();
      const sx = x - 40 * u, sy = base - 80 * u; lmFill('#555'); ctx.fillRect(sx - 2 * u, sy, 4 * u, 80 * u); lmFill('#f4f1e6'); ctx.beginPath(); ctx.moveTo(sx, sy - 40 * u); ctx.lineTo(sx + 50 * u, sy - 14 * u); ctx.lineTo(sx, sy + 12 * u); ctx.lineTo(sx - 50 * u, sy - 14 * u); ctx.fill();
      for (let k = 0; k < 7; k++) { lmFill(Math.sin(T0 * 6 + k) > 0 ? '#ffd23f' : '#ff3b30'); circ(sx - 30 * u + k * 10 * u, sy - 26 * u, 2.5 * u); ctx.fill(); }
      lmFill('#d0302b'); ctx.font = `900 ${8 * u}px system-ui`; ctx.textAlign = 'center'; ctx.fillText('WELCOME', sx, sy - 12 * u); lmFill('#1f5fb0'); ctx.fillText('LAS VEGAS', sx, sy - 2 * u);
      break; }
    case 'giza': {
      [[0, 150, '#d9a868'], [180, 120, '#cf9c5c'], [300, 70, '#c8925a']].forEach(p => { const px = x + p[0] * u, ph = p[1] * u; lmFill(p[2]); ctx.beginPath(); ctx.moveTo(px - ph, base); ctx.lineTo(px, base - ph); ctx.lineTo(px + ph * 0.25, base); ctx.fill(); lmFill(shade(p[2], 0.75)); ctx.beginPath(); ctx.moveTo(px + ph * 0.25, base); ctx.lineTo(px, base - ph); ctx.lineTo(px + ph, base); ctx.fill(); });
      const sx = x - 170 * u; lmFill('#c8925a'); ctx.fillRect(sx, base - 22 * u, 70 * u, 22 * u); ctx.fillRect(sx + 56 * u, base - 44 * u, 18 * u, 26 * u); ctx.beginPath(); ctx.moveTo(sx + 52 * u, base - 44 * u); ctx.lineTo(sx + 65 * u, base - 50 * u); ctx.lineTo(sx + 78 * u, base - 44 * u); ctx.lineTo(sx + 76 * u, base - 28 * u); ctx.lineTo(sx + 54 * u, base - 28 * u); ctx.fill();
      break; }
    default: structAt(kind, x, base, u, col, i);
  }
  ctx.restore();
}
