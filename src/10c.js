/* ---------- penyusun latar (scene) untuk lokasi bertema ---------- */
function treeAt(kind, x, y, s, col, i) {
  if (kind === 'pine') { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 5 * s, y); ctx.lineTo(x, y - 22 * s); ctx.lineTo(x + 5 * s, y); ctx.fill(); }
  else if (kind === 'palm') { ctx.strokeStyle = shade(col, 0.7); ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - 12 * s, x + 3 * s, y - 20 * s); ctx.stroke(); ctx.fillStyle = col; for (let k = 0; k < 6; k++) { const a = -Math.PI + k * Math.PI / 5; ctx.beginPath(); ctx.ellipse(x + 3 * s + Math.cos(a) * 6 * s, y - 20 * s + Math.sin(a) * 2 * s + 2 * s, 7 * s, 1.6 * s, a, 0, TAU); ctx.fill(); } }
  else if (kind === 'acacia') { ctx.strokeStyle = col; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 10 * s); ctx.lineTo(x - 4 * s, y - 15 * s); ctx.moveTo(x, y - 10 * s); ctx.lineTo(x + 5 * s, y - 15 * s); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y - 16 * s, 13 * s, 3.2 * s, 0, 0, TAU); ctx.fill(); }
  else { const cs = kind === 'sakura' ? ['#f7a8c8', '#fbc4dc', '#e98ab0'] : kind === 'autumn' ? ['#d2691e', '#e8a23a', '#b8401c'] : kind === 'dead' ? [col, col, col] : [col, shade(col, 1.2), shade(col, 0.85)];
    ctx.fillStyle = '#4a3424'; ctx.fillRect(x - 0.8 * s, y - 8 * s, 1.6 * s, 8 * s);
    for (let k = 0; k < 3; k++) { ctx.fillStyle = cs[(k + i) % 3]; circ(x + (k - 1) * 4 * s, y - (11 + (k % 2) * 3) * s, (5 + C.hash(i + k, 9) * 2) * s); ctx.fill(); } }
}
function structAt(kind, x, base, u, col, i) {
  ctx.save();
  if (kind === 'stupa') {
    ctx.fillStyle = col; for (let k = 0; k < 7; k++) { const w = (160 - k * 18) * u, hh = 9 * u; ctx.fillRect(x - w / 2, base - (k + 1) * hh, w, hh + 0.5); ctx.fillStyle = k % 2 ? col : shade(col, 1.12); }
    ctx.fillStyle = shade(col, 1.15); for (let k = 0; k < 9; k++) { const sx = x - 56 * u + k * 14 * u; circ(sx, base - 66 * u, 4.5 * u); ctx.fill(); ctx.fillRect(sx - 0.8 * u, base - 74 * u, 1.6 * u, 6 * u); }
    ctx.beginPath(); ctx.arc(x, base - 72 * u, 14 * u, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 1.5 * u, base - 100 * u, 3 * u, 16 * u);
  } else if (kind === 'harbor') {
    for (let k = 0; k < 2; k++) { const cx = x + k * 120 * u; ctx.fillStyle = k ? '#2a6fb0' : col; ctx.fillRect(cx, base - 110 * u, 6 * u, 110 * u); ctx.fillRect(cx + 40 * u, base - 110 * u, 6 * u, 110 * u); ctx.fillRect(cx - 30 * u, base - 115 * u, 110 * u, 8 * u); ctx.fillRect(cx + 10 * u, base - 107 * u + Math.sin(T0 * 0.5 + k) * 6 * u, 14 * u, 20 * u); }
    const cc = ['#d0021b', '#0a84ff', '#ff9500', '#34c759', '#8e8e93', '#ffcc00'];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { ctx.fillStyle = cc[(r * 3 + c + i) % 6]; ctx.fillRect(x + 160 * u + c * 18 * u, base - (r + 1) * 9 * u, 17 * u, 8.5 * u); }
    ctx.fillStyle = '#2b2f38'; ctx.beginPath(); ctx.moveTo(x - 120 * u, base - 18 * u); ctx.lineTo(x - 10 * u, base - 18 * u); ctx.lineTo(x - 22 * u, base); ctx.lineTo(x - 112 * u, base); ctx.fill(); ctx.fillStyle = '#e8e8e8'; ctx.fillRect(x - 40 * u, base - 32 * u, 24 * u, 14 * u);
  } else if (kind === 'grandstand') {
    const top = base - 70 * u; ctx.fillStyle = '#4a505c'; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + 20 * u, top); ctx.lineTo(x + 220 * u, top); ctx.lineTo(x + 240 * u, base); ctx.fill();
    ctx.fillStyle = col; ctx.fillRect(x + 10 * u, top - 16 * u, 230 * u, 6 * u);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 40; c++) { const h = C.hash(i * 777 + r * 41 + c, 3); if (h < 0.2) continue; ctx.fillStyle = ['#fff', '#ff3b30', '#0a84ff', '#ffcc00', '#222'][Math.floor(h * 5)]; ctx.fillRect(x + 26 * u + c * 5 * u + r * 1.6 * u, top + 6 * u + r * 10 * u + (Math.sin(T0 * 7 + c) > 0.8 ? -1.2 * u : 0), 3 * u, 3.5 * u); }
  } else if (kind === 'pagoda') {
    for (let k = 0; k < 5; k++) { const w = (60 - k * 9) * u, y = base - k * 22 * u; ctx.fillStyle = '#3a2a26'; ctx.fillRect(x - w * 0.32, y - 16 * u, w * 0.64, 16 * u); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w / 2 - 6 * u, y - 14 * u); ctx.quadraticCurveTo(x, y - 24 * u, x + w / 2 + 6 * u, y - 14 * u); ctx.lineTo(x + w / 2, y - 18 * u); ctx.lineTo(x - w / 2, y - 18 * u); ctx.fill(); }
    ctx.fillStyle = col; ctx.fillRect(x - 1 * u, base - 140 * u, 2 * u, 34 * u);
  } else if (kind === 'windmill') {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 14 * u, base); ctx.lineTo(x - 8 * u, base - 60 * u); ctx.lineTo(x + 8 * u, base - 60 * u); ctx.lineTo(x + 14 * u, base); ctx.fill(); ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.moveTo(x - 10 * u, base - 60 * u); ctx.lineTo(x, base - 72 * u); ctx.lineTo(x + 10 * u, base - 60 * u); ctx.fill();
    const a0 = T0 * 1.2 + i; ctx.strokeStyle = '#efe6d0'; ctx.lineWidth = 5 * u; for (let k = 0; k < 4; k++) { const a = a0 + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(x, base - 62 * u); ctx.lineTo(x + Math.cos(a) * 40 * u, base - 62 * u + Math.sin(a) * 40 * u); ctx.stroke(); }
  } else if (kind === 'excav') {
    ctx.fillStyle = col; ctx.fillRect(x, base - 22 * u, 40 * u, 16 * u); ctx.fillStyle = '#333'; ctx.fillRect(x - 4 * u, base - 8 * u, 48 * u, 8 * u);
    const a = -0.6 + Math.sin(T0 * 0.8 + i) * 0.35; ctx.strokeStyle = col; ctx.lineWidth = 5 * u; ctx.beginPath(); ctx.moveTo(x + 34 * u, base - 20 * u); const ex = x + 34 * u + Math.cos(a) * 50 * u, ey = base - 20 * u + Math.sin(a) * 50 * u; ctx.lineTo(ex, ey); ctx.lineTo(ex + 22 * u, ey + 30 * u); ctx.stroke(); ctx.fillStyle = '#555'; ctx.fillRect(ex + 16 * u, ey + 28 * u, 14 * u, 8 * u);
    ctx.fillStyle = '#e0a800'; ctx.fillRect(x + 120 * u, base - 30 * u, 60 * u, 22 * u); ctx.fillStyle = '#222'; circ(x + 132 * u, base - 6 * u, 8 * u); ctx.fill(); circ(x + 168 * u, base - 6 * u, 8 * u); ctx.fill(); ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.moveTo(x + 145 * u, base - 30 * u); ctx.lineTo(x + 180 * u, base - 30 * u); ctx.lineTo(x + 175 * u, base - 44 * u); ctx.lineTo(x + 150 * u, base - 44 * u); ctx.fill();
  } else if (kind === 'ferris') {
    const cy = base - 80 * u, R = 70 * u, a0 = T0 * 0.3; ctx.strokeStyle = '#ddd'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(x - 30 * u, base); ctx.lineTo(x, cy); ctx.lineTo(x + 30 * u, base); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 3 * u; circ(x, cy, R); ctx.stroke();
    for (let k = 0; k < 10; k++) { const a = a0 + k * TAU / 10; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1 * u; ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke(); ctx.fillStyle = ['#ffcc00', '#0a84ff', '#34c759', '#bf5af2', '#ff3b30'][k % 5]; ctx.fillRect(x + Math.cos(a) * R - 5 * u, cy + Math.sin(a) * R, 10 * u, 9 * u); }
  } else if (kind === 'crystals') {
    for (let k = 0; k < 5; k++) { const cx = x + k * 26 * u, h = (40 + C.hash(k + i, 5) * 70) * u, w = (8 + C.hash(k, 6) * 8) * u; const g = ctx.createLinearGradient(cx - w, 0, cx + w, 0); g.addColorStop(0, rgba(col, 0.55)); g.addColorStop(0.5, 'rgba(255,255,255,.85)'); g.addColorStop(1, rgba(col, 0.7)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - w, base); ctx.lineTo(cx - w * 0.6, base - h * 0.85); ctx.lineTo(cx, base - h); ctx.lineTo(cx + w * 0.6, base - h * 0.85); ctx.lineTo(cx + w, base); ctx.fill(); }
  }
  ctx.restore();
}
function composeScene(v, cam, u, hz, trk) {
  for (const L of trk.scene) {
    const d = L.d || 0, off = cam.x * (2 + d * 5) * u, base = hz + (d * 60 - 5) * u;
    switch (L.t) {
      case 'hills': layer(v, off, base, (L.amp || 70 - d * 25) * u, L.col, x => sil(x, 1 + d * 3, 0.7 + d) * 0.55 + 0.6, u); break;
      case 'dunes': layer(v, off, base, (L.amp || 55) * u, L.col, x => Math.abs(sil(x, 2 + d * 4, 0.6 + d * 0.5)) * 0.9 + 0.25, u); break;
      case 'peaks': case 'fuji': {
        const pk = L.t === 'fuji' ? (x => { const p = ((x % 1400) + 1400) % 1400, dd = Math.abs(p - 700) / 330; return dd < 0.12 ? 1 - 0.05 : Math.max(0.12, 1.06 - dd * 0.95); }) : (x => { const p = ((x % 260) + 260) % 260, dd = Math.abs(p - 130) / 130; return (1 - dd) * (0.55 + 0.7 * C.hash(Math.floor(x / 260), 3 + Math.round(d * 10))) + 0.05 * Math.sin(x * 0.4); });
        const amp = (L.amp || (L.t === 'fuji' ? 190 : 140 - d * 50)) * u;
        layer(v, off, base, amp, L.col, pk, u);
        if (L.snow || L.t === 'fuji') { ctx.save(); ctx.beginPath(); ctx.rect(v.x, v.y, v.w, base - amp * (L.t === 'fuji' ? 0.72 : 0.6) - v.y); ctx.clip(); layer(v, off, base, amp, '#f4f8ff', pk, u); ctx.restore(); }
        break; }
      case 'terraces': {
        const f = x => Math.floor((sil(x, 2 + d, 0.6) * 0.5 + 0.6) * 7) / 7, amp = (L.amp || 80) * u;
        layer(v, off, base, amp, L.col, f, u);
        ctx.fillStyle = shade(L.col, 1.3); const st = 5 * DPR; for (let sx = v.x; sx <= v.x + v.w; sx += st) { const y = base - f((sx - v.x + off) / u) * amp; ctx.fillRect(sx, y, st + 0.5, 1.6 * u); }
        break; }
      case 'mesas': {
        const hs = k => 0.3 + 0.85 * C.hash(k, 7 + Math.round(d * 5)), f = x => { const seg = Math.floor(x / 180), p = ((x % 180) + 180) % 180; if (p < 150) return hs(seg); const t = (p - 150) / 30, e = t * t * (3 - 2 * t); return hs(seg) + (hs(seg + 1) - hs(seg)) * e; };
        const amp = (L.amp || 120 - d * 40) * u; layer(v, off, base, amp, L.col, f, u);
        ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let k = 0; k < 14; k++) ctx.fillRect(v.x, base - k * 11 * u, v.w, 4 * u); ctx.restore();
        break; }
      case 'karst': {
        const f = x => { let m = 0; const seg = Math.floor(x / 90); for (let k = seg - 1; k <= seg + 1; k++) { const c = k * 90 + 45 * C.hash(k, 4 + Math.round(d * 9)) + 20, w = 20 + 18 * C.hash(k, 5), h = 0.45 + 0.9 * C.hash(k, 6); const q = (x - c) / w; if (Math.abs(q) < 1) m = Math.max(m, h * Math.pow(1 - q * q, 0.35)); } return m + 0.04; };
        layer(v, off, base, (L.amp || 110 - d * 40) * u, L.col, f, u);
        break; }
      case 'water': {
        const y0 = base - 22 * u, g = ctx.createLinearGradient(0, y0, 0, y0 + 90 * u);
        if (L.mirror) { g.addColorStop(0, trk.sky[1]); g.addColorStop(1, trk.sky[0]); }
        else { g.addColorStop(0, L.col || '#2a7fb8'); g.addColorStop(1, L.col2 || L.col || '#2fc1c9'); }
        ctx.fillStyle = g; ctx.fillRect(v.x, y0, v.w, v.h);
        if (L.tri) { const cs = ['#2fb59a', '#1e3a4a', '#7a3b2e']; for (let k = 0; k < 3; k++) { const x0 = v.x + ((k * v.w * 0.36 - off * 0.3) % (v.w * 1.08) + v.w * 1.08) % (v.w * 1.08) - v.w * 0.04; ctx.fillStyle = cs[k]; ctx.beginPath(); ctx.ellipse(x0 + v.w * 0.16, y0 + 10 * u, v.w * 0.15, 12 * u, 0, 0, TAU); ctx.fill(); } }
        if (L.mirror) { ctx.globalAlpha = 0.5; drawSkyReflect(v, y0, u, trk); ctx.globalAlpha = 1; }
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1 * DPR; for (let k = 0; k < 24; k++) { const sx = v.x + ((C.hash(k, 51) * v.w - off * 0.6) % v.w + v.w) % v.w, sy = y0 + 4 * u + C.hash(k, 52) * 60 * u; ctx.globalAlpha = 0.4 + 0.4 * Math.sin(T0 * 3 + k); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 9 * u, sy); ctx.stroke(); }
        ctx.globalAlpha = 1; break; }
      case 'skyline': {
        const bw = (34 + d * 14) * u, i0 = Math.floor(off / bw) - 1;
        for (let i = i0; i < i0 + v.w / bw + 3; i++) {
          const hgt = (130 - d * 70) * u * (0.35 + C.hash(i, 20 + Math.round(d * 3))), x = v.x + i * bw - off;
          ctx.fillStyle = L.col; ctx.fillRect(x, base - hgt, bw - 3 * u, v.h);
          if (L.neon || trk.night) { const wc = L.cyber ? ['rgba(0,229,255,.7)', 'rgba(255,45,149,.7)'][i & 1] : ['rgba(255,214,120,.6)', 'rgba(120,220,255,.5)', 'rgba(255,120,200,.5)'][Math.floor(C.hash(i, 7) * 3)]; ctx.fillStyle = wc;
            for (let wy = base - hgt + 6 * u; wy < base - 6 * u; wy += 9 * u) for (let wx = x + 4 * u; wx < x + bw - 8 * u; wx += 8 * u) if (C.hash(Math.floor(wx / u) * 7 + Math.floor(wy / u), i) < 0.33) ctx.fillRect(wx, wy, 3.5 * u, 4 * u);
            if (L.cyber) { ctx.strokeStyle = wc; ctx.lineWidth = 1.2 * DPR; ctx.strokeRect(x, base - hgt, bw - 3 * u, hgt); } }
        }
        if (L.tower) { const tx = v.x + (((v.w * 0.55 - off * 0.5) % (v.w * 2)) + v.w * 2) % (v.w * 2);
          if (L.tower === 'tokyo') { ctx.strokeStyle = '#ff4a2a'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(tx - 30 * u, base); ctx.lineTo(tx, base - 200 * u); ctx.lineTo(tx + 30 * u, base); ctx.moveTo(tx - 18 * u, base - 80 * u); ctx.lineTo(tx + 18 * u, base - 80 * u); ctx.moveTo(tx - 9 * u, base - 140 * u); ctx.lineTo(tx + 9 * u, base - 140 * u); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(tx - 10 * u, base - 84 * u, 20 * u, 6 * u); }
          else if (L.tower === 'burj') { ctx.fillStyle = L.col; ctx.beginPath(); ctx.moveTo(tx - 16 * u, base); ctx.lineTo(tx - 6 * u, base - 160 * u); ctx.lineTo(tx - 1 * u, base - 250 * u); ctx.lineTo(tx + 1 * u, base - 250 * u); ctx.lineTo(tx + 6 * u, base - 150 * u); ctx.lineTo(tx + 16 * u, base); ctx.fill(); } }
        break; }
      case 'cone': {
        rep(off, 1100 * u, v, (x, i) => {
          const cx = x + 550 * u, H = 170 * u, W = 260 * u; ctx.fillStyle = L.col; ctx.beginPath(); ctx.moveTo(cx - W, base + 10 * u); ctx.lineTo(cx - 22 * u, base - H); ctx.lineTo(cx + 22 * u, base - H); ctx.lineTo(cx + W, base + 10 * u); ctx.fill();
          const glow = L.glow === 'blue' ? '60,140,255' : '255,110,30';
          const gg = ctx.createRadialGradient(cx, base - H, 0, cx, base - H, 70 * u); gg.addColorStop(0, `rgba(${glow},.75)`); gg.addColorStop(1, `rgba(${glow},0)`); ctx.fillStyle = gg; circ(cx, base - H, 70 * u); ctx.fill();
          if (L.glow === 'lava') { ctx.strokeStyle = 'rgba(255,120,30,.85)'; ctx.lineWidth = 2.5 * u; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 6 * u, base - H + 4 * u); ctx.quadraticCurveTo(cx + k * 30 * u, base - H * 0.5, cx + k * 55 * u + Math.sin(T0 + k) * 4 * u, base); ctx.stroke(); } }
          for (let k = 0; k < 6; k++) { const t = (T0 * 0.15 + k / 6) % 1; ctx.fillStyle = L.glow === 'blue' ? `rgba(220,230,200,${0.4 * (1 - t)})` : `rgba(70,60,60,${0.5 * (1 - t)})`; circ(cx + t * 70 * u, base - H - 20 * u - t * 120 * u, (14 + t * 36) * u); ctx.fill(); }
        });
        break; }
      case 'trees': {
        const sp = (22 + d * 12) * u, s = u * (0.9 + d * 0.9);
        ctx.fillStyle = L.col; ctx.fillRect(v.x, base - 2 * u, v.w, v.h);
        rep(off, sp, v, (x, i) => treeAt(L.kind, x + C.hash(i, 3) * sp * 0.5, base + Math.sin(i * 1.7) * 3 * u, s * (0.8 + C.hash(i, 4) * 0.5), L.col, i));
        break; }
      case 'struct': if (L.big) { const per = 1400 * u; rep(off + (L.off || 0) * per, per, v, (x, i) => landmarkAt(L.kind, x + 420 * u, base + 8 * u, u, L.col, i, trk)); } else rep(off, (L.kind === 'windmill' ? 300 : L.kind === 'crystals' ? 420 : 700) * u, v, (x, i) => structAt(L.kind, x + 100 * u, base + 8 * u, u, L.col, i)); break;
      case 'tulips': { const cs = ['#ff3b30', '#ffcc00', '#ff6fa8', '#bf5af2', '#ff9500']; rep(off, 120 * u, v, (x, i) => { ctx.fillStyle = cs[((i % 5) + 5) % 5]; ctx.fillRect(x, base + 10 * u, 118 * u, 20 * u); ctx.fillStyle = 'rgba(40,120,40,.6)'; for (let k = 0; k < 8; k++) ctx.fillRect(x + k * 15 * u, base + 10 * u, 2 * u, 20 * u); }); ctx.fillStyle = '#4f8a3a'; ctx.fillRect(v.x, base + 30 * u, v.w, v.h); break; }
      case 'floaters': rep(off, (360 - d * 120) * u, v, (x, i) => { const y = base - (60 + C.hash(i, 3) * 90 - d * 40) * u + Math.sin(T0 * 0.7 + i) * 6 * u, w = (50 + C.hash(i, 4) * 50) * u * (0.7 + d);
        ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w * 0.2, y + w * 0.9); ctx.fill(); ctx.fillStyle = '#6fb84a'; ctx.beginPath(); ctx.ellipse(x, y, w, 8 * u, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(x - w, y - 1, w * 2, 4 * u);
        treeAt('round', x - w * 0.3, y, u * (0.8 + d), '#3f8a3a', i); if (C.hash(i, 8) < 0.5) { ctx.fillStyle = 'rgba(160,220,255,.5)'; ctx.fillRect(x + w * 0.4, y, 3 * u, 40 * u); } }); break;
      case 'grid': {
        const y0 = base; ctx.fillStyle = '#0a0418'; ctx.fillRect(v.x, y0, v.w, v.h); ctx.strokeStyle = 'rgba(255,45,149,.55)'; ctx.lineWidth = 1.2 * DPR;
        for (let k = 0; k < 8; k++) { const y = y0 + Math.pow(k / 8, 1.6) * 80 * u; ctx.beginPath(); ctx.moveTo(v.x, y); ctx.lineTo(v.x + v.w, y); ctx.stroke(); }
        const sp = 40 * u, o2 = (off * 1.3) % sp; for (let x = v.x - o2; x < v.x + v.w + sp; x += sp) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(v.x + v.w / 2 + (x - v.x - v.w / 2) * 3, y0 + 90 * u); ctx.stroke(); }
        break; }
    }
    if (L.t !== 'water' && L.t !== 'grid' && d < 0.3) haze(v, base, trk.haze || trk.sky[1], 0.35, u);
  }
}
function drawSkyReflect(v, y0, u, trk) {
  if (trk.sun && !trk.night) { const sx = v.x + v.w * trk.sun[0], sy = y0 + (y0 - (v.y + v.h * trk.sun[1])) * 0.4; ctx.fillStyle = 'rgba(255,255,230,.6)'; circ(sx, sy, v.h * 0.03); ctx.fill(); }
  for (let i = 0; i < 4; i++) { const spr = cloudSprite(i % 4 + 1, false), sc = (0.55 + C.hash(i, 21) * 0.8) * u, w = 360 * sc; const x = v.x + ((C.hash(i, 22) * (v.w + w * 2) - T0 * 4 * u) % (v.w + w * 2) + v.w + w * 2) % (v.w + w * 2) - w; ctx.save(); ctx.translate(0, y0 * 2 + 30 * u); ctx.scale(1, -1); ctx.drawImage(spr, x, y0 - 20 * u - C.hash(i, 23) * 40 * u, w, 140 * sc * 0.6); ctx.restore(); }
}
function drawSky2(v, trk, u) {
  const s2 = trk.sky2 || {};
  if (trk.aurora) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) { ctx.strokeStyle = k % 2 ? 'rgba(80,255,170,.16)' : 'rgba(170,90,255,.12)'; ctx.lineWidth = (30 + k * 10) * u; ctx.beginPath(); for (let x = v.x - 20; x <= v.x + v.w + 20; x += 20 * DPR) { const y = v.y + v.h * (0.16 + k * 0.05) + Math.sin(x / (90 * u) + T0 * 0.4 + k) * 22 * u + Math.sin(x / (37 * u) - T0 * 0.7) * 8 * u; x === v.x - 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.restore();
  }
  for (const p of (s2.planets || [])) {
    const x = v.x + v.w * p.x, y = v.y + v.h * p.y, r = v.h * p.r;
    if (p.ring) { ctx.strokeStyle = rgba(p.col, 0.55); ctx.lineWidth = r * 0.18; ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.45, -0.3, Math.PI, TAU); ctx.stroke(); }
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, shade(p.col, 1.3)); g.addColorStop(1, shade(p.col, 0.55)); ctx.fillStyle = g; circ(x, y, r); ctx.fill();
    if (p.bands) { ctx.save(); circ(x, y, r); ctx.clip(); for (let k = -4; k <= 4; k++) { ctx.fillStyle = k % 2 ? 'rgba(120,60,30,.35)' : 'rgba(255,235,200,.25)'; ctx.fillRect(x - r, y + k * r * 0.22, r * 2, r * 0.12); } ctx.fillStyle = 'rgba(190,80,50,.7)'; ctx.beginPath(); ctx.ellipse(x + r * 0.3, y + r * 0.35, r * 0.18, r * 0.1, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    if (p.ring) { ctx.strokeStyle = rgba(p.col, 0.7); ctx.lineWidth = r * 0.18; ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.45, -0.3, 0, Math.PI); ctx.stroke(); }
  }
  if (s2.moons) { ctx.fillStyle = '#d8c8b8'; circ(v.x + v.w * 0.82, v.y + v.h * 0.14, v.h * 0.022); ctx.fill(); ctx.fillStyle = '#b8a898'; circ(v.x + v.w * 0.62, v.y + v.h * 0.09, v.h * 0.012); ctx.fill(); }
  if (trk.rays) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { const x0 = v.x + v.w * (0.1 + k * 0.14); ctx.fillStyle = `rgba(255,240,190,${0.05 + 0.02 * Math.sin(T0 + k)})`; ctx.beginPath(); ctx.moveTo(x0, v.y); ctx.lineTo(x0 + 30 * u, v.y); ctx.lineTo(x0 + 200 * u, v.y + v.h); ctx.lineTo(x0 + 120 * u, v.y + v.h); ctx.fill(); } ctx.restore(); }
}
function drawPicks(T, SX, SY, ppm, wl, wr, got) {
  const L = T.L, k0 = Math.floor(wl / L);
  for (let lap = k0; lap <= k0 + 1; lap++) for (const p of T.picks) {
    const x = p.x + lap * L; if (x < wl || x > wr) continue; if (got && got.has(lap + ':' + p.i)) continue;
    const X = SX(x), Y = SY(T.height(x) + p.dy) + Math.sin(T0 * 3 + p.i) * 0.08 * ppm, r = 0.32 * ppm;
    const gl = ctx.createRadialGradient(X, Y, 0, X, Y, r * 2.4); gl.addColorStop(0, p.t === 'coin' ? 'rgba(255,220,80,.45)' : 'rgba(90,255,140,.45)'); gl.addColorStop(1, 'rgba(255,220,80,0)'); ctx.fillStyle = gl; circ(X, Y, r * 2.4); ctx.fill();
    if (p.t === 'coin') { const w = Math.abs(Math.cos(T0 * 4 + p.i)) * r + r * 0.12; const g = ctx.createLinearGradient(X - w, 0, X + w, 0); g.addColorStop(0, '#b8860b'); g.addColorStop(0.5, '#fff1a0'); g.addColorStop(1, '#d4a017'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(X, Y, w, r, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a6a00'; ctx.lineWidth = Math.max(1, 0.03 * ppm); ctx.stroke(); }
    else { ctx.fillStyle = '#1b1b1b'; ctx.fillRect(X - r * 0.6, Y - r, r * 1.2, r * 2); ctx.fillRect(X - r * 0.25, Y - r * 1.2, r * 0.5, r * 0.25); ctx.fillStyle = '#3dff7a'; ctx.fillRect(X - r * 0.45, Y - r * 0.85 + (1 - (T0 % 1)) * r, r * 0.9, r * 1.7 - (1 - (T0 % 1)) * r); ctx.fillStyle = '#fff'; ctx.font = `900 ${r}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⚡', X, Y); ctx.textBaseline = 'alphabetic'; }
  }
}
