/* ---------- balapan ---------- */
let race = null;
const parts = [];
function aiSpec(kmh, trk, diff, i) {
  const c = D.MODELS.filter(m => m.id !== 'rmx-proto' && Math.abs(m.kmh - kmh) <= 22); const pool = c.length ? c : D.MODELS;
  const m = pool[Math.floor(Math.random() * pool.length)], b = D.defaultBuild(m), pk = () => D.PALETTE[Math.floor(Math.random() * D.PALETTE.length)];
  let best = 'std', bv = 0; for (const k in D.TIRE_GRIP) if (D.TIRE_GRIP[k][trk.surface] > bv) { bv = D.TIRE_GRIP[k][trk.surface]; best = k; }
  if (diff > 0) b.tire = best; if (diff === 2) { b.ctrl = 'sport'; b.susp = 'race'; }
  b.paint.body = m.color; b.paint.accent = pk(); b.paint.jersey = pk(); b.paint.helmet = b.paint.jersey; b.paint.fork = D.FORKS[Math.floor(Math.random() * D.FORKS.length)][0];
  b.decal = D.DECALS[1 + Math.floor(Math.random() * (D.DECALS.length - 1))][0]; b.extras.scrape = Math.random() < 0.6; b.extras.hguard = Math.random() < 0.5; b.number = 10 + Math.floor(Math.random() * 89);
  return D.buildSpec(m.id, b);
}
function startRace(mode) {
  AU.init(); AU.resume(); AU.stopEngines(); goFull();
  setupMode = mode;
  const trk = mode === 'training' ? C.TRAINING : trackById(cfg.trackId), T = getTerrain(trk);
  const hs = humanSlots();
  const racers = [], humans = []; let gi = 0;
  const nTot = mode === 'training' ? 1 : humanSlots().length + Math.min(cfg.ai, MAXR - humanSlots().length), grid = Array.from({ length: nTot }, (_, k) => k).sort(() => Math.random() - 0.5);
  const sx = () => mode === 'training' ? 12 : -3 - grid[gi++] * 3.4;
  hs.forEach((sid, i) => { const sp = specOf(sid); const b = new C.Bike({ spec: sp, terrain: T, track: trk, name: nameOf(sid), color: sp.build.paint.jersey, assist: cfg.assist, x: sx(), airList: fsList(true).length ? fsList(true) : null, groundList: fsList(false).length ? fsList(false) : null }); b.hid = i; b.sid = sid; racers.push(b); humans.push(b); });
  if (mode !== 'training') {
    const bots = SLOTS.filter(s => !hs.includes(s)).slice(0, cfg.ai), sk = [0.8, 0.9, 1.0], pk = specOf(hs[0]).kmh;
    bots.forEach((sid, i) => {
      const asp = slot(sid).botBike === 'garage' ? specOf(sid) : aiSpec(pk, trk, cfg.diff, i);
      const b = new C.Bike({ spec: asp, terrain: T, track: trk, name: nameOf(sid), color: asp.build.paint.jersey, airList: C.AIR_IDX.slice().sort(() => Math.random() - 0.5).slice(0, 6), isAI: true, skill: Math.min(1, sk[cfg.diff] + Math.random() * 0.05), assist: false, aiTricks: cfg.diff > 0 && Math.random() < 0.7, x: sx() });
      b.sid = sid; racers.push(b);
    });
  }
  race = { mode, trk, T, racers, humans, focus: humans, laps: mode === 'training' ? 0 : cfg.laps, t: 0, state: mode === 'training' ? 'go' : 'countdown', cd: 3.6, lastCd: 4, acc: 0, endT: 0, finishCount: 0, paused: false,
    pops: humans.map(() => []), cams: humans.map(b => ({ x: b.x, y: b.y, vm: 14 })), demo: false, bestStart: mode === 'training' ? (save.bestTrain || 0) : 0, coinsGot: humans.map(() => 0), got: humans.map(() => new Set()) };
  parts.length = 0; sparks.length = 0;
  const two = humans.length === 2;
  $('#c0l').classList.toggle('hide', two); $('#c0r').classList.toggle('hide', two); $('#d0').classList.toggle('hide', !two); $('#d1').classList.toggle('hide', !two);
  for (const t of touch) for (const k in t) t[k] = 0;
  $$('.k').forEach(k => k.classList.remove('down'));
  show('hud'); stripMode = ''; updateStrip(true);
}
function collectPicks(R, b) {
  const T = R.T, L = T.L, rad = b.spec.magnet ? 3.4 : 1.5, li = Math.floor(b.x / L), set = R.got[b.hid];
  for (let lap = li; lap <= li + 1; lap++) for (const p of T.picks) {
    const px = p.x + lap * L; if (Math.abs(px - b.x) > rad) continue;
    const key = lap + ':' + p.i; if (set.has(key)) continue;
    const py = T.height(px) + p.dy; if (Math.hypot(px - b.x, py - b.y) > rad) continue;
    set.add(key);
    if (p.t === 'coin') { R.coinsGot[b.hid] += 25; AU.coin(); } else { b.turbo = Math.min(1, b.turbo + 0.4); AU.beep(660, 0.12, 'triangle', 0.15); pop(b.hid, '🔋 Turbo +40%', 0, 'lap'); }
    for (let k = 0; k < 6; k++) parts.push({ x: px, y: py, vx: (Math.random() - 0.5) * 4, vy: Math.random() * 3, life: 0, max: 0.4, size: 0.08, col: p.t === 'coin' ? '#ffd23f' : '#5cff8a', glow: true });
  }
}
function startDemo() {
  AU.stopEngines();
  const trk = C.TRACKS[Math.floor(Math.random() * C.TRACKS.length)], T = getTerrain(trk);
  const racers = [0, 1].map(i => { const sp = aiSpec(70 + Math.random() * 40, trk, 1, i); sp.build.extras.scrape = true; return new C.Bike({ spec: sp, terrain: T, track: trk, name: nameOf(SLOTS[i]), color: sp.build.paint.jersey, isAI: true, skill: 0.95, aiTricks: true, assist: false, x: 40 - i * 6 }); });
  race = { mode: 'demo', trk, T, racers, humans: [], focus: [racers[0]], laps: 0, t: 0, state: 'go', acc: 0, paused: false, pops: [[]], cams: [{ x: racers[0].x, y: racers[0].y, vm: 16 }], demo: true };
  parts.length = 0; sparks.length = 0;
}
function resetHumans(force) { for (const b of race.humans) if (!b.crashed && (force && race.humans.length === 1 || Math.hypot(b.vx, b.vy) < 2.5)) b.respawn(); }
$('#resetBtn').addEventListener('click', () => { if (race && !race.demo) resetHumans(true); });
function togglePause() { if (!race || race.demo || race.over) return; race.paused = !race.paused; if (race.paused) { AU.stopEngines(); show('pause'); } else show('hud'); }
$('#pauseBtn').addEventListener('click', togglePause);
$('#resumeBtn').addEventListener('click', togglePause);
function settleTraining() { if (race && race.mode === 'training' && !race.settled) { race.settled = true; const b = race.humans[0], earn = Math.floor(b.score / 6) + (race.coinsGot[0] || 0); if (earn > 0) { prof(b.sid).coins += earn; persist(); toast('Training selesai: +🪙 ' + fmtN(earn)); } } }
$('#restartBtn').addEventListener('click', () => { settleTraining(); startRace(race.mode); });
$('#quitBtn').addEventListener('click', () => { settleTraining(); show('title'); startDemo(); });
$('#againBtn').addEventListener('click', () => startRace(race.mode));
$('#menuBtn').addEventListener('click', () => { show('title'); startDemo(); });

function lapOf(b) { return Math.min(race.laps, Math.max(1, Math.floor(b.x / race.T.L) + 1)); }
function ranking() {
  return race.racers.slice().sort((a, b) => (a.finished && b.finished) ? a.finishTime - b.finishTime : a.finished ? -1 : b.finished ? 1 : b.x - a.x);
}
function tick(h) {
  const R = race, L = R.T.L;
  if (R.state === 'countdown') {
    R.cd -= h; const c = Math.ceil(R.cd);
    if (c !== R.lastCd) { R.lastCd = c; if (c > 0 && c <= 3) AU.beep(520, 0.18, 'square', 0.16); }
    if (R.cd <= 0) { R.state = 'go'; AU.beep(1040, 0.45, 'square', 0.2); }
  } else if (!R.over) R.t += h;
  const lead = R.humans.length ? Math.max(...R.humans.map(b => b.x)) : 0;
  for (const b of R.racers) {
    let inp = b.hid != null ? getInput(b.hid) : C.aiControl(b);
    if (inp.slot != null) { const airborne = !(b.rC || b.fC || b.scrapeC), lst = fsList(airborne); inp.trickId = lst[inp.slot] != null ? lst[inp.slot] : -1; }
    if (R.state === 'countdown') inp = { gas: 0, brake: 1, lean: inp.lean, trick: false };
    if (b.hid != null && !b.crashed) collectPicks(R, b);
    if (b.finished && b.hid != null && R.mode !== 'training') inp = { gas: 0, brake: 0.4, lean: C.aiControl(b).lean, trick: false };
    if (b.isAI && !R.demo && R.humans.length) { const d = b.x - lead; b.boost = d > 45 ? (cfg.diff === 2 ? 0.95 : 0.88) : d < -60 ? (cfg.diff === 0 ? 1.0 : 1.1) : 1; }
    b.lockAI = R.state === 'countdown';
    const wasAir = b.air, wasCrash = b.crashed;
    b.step(h, inp);
    b.braking = inp.brake > 0;
    if (wasAir > 0.4 && b.air === 0 && !b.crashed) { burst(b, 14, Math.min(1, wasAir / 2)); if (b.hid != null) { AU.noise(0.18, 0.25 + Math.min(0.3, wasAir * 0.1), 300); shake(b, Math.min(1, wasAir * 0.35)); if (wasAir > 1.2) buzz(40); } }
    if (!wasCrash && b.crashed) { burst(b, 26, 1); if (b.hid != null) { shake(b, 1); buzz(180); } }
    b.heat = clamp((b.heat || 0) + (b.scraping ? h * 2.2 : -h * 0.8), 0, 1);
    if (b.rC && !b.crashed && b.gas > 0.5 && Math.random() < 0.25) dust(b);
    if (R.laps && R.state === 'go' && !b.finished) {
      const li = Math.floor(b.x / L);
      if (li > b.lapIdx) {
        b.lapIdx = li; b.lapTimes.push(R.t - b.lapStart); b.lapStart = R.t;
        if (li >= R.laps) { b.finished = true; b.finishTime = R.t; b.place = ++R.finishCount; if (b.hid != null) { pop(b.hid, 'FINISH! Posisi ' + b.place, 0, 'finish'); AU.chime(); } }
        else if (b.hid != null) { pop(b.hid, (li + 1 === R.laps ? 'LAP TERAKHIR!' : 'LAP ' + (li + 1) + '/' + R.laps) + '  ' + fmtT(b.lapTimes[b.lapTimes.length - 1]), 0, 'lap'); AU.beep(880, 0.15, 'triangle', 0.15); }
      }
    }
  }
  if (R.laps && !R.over && R.humans.every(b => b.finished)) { R.endT += h; if (R.endT > 2.6) showResults(); }
}
function pop(hid, text, pts, type) { if (race.pops[hid]) race.pops[hid].push({ text, pts, type, t: 0 }); }

function showResults() {
  const R = race; R.over = true; AU.stopEngines();
  const rk = ranking(); let rec = '';
  for (const b of R.humans) {
    const bl = Math.min(...b.lapTimes); const cur = save.best[R.trk.id];
    if (isFinite(bl) && (!cur || bl < cur.time)) { save.best[R.trk.id] = { time: bl, name: b.name }; rec = `🏆 Rekor lap baru di ${R.trk.name}: ${b.name} ${fmtT(bl)}`; }
  }
  const earns = {};
  R.humans.forEach(b => { const pl = rk.indexOf(b), base = [3500, 2400, 1600, 1100, 800, 600, 450, 300][pl] || 300, e = Math.round(base * (0.6 + 0.1 * R.racers.length) * (0.7 + 0.15 * R.laps) + b.score / 4 + R.coinsGot[b.hid]); earns[b.hid] = e; prof(b.sid).coins += e; });
  persist();
  const win = rk[0];
  $('#resTitle').textContent = (R.humans.includes(win) ? '🏆 ' + win.name + ' Juara!' : 'Hasil — ' + R.trk.name);
  const rows = rk.map((b, i) => {
    const bl = b.lapTimes.length ? fmtT(Math.min(...b.lapTimes)) : '-';
    const tm = b.finished ? fmtT(b.finishTime) : 'DNF (' + Math.round((R.laps * R.T.L - b.x)) + ' m lagi)';
    return `<tr class="${b.hid != null ? 'me' : ''}"><td>${i + 1}</td><td>${esc(b.name)}${b.isAI ? ' <small style="opacity:.6">AI</small>' : ''}</td><td>${esc(b.spec.name)}</td><td>${tm}</td><td>${bl}</td><td>${b.score}</td><td>${b.crashes}</td></tr>`;
  }).join('');
  $('#resBody').innerHTML = `<div class="help" style="margin-bottom:8px">${esc(R.trk.name)} • ${R.laps} lap ${rec ? '<br><b style="color:#ffd23f">' + esc(rec) + '</b>' : ''}</div>
    <div class="earn">${R.humans.map(b => esc(b.name) + ' +🪙 ' + fmtN(earns[b.hid]) + ' <small>(koin lintasan ' + fmtN(R.coinsGot[b.hid]) + ' • total ' + fmtN(prof(b.sid).coins) + ')</small>').join(' &nbsp; ')}</div>
    <table><tr><th>#</th><th>Pembalap</th><th>Motor</th><th>Waktu</th><th>Lap terbaik</th><th>Poin trik</th><th>Jatuh</th></tr>${rows}</table>`;
  show('results');
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function fmtT(t) { if (!isFinite(t)) return '-'; const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); }

