/* ---------- HUD ---------- */
function hudText(t, x, y, size, color, align, weight) {
  ctx.font = `${weight || 900} italic ${size}px system-ui,-apple-system,sans-serif`; ctx.textAlign = align || 'left';
  ctx.lineWidth = Math.max(2, size * 0.14); ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineJoin = 'round'; ctx.strokeText(t, x, y);
  ctx.fillStyle = color || '#fff'; ctx.fillText(t, x, y);
}
function drawHUD(v, i) {
  const b = race.focus[i], u = Math.min(v.h, v.w * 0.6) / 100, two = race.focus.length === 2;
  const pad = 3 * u + (two ? 0 : 6 * DPR), L = v.x + pad + (two ? 0 : 0), Rr = v.x + v.w - pad, top = v.y + pad + 7 * u;
  const leftX = two ? v.x + v.w * 0.17 : L;
  const rightX = two ? v.x + v.w * 0.83 : Rr;
  const sp = Math.hypot(b.vx, b.vy) * 3.6;
  if (two) hudText('P' + (i + 1) + ' • ' + b.name, leftX, top - 1 * u, 5 * u, b.color, 'left');
  if (race.laps) {
    const pos = ranking().indexOf(b) + 1;
    hudText(pos + '/' + race.racers.length, leftX, top + (two ? 11 : 9) * u, (two ? 11 : 10) * u, '#ffd23f', 'left');
    hudText('LAP ' + lapOf(b) + '/' + race.laps, leftX, top + (two ? 18 : 15) * u, 5 * u, '#fff', 'left');
    hudText(fmtT(b.finished ? b.finishTime : race.t), leftX, top + (two ? 24.5 : 20.5) * u, 4.4 * u, '#e6e6e6', 'left', 700);
    if (b.lapTimes.length) hudText('Terbaik ' + fmtT(Math.min(...b.lapTimes)), leftX, top + (two ? 30 : 25.5) * u, 3.4 * u, '#bbb', 'left', 700);
    // minimap profil lintasan + posisi semua pembalap
    const T = race.T, mw = v.w * (two ? 0.24 : 0.36), mh = (two ? 7 : 9) * u, mx = two ? v.x + v.w * 0.57 : v.x + (v.w - mw) / 2, my = v.y + (two ? 2 * u : 14 * u + 46 * DPR);
    if (!T.mini) { T.mini = []; let mn = 1e9, mxh = -1e9; for (let k = 0; k <= 120; k++) { const hh = T.height(k / 120 * T.L); T.mini.push(hh); mn = Math.min(mn, hh); mxh = Math.max(mxh, hh); } T.miniR = [mn, Math.max(1, mxh - mn)]; }
    ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(mx - 1.5 * u, my - 1.5 * u, mw + 3 * u, mh + 3 * u, 1.5 * u) : ctx.rect(mx - 1.5 * u, my - 1.5 * u, mw + 3 * u, mh + 3 * u); ctx.fill();
    ctx.beginPath(); ctx.moveTo(mx, my + mh); T.mini.forEach((hh, k) => ctx.lineTo(mx + mw * k / 120, my + mh - (hh - T.miniR[0]) / T.miniR[1] * mh * 0.85)); ctx.lineTo(mx + mw, my + mh); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1 * DPR; ctx.stroke();
    const zc = { water: '#4aa3e8', mud: '#8a5a33', ice: '#c9f0ff', oil: '#000', lava: '#ff5a1f', bluefire: '#2f8bff', boost: '#00e5ff', bounce: '#ff4fd8' };
    for (const z of T.zones) { ctx.fillStyle = zc[z.t] || '#fff'; ctx.fillRect(mx + mw * z.x0 / T.L, my + mh - 1.2 * u, Math.max(1.5 * DPR, mw * (z.x1 - z.x0) / T.L), 1.2 * u); }
    const ord = race.racers.slice().sort((p, q) => (p === b) - (q === b));
    for (const o of ord) { const xm = ((o.x % T.L) + T.L) % T.L, px = mx + mw * xm / T.L, py = my + mh - (T.height(o.x) - T.miniR[0]) / T.miniR[1] * mh * 0.85; ctx.fillStyle = o.color; circ(px, py - 1.2 * u, (o === b ? 1.7 : 1.15) * u); ctx.fill(); if (o === b || o.hid != null) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.3 * DPR; ctx.stroke(); } }
    // papan posisi live
    if (!two && race.racers.length > 1) {
      const rk = ranking(), lx = leftX, ly0 = top + 31 * u, rh = 4.6 * u;
      rk.forEach((o, k) => { const y = ly0 + k * rh, me = o === b, lead = rk[0];
        ctx.fillStyle = me ? 'rgba(255,90,31,.55)' : 'rgba(0,0,0,.38)'; ctx.fillRect(lx, y - rh * 0.78, 30 * u, rh * 0.92);
        ctx.fillStyle = o.color; ctx.fillRect(lx, y - rh * 0.78, 0.9 * u, rh * 0.92);
        ctx.font = `800 ${3 * u}px system-ui,sans-serif`; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText((k + 1) + '  ' + o.name, lx + 2 * u, y);
        const gap = o.finished ? '🏁' : k === 0 ? '' : '-' + Math.max(0, Math.round(lead.x - o.x)) + 'm'; ctx.textAlign = 'right'; ctx.fillStyle = o.finished ? '#ffd23f' : '#bbb'; ctx.fillText(gap, lx + 29 * u, y); });
    }
  } else {
    hudText('SKOR ' + b.score, leftX, top + 8 * u, 7 * u, '#ffd23f', 'left');
    hudText('Rekor ' + Math.max(save.bestTrain || 0, b.score), leftX, top + 14 * u, 4 * u, '#fff', 'left', 700);
    hudText('Air ' + b.maxAir.toFixed(1) + 's • Jatuh ' + b.crashes, leftX, top + 19 * u, 3.4 * u, '#ddd', 'left', 700);
  }
  hudText(Math.round(sp), rightX, top + 9 * u, 11 * u, '#fff', 'right');
  hudText('km/j', rightX, top + 14 * u, 3.6 * u, '#ffd23f', 'right', 800);
  { const bw = (two ? 16 : 20) * u, bh = 1.8 * u, bx = rightX - bw, by = top + 23 * u;
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(bx, by, bw, bh);
    const tg = ctx.createLinearGradient(bx, 0, bx + bw, 0); tg.addColorStop(0, '#0a84ff'); tg.addColorStop(1, '#6ef3ff');
    ctx.fillStyle = tg; ctx.fillRect(bx, by, bw * b.turbo, bh);
    if (b.turboOn) { ctx.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.3 * Math.sin(T0 * 30)) + ')'; ctx.fillRect(bx, by, bw * b.turbo, bh); }
    hudText('⚡ TURBO', rightX, by + bh + 4 * u, 3 * u, b.turbo > 0.02 ? '#6ef3ff' : '#777', 'right', 800);
    if (race.coinsGot && b.hid != null) hudText('🪙 ' + fmtN(race.coinsGot[b.hid]), rightX, by + bh + 9.5 * u, 3.4 * u, '#ffd23f', 'right', 800); }
  hudText(b.spec.model, rightX, top + 19 * u, 3.2 * u, '#ccc', 'right', 700);
  { const al = { ice: ['❄ ES LICIN!', '#a6e8ff'], oil: ['⚠ OLI LICIN!', '#ffcc00'], water: ['💦 GENANGAN', '#64d2ff'], mud: ['🟤 LUMPUR', '#d8a878'] }[b.surf];
    if (al && (b.rC || b.fC)) hudText(al[0], v.x + v.w / 2, v.y + v.h * 0.12 + (two ? 0 : 40 * DPR), 4.4 * u, al[1], 'center');
    const wd = C.windAt(race.trk, b.clock); if (race.trk.wind) hudText('🌬 Angin ' + (wd < 0 ? '←' : '→') + ' ' + Math.abs(wd).toFixed(1), rightX, top + 37 * u, 3 * u, '#fff', 'right', 700); }
  // live
  const cx = v.x + v.w / 2;
  let ly = v.y + v.h * 0.38;
  if (!b.crashed) {
    if (b.combo > 1 && b.clock - b.lastAward < 3.5) { const m = Math.min(5, b.combo), f = 1 - (b.clock - b.lastAward) / 3.5; hudText('COMBO x' + m, cx, v.y + v.h * 0.17, 6.5 * u, ['#fff', '#fff', '#ffd23f', '#ff9f0a', '#ff453a', '#bf5af2'][m], 'center'); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(cx - 12 * u, v.y + v.h * 0.17 + 2 * u, 24 * u, 1.2 * u); ctx.fillStyle = '#ffd23f'; ctx.fillRect(cx - 12 * u, v.y + v.h * 0.17 + 2 * u, 24 * u * f, 1.2 * u); }
    if (b.scrapeT > 0.3) { hudText('🔥 SCRAPE ' + b.scrapeT.toFixed(1) + 's', cx, ly, 6 * u, '#ff9f0a', 'center'); ly += 7 * u; }
    if (b.wheelieT > 0.4) { hudText('WHEELIE ' + b.wheelieT.toFixed(1) + 's', cx, ly, 6 * u, '#34c759', 'center'); ly += 7 * u; }
    if (b.stoppieT > 0.3) { hudText('STOPPIE ' + b.stoppieT.toFixed(1) + 's', cx, ly, 6 * u, '#ff9f0a', 'center'); ly += 7 * u; }
    if (b.pose >= 0) { hudText('★ ' + C.TRICKS[b.pose].name.toUpperCase() + (b.poseT >= 0.4 ? ' ✓' : ''), cx, ly, 6 * u, b.poseT >= 0.4 ? '#7cf29a' : '#ffd23f', 'center'); ly += 7 * u; }
    if (b.gpose >= 0) { const tr = C.TRICKS[b.gpose]; hudText('🛞 ' + tr.name.toUpperCase() + ' ' + b.gposeT.toFixed(1) + 's' + (tr.kind === 'pose' && b.rC && !b.fC ? '  ×2' : ''), cx, ly, 5.6 * u, '#ff9f0a', 'center'); ly += 7 * u; }
    if (b.air > 0.7) { const fl = Math.abs(b.rot) / TAU; hudText('AIR ' + b.air.toFixed(1) + 's' + (fl > 0.5 ? '  ↻ ' + fl.toFixed(1) : ''), cx, ly, 4.6 * u, '#fff', 'center'); }
  }
  // popup
  const pops = race.pops[i] || [];
  pops.forEach((p, k) => {
    const a = clamp(Math.min(p.t * 6, (2.4 - p.t) * 2), 0, 1), y = v.y + v.h * 0.32 - p.t * 4 * u + k * 8 * u;
    ctx.globalAlpha = a;
    const col = p.type === 'crash' ? '#ff453a' : p.type === 'finish' ? '#ffd23f' : p.type === 'lap' ? '#64d2ff' : '#ffffff';
    hudText(p.text, cx, y, (p.type === 'crash' || p.type === 'finish' ? 8 : 5.5) * u, col, 'center');
    if (p.pts) hudText('+' + p.pts, cx, y + 6 * u, 5 * u, '#ffd23f', 'center');
    ctx.globalAlpha = 1;
  });
  // hitung mundur
  if (race.state === 'countdown') { const c = Math.ceil(race.cd), lw = 44 * u, ly = v.y + v.h * 0.36;
    ctx.fillStyle = 'rgba(10,10,14,.85)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - lw / 2, ly - 7 * u, lw, 14 * u, 4 * u) : ctx.rect(cx - lw / 2, ly - 7 * u, lw, 14 * u); ctx.fill();
    for (let k = 0; k < 3; k++) { const on = c <= 3 - k, lx = cx - 13 * u + k * 13 * u; ctx.fillStyle = on ? '#ff3b30' : '#3a1414'; circ(lx, ly, 4.8 * u); ctx.fill(); if (on) { const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 10 * u); g.addColorStop(0, 'rgba(255,60,48,.5)'); g.addColorStop(1, 'rgba(255,60,48,0)'); ctx.fillStyle = g; circ(lx, ly, 10 * u); ctx.fill(); } }
    hudText(c > 3 ? 'SIAP...' : String(c), cx, v.y + v.h * 0.58, (c > 3 ? 9 : 18) * u, c > 3 ? '#fff' : '#ffd23f', 'center'); }
  else if (race.t < 0.9 && race.laps) { const lw = 44 * u, ly = v.y + v.h * 0.36; ctx.globalAlpha = 1 - race.t; ctx.fillStyle = 'rgba(10,10,14,.85)'; ctx.fillRect(cx - lw / 2, ly - 7 * u, lw, 14 * u); for (let k = 0; k < 3; k++) { ctx.fillStyle = '#34c759'; circ(cx - 13 * u + k * 13 * u, ly, 4.8 * u); ctx.fill(); } ctx.globalAlpha = 1; }
  else if (race.t < 1 && race.laps) { ctx.globalAlpha = 1 - race.t; hudText('GAS!', cx, v.y + v.h * 0.5, 26 * u, '#34c759', 'center'); ctx.globalAlpha = 1; }
}

startDemo();
requestAnimationFrame(frame);
