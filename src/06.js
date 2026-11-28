/* ---------- setup ---------- */
let setupMode = 'ai';
const terrCache = {};
function getTerrain(trk) { return terrCache[trk.id] || (terrCache[trk.id] = new C.Terrain(trk)); }
function bestTire(surface) { let best = 'std', v = 0; for (const k in D.TIRE_GRIP) { const g = D.TIRE_GRIP[k][surface] / (k === 'paddle' || k === 'fat' ? 1 : 1); if (g > v) { v = g; best = k; } } return D.partItem('tire', best).name; }
function trackById(id) { return C.TRACKS.find(t => t.id === id) || C.TRACKS[0]; }
function openSetup(mode) {
  setupMode = mode;
  if (mode === '2p') cfg.humans = 2; else cfg.humans = 1;
  $('#setupTitle').textContent = mode === 'training' ? 'Training Land' : 'Persiapan Balap';
  ['#secTrack', '#secLaps', '#secDiff', '#secAI', '#secHum'].forEach(q => $(q).style.display = mode === 'training' ? 'none' : '');
  show('setup'); renderSetup();
}
function chipRow(el, items, cur, onPick, disabledFn) {
  el.innerHTML = '';
  items.forEach((it, i) => {
    const b = document.createElement('button'); b.className = 'chip' + (i === cur ? ' on' : '') + (disabledFn && disabledFn(i) ? ' dis' : ''); b.innerHTML = it;
    b.addEventListener('click', () => { if (disabledFn && disabledFn(i)) return; onPick(i); }); el.appendChild(b);
  });
}
function humanSlots() { return setupMode === 'training' ? [cfg.h1] : cfg.humans === 2 ? [cfg.h1, cfg.h2] : [cfg.h1]; }
function renderSetup() {
  if (!cfg.trackId) cfg.trackId = C.TRACKS[cfg.track] ? C.TRACKS[cfg.track].id : 'sentul';
  const hs = humanSlots(), maxAI = MAXR - hs.length; if (cfg.ai > maxAI) cfg.ai = maxAI;
  chipRow($('#humN'), ['👤 1 Pemain', '👥 2 Pemain (layar dibagi)'], cfg.humans - 1, i => { cfg.humans = i + 1; if (cfg.h2 === cfg.h1) cfg.h2 = SLOTS.find(s => s !== cfg.h1); persist(); renderSetup(); });
  const pg = $('#pgrid'); pg.innerHTML = ''; pg.classList.toggle('one', hs.length === 1);
  hs.forEach((sid, idx) => {
    const key = idx ? 'h2' : 'h1', other = idx ? cfg.h1 : cfg.h2, pr = prof(sid), spec = specOf(sid);
    const card = document.createElement('div'); card.className = 'pcard';
    card.innerHTML = `<div class="ptitle">${hs.length === 2 ? 'PEMAIN ' + (idx + 1) : 'PEMBALAP'} <span class="coin">🪙 ${fmtN(pr.coins)}</span></div>
      <div class="chips nm"></div>
      <label class="rename">Nama: <input maxlength="14" value="${esc(nameOf(sid))}"></label>
      <div class="sbike"><canvas></canvas><div><div class="bname"></div><div class="bcls"></div><div class="bdesc"></div><button class="mbtn gbtn">🔧 Garasi & Modifikasi</button></div></div>`;
    pg.appendChild(card);
    chipRow(card.querySelector('.nm'), SLOTS.map(s => esc(nameOf(s))), SLOTS.indexOf(sid), i => {
      const ns = SLOTS[i]; if (hs.length === 2 && ns === other) { cfg[idx ? 'h1' : 'h2'] = sid; } cfg[key] = ns; persist(); renderSetup();
    });
    const inp = card.querySelector('.rename input');
    inp.addEventListener('input', () => { slot(sid).name = inp.value.slice(0, 14); persist(); });
    inp.addEventListener('change', () => { if (!inp.value.trim()) slot(sid).name = sid.toUpperCase(); persist(); renderSetup(); });
    card.querySelector('.bname').textContent = spec.name;
    card.querySelector('.bcls').textContent = D.CATS[spec.cat] + ' • ± ' + spec.kmh + ' km/j';
    const b = spec.build;
    card.querySelector('.bdesc').textContent = ['Ban ' + D.partItem('tire', b.tire).name, D.partItem('ctrl', b.ctrl).name, D.partItem('motor', b.motor).name].join(' • ') + (b.extras.scrape ? ' • Scrape Bar' : '');
    card.querySelector('.gbtn').addEventListener('click', () => openGarage(sid, 'setup'));
    requestAnimationFrame(() => drawBikeScene(card.querySelector('canvas'), spec, 0, false));
  });
  // bot
  const bots = SLOTS.filter(s => !hs.includes(s)).slice(0, cfg.ai);
  $('#botList').innerHTML = bots.length ? 'Bot: ' + bots.map(s => '<b>' + esc(nameOf(s)) + '</b>').join(', ') : 'Tanpa bot — balapan sendirian / time trial';
  // lokasi
  const groups = C.GROUPS;
  chipRow($('#trkGroups'), groups.map(g => g + (g === 'Semua' ? ' (' + C.TRACKS.length + ')' : '')), groups.indexOf(cfg.group), i => { cfg.group = groups[i]; persist(); renderSetup(); });
  const tr = $('#tracks'), list = C.TRACKS.filter(t => cfg.group === 'Semua' || t.group === cfg.group);
  if (tr.dataset.g !== cfg.group) {
    tr.dataset.g = cfg.group; tr.innerHTML = '';
    if (trackObs) trackObs.disconnect();
    trackObs = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !e.target.dataset.drawn) { e.target.dataset.drawn = 1; drawTrackPreview(e.target, trackById(e.target.dataset.id)); } }), { root: null, rootMargin: '200px' }) : null;
    list.forEach(t => {
      const b = document.createElement('button'); b.className = 'tcard'; b.dataset.id = t.id;
      b.innerHTML = `<canvas data-id="${t.id}"></canvas><div><b>${esc(t.name)}</b><small>${esc(t.region)}</small><p>${esc(t.uniq)}</p><span class="badges">${C.badges(t).slice(0, 4).map(x => '<i>' + esc(x) + '</i>').join('')}</span><em></em></div>`;
      b.addEventListener('click', () => { cfg.trackId = t.id; persist(); renderSetup(); });
      tr.appendChild(b);
      const cv = b.querySelector('canvas'); if (trackObs) trackObs.observe(cv); else requestAnimationFrame(() => drawTrackPreview(cv, t));
    });
  }
  $$('.tcard').forEach(b => {
    const t = trackById(b.dataset.id), best = save.best[t.id];
    b.classList.toggle('on', t.id === cfg.trackId);
    b.querySelector('em').textContent = '🛞 ' + bestTire(t.surface) + ' • ' + Math.round(t.length) + ' m' + (best ? ' • ⏱ ' + fmtT(best.time) : '');
  });
  const ct = trackById(cfg.trackId); $('#trkSel').textContent = '▶ ' + ct.name;
  chipRow($('#laps'), LAPS.map(l => l + ' Lap'), LAPS.indexOf(cfg.laps), i => { cfg.laps = LAPS[i]; persist(); renderSetup(); });
  chipRow($('#aiN'), Array.from({ length: maxAI + 1 }, (_, i) => i === 0 ? 'Tanpa bot' : i + ' bot'), cfg.ai, i => { cfg.ai = i; persist(); renderSetup(); });
  chipRow($('#diff'), DIFFS, cfg.diff, i => { cfg.diff = i; persist(); renderSetup(); });
}
let trackObs = null;
$('#goBtn').addEventListener('click', () => startRace(setupMode));

/* panggung motor (garasi, kartu setup) */
function fitCanvas(c) { const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); const w = Math.max(10, Math.round(r.width * d)), h = Math.max(10, Math.round(r.height * d)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return d; }
function drawBikeScene(c, spec, t, big, opt) {
  fitCanvas(c); const g = c.getContext('2d'), w = c.width, h = c.height; opt = opt || {};
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  if (big) {
    const bg = g.createRadialGradient(w * 0.5, h * 0.35, 0, w * 0.5, h * 0.4, w * 0.75); bg.addColorStop(0, '#3a3f4b'); bg.addColorStop(1, '#0d0f14'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * w / 11, 0); g.lineTo(i * w / 11, h * 0.74); g.stroke(); }
    const fl = g.createLinearGradient(0, h * 0.8, 0, h); fl.addColorStop(0, '#2a2d34'); fl.addColorStop(1, '#14161b'); g.fillStyle = fl; g.fillRect(0, h * 0.8, w, h);
    g.strokeStyle = 'rgba(255,90,31,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h * 0.8); g.lineTo(w, h * 0.8); g.stroke();
    const sp = g.createRadialGradient(w * 0.5, h * 0.84, 0, w * 0.5, h * 0.78, w * 0.42); sp.addColorStop(0, 'rgba(255,240,210,.28)'); sp.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = sp; g.beginPath(); g.ellipse(w * 0.5, h * 0.86, w * 0.42, h * 0.06, 0, 0, TAU); g.fill();
    const cone = g.createLinearGradient(0, 0, 0, h * 0.8); cone.addColorStop(0, 'rgba(255,245,220,.16)'); cone.addColorStop(1, 'rgba(255,245,220,0)'); g.fillStyle = cone; g.beginPath(); g.moveTo(w * 0.45, 0); g.lineTo(w * 0.55, 0); g.lineTo(w * 0.85, h * 0.8); g.lineTo(w * 0.15, h * 0.8); g.fill();
  }
  const noR = opt.rider === false, floorY = big ? h * 0.84 : h * (noR ? 0.95 : 0.88), s = noR ? Math.min(h * 0.92 / 1.25, w / 2.5) : Math.min(floorY / 2.45, w / 3.2);
  const bob = big ? Math.sin(t * 2) * 0.01 : 0, rot = [-t * 3, -t * 3];
  const st = { rot, comp: [bob, bob], heat: opt.heat || 0, night: false, t };
  const draw = (alpha) => {
    g.save(); g.translate(w * 0.52, floorY - 0.72 * s); g.scale(s, -s); g.globalAlpha = alpha;
    drawMoto(g, spec, st); if (opt.rider !== false) drawRider(g, { pose: -1, lean: 0, poseAnim: 0 }, spec); g.restore();
  };
  if (big) { g.save(); g.translate(0, floorY * 2); g.scale(1, -1); g.globalAlpha = 0.16; draw(0.16); g.restore(); }
  else { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(w * 0.52, floorY, s * 1.1, s * 0.08, 0, 0, TAU); g.fill(); }
  draw(1);
}
function drawTrackPreview(c, t) {
  fitCanvas(c); const g = c.getContext('2d'), T = getTerrain(t), w = c.width, h = c.height;
  const sg = g.createLinearGradient(0, 0, 0, h); sg.addColorStop(0, t.sky[0]); sg.addColorStop(1, t.sky[1]); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  if (t.night) { g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) g.fillRect(C.hash(i, 1) * w, C.hash(i, 2) * h * 0.6, 1.5, 1.5); }
  g.fillStyle = t.far; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 4) g.lineTo(x, h * 0.55 - (Math.sin(x * 0.03 + t.seed) * 0.5 + 0.5) * h * 0.18); g.lineTo(w, h); g.fill();
  let mn = 1e9, mx = -1e9; for (let i = 0; i < T.n; i += 8) { mn = Math.min(mn, T.h[i]); mx = Math.max(mx, T.h[i]); }
  const sc = (h * 0.45) / Math.max(10, mx - mn);
  g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 2) { const hh = T.height(x / w * T.L); g.lineTo(x, h * 0.9 - (hh - mn) * sc); }
  g.lineTo(w, h); g.closePath(); const gg = g.createLinearGradient(0, h * 0.4, 0, h); gg.addColorStop(0, t.ground[0]); gg.addColorStop(1, t.ground[1]); g.fillStyle = gg; g.fill();
  g.strokeStyle = t.grassTop || t.surfCol; g.lineWidth = 2.5; g.stroke();
  const zc = { water: '#4aa3e8', mud: '#3a2513', ice: '#c9f0ff', oil: '#111', lava: '#ff5a1f', bluefire: '#2f8bff', boost: '#00e5ff', bounce: '#ff4fd8' };
  for (const z of T.zones) { g.fillStyle = zc[z.t]; const x0 = z.x0 / T.L * w, x1 = z.x1 / T.L * w; g.fillRect(x0, h * 0.9 - (T.height(z.x0) - mn) * sc - 2, Math.max(3, x1 - x0), 4); }
}
