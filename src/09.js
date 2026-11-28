/* ---------- loop ---------- */
let last = performance.now(), T0 = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; T0 += dt;
  if (race && !race.paused) {
    race.acc += dt; const h = 1 / 240; let n = 0;
    while (race.acc >= h && n < 24) { race.acc -= h; tick(h); n++; }
    if (n >= 24) race.acc = 0;
    updParts(dt); updSparks(dt);
    for (const b of race.racers) emitFx(b, dt);
    race.cams.forEach(c => { c.shake = Math.max(0, (c.shake || 0) - dt * 2.5); });
    race.focus.forEach((b, i) => {
      const cam = race.cams[i], sp = Math.hypot(b.vx, b.vy), alt = Math.max(0, b.y - b.T.height(b.x) - 1.5);
      const k = Math.min(1, dt * 5);
      cam.x += (b.x + b.vx * 0.3 - cam.x) * k; cam.y += (b.y + 0.8 + Math.min(alt, 25) * 0.15 - cam.y) * Math.min(1, dt * 4);
      if (Math.abs(b.x - cam.x) > 60) { cam.x = b.x; cam.y = b.y; }
      const vmT = clamp(10 + sp * 0.3 + alt * 0.6, 10, 48) * (race.focus.length === 2 ? 0.8 : 1);
      cam.vm += (vmT - cam.vm) * Math.min(1, dt * 1.6);
    });
    for (const b of race.racers) {
      while (b.events.length) {
        const e = b.events.shift();
        if (b.hid == null) continue;
        if (e.type === 'bounce') { AU.boing(); continue; }
        if (e.type === 'crash') { pop(b.hid, e.text, 0, 'crash'); AU.noise(0.45, 0.5, 600); }
        else { pop(b.hid, e.text, e.pts, e.type); AU.chime(); if (e.combo > 2) buzz(25); }
      }
    }
    race.pops.forEach(list => { for (let i = list.length - 1; i >= 0; i--) { list[i].t += dt; if (list[i].t > 2.4) list.splice(i, 1); } });
    if (!race.demo && !race.over) race.humans.forEach((b, i) => { AU.updEngine(i, Math.hypot(b.vx, b.vy) * (b.turboOn ? 1.25 : 1), b.crashed ? 0 : b.gas, true, b.spec.sound); AU.scrape(i, b.scraping ? Math.min(1, Math.abs(b.scrapeVt || 0) / 12) : 0); });
    if (race.mode === 'training') { const b = race.humans[0]; if (b.score > (save.bestTrain || 0)) { save.bestTrain = b.score; if (!race._svT || T0 - race._svT > 3) { race._svT = T0; persist(); } } }
  }
  if (race && !race.demo) updateStrip(false);
  if (toastMsg) { toastMsg.life -= dt; if (toastMsg.life <= 0) toastMsg = null; }
  render();
  requestAnimationFrame(frame);
}

