/* ---------- partikel ---------- */
function dust(b) {
  if (parts.length > 260) return;
  const ca = Math.cos(b.a), sa = Math.sin(b.a), o = C.GEO.wr, x = b.x + o[0] * ca - o[1] * sa, y = b.y + o[0] * sa + o[1] * ca - 0.3;
  parts.push({ x, y, vx: -b.vx * 0.15 - Math.random() * 2, vy: Math.random() * 1.6 + 0.4, life: 0, max: 0.5 + Math.random() * 0.5, size: 0.15 + Math.random() * 0.2, col: race.trk.surfCol });
}
function burst(b, n, k) {
  for (let i = 0; i < n && parts.length < 320; i++) parts.push({ x: b.x + (Math.random() - 0.5) * 1.4, y: b.T.height(b.x) + 0.1, vx: (Math.random() - 0.5) * 6 * k + b.vx * 0.2, vy: Math.random() * 4 * k + 0.5, life: 0, max: 0.6 + Math.random() * 0.6, size: 0.2 + Math.random() * 0.3, col: race.trk.surfCol });
}
function shake(b, k) { const i = race.focus.indexOf(b); if (i >= 0) race.cams[i].shake = Math.max(race.cams[i].shake || 0, k); }
function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }
const sparks = [];
function emitFx(b, dt) {
  const sp = Math.hypot(b.vx, b.vy);
  if (b.scraping && b.scrapePt) {
    const n = Math.min(14, Math.round((3 + sp * 0.5) * dt * 60));
    for (let i = 0; i < n && sparks.length < 500; i++) {
      const r = Math.random();
      sparks.push({ x: b.scrapePt[0] + (Math.random() - 0.5) * 0.2, y: b.scrapePt[1] + 0.03, vx: b.vx * (0.05 + 0.55 * r) + (Math.random() - 0.5) * 2, vy: 0.8 + Math.random() * (2 + sp * 0.18), life: 0, max: 0.22 + Math.random() * 0.45, hot: Math.random() });
    }
  }
  if (b.rC && !b.crashed && (b.surf === 'water' || b.surf === 'mud' || b.surf === 'snow') && sp > 3 && parts.length < 320) {
    const n = b.surf === 'snow' ? 1 : 3;
    for (let k = 0; k < n; k++) parts.push({ x: b.x - 0.6 + (Math.random() - 0.5) * 0.4, y: b.T.height(b.x - 0.6) + 0.15, vx: -b.vx * 0.15 + (Math.random() - 0.5) * 3, vy: 1.5 + Math.random() * 2.5 * Math.min(2, sp / 12), life: 0, max: 0.45 + Math.random() * 0.3, size: 0.05 + Math.random() * 0.08, col: b.surf === 'water' ? 'rgba(170,215,255,.9)' : b.surf === 'mud' ? '#3d2614' : '#ffffff', drop: true });
  }
  if (b.burnout && parts.length < 340) {
    const ca = Math.cos(b.a), sa = Math.sin(b.a), x = b.x - 0.62 * ca, y = b.y - 0.62 * sa - 0.6;
    for (let k = 0; k < 3; k++) parts.push({ x: x + (Math.random() - 0.5) * 0.4, y: y + Math.random() * 0.2, vx: -1.5 - Math.random() * 2, vy: 0.6 + Math.random() * 1.4, life: 0, max: 1.1 + Math.random() * 0.8, size: 0.25 + Math.random() * 0.3, col: 'rgba(210,210,215,.75)' });
    if (b.hid != null && Math.random() < 0.05) AU.noise(0.25, 0.12, 2200);
  }
  if (b.turboOn && !b.crashed && parts.length < 300) {
    const ca = Math.cos(b.a), sa = Math.sin(b.a);
    for (let i = 0; i < 2; i++) parts.push({ x: b.x - 0.9 * ca + (Math.random() - 0.5) * 0.3, y: b.y - 0.9 * sa + (Math.random() - 0.2) * 0.4, vx: b.vx * 0.6, vy: (Math.random() - 0.5) * 0.6, life: 0, max: 0.35, size: 0.08 + Math.random() * 0.12, col: Math.random() < 0.5 ? '#6ef3ff' : '#ffffff', glow: true });
  }
}
function updSparks(dt) {
  const g = race.trk.gravity;
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i]; p.life += dt; if (p.life > p.max) { sparks.splice(i, 1); continue; }
    p.vy -= (p.drop ? g * 2.5 : g) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    const gh = race.T.height(p.x); if (p.y < gh) { p.y = gh; p.vy = Math.abs(p.vy) * 0.35; p.vx *= 0.6; }
  }
}
function updParts(dt) {
  const g = race.trk.gravity * 0.4;
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; } p.vy -= (p.drop ? g * 2.5 : g) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97; }
}

