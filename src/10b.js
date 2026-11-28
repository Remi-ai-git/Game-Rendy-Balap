/* ---------- dunia: langit, landmark, tanah, zona, rintangan, cuaca ---------- */
const bgCache = {};
function cloudSprite(k, grey) {
  const key = 'c' + k + (grey ? 'g' : ''); if (bgCache[key]) return bgCache[key];
  const c = document.createElement('canvas'); c.width = 360; c.height = 140; const g = c.getContext('2d');
  for (let i = 0; i < 16; i++) {
    const x = 50 + C.hash(i, k) * 260, top = Math.sin((x - 50) / 260 * Math.PI), y = 92 - top * 34 * (0.5 + C.hash(i, k + 5)), r = 20 + C.hash(i, k + 9) * 30 * (0.6 + top * 0.6);
    const gr = g.createRadialGradient(x, y - r * 0.25, 0, x, y, r);
    gr.addColorStop(0, grey ? 'rgba(200,208,214,.95)' : 'rgba(255,255,255,.97)'); gr.addColorStop(0.65, grey ? 'rgba(160,170,178,.8)' : 'rgba(246,248,252,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  return (bgCache[key] = c);
}
function vignette(v) {
  const key = 'v' + v.w + 'x' + v.h; let gr = bgCache[key];
  if (!gr) { gr = ctx.createRadialGradient(v.w / 2, v.h / 2, v.h * 0.45, v.w / 2, v.h / 2, Math.hypot(v.w, v.h) * 0.62); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.42)'); bgCache[key] = gr; }
  ctx.save(); ctx.translate(v.x, v.y); ctx.fillStyle = gr; ctx.fillRect(0, 0, v.w, v.h); ctx.restore();
}
function sil(x, a, s) { return Math.sin(x * 0.011 * s + a) * 0.5 + Math.sin(x * 0.023 * s + a * 2.1) * 0.3 + Math.sin(x * 0.051 * s + a * 3.7) * 0.2; }
function layer(v, off, base, amp, col, fn, u) {
  const st = 5 * DPR; ctx.beginPath(); ctx.moveTo(v.x, v.y + v.h);
  for (let sx = v.x; sx <= v.x + v.w + st; sx += st) ctx.lineTo(sx, base - fn((sx - v.x + off) / u) * amp);
  ctx.lineTo(v.x + v.w, v.y + v.h); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function haze(v, hz, col, a, u) {
  const g = ctx.createLinearGradient(0, hz - 160 * u, 0, hz + 30 * u); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, a));
  ctx.fillStyle = g; ctx.fillRect(v.x, hz - 160 * u, v.w, 190 * u + v.h);
}
function rep(off, period, v, fn) { const s0 = Math.floor(off / period) - 1; for (let i = s0; i <= s0 + Math.ceil(v.w / period) + 2; i++) fn(v.x + i * period - off, i); }

function drawSky(v, trk, cam, u) {
  const sg = ctx.createLinearGradient(0, v.y, 0, v.y + v.h); sg.addColorStop(0, trk.sky[0]); sg.addColorStop(0.75, trk.sky[1]); sg.addColorStop(1, trk.haze || trk.sky[1]);
  ctx.fillStyle = sg; ctx.fillRect(v.x, v.y, v.w, v.h);
  if (trk.night) {
    for (let i = 0; i < (trk.space ? 220 : 110); i++) { const sx = v.x + C.hash(i, 3) * v.w, sy = v.y + C.hash(i, 4) * v.h * 0.7, tw = 0.5 + 0.5 * Math.sin(T0 * 2 + i); ctx.globalAlpha = 0.3 + 0.6 * tw * C.hash(i, 5); ctx.fillStyle = C.hash(i, 6) < 0.2 ? '#bcd7ff' : '#fff'; ctx.fillRect(sx, sy, (C.hash(i, 7) < 0.1 ? 2.4 : 1.4) * DPR, (C.hash(i, 7) < 0.1 ? 2.4 : 1.4) * DPR); }
    ctx.globalAlpha = 1;
  }
  if (trk.space) {
    const mw = ctx.createLinearGradient(v.x, v.y + v.h * 0.1, v.x + v.w, v.y + v.h * 0.5); mw.addColorStop(0, 'rgba(120,110,200,0)'); mw.addColorStop(0.5, 'rgba(160,150,230,.16)'); mw.addColorStop(1, 'rgba(120,110,200,0)'); ctx.fillStyle = mw; ctx.fillRect(v.x, v.y, v.w, v.h * 0.6);
    const ex = v.x + v.w * 0.62, ey = v.y + v.h * 0.22, er = v.h * 0.1;
    const eg = ctx.createRadialGradient(ex - er * 0.3, ey - er * 0.3, er * 0.1, ex, ey, er); eg.addColorStop(0, '#5fa8ff'); eg.addColorStop(1, '#123d8a'); ctx.fillStyle = eg; circ(ex, ey, er); ctx.fill();
    ctx.save(); circ(ex, ey, er); ctx.clip(); ctx.fillStyle = '#3cb371'; circ(ex - er * 0.35, ey - er * 0.1, er * 0.45); ctx.fill(); circ(ex + er * 0.35, ey + er * 0.35, er * 0.32); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(ex + er * 0.1, ey - er * 0.6, er * 0.5, er * 0.12, 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.45)'; circ(ex + er * 0.55, ey + er * 0.2, er * 0.95); ctx.fill(); ctx.restore();
    const ag = ctx.createRadialGradient(ex, ey, er, ex, ey, er * 1.25); ag.addColorStop(0, 'rgba(120,180,255,.5)'); ag.addColorStop(1, 'rgba(120,180,255,0)'); ctx.fillStyle = ag; circ(ex, ey, er * 1.25); ctx.fill();
    if ((T0 % 5) < 0.6) { const p = (T0 % 5) / 0.6, sx = v.x + v.w * (0.15 + 0.3 * p), sy = v.y + v.h * (0.08 + 0.12 * p); ctx.strokeStyle = 'rgba(255,255,255,' + (1 - p) + ')'; ctx.lineWidth = 2 * DPR; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 40 * u, sy - 16 * u); ctx.stroke(); }
  } else if (trk.night) {
    const mx = v.x + v.w * 0.8, my = v.y + v.h * 0.17, mr = v.h * 0.05;
    const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 4); mg.addColorStop(0, 'rgba(255,250,220,.35)'); mg.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = mg; circ(mx, my, mr * 4); ctx.fill();
    ctx.fillStyle = '#f4f1d6'; circ(mx, my, mr); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.08)'; circ(mx - mr * 0.3, my + mr * 0.2, mr * 0.25); ctx.fill(); circ(mx + mr * 0.35, my - mr * 0.25, mr * 0.18); ctx.fill();
  } else if (trk.sun && !trk.overcast) {
    const sx = v.x + v.w * trk.sun[0], sy = v.y + v.h * trk.sun[1], sr = v.h * (trk.sunset ? 0.07 : 0.045);
    const g2 = ctx.createRadialGradient(sx, sy, 0, sx, sy, v.h * 0.45); g2.addColorStop(0, trk.sunset ? 'rgba(255,220,150,.9)' : 'rgba(255,252,230,.95)'); g2.addColorStop(0.15, trk.sunset ? 'rgba(255,170,90,.45)' : 'rgba(255,245,200,.4)'); g2.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = g2; ctx.fillRect(v.x, v.y, v.w, v.h);
    ctx.fillStyle = trk.sunset ? '#ffe2a0' : '#fffef2'; circ(sx, sy, sr); ctx.fill();
  }
  if (!trk.night && !trk.space) {
    const n = trk.overcast ? 9 : 6;
    for (let i = 0; i < n; i++) {
      const spr = cloudSprite(i % 4 + 1, trk.overcast), sc = (0.55 + C.hash(i, 21) * 0.8) * u * (trk.overcast ? 1.6 : 1), w = 360 * sc, span = v.w + w * 2;
      const x = v.x + ((C.hash(i, 22) * span - cam.x * 1.2 * u * (0.5 + C.hash(i, 24)) - T0 * 4 * u * (1 + C.hash(i, 25))) % span + span) % span - w;
      ctx.globalAlpha = trk.overcast ? 0.9 : 0.85; ctx.drawImage(spr, x, v.y + v.h * (0.04 + C.hash(i, 23) * 0.3), w, 140 * sc);
    }
    ctx.globalAlpha = 1;
    if (trk.sunset) { const sg2 = ctx.createLinearGradient(0, v.y, 0, v.y + v.h * 0.6); sg2.addColorStop(0, 'rgba(255,120,80,0)'); sg2.addColorStop(1, 'rgba(255,120,60,.18)'); ctx.fillStyle = sg2; ctx.fillRect(v.x, v.y, v.w, v.h * 0.6); }
  }
  drawSky2(v, trk, u);
  if (trk.landmark === 'balloons') {
    for (let i = 0; i < 4; i++) {
      const bx = v.x + ((C.hash(i, 31) * v.w * 1.6 - cam.x * 1.5 * u + T0 * 6 * u) % (v.w * 1.6) + v.w * 1.6) % (v.w * 1.6) - v.w * 0.3, by = v.y + v.h * (0.12 + C.hash(i, 32) * 0.22) + Math.sin(T0 * 0.6 + i) * 6 * u, br = (14 + C.hash(i, 33) * 10) * u;
      const cols = [['#ff3b30', '#ffcc00'], ['#0a84ff', '#fff'], ['#34c759', '#ff9500'], ['#bf5af2', '#64d2ff']][i];
      ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, br * 0.85, br, 0, 0, TAU); ctx.clip();
      for (let k = -3; k <= 3; k++) { ctx.fillStyle = cols[(k + 4) % 2]; ctx.fillRect(bx + k * br * 0.3 - br * 0.15, by - br, br * 0.3, br * 2); }
      ctx.restore(); ctx.strokeStyle = '#6b4b2a'; ctx.lineWidth = 1 * DPR; ctx.beginPath(); ctx.moveTo(bx - br * 0.4, by + br * 0.8); ctx.lineTo(bx - br * 0.18, by + br * 1.35); ctx.moveTo(bx + br * 0.4, by + br * 0.8); ctx.lineTo(bx + br * 0.18, by + br * 1.35); ctx.stroke();
      ctx.fillStyle = '#8b5a2b'; ctx.fillRect(bx - br * 0.2, by + br * 1.35, br * 0.4, br * 0.3);
    }
  }
}

function drawLandmark(v, cam, u, hz, trk) {
  const offF = cam.x * 2.2 * u, offM = cam.x * 5.5 * u, L = trk.landmark;
  if (L === 'scene' && trk.scene) { composeScene(v, cam, u, hz, trk); return; }
  if (L === 'stadium') {
    layer(v, offF, hz - 30 * u, 50 * u, trk.far, x => sil(x, 1, 0.7) * 0.6 + 0.7, u);
    haze(v, hz, trk.haze, 0.5, u);
    rep(offF * 1.6, 300 * u, v, (x, i) => {
      const top = hz - 95 * u;
      ctx.fillStyle = '#5b6270'; ctx.beginPath(); ctx.moveTo(x, hz + 20 * u); ctx.lineTo(x + 30 * u, top); ctx.lineTo(x + 250 * u, top); ctx.lineTo(x + 280 * u, hz + 20 * u); ctx.fill();
      ctx.fillStyle = '#39404c'; ctx.fillRect(x + 20 * u, top - 14 * u, 240 * u, 8 * u);
      for (let r = 0; r < 8; r++) for (let c = 0; c < 46; c++) { const h = C.hash(i * 999 + r * 61 + c, 5); if (h < 0.15) continue; ctx.fillStyle = ['#ff3b30', '#ffcc00', '#0a84ff', '#fff', '#34c759', '#ff9500', '#222'][Math.floor(h * 7)]; const bob = Math.sin(T0 * 6 + c + r) > 0.7 ? -1.5 * u : 0; ctx.fillRect(x + 36 * u + c * 5 * u + r * 1.5 * u, top + 6 * u + r * 9 * u + bob, 3 * u, 3.5 * u); }
      if (C.hash(Math.floor(T0 * 8), i) < 0.35) { const fx = x + 40 * u + C.hash(Math.floor(T0 * 8) + 3, i) * 220 * u, fy = top + 10 * u + C.hash(Math.floor(T0 * 8) + 4, i) * 60 * u; const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, 6 * u); fg.addColorStop(0, '#fff'); fg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = fg; circ(fx, fy, 6 * u); ctx.fill(); }
      ctx.fillStyle = '#2e333b'; ctx.fillRect(x + 288 * u, top - 70 * u, 4 * u, 160 * u); ctx.fillStyle = '#ddd'; ctx.fillRect(x + 278 * u, top - 80 * u, 24 * u, 12 * u);
      const lg = ctx.createRadialGradient(x + 290 * u, top - 74 * u, 0, x + 290 * u, top - 74 * u, 40 * u); lg.addColorStop(0, 'rgba(255,255,230,.7)'); lg.addColorStop(1, 'rgba(255,255,230,0)'); ctx.fillStyle = lg; circ(x + 290 * u, top - 74 * u, 40 * u); ctx.fill();
    });
    rep(offM, 70 * u, v, (x, i) => { const cs = ['#ff5a1f', '#0a84ff', '#111', '#ffcc00', '#34c759']; ctx.fillStyle = cs[i % 5 < 0 ? 0 : ((i % 5) + 5) % 5]; ctx.fillRect(x, hz + 32 * u, 66 * u, 14 * u); ctx.fillStyle = '#fff'; ctx.font = `900 italic ${8 * u}px system-ui`; ctx.textAlign = 'center'; ctx.fillText(['RMX', 'GAS POL', 'SENTUL', 'E-MOTO', 'PAN'][((i % 5) + 5) % 5], x + 33 * u, hz + 42 * u); });
  } else if (L === 'sea') {
    layer(v, offF * 0.6, hz - 45 * u, 26 * u, '#6f7fa0', x => Math.max(0, sil(x, 3, 0.4)) * 1.2, u);
    const sea = ctx.createLinearGradient(0, hz - 45 * u, 0, hz + 60 * u); sea.addColorStop(0, '#2a6fb0'); sea.addColorStop(1, '#2fc1c9'); ctx.fillStyle = sea; ctx.fillRect(v.x, hz - 45 * u, v.w, v.h);
    if (trk.sun) { const sx = v.x + v.w * trk.sun[0]; for (let k = 0; k < 14; k++) { const yy = hz - 40 * u + k * 6 * u, w = (30 - k) * u * (0.6 + 0.4 * Math.sin(T0 * 3 + k)); ctx.fillStyle = 'rgba(255,220,150,' + (0.55 - k * 0.03) + ')'; ctx.fillRect(sx - w, yy, w * 2, 2 * u); } }
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5 * DPR;
    for (let k = 0; k < 6; k++) { const yy = hz - 30 * u + k * 15 * u; ctx.beginPath(); for (let sx = v.x; sx < v.x + v.w; sx += 8 * DPR) { const y = yy + Math.sin((sx + offF * (0.3 + k * 0.1)) / (20 * u) + T0 * 1.5 + k) * 2 * u; sx === v.x ? ctx.moveTo(sx, y) : ctx.lineTo(sx, y); } ctx.globalAlpha = 0.25 + k * 0.08; ctx.stroke(); }
    ctx.globalAlpha = 1;
    rep(offF * 0.8, 380 * u, v, (x, i) => { const yy = hz - 5 * u + Math.sin(T0 * 1.5 + i) * 3 * u; ctx.fillStyle = '#222'; ctx.fillRect(x, yy, 18 * u, 2.5 * u); ctx.beginPath(); ctx.arc(x + 9 * u, yy - 9 * u, 2.5 * u, 0, TAU); ctx.fill(); ctx.fillRect(x + 8 * u, yy - 7 * u, 2.5 * u, 7 * u); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(x - 10 * u, yy + 2 * u, 30 * u, 2 * u); });
    layer(v, offM, hz + 42 * u, 16 * u, trk.mid, x => sil(x, 4, 1.2) * 0.4 + 0.5, u);
  } else if (L === 'volcano') {
    layer(v, offF * 0.7, hz - 10 * u, 160 * u, '#7a6a72', x => { const p = ((x % 1400) + 1400) % 1400; return Math.max(0, 1 - Math.abs(p - 1000) / 160) * 1.0; }, u);
    layer(v, offF, hz, 70 * u, trk.far, x => { const p = ((x % 900) + 900) % 900, d = Math.abs(p - 420); return d < 70 ? 1.45 - (70 - d) / 70 * 0.25 : Math.max(0.25, 1.45 - (d - 70) / 260) + sil(x, 2, 0.6) * 0.1; }, u);
    const cx = v.x + ((((420 * u - offF) % (900 * u)) + 900 * u) % (900 * u));
    for (let k = 0; k < 7; k++) { const t = (T0 * 0.15 + k / 7) % 1; ctx.fillStyle = `rgba(225,215,205,${0.55 * (1 - t)})`; circ(cx + t * 60 * u + Math.sin(t * 6 + k) * 8 * u, hz - 100 * u - t * 120 * u, (16 + t * 40) * u); ctx.fill(); }
    haze(v, hz, trk.haze, 0.45, u);
    layer(v, offM, hz + 38 * u, 55 * u, trk.mid, x => { const p = ((x % 700) + 700) % 700, d = Math.abs(p - 350) / 120; return Math.max(0.1, 1 - d * d * 0.5) + 0.04 * Math.sin(x * 0.9); }, u);
  } else if (L === 'jungle') {
    layer(v, offF, hz - 10 * u, 60 * u, trk.far, x => 0.8 + 0.35 * Math.abs(Math.sin(x * 0.03)) + 0.2 * Math.abs(Math.sin(x * 0.11)), u);
    haze(v, hz, trk.haze, 0.6, u);
    layer(v, offM, hz + 25 * u, 80 * u, trk.mid, x => 0.7 + 0.3 * Math.abs(Math.sin(x * 0.05)) + 0.25 * Math.abs(Math.sin(x * 0.17)), u);
    ctx.fillStyle = 'rgba(230,240,230,.18)'; for (let k = 0; k < 3; k++) { const yy = hz - 20 * u + k * 25 * u; ctx.fillRect(v.x, yy + Math.sin(T0 * 0.3 + k) * 4 * u, v.w, 10 * u); }
    ctx.strokeStyle = '#1b2a1e'; ctx.lineWidth = 1.5 * DPR; for (let k = 0; k < 5; k++) { const bx = v.x + ((T0 * 30 * u + C.hash(k, 41) * v.w * 2) % (v.w * 1.5)) - v.w * 0.2, by = v.y + v.h * (0.15 + C.hash(k, 42) * 0.2), f = Math.sin(T0 * 8 + k) * 3 * u; ctx.beginPath(); ctx.moveTo(bx - 6 * u, by - f); ctx.lineTo(bx, by); ctx.lineTo(bx + 6 * u, by - f); ctx.stroke(); }
  } else if (L === 'refinery') {
    layer(v, offF * 0.7, hz, 25 * u, trk.far, x => sil(x, 2, 0.5) * 0.4 + 0.6, u);
    rep(offF, 520 * u, v, (x, i) => {
      const base = hz + 5 * u; ctx.fillStyle = '#5a5456';
      ctx.fillRect(x, base - 90 * u, 14 * u, 90 * u); ctx.fillRect(x + 22 * u, base - 120 * u, 18 * u, 120 * u); ctx.fillRect(x + 48 * u, base - 70 * u, 12 * u, 70 * u);
      ctx.strokeStyle = '#6d6669'; ctx.lineWidth = 1 * DPR; for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.moveTo(x + 22 * u, base - k * 12 * u); ctx.lineTo(x + 40 * u, base - k * 12 * u); ctx.stroke(); }
      ctx.fillStyle = '#d8d4d0'; ctx.beginPath(); ctx.arc(x + 100 * u, base - 22 * u, 22 * u, 0, TAU); ctx.fill(); ctx.fillRect(x + 140 * u, base - 30 * u, 60 * u, 30 * u); ctx.beginPath(); ctx.ellipse(x + 170 * u, base - 30 * u, 30 * u, 6 * u, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#4a4446'; ctx.fillRect(x + 240 * u, base - 160 * u, 6 * u, 160 * u);
      const fx = x + 243 * u, fy = base - 160 * u, fl = 1 + 0.25 * Math.sin(T0 * 17 + i) + 0.15 * Math.sin(T0 * 29);
      const fg = ctx.createRadialGradient(fx, fy - 10 * u, 0, fx, fy - 10 * u, 50 * u); fg.addColorStop(0, 'rgba(255,200,80,.6)'); fg.addColorStop(1, 'rgba(255,120,20,0)'); ctx.fillStyle = fg; circ(fx, fy - 10 * u, 50 * u); ctx.fill();
      ctx.fillStyle = '#ff8a1f'; ctx.beginPath(); ctx.moveTo(fx - 6 * u, fy); ctx.quadraticCurveTo(fx - 10 * u, fy - 16 * u * fl, fx + Math.sin(T0 * 9) * 3 * u, fy - 30 * u * fl); ctx.quadraticCurveTo(fx + 10 * u, fy - 14 * u * fl, fx + 6 * u, fy); ctx.fill();
      ctx.fillStyle = '#ffe07a'; ctx.beginPath(); ctx.moveTo(fx - 3 * u, fy); ctx.quadraticCurveTo(fx - 4 * u, fy - 10 * u * fl, fx, fy - 18 * u * fl); ctx.quadraticCurveTo(fx + 4 * u, fy - 10 * u * fl, fx + 3 * u, fy); ctx.fill();
      for (let k = 0; k < 4; k++) { const t = (T0 * 0.2 + k / 4) % 1; ctx.fillStyle = `rgba(80,70,70,${0.35 * (1 - t)})`; circ(fx + t * 50 * u, fy - 40 * u - t * 70 * u, (8 + t * 22) * u); ctx.fill(); }
    });
    haze(v, hz, trk.haze, 0.4, u);
    rep(offM, 46 * u, v, (x, i) => { const hh = (28 + C.hash(i, 9) * 12) * u, base = hz + 50 * u; ctx.strokeStyle = '#3d4a24'; ctx.lineWidth = 2.5 * u; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - hh); ctx.stroke(); ctx.fillStyle = '#41592a'; for (let k = 0; k < 7; k++) { const a = -Math.PI + k * Math.PI / 6; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 9 * u, base - hh + Math.sin(a) * 5 * u + 3 * u, 10 * u, 2.5 * u, a, 0, TAU); ctx.fill(); } });
    ctx.fillStyle = trk.mid; ctx.fillRect(v.x, hz + 50 * u, v.w, v.h);
  } else if (L === 'lake') {
    layer(v, offF * 0.5, hz - 40 * u, 90 * u, '#4f6f8f', x => sil(x, 1, 0.5) * 0.5 + 0.7, u);
    haze(v, hz - 40 * u, trk.haze, 0.5, u);
    const lk = ctx.createLinearGradient(0, hz - 40 * u, 0, hz + 50 * u); lk.addColorStop(0, '#6aa6cf'); lk.addColorStop(1, '#2f6d9a'); ctx.fillStyle = lk; ctx.fillRect(v.x, hz - 40 * u, v.w, v.h);
    rep(offF * 0.8, 900 * u, v, (x, i) => { ctx.fillStyle = '#4c7d58'; ctx.beginPath(); ctx.moveTo(x, hz - 38 * u); ctx.bezierCurveTo(x + 80 * u, hz - 100 * u, x + 300 * u, hz - 90 * u, x + 420 * u, hz - 38 * u); ctx.fill(); ctx.fillStyle = 'rgba(40,70,60,.35)'; ctx.fillRect(x + 20 * u, hz - 38 * u, 380 * u, 4 * u); });
    const bx = v.x + ((T0 * 12 * u - offF * 0.9) % (v.w * 1.4) + v.w * 1.4) % (v.w * 1.4) - v.w * 0.2, by = hz - 10 * u;
    ctx.fillStyle = '#5a3418'; ctx.beginPath(); ctx.moveTo(bx - 30 * u, by - 6 * u); ctx.quadraticCurveTo(bx, by + 6 * u, bx + 30 * u, by - 8 * u); ctx.lineTo(bx + 22 * u, by - 2 * u); ctx.lineTo(bx - 22 * u, by); ctx.fill(); ctx.fillStyle = '#c62828'; ctx.fillRect(bx - 15 * u, by - 4 * u, 30 * u, 1.5 * u);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1 * DPR; for (let k = 0; k < 30; k++) { const sx = v.x + ((C.hash(k, 51) * v.w - offF * 0.6) % v.w + v.w) % v.w, sy = hz - 30 * u + C.hash(k, 52) * 70 * u; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(T0 * 3 + k); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 8 * u, sy); ctx.stroke(); }
    ctx.globalAlpha = 1;
    layer(v, offM, hz + 48 * u, 50 * u, trk.mid, x => sil(x, 3, 1.1) * 0.6 + 0.5, u);
  } else if (L === 'city') {
    for (let li = 0; li < 2; li++) {
      const off = li ? offM : offF, bw = (li ? 46 : 34) * u, base = hz + (li ? 50 : 10) * u, i0 = Math.floor(off / bw) - 1;
      for (let i = i0; i < i0 + v.w / bw + 3; i++) {
        const hgt = (li ? 60 : 130) * u * (0.35 + C.hash(i, li + 20)), x = v.x + i * bw - off;
        ctx.fillStyle = li ? trk.mid : trk.far; ctx.fillRect(x, base - hgt, bw - 3 * u, v.h);
        const wc = ['rgba(255,214,120,.6)', 'rgba(120,220,255,.5)', 'rgba(255,120,200,.5)'][Math.floor(C.hash(i, 7) * 3)];
        ctx.fillStyle = wc;
        for (let wy = base - hgt + 6 * u; wy < base - 6 * u; wy += 9 * u) for (let wx = x + 4 * u; wx < x + bw - 8 * u; wx += 8 * u) if (C.hash(Math.floor(wx / u) * 7 + Math.floor(wy / u), i) < 0.33) ctx.fillRect(wx, wy, 3.5 * u, 4 * u);
        if (!li && C.hash(i, 8) < 0.2) { ctx.fillStyle = 'rgba(255,40,40,' + (0.5 + 0.5 * Math.sin(T0 * 3 + i)) + ')'; circ(x + bw / 2, base - hgt - 4 * u, 2 * u); ctx.fill(); }
      }
      if (!li) {
        const mx = v.x + ((((v.w * 0.55 - offF * 0.5) % (v.w * 2)) + v.w * 2) % (v.w * 2));
        ctx.fillStyle = '#e8e4dc'; ctx.beginPath(); ctx.moveTo(mx - 5 * u, base); ctx.lineTo(mx - 3 * u, base - 190 * u); ctx.lineTo(mx + 3 * u, base - 190 * u); ctx.lineTo(mx + 5 * u, base); ctx.fill();
        ctx.fillRect(mx - 22 * u, base - 40 * u, 44 * u, 8 * u); ctx.beginPath(); ctx.moveTo(mx - 30 * u, base); ctx.lineTo(mx - 20 * u, base - 32 * u); ctx.lineTo(mx + 20 * u, base - 32 * u); ctx.lineTo(mx + 30 * u, base); ctx.fill();
        ctx.fillStyle = '#d4a017'; ctx.beginPath(); ctx.moveTo(mx - 5 * u, base - 190 * u); ctx.quadraticCurveTo(mx - 7 * u, base - 205 * u, mx, base - 216 * u + Math.sin(T0 * 5) * 2 * u); ctx.quadraticCurveTo(mx + 7 * u, base - 205 * u, mx + 5 * u, base - 190 * u); ctx.fill();
        const mg = ctx.createRadialGradient(mx, base - 205 * u, 0, mx, base - 205 * u, 30 * u); mg.addColorStop(0, 'rgba(255,210,80,.55)'); mg.addColorStop(1, 'rgba(255,210,80,0)'); ctx.fillStyle = mg; circ(mx, base - 205 * u, 30 * u); ctx.fill();
        // tol layang & mobil
        ctx.fillStyle = '#20263f'; ctx.fillRect(v.x, base + 20 * u, v.w, 5 * u);
        for (let k = 0; k < 14; k++) { const cx = v.x + ((C.hash(k, 61) * v.w * 2 + T0 * (60 + 40 * C.hash(k, 62)) * u * (k % 2 ? 1 : -1)) % v.w + v.w) % v.w; ctx.fillStyle = k % 2 ? '#ff3b30' : '#fff7c2'; ctx.fillRect(cx, base + 18 * u, 3 * u, 2 * u); }
      }
    }
  } else if (L === 'pyramids') {
    layer(v, offF * 0.6, hz, 30 * u, trk.far, x => sil(x, 1, 0.5) * 0.4 + 0.5, u);
    rep(offF * 0.9, 700 * u, v, (x, i) => { const base = hz - 4 * u; [[0, 150], [170, 115], [290, 70]].forEach(p => { const px = x + p[0] * u, ph = p[1] * u; ctx.fillStyle = '#e0a868'; ctx.beginPath(); ctx.moveTo(px - ph, base); ctx.lineTo(px, base - ph); ctx.lineTo(px + ph * 0.25, base); ctx.fill(); ctx.fillStyle = '#b97c40'; ctx.beginPath(); ctx.moveTo(px + ph * 0.25, base); ctx.lineTo(px, base - ph); ctx.lineTo(px + ph, base); ctx.fill(); }); });
    haze(v, hz, trk.haze, 0.55, u);
    layer(v, offM, hz + 40 * u, 45 * u, trk.mid, x => Math.abs(sil(x, 6, 0.8)) + 0.2, u);
    rep(offM * 0.8, 600 * u, v, (x, i) => { for (let k = 0; k < 4; k++) { const cx = x + k * 22 * u, cy = hz + 22 * u; ctx.fillStyle = '#7a5530'; ctx.beginPath(); ctx.ellipse(cx, cy, 7 * u, 3 * u, 0, 0, TAU); ctx.fill(); ctx.fillRect(cx - 5 * u, cy, 1.5 * u, 6 * u); ctx.fillRect(cx + 4 * u, cy, 1.5 * u, 6 * u); ctx.fillRect(cx + 6 * u, cy - 7 * u, 1.5 * u, 6 * u); } });
  } else if (L === 'alps') {
    const peak = x => { const p = ((x % 260) + 260) % 260, d = Math.abs(p - 130) / 130; return (1 - d) * (0.6 + 0.7 * C.hash(Math.floor(x / 260), 3)) + 0.05 * Math.sin(x * 0.4); };
    layer(v, offF, hz, 140 * u, '#9fb2c9', peak, u);
    ctx.save(); ctx.beginPath(); ctx.rect(v.x, v.y, v.w, hz - 60 * u - v.y); ctx.clip(); layer(v, offF, hz, 140 * u, '#ffffff', peak, u); ctx.restore();
    rep(offF, 260 * u, v, (x, i) => { ctx.fillStyle = 'rgba(80,110,150,.25)'; ctx.beginPath(); ctx.moveTo(x + 130 * u, hz - peak(130 + i * 260) * 140 * u); ctx.lineTo(x + 260 * u, hz); ctx.lineTo(x + 150 * u, hz); ctx.fill(); });
    haze(v, hz, trk.haze, 0.5, u);
    const c0x = v.x - 20 * u, c0y = hz - 150 * u, c1x = v.x + v.w + 20 * u, c1y = hz - 40 * u;
    ctx.strokeStyle = '#3a4250'; ctx.lineWidth = 1.2 * DPR; ctx.beginPath(); ctx.moveTo(c0x, c0y); ctx.lineTo(c1x, c1y); ctx.stroke();
    const p = (T0 * 0.04) % 1, kx = c0x + (c1x - c0x) * p, ky = c0y + (c1y - c0y) * p;
    ctx.fillStyle = '#d0021b'; ctx.fillRect(kx - 9 * u, ky + 6 * u, 18 * u, 13 * u); ctx.fillStyle = '#bfe6ff'; ctx.fillRect(kx - 7 * u, ky + 9 * u, 14 * u, 5 * u); line(ctx, [kx, ky], [kx, ky + 6 * u], 1.2 * DPR, '#3a4250');
    layer(v, offM, hz + 40 * u, 45 * u, trk.mid, x => sil(x, 3, 1.3) * 0.5 + 0.5, u);
    rep(offM, 24 * u, v, (x, i) => { const h = (14 + C.hash(i, 3) * 10) * u, base = hz + 40 * u - (sil((x - v.x + offM) / u, 3, 1.3) * 0.5 + 0.5) * 45 * u + 3 * u; ctx.fillStyle = '#5f7d86'; ctx.beginPath(); ctx.moveTo(x - 5 * u, base); ctx.lineTo(x, base - h); ctx.lineTo(x + 5 * u, base); ctx.fill(); });
  } else if (L === 'moon') {
    layer(v, offF, hz, 50 * u, trk.far, x => sil(x, 2, 0.8) * 0.3 + 0.5, u);
    layer(v, offM, hz + 35 * u, 30 * u, trk.mid, x => { const p = ((x % 180) + 180) % 180, d = (p - 90) / 40; return Math.abs(d) < 1 ? 0.4 + 0.25 * (1 - d * d) - (Math.abs(d) < 0.7 ? 0.35 * (1 - d * d / 0.49) : 0) : 0.4; }, u);
  } else {
    layer(v, offF, hz, 70 * u, trk.far, x => sil(x, 1, 0.7) * 0.8 + 0.6, u);
    haze(v, hz, trk.haze, 0.45, u);
    layer(v, offM, hz + 35 * u, 45 * u, trk.mid, x => sil(x, 3, 1.4) * 0.6 + 0.5, u);
  }
}

function drawGround(v, cam, ppm, ox, SX, SY, trk, T) {
  const step = 4 * DPR, pts = [], wxs = [];
  for (let sx = v.x - step; sx <= v.x + v.w + step; sx += step) { const wx = cam.x + (sx - ox) / ppm; wxs.push(wx); pts.push(sx, SY(T.height(wx))); }
  const path = () => { ctx.beginPath(); ctx.moveTo(pts[0], v.y + v.h + 10); for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.lineTo(pts[pts.length - 2], v.y + v.h + 10); ctx.closePath(); };
  const top = SY(cam.y + 2), gg = ctx.createLinearGradient(0, top, 0, top + 16 * ppm); gg.addColorStop(0, trk.ground[0]); gg.addColorStop(1, trk.ground[1]);
  path(); ctx.fillStyle = gg; ctx.fill();
  ctx.save(); path(); ctx.clip();
  // lapisan tanah (strata)
  const strip = (d, w, col) => { ctx.beginPath(); for (let i = 0; i < pts.length; i += 2) i ? ctx.lineTo(pts[i], pts[i + 1] + d * ppm) : ctx.moveTo(pts[i], pts[i + 1] + d * ppm); ctx.strokeStyle = col; ctx.lineWidth = w * ppm; ctx.stroke(); };
  strip(1.4, 0.5, 'rgba(0,0,0,.08)'); strip(3.2, 0.9, 'rgba(255,255,255,.05)'); strip(5.5, 1.2, 'rgba(0,0,0,.1)');
  // kerikil / tekstur
  const wl = wxs[0], wr = wxs[wxs.length - 1], sp = 0.55;
  for (let i = Math.floor(wl / sp); i <= Math.ceil(wr / sp); i++) {
    const r = C.hash(((i % 100000) + 100000) % 100000, trk.seed + 70); if (r > 0.6) continue;
    const x = i * sp, d = 0.45 + C.hash(i, trk.seed + 71) * 4.5, sz = (0.05 + C.hash(i, trk.seed + 72) * 0.13) * ppm;
    ctx.fillStyle = r < 0.3 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.12)';
    ctx.beginPath(); ctx.ellipse(SX(x), SY(T.height(x) - d), sz * 1.4, sz, C.hash(i, 9), 0, TAU); ctx.fill();
  }
  ctx.restore();
  // permukaan
  const surfLine = (d, w, col, dash) => { if (dash) ctx.setLineDash(dash); ctx.beginPath(); for (let i = 0; i < pts.length; i += 2) i ? ctx.lineTo(pts[i], pts[i + 1] + d * ppm) : ctx.moveTo(pts[i], pts[i + 1] + d * ppm); ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, w * ppm); ctx.lineJoin = 'round'; ctx.stroke(); if (dash) ctx.setLineDash([]); };
  surfLine(0.17, 0.38, trk.surfCol); surfLine(0.38, 0.06, 'rgba(0,0,0,.2)');
  if (trk.grassTop) {
    surfLine(0.05, 0.14, trk.grassTop);
    if (ppm > 7) { ctx.strokeStyle = trk.grassTop; ctx.lineWidth = Math.max(1, 0.045 * ppm); ctx.beginPath(); for (let i = Math.floor(wl / 0.16); i <= wr / 0.16; i++) { const x = i * 0.16, h = (0.12 + C.hash(i, 13) * 0.22) * ppm, X = SX(x), Y = SY(T.height(x)); ctx.moveTo(X, Y); ctx.lineTo(X + (C.hash(i, 14) - 0.5) * 0.12 * ppm + Math.sin(T0 * 2 + i * 0.3) * 0.03 * ppm, Y - h); } ctx.stroke(); }
  }
  if (trk.surfCol === '#ffffff' || trk.surface === 'snow' || trk.surface === 'ice') { surfLine(0.3, 0.08, 'rgba(120,160,210,.45)'); }
  if (trk.id === 'jakarta') { surfLine(0.02, 0.05, 'rgba(255,255,255,.55)'); surfLine(0.55, 0.08, 'rgba(255,214,10,.75)', [1.5 * ppm, 1.5 * ppm]); surfLine(0.12, 0.1, 'rgba(255,90,200,.12)'); }
  if (trk.id === 'kuta' || trk.id === 'sahara' || trk.id === 'bromo') { ctx.strokeStyle = 'rgba(0,0,0,.1)'; ctx.lineWidth = Math.max(1, 0.04 * ppm); for (let i = Math.floor(wl / 1.1); i <= wr / 1.1; i++) { const x = i * 1.1, X = SX(x), Y = SY(T.height(x) - 0.6 - C.hash(i, 3) * 0.6); ctx.beginPath(); ctx.arc(X, Y, 0.35 * ppm, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); } }
  if (trk.id === 'bulan') { ctx.fillStyle = 'rgba(0,0,0,.18)'; for (let i = Math.floor(wl / 2.3); i <= wr / 2.3; i++) { if (C.hash(i, 5) > 0.5) continue; const x = i * 2.3, X = SX(x), Y = SY(T.height(x) - 0.25); ctx.beginPath(); ctx.ellipse(X, Y, (0.3 + C.hash(i, 6) * 0.4) * ppm, 0.1 * ppm, 0, 0, TAU); ctx.fill(); } }
  return { pts, wxs };
}
function drawZones(T, SX, SY, ppm, cam, wl, wr) {
  const L = T.L, k0 = Math.floor(wl / L);
  for (let k = k0; k <= k0 + 1; k++) for (const z of T.zones) {
    const a = z.x0 + k * L, b = z.x1 + k * L; if (b < wl || a > wr) continue;
    const top = [], bot = []; for (let x = a; x <= b + 0.01; x += 0.3) { const h = T.height(x); top.push(SX(x), SY(h + (z.t === 'water' ? 0.14 : z.t === 'mud' ? 0.07 : 0.04))); bot.push(SX(x), SY(h - 0.32)); }
    const fillBand = col => { ctx.beginPath(); ctx.moveTo(top[0], top[1]); for (let i = 2; i < top.length; i += 2) ctx.lineTo(top[i], top[i + 1]); for (let i = bot.length - 2; i >= 0; i -= 2) ctx.lineTo(bot[i], bot[i + 1]); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
    const topLine = (col, w, dy) => { ctx.beginPath(); for (let i = 0; i < top.length; i += 2) i ? ctx.lineTo(top[i], top[i + 1] + (dy || 0)) : ctx.moveTo(top[i], top[i + 1] + (dy || 0)); ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, w * ppm); ctx.stroke(); };
    if (z.t === 'water') { fillBand(race.trk.night ? 'rgba(40,70,140,.7)' : 'rgba(70,150,220,.62)'); topLine('rgba(255,255,255,.7)', 0.05); for (let i = 0; i < top.length - 2; i += 6) { const ph = Math.sin(T0 * 4 + i); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(top[i], top[i + 1] + 0.1 * ppm, (0.2 + 0.15 * ph) * ppm, 0.04 * ppm, 0, 0, TAU); ctx.stroke(); } if (race.trk.night) topLine('rgba(255,90,200,.35)', 0.03, 0.06 * ppm); }
    else if (z.t === 'mud') { fillBand('#3a2513'); topLine('rgba(255,255,255,.18)', 0.03); ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < top.length; i += 8) { ctx.beginPath(); ctx.ellipse(top[i], top[i + 1] + 0.06 * ppm, 0.12 * ppm, 0.03 * ppm, 0, 0, TAU); ctx.fill(); } }
    else if (z.t === 'ice') { fillBand('rgba(190,235,255,.92)'); topLine('#ffffff', 0.04); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = Math.max(1, 0.025 * ppm); for (let i = 0; i < top.length - 4; i += 10) { ctx.beginPath(); ctx.moveTo(top[i], top[i + 1] + 0.08 * ppm); ctx.lineTo(top[i] + 0.6 * ppm, top[i + 1] + 0.22 * ppm); ctx.stroke(); } }
    else if (z.t === 'lava' || z.t === 'bluefire') {
      const bl = z.t === 'bluefire', fl = 0.8 + 0.2 * Math.sin(T0 * 9 + z.x0);
      const lg = ctx.createLinearGradient(0, top[1] - 0.2 * ppm, 0, top[1] + 0.4 * ppm); lg.addColorStop(0, bl ? '#bfe6ff' : '#ffe07a'); lg.addColorStop(0.4, bl ? '#2f8bff' : '#ff6a1f'); lg.addColorStop(1, bl ? '#0a2a6a' : '#8a1a05');
      fillBand(lg); ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < top.length; i += 6) { const gx = top[i], gy = top[i + 1], gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, 1.2 * ppm * fl); gr.addColorStop(0, bl ? 'rgba(60,150,255,.35)' : 'rgba(255,120,30,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; circ(gx, gy, 1.2 * ppm * fl); ctx.fill();
        if (bl) { ctx.fillStyle = 'rgba(120,190,255,.7)'; ctx.beginPath(); ctx.moveTo(gx - 0.12 * ppm, gy); ctx.quadraticCurveTo(gx, gy - (0.5 + 0.3 * Math.sin(T0 * 11 + i)) * ppm, gx + 0.12 * ppm, gy); ctx.fill(); }
        else if (C.hash(i, Math.floor(T0 * 3)) < 0.3) { ctx.fillStyle = 'rgba(255,200,80,.8)'; circ(gx, gy - 0.05 * ppm, 0.08 * ppm); ctx.fill(); } }
      ctx.restore(); }
    else if (z.t === 'boost') {
      fillBand('rgba(10,20,40,.85)'); topLine('#00e5ff', 0.05);
      ctx.save(); ctx.beginPath(); ctx.moveTo(top[0], top[1]); for (let i = 2; i < top.length; i += 2) ctx.lineTo(top[i], top[i + 1]); for (let i = bot.length - 2; i >= 0; i -= 2) ctx.lineTo(bot[i], bot[i + 1]); ctx.closePath(); ctx.clip();
      ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = Math.max(1.5, 0.07 * ppm); const ph = (T0 * 3) % 1;
      for (let x = a + ph * 0.8; x < b; x += 0.8) { const X = SX(x), Y = SY(T.height(x)); ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T0 * 10 + x); ctx.beginPath(); ctx.moveTo(X - 0.15 * ppm, Y - 0.04 * ppm); ctx.lineTo(X + 0.1 * ppm, Y + 0.1 * ppm); ctx.lineTo(X - 0.15 * ppm, Y + 0.24 * ppm); ctx.stroke(); }
      ctx.restore(); ctx.globalAlpha = 1; }
    else if (z.t === 'bounce') {
      const jg = ctx.createLinearGradient(0, top[1] - 0.2 * ppm, 0, top[1] + 0.4 * ppm); jg.addColorStop(0, '#ff9cf0'); jg.addColorStop(1, '#b0159a'); fillBand(jg);
      topLine('rgba(255,255,255,.8)', 0.04, -0.02 * ppm * Math.abs(Math.sin(T0 * 6)));
      ctx.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < top.length; i += 8) { ctx.beginPath(); ctx.ellipse(top[i], top[i + 1] + 0.08 * ppm, 0.15 * ppm, 0.04 * ppm, 0, 0, TAU); ctx.fill(); } }
    else if (z.t === 'oil') { fillBand('rgba(15,12,10,.92)'); const sx = top[0], ex = top[top.length - 2], og = ctx.createLinearGradient(sx, 0, ex, 0); ['#ff3b30', '#ffcc00', '#34c759', '#0a84ff', '#bf5af2'].forEach((c, i) => og.addColorStop(i / 4, c)); ctx.globalAlpha = 0.45; topLine(og, 0.05, 0.05 * ppm); ctx.globalAlpha = 1; }
  }
}
function drawProps(T, SX, SY, ppm, wl, wr) {
  const L = T.L, k0 = Math.floor(wl / L);
  for (let k = k0; k <= k0 + 1; k++) for (const p of T.props) {
    const x = p.x + k * L; if (x < wl - 3 || x > wr + 3) continue;
    const base = (T.height(x - p.w * 0.9) + T.height(x + p.w * 0.9)) / 2, X = SX(x), Y = SY(base) + 0.1 * ppm, w = p.w * ppm, h = p.h * ppm;
    if (p.t === 'log' || p.t === 'driftwood') {
      const r = Math.min(w / 2, h) * 1.05, cy = Y - r * 0.92, lg = ctx.createRadialGradient(X - r * 0.3, cy - r * 0.3, r * 0.1, X, cy, r);
      lg.addColorStop(0, p.t === 'log' ? '#c99a64' : '#c8b9a2'); lg.addColorStop(1, p.t === 'log' ? '#6b4423' : '#7d7062'); ctx.fillStyle = lg; circ(X, cy, r); ctx.fill();
      ctx.strokeStyle = p.t === 'log' ? 'rgba(90,55,25,.6)' : 'rgba(90,80,70,.5)'; ctx.lineWidth = Math.max(1, 0.025 * ppm); for (let q = 1; q <= 3; q++) { ctx.beginPath(); ctx.arc(X, cy, r * q / 4, 0, TAU); ctx.stroke(); }
      ctx.strokeStyle = '#3f2814'; ctx.lineWidth = Math.max(1, 0.05 * ppm); circ(X, cy, r); ctx.stroke();
      if (p.t === 'log') { ctx.fillStyle = '#3f7a2c'; ctx.beginPath(); ctx.ellipse(X - r * 0.2, cy - r * 0.95, r * 0.45, r * 0.15, 0, 0, TAU); ctx.fill(); }
    } else if (p.t === 'pipe') {
      const r = Math.min(w / 2, h) * 1.05, cy = Y - r * 0.92, pg = ctx.createRadialGradient(X - r * 0.35, cy - r * 0.35, r * 0.05, X, cy, r); pg.addColorStop(0, '#f2f4f6'); pg.addColorStop(0.5, '#9aa3ad'); pg.addColorStop(1, '#4a525c');
      ctx.fillStyle = '#555'; ctx.fillRect(X - r * 0.15, cy, r * 0.3, Y - cy); ctx.fillStyle = pg; circ(X, cy, r); ctx.fill(); ctx.strokeStyle = '#ffcc00'; ctx.lineWidth = Math.max(1, 0.06 * ppm); circ(X, cy, r * 0.97); ctx.stroke(); ctx.fillStyle = '#2b3036'; circ(X, cy, r * 0.55); ctx.fill();
    } else if (p.t === 'boulder') {
      const bg = ctx.createLinearGradient(X, Y - h, X, Y); bg.addColorStop(0, race.trk.id === 'bulan' ? '#c9c9d0' : '#a39c94'); bg.addColorStop(1, race.trk.id === 'bulan' ? '#55555c' : '#4e4842');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(X - w * 0.55, Y); ctx.quadraticCurveTo(X - w * 0.5, Y - h * 0.9, X - w * 0.1, Y - h * 1.08); ctx.quadraticCurveTo(X + w * 0.4, Y - h * 1.05, X + w * 0.55, Y); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = Math.max(1, 0.04 * ppm); ctx.beginPath(); ctx.moveTo(X - w * 0.35, Y - h * 0.7); ctx.quadraticCurveTo(X - w * 0.1, Y - h * 1.0, X + w * 0.2, Y - h * 0.95); ctx.stroke();
    } else if (p.t === 'barrier') {
      ctx.fillStyle = '#c9c6bf'; ctx.beginPath(); ctx.moveTo(X - w * 0.5, Y); ctx.lineTo(X - w * 0.3, Y - h * 0.3); ctx.lineTo(X - w * 0.16, Y - h * 1.05); ctx.lineTo(X + w * 0.16, Y - h * 1.05); ctx.lineTo(X + w * 0.3, Y - h * 0.3); ctx.lineTo(X + w * 0.5, Y); ctx.fill();
      ctx.save(); ctx.clip(); for (let q = -4; q < 6; q++) { ctx.fillStyle = q % 2 ? '#d0021b' : '#f2f2f2'; ctx.beginPath(); ctx.moveTo(X - w * 0.5 + q * 0.25 * ppm, Y - h * 0.55); ctx.lineTo(X - w * 0.5 + (q + 1) * 0.25 * ppm, Y - h * 0.55); ctx.lineTo(X - w * 0.5 + (q + 1.4) * 0.25 * ppm, Y - h * 1.05); ctx.lineTo(X - w * 0.5 + (q + 0.4) * 0.25 * ppm, Y - h * 1.05); ctx.fill(); } ctx.restore();
    } else if (p.t === 'hay') {
      const hg = ctx.createLinearGradient(X, Y - h, X, Y); hg.addColorStop(0, '#f0cf6e'); hg.addColorStop(1, '#b8902f'); ctx.fillStyle = hg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X - w * 0.5, Y - h * 1.05, w, h * 1.05, 0.15 * ppm) : ctx.rect(X - w * 0.5, Y - h * 1.05, w, h * 1.05); ctx.fill();
      ctx.strokeStyle = 'rgba(120,90,30,.5)'; ctx.lineWidth = Math.max(1, 0.02 * ppm); for (let q = 0; q < 8; q++) { ctx.beginPath(); ctx.moveTo(X - w * 0.45 + q * w * 0.12, Y - h); ctx.lineTo(X - w * 0.42 + q * w * 0.12, Y - h * 0.1); ctx.stroke(); }
      ctx.fillStyle = '#c0392b'; ctx.fillRect(X - w * 0.28, Y - h * 1.05, 0.06 * ppm, h * 1.05); ctx.fillRect(X + w * 0.22, Y - h * 1.05, 0.06 * ppm, h * 1.05);
    }
  }
}
const wx2 = [];
function drawWeather(v, cam, u, trk) {
  const w = trk.weather, wind = C.windAt(trk, T0);
  if (w === 'rain') {
    ctx.fillStyle = 'rgba(20,30,50,.12)'; ctx.fillRect(v.x, v.y, v.w, v.h);
    ctx.strokeStyle = 'rgba(190,210,255,.45)'; ctx.lineWidth = 1.2 * DPR; ctx.beginPath();
    for (let i = 0; i < 140; i++) { const sp = (700 + 400 * C.hash(i, 81)) * u, x = v.x + ((C.hash(i, 82) * v.w * 1.3 - cam.x * 8 * u - T0 * sp * 0.25) % v.w + v.w) % v.w, y = v.y + ((C.hash(i, 83) * v.h + T0 * sp) % v.h); ctx.moveTo(x, y); ctx.lineTo(x - 4 * u, y + 16 * u); }
    ctx.stroke();
    if (trk.id === 'kalimantan' && C.hash(Math.floor(T0 * 2), 7) < 0.02) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(v.x, v.y, v.w, v.h); }
  } else if (w === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 90; i++) { const fx = ((C.hash(i, 9) * v.w - cam.x * 6 * u + Math.sin(T0 + i) * 20 * u) % v.w + v.w) % v.w, fy = (C.hash(i, 10) * v.h + T0 * (35 + 40 * C.hash(i, 11)) * u) % v.h; circ(v.x + fx, v.y + fy, (1 + 2 * C.hash(i, 12)) * DPR); ctx.fill(); }
  } else if (w === 'ash') {
    for (let i = 0; i < 70; i++) { const fx = ((C.hash(i, 9) * v.w - cam.x * 6 * u + T0 * wind * 25 * u) % v.w + v.w) % v.w, fy = (C.hash(i, 10) * v.h + T0 * (15 + 20 * C.hash(i, 11)) * u) % v.h; ctx.fillStyle = C.hash(i, 13) < 0.5 ? 'rgba(90,85,80,.7)' : 'rgba(200,195,190,.6)'; ctx.fillRect(v.x + fx, v.y + fy, 2.5 * DPR, 1.6 * DPR); }
  } else if (w === 'sandstorm') {
    const k = 0.14 + 0.08 * Math.sin(T0 * 0.4) + Math.abs(wind) * 0.02; ctx.fillStyle = `rgba(225,165,95,${k})`; ctx.fillRect(v.x, v.y, v.w, v.h);
    ctx.strokeStyle = 'rgba(240,200,140,.5)'; ctx.lineWidth = 1.2 * DPR; ctx.beginPath();
    for (let i = 0; i < 70; i++) { const x = v.x + ((C.hash(i, 91) * v.w - T0 * (500 + 300 * C.hash(i, 92)) * u * Math.sign(wind || 1) - cam.x * 6 * u) % v.w + v.w) % v.w, y = v.y + C.hash(i, 93) * v.h; ctx.moveTo(x, y); ctx.lineTo(x + 18 * u, y + 1 * u); }
    ctx.stroke();
  } else if (w === 'heat') {
    const g = ctx.createLinearGradient(0, v.y + v.h * 0.5, 0, v.y + v.h); g.addColorStop(0, 'rgba(255,150,60,0)'); g.addColorStop(1, 'rgba(255,150,60,.12)'); ctx.fillStyle = g; ctx.fillRect(v.x, v.y, v.w, v.h);
  } else if (w === 'leaves') {
    for (let i = 0; i < 26; i++) { const fx = ((C.hash(i, 9) * v.w - cam.x * 7 * u + Math.sin(T0 * 0.8 + i) * 30 * u) % v.w + v.w) % v.w, fy = (C.hash(i, 10) * v.h + T0 * (20 + 20 * C.hash(i, 11)) * u) % v.h; ctx.save(); ctx.translate(v.x + fx, v.y + fy); ctx.rotate(T0 * 2 + i); ctx.fillStyle = ['#7cb342', '#c0ca33', '#ef9a3a'][i % 3]; ctx.beginPath(); ctx.ellipse(0, 0, 4 * u, 1.8 * u, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  } else if (w === 'petals') {
    for (let i = 0; i < 34; i++) { const fx = ((C.hash(i, 9) * v.w - cam.x * 7 * u + Math.sin(T0 * 0.8 + i) * 30 * u + T0 * 20 * u) % v.w + v.w) % v.w, fy = (C.hash(i, 10) * v.h + T0 * (18 + 16 * C.hash(i, 11)) * u) % v.h; ctx.save(); ctx.translate(v.x + fx, v.y + fy); ctx.rotate(T0 * 2 + i); ctx.fillStyle = i % 3 ? '#ffb7d5' : '#ffe0ee'; ctx.beginPath(); ctx.ellipse(0, 0, 3.2 * u, 1.8 * u, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  } else if (w === 'embers') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 60; i++) { const fx = ((C.hash(i, 9) * v.w - cam.x * 6 * u + Math.sin(T0 + i) * 12 * u) % v.w + v.w) % v.w, fy = v.h - ((C.hash(i, 10) * v.h + T0 * (30 + 40 * C.hash(i, 11)) * u) % v.h); ctx.fillStyle = `rgba(255,${120 + Math.floor(C.hash(i, 3) * 100)},40,${0.5 + 0.5 * Math.sin(T0 * 8 + i)})`; circ(v.x + fx, v.y + fy, (1 + C.hash(i, 12) * 1.8) * DPR); ctx.fill(); }
    ctx.restore(); ctx.fillStyle = 'rgba(255,80,20,.08)'; ctx.fillRect(v.x, v.y, v.w, v.h);
  } else if (w === 'sulfur') {
    for (let i = 0; i < 9; i++) { const t = (T0 * 0.04 + C.hash(i, 5)) % 1, x = v.x + ((C.hash(i, 6) * v.w * 1.5 - cam.x * 4 * u + t * v.w * 0.6) % (v.w * 1.5) + v.w * 1.5) % (v.w * 1.5) - v.w * 0.25, y = v.y + v.h * (0.35 + 0.5 * C.hash(i, 7)) - t * 60 * u, r = (60 + 80 * C.hash(i, 8)) * u;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(240,236,190,${0.28 * Math.sin(t * Math.PI)})`); g.addColorStop(1, 'rgba(240,236,190,0)'); ctx.fillStyle = g; circ(x, y, r); ctx.fill(); }
  } else if (w === 'dust') {
    const k = 0.16 + 0.1 * Math.sin(T0 * 0.3); ctx.fillStyle = `rgba(190,90,40,${k})`; ctx.fillRect(v.x, v.y, v.w, v.h);
    ctx.strokeStyle = 'rgba(230,140,90,.45)'; ctx.lineWidth = 1.2 * DPR; ctx.beginPath(); for (let i = 0; i < 60; i++) { const x = v.x + ((C.hash(i, 91) * v.w - T0 * (400 + 300 * C.hash(i, 92)) * u - cam.x * 6 * u) % v.w + v.w) % v.w, y = v.y + C.hash(i, 93) * v.h; ctx.moveTo(x, y); ctx.lineTo(x + 16 * u, y + 1 * u); } ctx.stroke();
  } else if (w === 'gulls') {
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 1.4 * DPR;
    for (let k = 0; k < 5; k++) { const bx = v.x + ((T0 * (25 + k * 4) * u + C.hash(k, 41) * v.w * 2) % (v.w * 1.4)) - v.w * 0.2, by = v.y + v.h * (0.12 + C.hash(k, 42) * 0.22) + Math.sin(T0 + k) * 5 * u, f = Math.sin(T0 * 7 + k) * 4 * u; ctx.beginPath(); ctx.moveTo(bx - 8 * u, by - f); ctx.quadraticCurveTo(bx - 3 * u, by - 3 * u, bx, by); ctx.quadraticCurveTo(bx + 3 * u, by - 3 * u, bx + 8 * u, by - f); ctx.stroke(); }
  }
}
function drawBikeWorld(b, SX, SY, ppm, isFocus) {
  const spec = b.spec, X = spec.build.extras || {}, night = race.trk.night;
  // bayangan
  const gh = b.T.height(b.x), alt = Math.max(0, b.y - gh - 0.72), sa = clamp(0.4 - alt * 0.04, 0.06, 0.4);
  ctx.fillStyle = `rgba(0,0,0,${sa})`; ctx.beginPath(); ctx.ellipse(SX(b.x), SY(gh) + 0.06 * ppm, (0.95 + alt * 0.06) * ppm, 0.11 * ppm, 0, 0, TAU); ctx.fill();
  if (X.neon && !b.crashed) { const nx = SX(b.x), ny = SY(Math.min(b.y - 0.4, gh + 0.3)), ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, 1.4 * ppm); const nc = spec.build.paint.accent; ng.addColorStop(0, rgba(nc, night ? 0.75 : 0.45)); ng.addColorStop(1, rgba(nc, 0)); ctx.fillStyle = ng; ctx.beginPath(); ctx.ellipse(nx, ny, 1.4 * ppm, 0.5 * ppm, 0, 0, TAU); ctx.fill(); }
  if ((night || race.trk.overcast) && !b.crashed) {
    ctx.save(); ctx.translate(SX(b.x), SY(b.y)); ctx.scale(ppm, -ppm); ctx.rotate(b.a);
    const len = X.lightbar ? 11 : 7, g = ctx.createLinearGradient(0.6, 0, len, 0); g.addColorStop(0, `rgba(255,250,210,${X.lightbar ? 0.5 : 0.32})`); g.addColorStop(1, 'rgba(255,250,200,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0.62, 0.5); ctx.lineTo(len, 1.9); ctx.lineTo(len, -1.5); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  if (X.trail && !b.crashed) {
    b.trail = b.trail || []; b.trail.push([b.x - Math.cos(b.a) * 0.9, b.y - Math.sin(b.a) * 0.9 + 0.1]); if (b.trail.length > 26) b.trail.shift();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let k = 1; k < b.trail.length; k++) { ctx.strokeStyle = rgba(spec.build.paint.accent, k / b.trail.length * 0.8); ctx.lineWidth = (0.05 + 0.18 * k / b.trail.length) * ppm; ctx.beginPath(); ctx.moveTo(SX(b.trail[k - 1][0]), SY(b.trail[k - 1][1])); ctx.lineTo(SX(b.trail[k][0]), SY(b.trail[k][1])); ctx.stroke(); }
    ctx.restore();
  } else if (b.trail) b.trail.length = 0;
  if (spec.special && !b.crashed) { const ax = SX(b.x), ay = SY(b.y + 0.4), ar = (1.6 + (b.turboOn ? 0.6 : 0) + 0.15 * Math.sin(T0 * 5)) * ppm, ag = ctx.createRadialGradient(ax, ay, 0, ax, ay, ar); ag.addColorStop(0, `rgba(255,196,0,${b.turboOn ? 0.35 : 0.18})`); ag.addColorStop(1, 'rgba(255,196,0,0)'); ctx.fillStyle = ag; circ(ax, ay, ar); ctx.fill();
    if (b.turboOn && parts.length < 320) parts.push({ x: b.x - 0.9 + Math.random() * 0.4, y: b.y + Math.random() * 0.8, vx: b.vx * 0.5, vy: Math.random() * 1.5, life: 0, max: 0.5, size: 0.06, col: '#ffd23f', glow: true }); }
  b.vc = b.vc || [0, 0]; for (let k = 0; k < 2; k++) b.vc[k] += (Math.min(0.13, b.comp[k] * 1.6) - b.vc[k]) * 0.35;
  ctx.save(); ctx.translate(SX(b.x), SY(b.y)); ctx.scale(ppm, -ppm); ctx.rotate(b.a);
  drawMoto(ctx, spec, { rot: b.wheelRot, comp: b.vc, heat: b.heat || 0, night, brake: b.braking, turbo: b.turboOn, t: T0 });
  if (!b.crashed) drawRider(ctx, b, spec);
  ctx.restore();
  if (b.crashed && b.rider) { const r = b.rider; ctx.save(); ctx.translate(SX(r.x), SY(r.y)); ctx.scale(ppm, -ppm); ctx.rotate(r.a); drawRider(ctx, b, spec, TUMBLE); ctx.restore(); }
}

function drawWorld(v, cam, fb) {
  const trk = race.trk, T = race.T, ppm = v.h / cam.vm, u = v.h / 400;
  const sk = (cam.shake || 0) * v.h * 0.018, ox = v.x + v.w * 0.4 + (Math.random() - 0.5) * sk, oy = v.y + v.h * 0.6 + (Math.random() - 0.5) * sk;
  const SX = wx => ox + (wx - cam.x) * ppm, SY = wy => oy - (wy - cam.y) * ppm;
  drawSky(v, trk, cam, u);
  const hz = v.y + v.h * 0.6 + clamp(cam.y * u * 1.2, -v.h * 0.15, v.h * 0.3);
  drawLandmark(v, cam, u, hz, trk);
  const wl = cam.x - (v.w * 0.4) / ppm - 6, wr = cam.x + (v.w * 0.6) / ppm + 6;
  // dekorasi dekat
  const sp = trk.decoSpace, N = Math.max(1, Math.floor(T.L / sp));
  for (let i = Math.floor((wl - 10) / sp); i <= Math.ceil((wr + 10) / sp); i++) {
    const iw = ((i % N) + N) % N; if (C.hash(iw, trk.seed + 2) < 0.22) continue;
    const x = i * sp + C.hash(iw, trk.seed) * sp * 0.5, xm = ((x % T.L) + T.L) % T.L;
    if (!trk.training && (xm < 14 || xm > T.L - 14)) continue;
    const type = trk.deco[Math.floor(C.hash(iw, trk.seed + 1) * trk.deco.length)];
    drawDeco(type, SX(x), SY(T.height(x)) + 0.3 * ppm, ppm, C.hash(iw, trk.seed + 3), trk);
  }
  if (!trk.training) { const k0 = Math.round(cam.x / T.L); for (let k = k0 - 1; k <= k0 + 1; k++) drawGate(SX(k * T.L), SY(T.height(k * T.L)), ppm, u, k, race.laps); }
  drawGround(v, cam, ppm, ox, SX, SY, trk, T);
  drawZones(T, SX, SY, ppm, cam, wl, wr);
  drawProps(T, SX, SY, ppm, wl, wr);
  drawPicks(T, SX, SY, ppm, wl, wr, race.got && fb && fb.hid != null ? race.got[fb.hid] : null);
  if (trk.dim) { const dg = ctx.createLinearGradient(0, v.y, 0, v.y + v.h); dg.addColorStop(0, `rgba(4,8,24,${trk.dim * 0.35})`); dg.addColorStop(0.5, `rgba(4,8,24,${trk.dim})`); dg.addColorStop(1, `rgba(4,8,24,${trk.dim * 1.1})`); ctx.fillStyle = dg; ctx.fillRect(v.x, v.y, v.w, v.h); }
  if (!trk.training) { const k0 = Math.round(cam.x / T.L); for (let k = k0 - 1; k <= k0 + 1; k++) { const X = SX(k * T.L), Y = SY(T.height(k * T.L)); const q = 0.3 * ppm; for (let a = 0; a < 4; a++) for (let b2 = 0; b2 < 2; b2++) { ctx.fillStyle = (a + b2) % 2 ? '#111' : '#fff'; ctx.fillRect(X + (a - 2) * q, Y + b2 * q, q, q); } } }
  for (const p of parts) { const a = 1 - p.life / p.max; ctx.globalAlpha = a * (p.glow ? 0.9 : 0.8); ctx.fillStyle = p.col; circ(SX(p.x), SY(p.y), (p.size + (p.glow || p.drop ? 0 : p.life * 0.5)) * ppm); ctx.fill(); }
  ctx.globalAlpha = 1;
  const order = race.racers.filter(b => b !== fb).concat(fb ? [fb] : []);
  for (const b of order) drawBikeWorld(b, SX, SY, ppm, b === fb);
  drawSparks(SX, SY, ppm, order);
  if (fb) speedLines(v, fb, u);
  drawWeather(v, cam, u, trk);
  if (trk.fog) { const fg = ctx.createLinearGradient(0, v.y, 0, v.y + v.h); fg.addColorStop(0, rgba(trk.haze || '#ffffff', trk.fog * 0.75)); fg.addColorStop(1, rgba(trk.haze || '#ffffff', trk.fog * 0.35)); ctx.fillStyle = fg; ctx.fillRect(v.x, v.y, v.w, v.h); }
  for (const b of order) if (!race.demo && (b !== fb || race.focus.length === 2)) nameTag(b, SX, SY, ppm, u);
  vignette(v);
}
