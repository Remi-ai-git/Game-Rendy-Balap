/* RENDY MOTO X — tampilan, kontrol, menu, garasi, suara (dibangun dari src/) */
(function () {
'use strict';

const C = window.GameCore, D = window.GameData, TAU = Math.PI * 2, clamp = C.clamp;
const PLAYERS = null; // (diganti roster)
const COLORS = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#00c7be', '#0a84ff', '#5e5ce6', '#bf5af2', '#ff2d55', '#f2f2f7', '#2c2c2e'];
const LAPS = [1, 2, 3, 5, 7, 10];
const DIFFS = ['Mudah', 'Sedang', 'Sulit'];
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));


/* ---------- simpan, roster 8 pembalap & profil garasi per slot ---------- */
let save = {};
try { save = JSON.parse(localStorage.getItem('rmx_save') || '{}') || {}; } catch (e) { save = {}; }
save.best = save.best || {};
const MAXR = 8, SLOTS = Array.from({ length: MAXR }, (_, i) => 'p' + (i + 1));
const OLDNAMES = ['Rendy', 'Mike', 'renaxz', 'ambaheng'];
if (!save.roster) {
  // migrasi dari versi lama: garasi Rendy/Mike/renaxz/ambaheng -> P1..P4 (nama kembali ke P1, P2, ...)
  save.prof = save.prof || {};
  if (save.players) OLDNAMES.forEach((n, i) => { if (save.players[n]) save.prof['p' + (i + 1)] = save.players[n]; });
  save.roster = SLOTS.map((id, i) => ({ id, name: 'P' + (i + 1), botBike: 'random' }));
  delete save.players;
}
save.prof = save.prof || {};
const cfg = Object.assign({ h1: 'p1', h2: 'p2', humans: 1, track: 0, laps: 3, ai: 3, diff: 1, assist: true, sound: true, free: false, group: 'Semua' }, save.cfg || {});
delete cfg.p1; delete cfg.p2;
if (!SLOTS.includes(cfg.h1)) cfg.h1 = 'p1'; if (!SLOTS.includes(cfg.h2) || cfg.h2 === cfg.h1) cfg.h2 = SLOTS.find(s => s !== cfg.h1);
function persist() { save.cfg = cfg; try { localStorage.setItem('rmx_save', JSON.stringify(save)); } catch (e) { } }
function slot(id) { return save.roster.find(r => r.id === id) || save.roster[0]; }
function nameOf(id) { const s = slot(id); return (s.name || '').trim() || id.toUpperCase(); }
function prof(id) {
  let p = save.prof[id];
  if (!p) p = save.prof[id] = { coins: 20000, bikes: ['sr-lbx'], parts: [], extras: [], bike: 'sr-lbx', builds: {} };
  p.parts = p.parts || []; p.extras = p.extras || []; p.builds = p.builds || {}; p.bikes = p.bikes || ['sr-lbx'];
  if (!D.MODELS.some(m => m.id === p.bike)) p.bike = 'sr-lbx';
  return p;
}
function modelOf(id) { return D.MODELS.find(m => m.id === id) || D.MODELS[2]; }
function ownsBike(p, id) { return cfg.free || p.bikes.includes(id) || modelOf(id).price === 0; }
function ownsPart(p, slotName, id) { return cfg.free || D.partItem(slotName, id).cost === 0 || p.parts.includes(slotName + ':' + id); }
function ownsExtra(p, id) { return cfg.free || p.extras.includes(id); }
function buildOf(sid, bikeId) {
  const p = prof(sid); bikeId = bikeId || p.bike;
  if (!p.builds[bikeId]) { const m = modelOf(bikeId), b = D.defaultBuild(m); b.number = SLOTS.indexOf(sid) + 1; b.paint.jersey = m.color; p.builds[bikeId] = b; }
  return p.builds[bikeId];
}
function specOf(sid, bikeId) { const p = prof(sid); return D.buildSpec(bikeId || p.bike, buildOf(sid, bikeId || p.bike)); }
function fmtN(n) { return Math.round(n).toLocaleString('id-ID'); }

/* ---------- kanvas ---------- */
const cv = $('#cv'), ctx = cv.getContext('2d');
let DPR = 1, W = 0, H = 0;
function resize() { DPR = Math.min(window.devicePixelRatio || 1, 2); W = cv.width = Math.round(innerWidth * DPR); H = cv.height = Math.round(innerHeight * DPR); }
addEventListener('resize', resize); resize();


/* ---------- suara (WebAudio, motor listrik) ---------- */
const SOUNDS = {
  electric: { t1: 'sawtooth', t2: 'sine', v2: 1, m2: 2.02, base: 70, k: 21, gk: 35, lp: 400, lpg: 1700, vol: 1 },
  scifi: { t1: 'sine', t2: 'triangle', v2: 0.7, m2: 1.5, base: 180, k: 26, gk: 60, lp: 1400, lpg: 2000, vol: 1.1, vib: 18, vibR: 7 },
  twostroke: { t1: 'square', t2: 'sawtooth', v2: 0.8, m2: 0.5, base: 55, k: 13, gk: 45, lp: 700, lpg: 2600, vol: 0.9, am: true, amDiv: 2 },
  vtwin: { t1: 'sawtooth', t2: 'square', v2: 0.6, m2: 0.5, base: 32, k: 6, gk: 14, lp: 500, lpg: 900, vol: 1.3, am: true, amDiv: 1.5 },
  turbine: { t1: 'sine', t2: 'sawtooth', v2: 0.35, m2: 1.51, base: 420, k: 40, gk: 120, lp: 2400, lpg: 2600, vol: 0.8, bp: true },
  rendy: { t1: 'sawtooth', t2: 'square', v2: 0.55, m2: 0.5, base: 85, k: 24, gk: 55, lp: 600, lpg: 2400, vol: 1.15, vib: 9, vibR: 5 }
};
const AU = {
  ctx: null, master: null, eng: [],
  init() { if (this.ctx) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { this.ctx = new A(); this.master = this.ctx.createGain(); this.master.gain.value = cfg.sound ? 0.55 : 0; this.master.connect(this.ctx.destination); } catch (e) { this.ctx = null; } },
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  setOn(v) { if (this.master) this.master.gain.value = v ? 0.55 : 0; },
  engine(i, type) {
    if (!this.ctx) return null; type = type || 'electric';
    const old = this.eng[i]; if (old && old.type === type) return old;
    if (old) { try { old.g.gain.value = 0; old.nodes.forEach(n => n.stop && n.stop()); } catch (e) { } }
    const P = SOUNDS[type] || SOUNDS.electric, c = this.ctx;
    const o1 = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), am = c.createGain(), g = c.createGain();
    o1.type = P.t1; o2.type = P.t2; f.type = P.bp ? 'bandpass' : 'lowpass'; f.frequency.value = 800; g.gain.value = 0; am.gain.value = 1;
    const o2g = c.createGain(); o2g.gain.value = P.v2;
    o1.connect(f); o2.connect(o2g); o2g.connect(f); f.connect(am); am.connect(g); g.connect(this.master);
    const nodes = [o1, o2]; let lfo = null, lg = null;
    if (P.am || P.vib) { lfo = c.createOscillator(); lfo.type = P.am ? 'square' : 'sine'; lg = c.createGain(); lg.gain.value = P.am ? 0.45 : P.vib; lfo.connect(lg); if (P.am) lg.connect(am.gain); else { lg.connect(o1.frequency); } lfo.start(); nodes.push(lfo); }
    o1.start(); o2.start();
    return (this.eng[i] = { type, P, o1, o2, f, g, lfo, nodes });
  },
  updEngine(i, sp, gas, on, type) {
    const e = this.engine(i, type); if (!e) return; const P = e.P, t = this.ctx.currentTime, fr = P.base + sp * P.k + gas * P.gk;
    e.o1.frequency.setTargetAtTime(fr, t, 0.06); e.o2.frequency.setTargetAtTime(fr * P.m2, t, 0.06);
    e.f.frequency.setTargetAtTime(P.lp + gas * P.lpg + sp * 35, t, 0.06);
    if (e.lfo) e.lfo.frequency.setTargetAtTime(P.am ? Math.max(8, fr / P.amDiv) : P.vibR, t, 0.06);
    e.g.gain.setTargetAtTime(on ? (0.03 + gas * 0.06 + Math.min(sp, 30) * 0.0018) * P.vol : 0, t, 0.08);
  },
  preview(type) {
    if (!this.ctx) return; let k = 0; clearInterval(this._pv);
    this._pv = setInterval(() => { k++; const sp = k < 30 ? k : Math.max(0, 60 - k); this.updEngine(9, sp * 0.9, k < 30 ? 1 : 0.2, k < 62, type); if (k > 64) { clearInterval(this._pv); this.updEngine(9, 0, 0, false, type); } }, 40);
  },
  boing() { if (!this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = 'sine'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.25); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.4); },
  coin() { this.beep(1320, 0.07, 'square', 0.08); setTimeout(() => this.beep(1980, 0.12, 'square', 0.08), 60); },
  stopEngines() { if (!this.ctx) return; for (const e of this.eng) if (e) e.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05); for (const e of this.scr) if (e) e.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05); },
  scr: [],
  scrape(i, lvl) {
    if (!this.ctx) return;
    let e = this.scr[i];
    if (!e) {
      const c = this.ctx, n = c.sampleRate * 2, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(k * 0.013));
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = buf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 0.9; g.gain.value = 0;
      s.connect(f); f.connect(g); g.connect(this.master); s.start(); e = this.scr[i] = { f, g };
    }
    const t = this.ctx.currentTime;
    e.g.gain.setTargetAtTime(lvl * 0.32, t, 0.04); e.f.frequency.setTargetAtTime(2400 + lvl * 2600, t, 0.05);
  },
  beep(freq, dur, type, vol) {
    if (!this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = type || 'square'; o.frequency.value = freq; g.gain.setValueAtTime(vol || 0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, freq) {
    if (!this.ctx) return; const c = this.ctx, n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq || 800; g.gain.value = vol || 0.4;
    s.connect(f); f.connect(g); g.connect(this.master); s.start();
  },
  chime() { this.beep(880, 0.12, 'triangle', 0.15); setTimeout(() => this.beep(1320, 0.18, 'triangle', 0.15), 90); }
};


/* ---------- input ---------- */
const touch = [{}, {}], keys = {};
$$('.k').forEach(el => {
  const p = +el.dataset.p, k = el.dataset.k;
  const on = e => { e.preventDefault(); touch[p][k] = 1; el.classList.add('down'); AU.resume(); try { el.setPointerCapture(e.pointerId); } catch (_) { } };
  const off = () => { touch[p][k] = 0; el.classList.remove('down'); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
  el.addEventListener('contextmenu', e => e.preventDefault());
});
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'Escape' || e.code === 'KeyP') { if (race && !race.demo) togglePause(); }
  if (e.code === 'KeyR' && race && !race.demo && !race.paused) resetHumans(true);
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
function getInput(p) {
  const t = touch[p], K = c => !!keys[c], two = race.humans.length === 2;
  let gas = !!t.gas, brake = !!t.brake, back = !!t.back, fwd = !!t.fwd, trick = !!t.trick, turbo = !!t.turbo;
  if (!two) { gas = gas || K('ArrowUp') || K('KeyW'); brake = brake || K('ArrowDown') || K('KeyS'); back = back || K('ArrowLeft') || K('KeyA'); fwd = fwd || K('ArrowRight') || K('KeyD'); trick = trick || K('Space') || K('KeyF') || K('Enter'); turbo = turbo || K('ShiftLeft') || K('KeyE') || K('KeyN'); }
  else if (p === 0) { gas = gas || K('KeyW'); brake = brake || K('KeyS'); back = back || K('KeyA'); fwd = fwd || K('KeyD'); trick = trick || K('KeyF') || K('Space'); turbo = turbo || K('KeyE') || K('ShiftLeft'); }
  else { gas = gas || K('ArrowUp'); brake = brake || K('ArrowDown'); back = back || K('ArrowLeft'); fwd = fwd || K('ArrowRight'); trick = trick || K('Enter') || K('Slash'); turbo = turbo || K('ShiftRight') || K('Period'); }
  let slot = t.slot != null ? t.slot : null;
  if (!two) for (let k = 0; k < 4; k++) if (K('Digit' + (k + 1))) { slot = k; trick = true; }
  return { gas: gas ? 1 : 0, brake: brake ? 1 : 0, lean: (fwd ? 1 : 0) - (back ? 1 : 0), trick, turbo, slot };
}


/* ---------- layar / menu ---------- */
function show(id) { $$('.screen').forEach(s => s.classList.toggle('on', s.id === id || (id === 'pause' && s.id === 'hud') || (id === 'results' && s.id === 'hud'))); }
$$('[data-go]').forEach(b => b.addEventListener('click', () => { show(b.dataset.go); if (b.dataset.go === 'title') startDemo(); }));
$$('[data-mode]').forEach(b => b.addEventListener('click', () => { AU.init(); AU.resume(); openSetup(b.dataset.mode); }));
$('#helpBtn').addEventListener('click', () => show('help'));
function syncToggles() { $('#sndBtn').classList.toggle('on', cfg.sound); $('#sndBtn').textContent = cfg.sound ? '🔊 Suara' : '🔇 Suara'; $('#asBtn').classList.toggle('on', cfg.assist); $('#freeBtn').classList.toggle('on', cfg.free); }
$('#sndBtn').addEventListener('click', () => { cfg.sound = !cfg.sound; AU.init(); AU.setOn(cfg.sound); persist(); syncToggles(); });
$('#asBtn').addEventListener('click', () => { cfg.assist = !cfg.assist; persist(); syncToggles(); toast(cfg.assist ? 'Bantuan keseimbangan: ON' : 'Bantuan keseimbangan: OFF (mode pro)'); });
$('#fsBtn').addEventListener('click', goFull);
$('#freeBtn').addEventListener('click', () => { cfg.free = !cfg.free; persist(); syncToggles(); toast(cfg.free ? 'Mode Bebas: semua motor & part terbuka gratis' : 'Mode Karier: beli motor & part pakai koin'); });
syncToggles();
function goFull() {
  try { const d = document.documentElement; const r = d.requestFullscreen || d.webkitRequestFullscreen; if (r && !document.fullscreenElement) { const p = r.call(d); if (p && p.then) p.then(() => { try { screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }).catch(() => { }); } } catch (e) { }
}
/* ---------- popup install aplikasi ---------- */
let deferredPrompt = null;
const UA = navigator.userAgent || '';
const IS_IOS = /iphone|ipad|ipod/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IS_ANDROID = /android/i.test(UA);
const IN_APP = /FBAN|FBAV|Instagram|Line\/|WhatsApp|Twitter|TikTok|; wv\)/i.test(UA);
function isInstalled() { try { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true; } catch (e) { return false; } }
function dismissedRecently() { try { return Date.now() - (+localStorage.getItem('rmx_inst_skip') || 0) < 24 * 3600 * 1000; } catch (e) { return false; } }
function showInstall(auto) {
  if (isInstalled()) { if (!auto) toast('Game sudah terpasang di HP ini 👍'); return; }
  if (auto && dismissedRecently()) return;
  const m = $('#installModal'), body = $('#instBody'), go = $('#instGo');
  go.style.display = 'none';
  if (deferredPrompt) {
    body.innerHTML = 'Pasang di layar utama HP: buka sekali tap, <b>layar penuh</b> tanpa bar browser, dan bisa dimainkan <b>tanpa internet</b>.';
    go.style.display = ''; go.textContent = '📲 Install Sekarang';
  } else if (IN_APP && IS_ANDROID) {
    body.innerHTML = 'Kamu membuka game dari dalam aplikasi lain (WhatsApp/Instagram/dll). Supaya bisa di-install, buka di <b>Chrome</b>.';
    go.style.display = ''; go.textContent = '🌐 Buka di Chrome';
  } else if (IS_IOS) {
    body.innerHTML = 'Di iPhone/iPad (Safari):<ol><li>Tap tombol <b>Bagikan</b> <span class="ico">⬆︎</span> di bawah layar</li><li>Pilih <b>Tambah ke Layar Utama</b></li><li>Tap <b>Tambah</b></li></ol>' + (IN_APP ? '<small>Kalau tombol Bagikan tidak ada, buka link ini di Safari dulu.</small>' : '');
  } else {
    body.innerHTML = 'Di Chrome: tap menu <b>⋮</b> di kanan atas, lalu pilih <b>Install aplikasi</b> atau <b>Tambahkan ke layar utama</b>.';
  }
  m.classList.add('on');
}
$('#instGo').addEventListener('click', async () => {
  if (deferredPrompt) {
    const p = deferredPrompt; deferredPrompt = null; $('#installModal').classList.remove('on');
    try { p.prompt(); const r = await p.userChoice; if (r && r.outcome === 'accepted') toast('Memasang RENDY MOTO X…'); } catch (e) { }
  } else if (IN_APP && IS_ANDROID) {
    location.href = 'intent://' + location.host + location.pathname + '#Intent;scheme=https;package=com.android.chrome;end';
  }
});
$('#instLater').addEventListener('click', () => { try { localStorage.setItem('rmx_inst_skip', Date.now()); } catch (e) { } $('#installModal').classList.remove('on'); });
addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferredPrompt = e;
  if ($('#installModal').classList.contains('on')) showInstall(false); else setTimeout(() => showInstall(true), 900);
});
addEventListener('appinstalled', () => { deferredPrompt = null; $('#installModal').classList.remove('on'); $('#installBtn').style.display = 'none'; toast('✅ Terpasang! Buka dari ikon RENDY MOTO X di layar utama'); });
$('#installBtn').style.display = isInstalled() ? 'none' : 'inline-block';
$('#installBtn').addEventListener('click', () => showInstall(false));
// iPhone & browser dalam aplikasi tidak punya event install: tampilkan petunjuk otomatis
addEventListener('load', () => setTimeout(() => { if (!deferredPrompt && (IS_IOS || (IN_APP && IS_ANDROID))) showInstall(true); }, 2500));
if ('serviceWorker' in navigator) { addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { }); }); }
let toastMsg = null;
let toastTm = 0;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastTm); toastTm = setTimeout(() => el.classList.remove('on'), 2200); }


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

/* ---------- garasi ---------- */
const gar = { name: 'p1', tab: 'bike', brand: 'Semua', preview: 'sr-lbx', slot: 'body', ret: 'title', pending: null, anim: 0 };
const PAINT_SLOTS = [['body', 'Bodi'], ['accent', 'Aksen & Decal'], ['frame', 'Rangka'], ['rim', 'Velg'], ['seat', 'Jok'], ['jersey', 'Jersey'], ['pants', 'Celana'], ['helmet', 'Helm']];
function openGarage(name, ret) {
  gar.name = name || cfg.h1; gar.ret = ret || 'title'; gar.preview = prof(gar.name).bike; gar.pending = null;
  show('garage'); renderGarage();
  cancelAnimationFrame(gar.anim); const loop = t => { if (!$('#garage').classList.contains('on')) return; garDraw(t / 1000); gar.anim = requestAnimationFrame(loop); }; gar.anim = requestAnimationFrame(loop);
}
$('#garBack').addEventListener('click', () => { persist(); if (gar.ret === 'setup') { show('setup'); renderSetup(); } else if (gar.ret === 'roster') { show('roster'); renderRoster(); } else { show('title'); } });
$('#titleGarage').addEventListener('click', () => { AU.init(); openGarage(cfg.h1, 'title'); });
function garSpec() { return D.buildSpec(gar.preview, buildOf(gar.name, gar.preview)); }
function garDraw(t) { const c = $('#garCv'); if (c) drawBikeScene(c, garSpec(), t, true); }
function statRows(spec, base) {
  const rows = [['Top speed', spec.kmh / 180, base.kmh / 180, spec.kmh + ' km/j'], ['Akselerasi', spec.accel / 17, base.accel / 17], ['Handling', (spec.leanAir - 5) / 7, (base.leanAir - 5) / 7], ['Grip', (spec.grip - 0.9) / 0.3, (base.grip - 0.9) / 0.3], ['Suspensi', spec.suspTol / 1.6, base.suspTol / 1.6], ['Turbo', spec.turboCap / 1.7, base.turboCap / 1.7]];
  return rows.map(r => { const v = clamp(r[1], 0.04, 1), bv = clamp(r[2], 0.04, 1), up = v > bv + 0.005;
    return `<span>${r[0]}</span><div class="bar"><i style="width:${Math.round(Math.min(v, bv) * 100)}%"></i>${up ? `<b style="left:${Math.round(bv * 100)}%;width:${Math.round((v - bv) * 100)}%"></b>` : ''}</div><em>${r[3] || (up ? '+' + Math.round((v - bv) / bv * 100) + '%' : '')}</em>`; }).join('');
}
function renderGarage() {
  const p = prof(gar.name), m = modelOf(gar.preview), owned = ownsBike(p, m.id), spec = garSpec(), base = D.buildSpec(m.id, D.defaultBuild(m));
  chipRow($('#garPlayers'), SLOTS.map(x => esc(nameOf(x))), SLOTS.indexOf(gar.name), i => { persist(); gar.name = SLOTS[i]; gar.preview = prof(gar.name).bike; gar.pending = null; renderGarage(); });
  $('#garCoins').innerHTML = cfg.free ? '🎁 Mode Bebas' : '🪙 ' + fmtN(p.coins);
  const isCur = p.bike === m.id;
  $('#garInfo').innerHTML = `<div class="gname">${esc(m.brand)} <b>${esc(m.model)}</b></div><div class="gcat">${D.CATS[m.cat]} • harga ${m.price ? '🪙 ' + fmtN(m.price) : 'gratis'}</div>
    <div class="stats g">${statRows(spec, base)}</div>
    <button class="mbtn ${isCur ? '' : 'pri'}" id="garAct">${!owned ? '🛒 Beli 🪙 ' + fmtN(m.price) : isCur ? '✓ Sedang dipakai' : '🏍 Pakai motor ini'}</button>`;
  $('#garAct').addEventListener('click', () => {
    if (!owned) return askBuy('bike', m.id, m.name, m.price);
    p.bike = m.id; persist(); toast('Motor dipakai: ' + m.name); renderGarage();
  });
  const tabs = [['bike', '🏍 Motor'], ['parts', '⚙️ Spare Part'], ['paint', '🎨 Cat & Decal'], ['extra', '✨ Extra']];
  chipRow($('#garTabs'), tabs.map(t => t[1]), tabs.findIndex(t => t[0] === gar.tab), i => { gar.tab = tabs[i][0]; renderGarage(); });
  const P = $('#garPanel'); P.innerHTML = '';
  if (gar.tab !== 'bike' && !owned) { P.innerHTML = `<div class="help">Motor ini belum dimiliki. Beli dulu untuk memodifikasi — atau aktifkan <b>🎁 Mode Bebas</b> di menu utama.</div>`; }
  else if (gar.tab === 'bike') renderBikeTab(P, p);
  else if (gar.tab === 'parts') renderPartsTab(P, p);
  else if (gar.tab === 'paint') renderPaintTab(P, p);
  else renderExtraTab(P, p);
  renderBuyBar();
}
function renderBikeTab(P, p) {
  const fb = document.createElement('div'); fb.className = 'chips scrollx'; P.appendChild(fb);
  const brands = ['Semua', 'Dimiliki'].concat(D.BRANDS);
  chipRow(fb, brands, brands.indexOf(gar.brand), i => { gar.brand = brands[i]; renderGarage(); });
  const grid = document.createElement('div'); grid.className = 'bgrid'; P.appendChild(grid);
  const list = D.MODELS.filter(m => gar.brand === 'Semua' || (gar.brand === 'Dimiliki' ? ownsBike(p, m.id) : m.brand === gar.brand));
  const cvs = [];
  list.forEach(m => {
    const own = ownsBike(p, m.id), b = document.createElement('button'); b.className = 'bcard' + (m.id === gar.preview ? ' on' : '') + (m.cat === 'rendy' ? ' special' : '');
    b.innerHTML = `<canvas></canvas><b>${esc(m.brand)}</b><span>${esc(m.model)}</span><small>${D.CATS[m.cat]} • ${m.kmh} km/j</small><i class="${own ? 'own' : ''}">${p.bike === m.id ? '✓ Dipakai' : own ? 'Dimiliki' : '🪙 ' + fmtN(m.price)}</i>`;
    b.addEventListener('click', () => { gar.preview = m.id; gar.pending = null; renderGarage(); });
    grid.appendChild(b); cvs.push([b.querySelector('canvas'), m]);
  });
  let k = 0; const step = () => { for (let n = 0; n < 6 && k < cvs.length; n++, k++) { const [c, m] = cvs[k]; drawBikeScene(c, D.buildSpec(m.id, ownsBike(p, m.id) ? buildOf(gar.name, m.id) : D.defaultBuild(m)), 0, false, { rider: false }); } if (k < cvs.length) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function renderPartsTab(P, p) {
  const b = buildOf(gar.name, gar.preview);
  for (const slot of ['tire', 'motor', 'ctrl', 'batt', 'chip', 'booster', 'regen', 'susp', 'frame', 'gyro', 'aero', 'gear', 'brake', 'rim', 'sound']) {
    const def = D.PARTS[slot], sec = document.createElement('div'); sec.className = 'psec';
    const cur = D.partItem(slot, b[slot]);
    sec.innerHTML = `<h4>${def.name}</h4><div class="chips"></div><div class="pdesc">${esc(cur.desc)}${slot === 'sound' ? ' <button class="chip snd">🔊 Dengar</button>' : ''}</div>`; P.appendChild(sec);
    if (slot === 'sound') sec.querySelector('.snd').addEventListener('click', () => { AU.init(); AU.resume(); AU.preview(b.sound || 'electric'); });
    chipRow(sec.querySelector('.chips'), def.items.map(it => esc(it.name) + (ownsPart(p, slot, it.id) ? '' : ` <small>🪙${fmtN(it.cost)}</small>`)), def.items.findIndex(it => it.id === b[slot]), i => {
      const it = def.items[i];
      if (!ownsPart(p, slot, it.id)) return askBuy('part', slot + ':' + it.id, def.name + ' ' + it.name, it.cost, () => { b[slot] = it.id; });
      b[slot] = it.id; persist(); renderGarage();
    });
  }
  const tip = document.createElement('div'); tip.className = 'help'; tip.innerHTML = 'Tips: ban menentukan grip di tiap permukaan — <b>Spike</b> untuk es, <b>Paddle</b> untuk pasir, <b>Mud Terrain</b> untuk lumpur & genangan, <b>Street</b> untuk aspal Jakarta.'; P.appendChild(tip);
}
function renderPaintTab(P, p) {
  const b = buildOf(gar.name, gar.preview), pt = b.paint;
  const s1 = document.createElement('div'); s1.className = 'chips'; P.appendChild(s1);
  chipRow(s1, PAINT_SLOTS.map(s => `<i class="dot" style="background:${pt[s[0]]}"></i>${s[1]}`), PAINT_SLOTS.findIndex(s => s[0] === gar.slot), i => { gar.slot = PAINT_SLOTS[i][0]; renderGarage(); });
  const sw = document.createElement('div'); sw.className = 'colors big'; P.appendChild(sw);
  D.PALETTE.forEach(c => { const e = document.createElement('button'); e.className = 'col' + (pt[gar.slot] === c ? ' on' : ''); e.style.background = c; e.addEventListener('click', () => { pt[gar.slot] = c; persist(); renderGarage(); }); sw.appendChild(e); });
  const ci = document.createElement('label'); ci.className = 'custom'; ci.innerHTML = `Warna bebas <input type="color" value="${pt[gar.slot]}">`; sw.appendChild(ci);
  ci.querySelector('input').addEventListener('input', e => { pt[gar.slot] = e.target.value; persist(); });
  ci.querySelector('input').addEventListener('change', () => renderGarage());
  const h1 = document.createElement('h4'); h1.textContent = 'Warna garpu & shock'; P.appendChild(h1);
  const fk = document.createElement('div'); fk.className = 'chips'; P.appendChild(fk);
  chipRow(fk, D.FORKS.map(f => `<i class="dot" style="background:${f[1]}"></i>${f[0]}`), D.FORKS.findIndex(f => f[0] === pt.fork), i => { pt.fork = D.FORKS[i][0]; persist(); renderGarage(); });
  const h2 = document.createElement('h4'); h2.textContent = 'Decal (pakai warna Aksen)'; P.appendChild(h2);
  const dc = document.createElement('div'); dc.className = 'chips'; P.appendChild(dc);
  chipRow(dc, D.DECALS.map(d => d[1]), D.DECALS.findIndex(d => d[0] === b.decal), i => { b.decal = D.DECALS[i][0]; persist(); renderGarage(); });
  const h3 = document.createElement('h4'); h3.textContent = 'Nomor start (papan nomor)'; P.appendChild(h3);
  const nb = document.createElement('div'); nb.className = 'chips'; nb.innerHTML = `<button class="chip" data-d="-1">−</button><span class="num">${b.number}</span><button class="chip" data-d="1">+</button>`; P.appendChild(nb);
  nb.querySelectorAll('button').forEach(x => x.addEventListener('click', () => { b.number = ((b.number - 1 + (+x.dataset.d) + 99) % 99) + 1; persist(); renderGarage(); }));
  const rnd = document.createElement('button'); rnd.className = 'mbtn'; rnd.textContent = '🎲 Cat acak'; rnd.style.marginTop = '10px'; P.appendChild(rnd);
  rnd.addEventListener('click', () => { const pk = () => D.PALETTE[Math.floor(Math.random() * D.PALETTE.length)]; Object.assign(pt, { body: pk(), accent: pk(), rim: pk(), jersey: pk(), helmet: pk() }); pt.fork = D.FORKS[Math.floor(Math.random() * D.FORKS.length)][0]; b.decal = D.DECALS[1 + Math.floor(Math.random() * (D.DECALS.length - 1))][0]; persist(); renderGarage(); });
}
function renderExtraTab(P, p) {
  const b = buildOf(gar.name, gar.preview);
  D.EXTRAS.forEach(x => {
    const own = ownsExtra(p, x.id), on = !!b.extras[x.id], row = document.createElement('button'); row.className = 'xrow' + (on ? ' on' : '');
    row.innerHTML = `<i>${on ? '✓' : own ? '○' : '🔒'}</i><div><b>${esc(x.name)}</b><small>${esc(x.desc)}</small></div><em>${own ? (on ? 'Terpasang' : 'Pasang') : '🪙 ' + fmtN(x.cost)}</em>`;
    row.addEventListener('click', () => {
      if (!own) return askBuy('extra', x.id, x.name, x.cost, () => { b.extras[x.id] = true; });
      b.extras[x.id] = !on; persist(); renderGarage();
    });
    P.appendChild(row);
  });
}
function askBuy(kind, id, name, cost, after) { gar.pending = { kind, id, name, cost, after }; renderBuyBar(); }
function renderBuyBar() {
  const bar = $('#garBar'), pd = gar.pending, p = prof(gar.name);
  if (!pd) { bar.classList.remove('on'); return; }
  const ok = cfg.free || p.coins >= pd.cost;
  bar.innerHTML = `<span>${ok ? 'Beli <b>' + esc(pd.name) + '</b> seharga 🪙 ' + fmtN(pd.cost) + '?' : 'Koin kurang: butuh 🪙 ' + fmtN(pd.cost) + ', punya 🪙 ' + fmtN(p.coins) + '. Menangkan balapan & trik untuk koin!'}</span>${ok ? '<button class="mbtn pri" id="buyYes">Beli</button>' : ''}<button class="mbtn" id="buyNo">${ok ? 'Batal' : 'OK'}</button>`;
  bar.classList.add('on');
  if (ok) $('#buyYes').addEventListener('click', () => {
    if (!cfg.free) p.coins -= pd.cost;
    if (pd.kind === 'bike') { p.bikes.push(pd.id); p.bike = pd.id; } else if (pd.kind === 'part') p.parts.push(pd.id); else p.extras.push(pd.id);
    if (pd.after) pd.after(); gar.pending = null; persist(); AU.chime(); toast('Terbeli: ' + pd.name); renderGarage();
  });
  $('#buyNo').addEventListener('click', () => { gar.pending = null; renderBuyBar(); });
}

/* ---------- roster: nama pembalap & bot ---------- */
let rosterRet = 'title';
function openRoster(ret) { rosterRet = ret || 'title'; show('roster'); renderRoster(); }
$('#titleRoster').addEventListener('click', () => openRoster('title'));
$('#setupRoster').addEventListener('click', () => openRoster('setup'));
$('#rosBack').addEventListener('click', () => { persist(); if (rosterRet === 'setup') { show('setup'); renderSetup(); } else show('title'); });
$('#rosReset').addEventListener('click', () => { save.roster.forEach((r, i) => r.name = 'P' + (i + 1)); persist(); renderRoster(); toast('Nama kembali ke P1 – P8'); });
function renderRoster() {
  const box = $('#rosList'); box.innerHTML = '';
  const hs = [cfg.h1].concat(cfg.humans === 2 ? [cfg.h2] : []);
  SLOTS.forEach((sid, i) => {
    const r = slot(sid), p = prof(sid), sp = specOf(sid), isH = hs.indexOf(sid);
    const row = document.createElement('div'); row.className = 'rrow';
    row.innerHTML = `<canvas></canvas><span class="rid">#${i + 1}</span>
      <input maxlength="14" value="${esc(nameOf(sid))}" aria-label="Nama ${sid.toUpperCase()}">
      <span class="role ${isH >= 0 ? 'h' : ''}">${isH >= 0 ? '🎮 Pemain ' + (isH + 1) : '🤖 Bot'}</span>
      <select aria-label="Motor bot">
        <option value="random" ${r.botBike !== 'garage' ? 'selected' : ''}>Motor bot: acak seimbang</option>
        <option value="garage" ${r.botBike === 'garage' ? 'selected' : ''}>Motor bot: dari garasi (${esc(sp.model)})</option>
      </select>
      <span class="rcoin">🪙 ${fmtN(p.coins)}</span><button class="chip">🔧 Garasi</button>`;
    box.appendChild(row);
    const inp = row.querySelector('input');
    inp.addEventListener('input', () => { r.name = inp.value.slice(0, 14); persist(); });
    inp.addEventListener('change', () => { if (!inp.value.trim()) { r.name = sid.toUpperCase(); inp.value = r.name; } persist(); });
    row.querySelector('select').addEventListener('change', e => { r.botBike = e.target.value; persist(); });
    row.querySelector('button').addEventListener('click', () => { persist(); openGarage(sid, 'roster'); });
    requestAnimationFrame(() => drawBikeScene(row.querySelector('canvas'), sp, 0, false, { rider: false }));
  });
}

/* ---------- Panel Freestyle: pilih 4 gaya udara & 4 gaya darat untuk tombol cepat ---------- */
const TR_IDX = id => C.TRICKS.findIndex(t => t.id === id);
if (!Array.isArray(cfg.fsAir)) cfg.fsAir = ['superman', 'heelclicker', 'cliffhanger', 'kod'];
if (!Array.isArray(cfg.fsGround)) cfg.fsGround = ['hop', 'burnout', 'seatstand', 'highchair'];
if (cfg.fsStrip === undefined) cfg.fsStrip = true;
cfg.fsAir = cfg.fsAir.filter(id => TR_IDX(id) >= 0); cfg.fsGround = cfg.fsGround.filter(id => TR_IDX(id) >= 0);
function fsList(air) { return (air ? cfg.fsAir : cfg.fsGround).map(TR_IDX).filter(i => i >= 0); }
let fsRet = 'title', fsTab = 'air';
function openFreestyle(ret) { fsRet = ret || 'title'; show('freestyle'); renderFreestyle(); }
$('#titleFs').addEventListener('click', () => openFreestyle('title'));
$('#pauseFs').addEventListener('click', () => openFreestyle('pause'));
$('#fsBack').addEventListener('click', () => { persist(); if (fsRet === 'pause') { show('pause'); updateStrip(true); } else show('title'); });
function drawTrickPreview(c, idx) {
  fitCanvas(c); const g = c.getContext('2d'), w = c.width, h = c.height, tr = C.TRICKS[idx], spec = specOf(cfg.h1);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  const air = tr.air || tr.kind === 'hop', s = Math.min(h / (tr.id === 'kod' || tr.id === 'cliffhanger' || tr.id === 'seatstand' || tr.id === 'surfing' ? 3.4 : 2.6), w / 3.3);
  g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(0, h * 0.86, w, h);
  if (!air) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(w * 0.5, h * 0.86, s, s * 0.08, 0, 0, TAU); g.fill(); }
  if (tr.kind === 'burnout') { for (let k = 0; k < 7; k++) { g.fillStyle = 'rgba(220,220,225,' + (0.5 - k * 0.06) + ')'; g.beginPath(); g.arc(w * 0.5 - s * (0.7 + k * 0.25), h * 0.8 - k * s * 0.12, s * (0.15 + k * 0.06), 0, TAU); g.fill(); } }
  g.save(); g.translate(w * 0.5, (air ? h * 0.62 : h * 0.86 - 0.72 * s)); g.scale(s, -s); g.rotate(air ? 0.18 : (['seatstand', 'highchair', 'coaster', 'surfing'].includes(tr.id) ? 0.45 : 0));
  drawMoto(g, spec, { rot: [0, 0], t: 0 }); drawRider(g, { pose: -1, lean: 0, poseAnim: tr.kind === 'pose' || tr.air ? 1 : 0, lastPose: idx }, spec); g.restore();
}
function renderFreestyle() {
  chipRow($('#fsTabs'), ['🛫 Gaya Udara (' + C.AIR_IDX.length + ')', '🛞 Gaya Darat (' + C.GROUND_IDX.length + ')'], fsTab === 'air' ? 0 : 1, i => { fsTab = i ? 'ground' : 'air'; renderFreestyle(); });
  const air = fsTab === 'air', sel = air ? cfg.fsAir : cfg.fsGround;
  $('#fsSlots').innerHTML = [0, 1, 2, 3].map(i => `<span class="slot ${sel[i] ? 'on' : ''}"><b>${i + 1}</b>${sel[i] ? esc(C.TRICKS[TR_IDX(sel[i])].name) : 'kosong'}</span>`).join('');
  const grid = $('#fsGrid'); grid.innerHTML = '';
  (air ? C.AIR_IDX : C.GROUND_IDX).forEach(idx => {
    const tr = C.TRICKS[idx], k = sel.indexOf(tr.id), card = document.createElement('button'); card.className = 'fcard' + (k >= 0 ? ' on' : '');
    card.innerHTML = `<canvas></canvas>${k >= 0 ? '<i class="num">' + (k + 1) + '</i>' : ''}<b>${esc(tr.name)}</b><span class="lv">${'★'.repeat(tr.lv)}${'☆'.repeat(5 - tr.lv)}</span><em>${tr.kind === 'pose' || tr.kind === 'burnout' ? '+' + tr.pts + '/detik' : '+' + tr.pts}</em><small>${esc(tr.desc)}</small>`;
    card.addEventListener('click', () => {
      if (k >= 0) sel.splice(k, 1); else if (sel.length < 4) sel.push(tr.id); else { sel[3] = tr.id; toast('Slot 4 diganti: ' + tr.name); }
      persist(); renderFreestyle();
    });
    grid.appendChild(card); requestAnimationFrame(() => drawTrickPreview(card.querySelector('canvas'), idx));
  });
  $('#fsStripTog').textContent = cfg.fsStrip ? '✓ Tombol trik cepat tampil saat balapan' : '○ Tombol trik cepat disembunyikan';
  $('#fsStripTog').classList.toggle('on', cfg.fsStrip);
}
$('#fsStripTog').addEventListener('click', () => { cfg.fsStrip = !cfg.fsStrip; persist(); renderFreestyle(); });

/* tombol trik cepat di layar balapan (1 pemain) */
let stripMode = '';
$$('.fsb').forEach(el => {
  const i = +el.dataset.s;
  const on = e => { e.preventDefault(); touch[0].trick = 1; touch[0].slot = i; el.classList.add('down'); AU.resume(); try { el.setPointerCapture(e.pointerId); } catch (_) { } };
  const off = () => { if (touch[0].slot === i) { touch[0].trick = 0; touch[0].slot = null; } el.classList.remove('down'); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
  el.addEventListener('contextmenu', e => e.preventDefault());
});
function updateStrip(force) {
  const st = $('#fsStrip'), showIt = race && !race.demo && race.humans.length === 1 && cfg.fsStrip;
  st.classList.toggle('hide', !showIt); if (!showIt) return;
  const b = race.humans[0], airborne = !(b.rC || b.fC || b.scrapeC), mode = airborne ? 'air' : 'ground';
  if (mode === stripMode && !force) { $$('.fsb').forEach((el, i) => el.classList.toggle('act', (airborne ? b.pose : b.gpose) === fsList(airborne)[i])); return; }
  stripMode = mode; const lst = fsList(airborne);
  st.classList.toggle('air', airborne);
  $$('.fsb').forEach((el, i) => { const tr = C.TRICKS[lst[i]]; el.style.display = tr ? '' : 'none'; if (tr) el.innerHTML = `<i>${i + 1}</i>${esc(tr.name)}`; });
}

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


/* ---------- render ---------- */
function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!race) { ctx.fillStyle = '#0d0f14'; ctx.fillRect(0, 0, W, H); return; }
  const views = race.focus.length === 2 ? [{ x: 0, y: 0, w: W, h: H / 2 }, { x: 0, y: H / 2, w: W, h: H / 2 }] : [{ x: 0, y: 0, w: W, h: H }];
  views.forEach((v, i) => {
    ctx.save(); ctx.beginPath(); ctx.rect(v.x, v.y, v.w, v.h); ctx.clip();
    drawWorld(v, race.cams[i], race.focus[i]);
    if (!race.demo) drawHUD(v, i);
    ctx.restore();
  });
  if (views.length === 2) { ctx.fillStyle = '#000'; ctx.fillRect(0, H / 2 - 2 * DPR, W, 4 * DPR); }
}
function drawSparks(SX, SY, ppm, bikes) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const b of bikes) if (b.scraping && b.scrapePt) {
    const X = SX(b.scrapePt[0]), Y = SY(b.scrapePt[1]), r = (0.9 + Math.random() * 0.5) * ppm;
    const g = ctx.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(255,230,150,.75)'); g.addColorStop(0.3, 'rgba(255,140,40,.35)'); g.addColorStop(1, 'rgba(255,80,0,0)');
    ctx.fillStyle = g; ctx.fillRect(X - r, Y - r, r * 2, r * 2);
  }
  for (const p of sparks) {
    const t = p.life / p.max, x = SX(p.x), y = SY(p.y), L = 0.035 * ppm;
    ctx.strokeStyle = t < 0.25 ? '#fffbe0' : t < 0.6 ? (p.hot > 0.5 ? '#ffd23f' : '#ffb02e') : '#ff6a1a';
    ctx.globalAlpha = 1 - t * 0.8; ctx.lineWidth = Math.max(1, 0.045 * ppm * (1 - t * 0.5));
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - p.vx * L, y + p.vy * L); ctx.stroke();
  }
  ctx.restore();
}
function speedLines(v, b, u) {
  const sp = Math.hypot(b.vx, b.vy), k = clamp((sp - 20) / 12, 0, 1) + (b.turboOn ? 0.6 : 0);
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = Math.min(0.55, k * 0.4); ctx.strokeStyle = b.turboOn ? '#9ff6ff' : '#ffffff'; ctx.lineWidth = 1.5 * DPR;
  for (let i = 0; i < 18; i++) {
    const y = v.y + C.hash(i, 77) * v.h, len = (40 + 90 * C.hash(i, 78)) * u * 0.3 * (0.6 + k), x = v.x + ((C.hash(i, 79) * v.w * 2 - T0 * (900 + 600 * C.hash(i, 80)) * DPR) % v.w + v.w) % v.w;
    if (Math.abs(y - (v.y + v.h * 0.6)) < v.h * 0.12) continue;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  ctx.restore();
}
function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, TAU); }
function drawGate(X, Y, s, u, k, laps) {
  ctx.fillStyle = '#ddd'; ctx.fillRect(X - 3.2 * s, Y - 5.5 * s, 0.25 * s, 5.5 * s); ctx.fillRect(X + 3.0 * s, Y - 5.5 * s, 0.25 * s, 5.5 * s);
  const bw = 6.4 * s, bh = 1.1 * s, bx = X - 3.2 * s, by = Y - 6.6 * s, q = bh / 2;
  for (let i = 0; i * q < bw; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? '#111' : '#fff'; ctx.fillRect(bx + i * q, by + j * q, Math.min(q, bw - i * q), q); }
  ctx.fillStyle = '#ff5a1f'; ctx.fillRect(bx, by - 0.9 * s, bw, 0.9 * s);
  ctx.fillStyle = '#fff'; ctx.font = `900 ${0.62 * s}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(k <= 0 ? 'START' : (laps && k >= laps ? 'FINISH' : 'LAP ' + (k + 1)), X, by - 0.45 * s); ctx.textBaseline = 'alphabetic';
}
function drawDeco(t, X, Y, s, r, trk) {
  ctx.save(); ctx.lineCap = 'round';
  const dk = trk.night ? 0.45 : 1;
  switch (t) {
    case 'tree': case 'palmoil': { const h = (3 + r * 2) * s; ctx.fillStyle = '#5a3b22'; ctx.fillRect(X - 0.2 * s, Y - h, 0.4 * s, h); ctx.fillStyle = r > 0.5 ? '#2f7a34' : '#3c8f3a'; circ(X, Y - h - 0.8 * s, 1.7 * s); ctx.fill(); circ(X - 1.1 * s, Y - h, 1.2 * s); ctx.fill(); circ(X + 1.1 * s, Y - h - 0.2 * s, 1.3 * s); ctx.fill(); break; }
    case 'bigtree': { const h = (8 + r * 5) * s; ctx.fillStyle = '#3b2a1a'; ctx.fillRect(X - 0.45 * s, Y - h, 0.9 * s, h); ctx.fillStyle = '#1e4d24'; circ(X, Y - h - 1.5 * s, 3.2 * s); ctx.fill(); ctx.fillStyle = '#2a6430'; circ(X - 2 * s, Y - h, 2.2 * s); ctx.fill(); circ(X + 2.2 * s, Y - h + 0.3 * s, 2.4 * s); ctx.fill(); ctx.strokeStyle = '#2a6430'; ctx.lineWidth = 0.12 * s; ctx.beginPath(); ctx.moveTo(X + 1.5 * s, Y - h); ctx.quadraticCurveTo(X + 1.8 * s, Y - h * 0.5, X + 1.4 * s, Y - h * 0.3); ctx.stroke(); break; }
    case 'fern': { ctx.strokeStyle = '#3f8f3a'; ctx.lineWidth = 0.15 * s; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + i * 0.4 * s, Y - 1.6 * s, X + i * 0.7 * s, Y - (1.3 - Math.abs(i) * 0.15) * s); ctx.stroke(); } break; }
    case 'palm': { const h = (6 + r * 3) * s, tx = X + (1 + r) * s; ctx.strokeStyle = '#8b6a43'; ctx.lineWidth = 0.4 * s; ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X, Y - h * 0.6, tx, Y - h); ctx.stroke(); ctx.strokeStyle = '#2e8b3e'; ctx.lineWidth = 0.3 * s; for (let i = 0; i < 6; i++) { const a = -Math.PI + i * Math.PI / 5; ctx.beginPath(); ctx.moveTo(tx, Y - h); ctx.quadraticCurveTo(tx + Math.cos(a) * 1.8 * s, Y - h - 1.2 * s, tx + Math.cos(a) * 3 * s, Y - h + (0.5 + Math.abs(Math.sin(a))) * s); ctx.stroke(); } break; }
    case 'pine': case 'snowpine': { const h = (5 + r * 4) * s; ctx.fillStyle = '#4a321e'; ctx.fillRect(X - 0.2 * s, Y - 1.2 * s, 0.4 * s, 1.2 * s); for (let i = 0; i < 3; i++) { const w = (2.2 - i * 0.55) * s, y0 = Y - 1 * s - i * h / 3.2; ctx.fillStyle = '#1f5a34'; ctx.beginPath(); ctx.moveTo(X - w, y0); ctx.lineTo(X + w, y0); ctx.lineTo(X, y0 - h / 2.2); ctx.fill(); if (t === 'snowpine') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(X - w * 0.45, y0 - h / 2.2 * 0.55); ctx.lineTo(X + w * 0.45, y0 - h / 2.2 * 0.55); ctx.lineTo(X, y0 - h / 2.2); ctx.fill(); } } break; }
    case 'flag': { ctx.strokeStyle = '#eee'; ctx.lineWidth = 0.1 * s; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X, Y - 4 * s); ctx.stroke(); ctx.fillStyle = ['#ff3b30', '#ffcc00', '#0a84ff', '#34c759'][Math.floor(r * 4)]; ctx.beginPath(); ctx.moveTo(X, Y - 4 * s); ctx.lineTo(X + 1.6 * s + Math.sin(T0 * 6 + r * 9) * 0.2 * s, Y - 3.5 * s); ctx.lineTo(X, Y - 3 * s); ctx.fill(); break; }
    case 'tire': { ctx.fillStyle = '#1a1a1a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(X, Y - (0.35 + i * 0.5) * s, 0.8 * s, 0.3 * s, 0, 0, TAU); ctx.fill(); } ctx.fillStyle = '#ff3b30'; ctx.fillRect(X - 0.8 * s, Y - 1.4 * s, 1.6 * s, 0.15 * s); break; }
    case 'hay': { ctx.fillStyle = '#d9b45a'; ctx.fillRect(X - 1.2 * s, Y - 1.1 * s, 2.4 * s, 1.1 * s); ctx.strokeStyle = '#a88534'; ctx.lineWidth = 0.08 * s; ctx.strokeRect(X - 1.2 * s, Y - 1.1 * s, 2.4 * s, 1.1 * s); ctx.beginPath(); ctx.moveTo(X - 0.4 * s, Y - 1.1 * s); ctx.lineTo(X - 0.4 * s, Y); ctx.moveTo(X + 0.4 * s, Y - 1.1 * s); ctx.lineTo(X + 0.4 * s, Y); ctx.stroke(); break; }
    case 'banner': case 'billboard': { const big = t === 'billboard', w = (big ? 6 : 4) * s, h = (big ? 2.6 : 1.2) * s, top = Y - (big ? 7 : 2.8) * s; ctx.fillStyle = '#666'; ctx.fillRect(X - w / 2 + 0.3 * s, top, 0.2 * s, Y - top); ctx.fillRect(X + w / 2 - 0.5 * s, top, 0.2 * s, Y - top); ctx.fillStyle = big ? '#ff2d55' : ['#ff5a1f', '#0a84ff', '#111'][Math.floor(r * 3)]; ctx.fillRect(X - w / 2, top, w, h); ctx.fillStyle = '#fff'; ctx.font = `900 ${h * 0.45}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(big ? ['GAS POL!', 'RENDY MOTO X', 'WHEELIE TIME'][Math.floor(r * 3)] : ['RMX', 'SPEED', 'GO!'][Math.floor(r * 3)], X, top + h / 2); ctx.textBaseline = 'alphabetic'; if (big && trk.night) { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(X - w / 2 - s, top - s, w + 2 * s, h + 2 * s); } break; }
    case 'umbrella': { ctx.strokeStyle = '#eee'; ctx.lineWidth = 0.12 * s; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X, Y - 2.4 * s); ctx.stroke(); ctx.fillStyle = ['#ff3b30', '#0a84ff', '#ffcc00'][Math.floor(r * 3)]; ctx.beginPath(); ctx.arc(X, Y - 2.3 * s, 1.5 * s, Math.PI, 0); ctx.fill(); break; }
    case 'board': { ctx.fillStyle = ['#ff9500', '#00c7be', '#ff2d55'][Math.floor(r * 3)]; ctx.beginPath(); ctx.ellipse(X, Y - 1.1 * s, 0.35 * s, 1.2 * s, 0.1, 0, TAU); ctx.fill(); break; }
    case 'rock': { ctx.fillStyle = trk.id === 'bulan' ? '#6e6e76' : trk.id === 'bromo' ? '#3f3836' : '#8a7d70'; const w = (0.8 + r * 1.4) * s; ctx.beginPath(); ctx.moveTo(X - w, Y); ctx.lineTo(X - w * 0.6, Y - w * 0.8); ctx.lineTo(X + w * 0.2, Y - w); ctx.lineTo(X + w, Y - w * 0.4); ctx.lineTo(X + w * 1.1, Y); ctx.fill(); break; }
    case 'grass': case 'shrub': { ctx.strokeStyle = t === 'shrub' ? '#8a6d3b' : '#6f7b3a'; ctx.lineWidth = 0.08 * s; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(X + i * 0.1 * s, Y); ctx.lineTo(X + i * 0.25 * s, Y - (0.8 + C.hash(i + 9, r * 99 | 0) * 0.7) * s); ctx.stroke(); } break; }
    case 'camel': { ctx.fillStyle = '#b07d45'; ctx.beginPath(); ctx.ellipse(X, Y - 2.1 * s, 1.3 * s, 0.6 * s, 0, 0, TAU); ctx.fill(); circ(X - 0.2 * s, Y - 2.6 * s, 0.55 * s); ctx.fill(); ctx.lineWidth = 0.22 * s; ctx.strokeStyle = '#b07d45'; ctx.beginPath(); ctx.moveTo(X + 1.1 * s, Y - 2.2 * s); ctx.lineTo(X + 1.6 * s, Y - 3.2 * s); ctx.lineTo(X + 2.1 * s, Y - 3.1 * s); ctx.moveTo(X - 0.9 * s, Y - 1.8 * s); ctx.lineTo(X - 0.9 * s, Y); ctx.moveTo(X + 0.8 * s, Y - 1.8 * s); ctx.lineTo(X + 0.8 * s, Y); ctx.stroke(); break; }
    case 'pump': { const ang = Math.sin(T0 * 1.6 + r * 6) * 0.25; ctx.fillStyle = '#444'; ctx.fillRect(X - 2.5 * s, Y - 0.5 * s, 5 * s, 0.5 * s); ctx.strokeStyle = '#555'; ctx.lineWidth = 0.25 * s; ctx.beginPath(); ctx.moveTo(X - 0.8 * s, Y); ctx.lineTo(X, Y - 3.4 * s); ctx.lineTo(X + 0.8 * s, Y); ctx.stroke(); ctx.save(); ctx.translate(X, Y - 3.5 * s); ctx.rotate(ang); ctx.fillStyle = '#e0a800'; ctx.fillRect(-3 * s, -0.25 * s, 6 * s, 0.5 * s); ctx.fillStyle = '#333'; ctx.beginPath(); ctx.moveTo(3 * s, -0.6 * s); ctx.quadraticCurveTo(3.9 * s, 0, 3 * s, 0.9 * s); ctx.lineTo(2.7 * s, 0.9 * s); ctx.lineTo(2.7 * s, -0.6 * s); ctx.fill(); ctx.restore(); ctx.fillStyle = '#333'; circ(X - 2.4 * s, Y - 1.4 * s, 0.7 * s); ctx.fill(); break; }
    case 'pipe': { ctx.fillStyle = '#7a7f87'; ctx.fillRect(X - 5 * s, Y - 1.5 * s, 10 * s, 0.6 * s); ctx.fillStyle = '#555'; for (let i = -2; i <= 2; i++) ctx.fillRect(X + i * 2.2 * s - 0.1 * s, Y - 0.9 * s, 0.2 * s, 0.9 * s); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(X - 5 * s, Y - 1.45 * s, 10 * s, 0.12 * s); break; }
    case 'tank': { ctx.fillStyle = '#e9e9e9'; ctx.fillRect(X - 3 * s, Y - 4.5 * s, 6 * s, 4.5 * s); ctx.beginPath(); ctx.ellipse(X, Y - 4.5 * s, 3 * s, 0.6 * s, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#d32f2f'; ctx.fillRect(X - 3 * s, Y - 3 * s, 6 * s, 0.5 * s); break; }
    case 'batak': { ctx.fillStyle = '#3a2516'; for (let i = -1; i <= 1; i++) ctx.fillRect(X + i * 1.6 * s - 0.15 * s, Y - 1.6 * s, 0.3 * s, 1.6 * s); ctx.fillStyle = '#7a4a2a'; ctx.fillRect(X - 2.4 * s, Y - 3.2 * s, 4.8 * s, 1.6 * s); ctx.fillStyle = '#b02a2a'; ctx.fillRect(X - 2.4 * s, Y - 2.6 * s, 4.8 * s, 0.25 * s); ctx.fillStyle = '#2a1d14'; ctx.beginPath(); ctx.moveTo(X - 3.6 * s, Y - 6.6 * s); ctx.quadraticCurveTo(X, Y - 3.6 * s, X + 3.6 * s, Y - 6.6 * s); ctx.lineTo(X + 2.6 * s, Y - 3.1 * s); ctx.lineTo(X - 2.6 * s, Y - 3.1 * s); ctx.fill(); break; }
    case 'lamp': { ctx.fillStyle = '#556'; ctx.fillRect(X - 0.1 * s, Y - 6 * s, 0.2 * s, 6 * s); ctx.fillRect(X - 0.1 * s, Y - 6 * s, 1.4 * s, 0.18 * s); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(X + 0.9 * s, Y - 5.9 * s, 0.6 * s, 0.2 * s); if (trk.night) { const g = ctx.createRadialGradient(X + 1.2 * s, Y - 5.6 * s, 0, X + 1.2 * s, Y - 3 * s, 4.5 * s); g.addColorStop(0, 'rgba(255,220,140,.45)'); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X + 1.2 * s, Y - 5.8 * s); ctx.lineTo(X + 4 * s, Y + 0.5 * s); ctx.lineTo(X - 1.6 * s, Y + 0.5 * s); ctx.fill(); } break; }
    case 'cone': { ctx.fillStyle = '#ff6a00'; ctx.beginPath(); ctx.moveTo(X - 0.4 * s, Y); ctx.lineTo(X + 0.4 * s, Y); ctx.lineTo(X, Y - 1 * s); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(X - 0.22 * s, Y - 0.55 * s, 0.44 * s, 0.14 * s); break; }
    case 'snowman': { ctx.fillStyle = '#fff'; circ(X, Y - 0.7 * s, 0.8 * s); ctx.fill(); circ(X, Y - 1.9 * s, 0.55 * s); ctx.fill(); circ(X, Y - 2.75 * s, 0.38 * s); ctx.fill(); ctx.fillStyle = '#ff6a00'; ctx.beginPath(); ctx.moveTo(X + 0.3 * s, Y - 2.75 * s); ctx.lineTo(X + 0.8 * s, Y - 2.7 * s); ctx.lineTo(X + 0.3 * s, Y - 2.65 * s); ctx.fill(); break; }
    case 'crater': { ctx.fillStyle = '#9a9aa2'; ctx.beginPath(); ctx.ellipse(X - 1.6 * s, Y - 0.2 * s, 1 * s, 0.6 * s, 0, Math.PI, 0); ctx.ellipse(X + 1.6 * s, Y - 0.2 * s, 1 * s, 0.6 * s, 0, Math.PI, 0); ctx.fill(); break; }
    case 'flagmoon': { ctx.strokeStyle = '#ccc'; ctx.lineWidth = 0.1 * s; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X, Y - 3.5 * s); ctx.stroke(); ctx.fillStyle = '#e02020'; ctx.fillRect(X, Y - 3.5 * s, 1.8 * s, 0.6 * s); ctx.fillStyle = '#fff'; ctx.fillRect(X, Y - 2.9 * s, 1.8 * s, 0.6 * s); break; }
    case 'pura': { for (const sd of [-1, 1]) { ctx.fillStyle = sd < 0 ? '#5a463c' : '#4a3a31'; ctx.beginPath(); ctx.moveTo(X + sd * 0.45 * s, Y); ctx.lineTo(X + sd * 0.45 * s, Y - 7 * s); for (let k = 0; k < 7; k++) { const xo = (0.75 + k * 0.28) * s, y = Y - 7 * s + k * s; ctx.lineTo(X + sd * xo, y); ctx.lineTo(X + sd * xo, y + s); } ctx.lineTo(X + sd * 2.7 * s, Y); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let k = 0; k < 7; k++) ctx.fillRect(X + sd * 0.45 * s - (sd < 0 ? (0.3 + k * 0.28) * s : 0), Y - 7 * s + k * s, (0.3 + k * 0.28) * s, 0.12 * s); } ctx.fillStyle = '#3a2d26'; ctx.fillRect(X - 3 * s, Y - 0.4 * s, 6 * s, 0.4 * s); break; }
    case 'orangutan': { const sw = Math.sin(T0 * 1.5 + r * 9) * 0.3; ctx.strokeStyle = '#4e3b1f'; ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(X, Y - 9 * s); ctx.lineTo(X + sw * s, Y - 4.4 * s); ctx.stroke(); ctx.fillStyle = '#c4621d'; ctx.beginPath(); ctx.ellipse(X + sw * s, Y - 3.8 * s, 0.5 * s, 0.7 * s, sw * 0.3, 0, TAU); ctx.fill(); circ(X + sw * s, Y - 4.6 * s, 0.32 * s); ctx.fill(); ctx.fillStyle = '#6b3a17'; circ(X + sw * s + 0.08 * s, Y - 4.55 * s, 0.16 * s); ctx.fill(); ctx.strokeStyle = '#c4621d'; ctx.lineWidth = 0.18 * s; ctx.beginPath(); ctx.moveTo(X + sw * s, Y - 4.1 * s); ctx.lineTo(X + sw * s * 0.7, Y - 4.4 * s); ctx.stroke(); break; }
    case 'skull': { ctx.fillStyle = '#eee3cf'; ctx.beginPath(); ctx.ellipse(X, Y - 0.35 * s, 0.45 * s, 0.32 * s, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#eee3cf'; ctx.lineWidth = 0.1 * s; ctx.beginPath(); ctx.moveTo(X - 0.3 * s, Y - 0.6 * s); ctx.quadraticCurveTo(X - 0.9 * s, Y - 1.2 * s, X - 0.5 * s, Y - 1.4 * s); ctx.moveTo(X + 0.3 * s, Y - 0.6 * s); ctx.quadraticCurveTo(X + 0.9 * s, Y - 1.2 * s, X + 0.5 * s, Y - 1.4 * s); ctx.stroke(); ctx.fillStyle = '#5a4a3a'; circ(X - 0.15 * s, Y - 0.4 * s, 0.08 * s); ctx.fill(); circ(X + 0.15 * s, Y - 0.4 * s, 0.08 * s); ctx.fill(); break; }
    case 'cactus': { ctx.fillStyle = '#5c8a3a'; ctx.fillRect(X - 0.25 * s, Y - 3 * s, 0.5 * s, 3 * s); ctx.fillRect(X - 1 * s, Y - 2.2 * s, 0.35 * s, 1 * s); ctx.fillRect(X - 1 * s, Y - 1.4 * s, 0.8 * s, 0.3 * s); ctx.fillRect(X + 0.65 * s, Y - 2.6 * s, 0.35 * s, 1.2 * s); ctx.fillRect(X + 0.2 * s, Y - 1.7 * s, 0.8 * s, 0.3 * s); break; }
    case 'chalet': { ctx.fillStyle = '#7a4a2a'; ctx.fillRect(X - 2 * s, Y - 2.6 * s, 4 * s, 2.6 * s); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(X - 2.7 * s, Y - 2.4 * s); ctx.lineTo(X, Y - 4.6 * s); ctx.lineTo(X + 2.7 * s, Y - 2.4 * s); ctx.fill(); ctx.fillStyle = '#ffd27a'; ctx.fillRect(X - 1.2 * s, Y - 1.9 * s, 0.7 * s, 0.7 * s); ctx.fillRect(X + 0.5 * s, Y - 1.9 * s, 0.7 * s, 0.7 * s); ctx.fillStyle = '#4a2c18'; ctx.fillRect(X - 0.3 * s, Y - 1.4 * s, 0.6 * s, 1.4 * s); ctx.fillStyle = 'rgba(200,200,200,.6)'; circ(X + 1.4 * s, Y - 4.6 * s - Math.sin(T0) * 0.2 * s, 0.4 * s); ctx.fill(); break; }
    case 'lander': { ctx.strokeStyle = '#c9c9c9'; ctx.lineWidth = 0.1 * s; ctx.beginPath(); ctx.moveTo(X - 1.6 * s, Y); ctx.lineTo(X - 0.8 * s, Y - 1.6 * s); ctx.moveTo(X + 1.6 * s, Y); ctx.lineTo(X + 0.8 * s, Y - 1.6 * s); ctx.stroke(); ctx.fillStyle = '#d4a017'; ctx.fillRect(X - 1.1 * s, Y - 2.2 * s, 2.2 * s, 0.9 * s); ctx.fillStyle = '#e8e8e8'; ctx.beginPath(); ctx.moveTo(X - 0.9 * s, Y - 2.2 * s); ctx.lineTo(X - 0.6 * s, Y - 3.4 * s); ctx.lineTo(X + 0.7 * s, Y - 3.4 * s); ctx.lineTo(X + 0.9 * s, Y - 2.2 * s); ctx.fill(); ctx.fillStyle = '#333'; ctx.fillRect(X - 0.2 * s, Y - 3.1 * s, 0.4 * s, 0.4 * s); break; }
    case 'neon': { ctx.fillStyle = '#333'; ctx.fillRect(X - 0.08 * s, Y - 4 * s, 0.16 * s, 4 * s); const nc = ['#ff2d95', '#00e5ff', '#ffe600'][Math.floor(r * 3)], on = Math.sin(T0 * 6 + r * 20) > -0.8; ctx.strokeStyle = on ? nc : '#333'; ctx.lineWidth = 0.12 * s; ctx.strokeRect(X - 1.4 * s, Y - 5.4 * s, 2.8 * s, 1.3 * s); if (on) { ctx.fillStyle = nc; ctx.font = `900 ${0.7 * s}px system-ui`; ctx.textAlign = 'center'; ctx.fillText(['WARKOP', 'OJOL', 'BENGKEL'][Math.floor(r * 3)], X, Y - 4.5 * s); const g = ctx.createRadialGradient(X, Y - 4.7 * s, 0, X, Y - 4.7 * s, 3 * s); g.addColorStop(0, rgba(nc, 0.3)); g.addColorStop(1, rgba(nc, 0)); ctx.fillStyle = g; circ(X, Y - 4.7 * s, 3 * s); ctx.fill(); } break; }
    case 'ramp': { ctx.fillStyle = '#9b6b3a'; ctx.beginPath(); ctx.moveTo(X - 1.5 * s, Y); ctx.lineTo(X + 1.5 * s, Y - 1.4 * s); ctx.lineTo(X + 1.5 * s, Y); ctx.fill(); ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 0.06 * s; ctx.stroke(); ctx.fillStyle = '#ff5a1f'; ctx.fillRect(X - 1.8 * s, Y - 3.2 * s, 3.6 * s, 1 * s); ctx.fillStyle = '#fff'; ctx.font = `900 ${0.6 * s}px system-ui`; ctx.textAlign = 'center'; ctx.fillText('STUNT ZONE', X, Y - 2.5 * s); break; }
    case 'scarecrow': { ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 0.12 * s; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X, Y - 2.6 * s); ctx.moveTo(X - 1 * s, Y - 1.9 * s); ctx.lineTo(X + 1 * s, Y - 1.9 * s); ctx.stroke(); ctx.fillStyle = '#c0392b'; ctx.fillRect(X - 0.4 * s, Y - 2.1 * s, 0.8 * s, 0.9 * s); ctx.fillStyle = '#e8c46a'; ctx.beginPath(); ctx.moveTo(X - 0.7 * s, Y - 2.6 * s); ctx.lineTo(X, Y - 3.2 * s); ctx.lineTo(X + 0.7 * s, Y - 2.6 * s); ctx.fill(); break; }
    case 'hut': { ctx.fillStyle = '#8a6a42'; ctx.fillRect(X - 1.4 * s, Y - 1.8 * s, 2.8 * s, 1.2 * s); ctx.fillStyle = '#5a3e22'; for (const dx of [-1.2, 1.2]) ctx.fillRect(X + dx * s - 0.08 * s, Y - 0.6 * s, 0.16 * s, 0.6 * s); ctx.fillStyle = '#c9a25a'; ctx.beginPath(); ctx.moveTo(X - 2 * s, Y - 1.8 * s); ctx.lineTo(X, Y - 3.4 * s); ctx.lineTo(X + 2 * s, Y - 1.8 * s); ctx.fill(); break; }
    case 'stupa': { ctx.fillStyle = '#6f6a63'; ctx.fillRect(X - 1.1 * s, Y - 0.5 * s, 2.2 * s, 0.5 * s); ctx.beginPath(); ctx.arc(X, Y - 0.5 * s, 0.9 * s, Math.PI, 0); ctx.fill(); ctx.fillRect(X - 0.12 * s, Y - 2.2 * s, 0.24 * s, 0.9 * s); ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 4; k++) ctx.fillRect(X - 0.6 * s + k * 0.35 * s, Y - 1.1 * s, 0.12 * s, 0.12 * s); break; }
    case 'stone': { ctx.fillStyle = '#7d7770'; ctx.fillRect(X - 0.6 * s, Y - 1.2 * s, 1.2 * s, 1.2 * s); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(X - 0.6 * s, Y - 1.2 * s, 1.2 * s, 0.15 * s); break; }
    case 'boat': { ctx.fillStyle = '#8b4a2b'; ctx.beginPath(); ctx.moveTo(X - 2.2 * s, Y - 1 * s); ctx.quadraticCurveTo(X, Y + 0.2 * s, X + 2.4 * s, Y - 1.2 * s); ctx.lineTo(X + 1.8 * s, Y - 0.6 * s); ctx.lineTo(X - 1.8 * s, Y - 0.5 * s); ctx.fill(); ctx.fillStyle = '#ffcc00'; ctx.fillRect(X - 1.6 * s, Y - 1.05 * s, 3.4 * s, 0.15 * s); break; }
    case 'komodo': { const w = Math.sin(T0 * 2 + r * 9) * 0.1; ctx.fillStyle = '#6b6248'; ctx.beginPath(); ctx.ellipse(X, Y - 0.35 * s, 1.1 * s, 0.32 * s, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(X - 1 * s, Y - 0.4 * s); ctx.quadraticCurveTo(X - 2 * s, Y - 0.2 * s + w * s, X - 2.6 * s, Y - 0.05 * s); ctx.lineTo(X - 1 * s, Y - 0.2 * s); ctx.fill(); ctx.beginPath(); ctx.ellipse(X + 1.25 * s, Y - 0.42 * s, 0.4 * s, 0.2 * s, -0.1, 0, TAU); ctx.fill(); ctx.fillRect(X - 0.6 * s, Y - 0.2 * s, 0.15 * s, 0.25 * s); ctx.fillRect(X + 0.5 * s, Y - 0.2 * s, 0.15 * s, 0.25 * s); ctx.strokeStyle = '#e8b040'; ctx.lineWidth = 0.04 * s; ctx.beginPath(); ctx.moveTo(X + 1.6 * s, Y - 0.42 * s); ctx.lineTo(X + 1.6 * s + Math.abs(Math.sin(T0 * 6)) * 0.3 * s, Y - 0.4 * s); ctx.stroke(); break; }
    case 'giraffe': { ctx.fillStyle = '#d9a44a'; ctx.beginPath(); ctx.ellipse(X, Y - 2.4 * s, 0.9 * s, 0.45 * s, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 0.22 * s; ctx.strokeStyle = '#d9a44a'; ctx.beginPath(); ctx.moveTo(X + 0.6 * s, Y - 2.6 * s); ctx.lineTo(X + 1.2 * s, Y - 4.4 * s); ctx.moveTo(X - 0.6 * s, Y - 2.2 * s); ctx.lineTo(X - 0.6 * s, Y); ctx.moveTo(X + 0.6 * s, Y - 2.2 * s); ctx.lineTo(X + 0.6 * s, Y); ctx.stroke(); ctx.fillStyle = '#d9a44a'; ctx.beginPath(); ctx.ellipse(X + 1.4 * s, Y - 4.5 * s, 0.35 * s, 0.15 * s, 0.3, 0, TAU); ctx.fill(); ctx.fillStyle = '#7a4a1a'; for (let k = 0; k < 5; k++) { circ(X - 0.5 * s + k * 0.25 * s, Y - 2.45 * s + (k % 2) * 0.15 * s, 0.08 * s); ctx.fill(); } break; }
    case 'acacia': { ctx.strokeStyle = '#4a3a24'; ctx.lineWidth = 0.25 * s; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X, Y - 3 * s); ctx.lineTo(X - 1 * s, Y - 4.2 * s); ctx.moveTo(X, Y - 3 * s); ctx.lineTo(X + 1.2 * s, Y - 4.3 * s); ctx.stroke(); ctx.fillStyle = '#5a7a2a'; ctx.beginPath(); ctx.ellipse(X, Y - 4.5 * s, 3.2 * s, 0.7 * s, 0, 0, TAU); ctx.fill(); break; }
    case 'excavator': { ctx.fillStyle = '#e0a800'; ctx.fillRect(X - 1.4 * s, Y - 2 * s, 2.4 * s, 1.2 * s); ctx.fillStyle = '#2a2a2a'; ctx.fillRect(X - 1.7 * s, Y - 0.8 * s, 3 * s, 0.8 * s); ctx.fillStyle = '#9ad'; ctx.fillRect(X - 1.2 * s, Y - 1.9 * s, 0.6 * s, 0.6 * s); const a = -0.7 + Math.sin(T0 + r * 9) * 0.3; ctx.strokeStyle = '#e0a800'; ctx.lineWidth = 0.3 * s; ctx.beginPath(); ctx.moveTo(X + 0.8 * s, Y - 1.8 * s); const ex = X + 0.8 * s + Math.cos(a) * 2.6 * s, ey = Y - 1.8 * s + Math.sin(a) * 2.6 * s; ctx.lineTo(ex, ey); ctx.lineTo(ex + 1 * s, ey + 1.6 * s); ctx.stroke(); ctx.fillStyle = '#555'; ctx.fillRect(ex + 0.7 * s, ey + 1.5 * s, 0.7 * s, 0.45 * s); break; }
    case 'truck': { ctx.fillStyle = '#e0a800'; ctx.fillRect(X - 2.5 * s, Y - 2.6 * s, 3.6 * s, 1.6 * s); ctx.fillStyle = '#d18f00'; ctx.fillRect(X + 1.1 * s, Y - 2.4 * s, 1.3 * s, 1.4 * s); ctx.fillStyle = '#9ad'; ctx.fillRect(X + 1.5 * s, Y - 2.2 * s, 0.7 * s, 0.6 * s); ctx.fillStyle = '#1b1b1b'; for (const dx of [-1.8, 0.2, 1.8]) { circ(X + dx * s, Y - 0.7 * s, 0.7 * s); ctx.fill(); } break; }
    case 'container': { const cs = ['#d0021b', '#0a84ff', '#ff9500', '#34c759'], c = cs[Math.floor(r * 4)]; ctx.fillStyle = c; ctx.fillRect(X - 3 * s, Y - 2.6 * s, 6 * s, 2.6 * s); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.06 * s; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(X - 2.8 * s + k * 0.5 * s, Y - 2.5 * s); ctx.lineTo(X - 2.8 * s + k * 0.5 * s, Y - 0.1 * s); ctx.stroke(); } if (r > 0.5) { ctx.fillStyle = cs[(Math.floor(r * 4) + 1) % 4]; ctx.fillRect(X - 2.5 * s, Y - 5.2 * s, 6 * s, 2.6 * s); } break; }
    case 'bollard': { ctx.fillStyle = '#333'; ctx.fillRect(X - 0.3 * s, Y - 0.9 * s, 0.6 * s, 0.9 * s); ctx.beginPath(); ctx.ellipse(X, Y - 0.9 * s, 0.45 * s, 0.18 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffcc00'; ctx.fillRect(X - 0.3 * s, Y - 0.6 * s, 0.6 * s, 0.12 * s); break; }
    case 'deadtree': { ctx.strokeStyle = '#4a4038'; ctx.lineWidth = 0.22 * s; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + 0.2 * s, Y - 3.5 * s); ctx.moveTo(X + 0.1 * s, Y - 2 * s); ctx.lineTo(X - 1 * s, Y - 3 * s); ctx.moveTo(X + 0.15 * s, Y - 2.8 * s); ctx.lineTo(X + 1.1 * s, Y - 3.8 * s); ctx.stroke(); break; }
    case 'sakura': { ctx.fillStyle = '#5a3a2a'; ctx.fillRect(X - 0.2 * s, Y - 3 * s, 0.4 * s, 3 * s); const cs = ['#f7a8c8', '#fbc4dc', '#e98ab0']; for (let k = 0; k < 6; k++) { ctx.fillStyle = cs[k % 3]; circ(X + (C.hash(k, 3) - 0.5) * 3 * s, Y - (3.4 + C.hash(k, 4) * 1.4) * s, (0.9 + C.hash(k, 5) * 0.6) * s); ctx.fill(); } break; }
    case 'torii': { ctx.fillStyle = '#d0302b'; ctx.fillRect(X - 1.6 * s, Y - 4 * s, 0.3 * s, 4 * s); ctx.fillRect(X + 1.3 * s, Y - 4 * s, 0.3 * s, 4 * s); ctx.fillRect(X - 2.2 * s, Y - 4.4 * s, 4.4 * s, 0.4 * s); ctx.fillRect(X - 1.8 * s, Y - 3.6 * s, 3.6 * s, 0.25 * s); ctx.fillStyle = '#222'; ctx.fillRect(X - 2.3 * s, Y - 4.6 * s, 4.6 * s, 0.2 * s); break; }
    case 'lantern': { ctx.fillStyle = '#8a8a82'; ctx.fillRect(X - 0.15 * s, Y - 1.4 * s, 0.3 * s, 1.4 * s); ctx.fillRect(X - 0.5 * s, Y - 2.1 * s, 1 * s, 0.7 * s); ctx.fillStyle = '#ffe08a'; ctx.fillRect(X - 0.3 * s, Y - 2 * s, 0.6 * s, 0.45 * s); ctx.fillStyle = '#6f6f68'; ctx.beginPath(); ctx.moveTo(X - 0.8 * s, Y - 2.1 * s); ctx.lineTo(X, Y - 2.7 * s); ctx.lineTo(X + 0.8 * s, Y - 2.1 * s); ctx.fill(); break; }
    case 'vending': { ctx.fillStyle = ['#d0021b', '#0a84ff', '#f2f2f7'][Math.floor(r * 3)]; ctx.fillRect(X - 0.6 * s, Y - 2 * s, 1.2 * s, 2 * s); ctx.fillStyle = 'rgba(200,240,255,.85)'; ctx.fillRect(X - 0.45 * s, Y - 1.85 * s, 0.9 * s, 1 * s); if (trk.night) { const g = ctx.createRadialGradient(X, Y - 1.3 * s, 0, X, Y - 1.3 * s, 2.5 * s); g.addColorStop(0, 'rgba(200,240,255,.35)'); g.addColorStop(1, 'rgba(200,240,255,0)'); ctx.fillStyle = g; circ(X, Y - 1.3 * s, 2.5 * s); ctx.fill(); } break; }
    case 'prayerflag': { ctx.strokeStyle = '#7a6a5a'; ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(X - 3 * s, Y); ctx.lineTo(X - 3 * s, Y - 3.5 * s); ctx.moveTo(X + 3 * s, Y); ctx.lineTo(X + 3 * s, Y - 3 * s); ctx.stroke(); const cs = ['#0a84ff', '#f2f2f7', '#d0021b', '#34c759', '#ffcc00']; for (let k = 0; k < 10; k++) { const t = k / 10, fx = X - 3 * s + t * 6 * s, fy = Y - 3.5 * s + 0.5 * s * t + Math.sin(t * Math.PI) * 0.6 * s; ctx.fillStyle = cs[k % 5]; ctx.fillRect(fx, fy + Math.sin(T0 * 6 + k) * 0.05 * s, 0.45 * s, 0.55 * s); } break; }
    case 'cabin': { ctx.fillStyle = '#5a3a22'; ctx.fillRect(X - 1.8 * s, Y - 2.2 * s, 3.6 * s, 2.2 * s); ctx.fillStyle = '#f2f8ff'; ctx.beginPath(); ctx.moveTo(X - 2.3 * s, Y - 2 * s); ctx.lineTo(X, Y - 3.6 * s); ctx.lineTo(X + 2.3 * s, Y - 2 * s); ctx.fill(); ctx.fillStyle = '#ffcf6a'; ctx.fillRect(X - 0.9 * s, Y - 1.6 * s, 0.7 * s, 0.6 * s); if (trk.night) { const g = ctx.createRadialGradient(X - 0.55 * s, Y - 1.3 * s, 0, X - 0.55 * s, Y - 1.3 * s, 2 * s); g.addColorStop(0, 'rgba(255,200,100,.35)'); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; circ(X - 0.55 * s, Y - 1.3 * s, 2 * s); ctx.fill(); } break; }
    case 'autumn': { ctx.fillStyle = '#5a3a2a'; ctx.fillRect(X - 0.25 * s, Y - 3.5 * s, 0.5 * s, 3.5 * s); const cs = ['#d2691e', '#e8a23a', '#b8401c']; for (let k = 0; k < 5; k++) { ctx.fillStyle = cs[k % 3]; circ(X + (C.hash(k, 13) - 0.5) * 3 * s, Y - (4 + C.hash(k, 14) * 1.5) * s, (1 + C.hash(k, 15) * 0.6) * s); ctx.fill(); } break; }
    case 'mushroom': { ctx.fillStyle = '#f2ead8'; ctx.fillRect(X - 0.15 * s, Y - 0.6 * s, 0.3 * s, 0.6 * s); ctx.fillStyle = '#d0302b'; ctx.beginPath(); ctx.arc(X, Y - 0.6 * s, 0.5 * s, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; circ(X - 0.2 * s, Y - 0.8 * s, 0.08 * s); ctx.fill(); circ(X + 0.18 * s, Y - 0.75 * s, 0.07 * s); ctx.fill(); break; }
    case 'windmill': { ctx.fillStyle = '#8b4a2b'; ctx.beginPath(); ctx.moveTo(X - 1.2 * s, Y); ctx.lineTo(X - 0.7 * s, Y - 5 * s); ctx.lineTo(X + 0.7 * s, Y - 5 * s); ctx.lineTo(X + 1.2 * s, Y); ctx.fill(); const a0 = T0 * 1.4 + r * 6; ctx.strokeStyle = '#efe6d0'; ctx.lineWidth = 0.35 * s; for (let k = 0; k < 4; k++) { const a = a0 + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(X, Y - 5 * s); ctx.lineTo(X + Math.cos(a) * 3.2 * s, Y - 5 * s + Math.sin(a) * 3.2 * s); ctx.stroke(); } break; }
    case 'tulip': { const cs = ['#ff3b30', '#ffcc00', '#ff6fa8', '#bf5af2']; for (let k = 0; k < 6; k++) { const tx = X - 1.5 * s + k * 0.6 * s; ctx.strokeStyle = '#3f8a3a'; ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.moveTo(tx, Y); ctx.lineTo(tx, Y - 0.7 * s); ctx.stroke(); ctx.fillStyle = cs[(k + Math.floor(r * 4)) % 4]; ctx.beginPath(); ctx.ellipse(tx, Y - 0.8 * s, 0.15 * s, 0.2 * s, 0, 0, TAU); ctx.fill(); } break; }
    case 'candy': { ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.3 * s; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X, Y - 3 * s); ctx.arc(X + 0.6 * s, Y - 3 * s, 0.6 * s, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = '#ff3b30'; ctx.setLineDash([0.3 * s, 0.3 * s]); ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X, Y - 3 * s); ctx.arc(X + 0.6 * s, Y - 3 * s, 0.6 * s, Math.PI, 0); ctx.stroke(); ctx.setLineDash([]); break; }
    case 'balloon': { const bc = ['#ff3b30', '#0a84ff', '#ffcc00', '#34c759'][Math.floor(r * 4)], by = Y - (4 + Math.sin(T0 * 1.5 + r * 9) * 0.3) * s; ctx.strokeStyle = '#ddd'; ctx.lineWidth = 0.03 * s; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X, by + 0.6 * s); ctx.stroke(); ctx.fillStyle = bc; ctx.beginPath(); ctx.ellipse(X, by, 0.5 * s, 0.65 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.4)'; circ(X - 0.15 * s, by - 0.2 * s, 0.12 * s); ctx.fill(); break; }
    case 'crystal': { const cc = trk.id === 'cyber' ? '#ff2d95' : trk.id === 'asteroid' ? '#b48cff' : '#7fd6ff'; for (let k = 0; k < 3; k++) { const cx = X + (k - 1) * 0.6 * s, h = (1.2 + C.hash(k, r * 99 | 0) * 1.6) * s, w = 0.3 * s; const g = ctx.createLinearGradient(cx - w, 0, cx + w, 0); g.addColorStop(0, rgba(cc, 0.6)); g.addColorStop(0.5, 'rgba(255,255,255,.9)'); g.addColorStop(1, rgba(cc, 0.75)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - w, Y); ctx.lineTo(cx, Y - h); ctx.lineTo(cx + w, Y); ctx.fill(); } const gg = ctx.createRadialGradient(X, Y - 1 * s, 0, X, Y - 1 * s, 2 * s); gg.addColorStop(0, rgba(cc, 0.3)); gg.addColorStop(1, rgba(cc, 0)); ctx.fillStyle = gg; circ(X, Y - 1 * s, 2 * s); ctx.fill(); break; }
    case 'rover': { ctx.fillStyle = '#d8d8d8'; ctx.fillRect(X - 1.2 * s, Y - 1.4 * s, 2.4 * s, 0.6 * s); ctx.fillStyle = '#333'; for (const dx of [-1, 0, 1]) { circ(X + dx * s, Y - 0.35 * s, 0.35 * s); ctx.fill(); } ctx.strokeStyle = '#bbb'; ctx.lineWidth = 0.1 * s; ctx.beginPath(); ctx.moveTo(X + 0.6 * s, Y - 1.4 * s); ctx.lineTo(X + 0.6 * s, Y - 2.4 * s); ctx.stroke(); ctx.fillStyle = '#d8d8d8'; ctx.fillRect(X + 0.3 * s, Y - 2.7 * s, 0.6 * s, 0.35 * s); ctx.fillStyle = '#2a4a8a'; ctx.fillRect(X - 1.4 * s, Y - 1.6 * s, 1.2 * s, 0.15 * s); break; }
    case 'car': { const cc = trk.id.startsWith('newyork') ? '#ffcc00' : trk.id.startsWith('london') ? '#1a1a1a' : ['#d0021b', '#0a84ff', '#f2f2f7', '#3a3a3c', '#ffcc00'][Math.floor(r * 5)]; ctx.fillStyle = cc; ctx.beginPath(); ctx.moveTo(X - 2.1 * s, Y - 0.35 * s); ctx.lineTo(X - 2.1 * s, Y - 0.95 * s); ctx.lineTo(X - 1.2 * s, Y - 1.05 * s); ctx.lineTo(X - 0.7 * s, Y - 1.6 * s); ctx.lineTo(X + 0.9 * s, Y - 1.6 * s); ctx.lineTo(X + 1.5 * s, Y - 1.05 * s); ctx.lineTo(X + 2.1 * s, Y - 0.95 * s); ctx.lineTo(X + 2.1 * s, Y - 0.35 * s); ctx.fill(); ctx.fillStyle = 'rgba(160,210,240,.8)'; ctx.fillRect(X - 0.55 * s, Y - 1.5 * s, 0.6 * s, 0.4 * s); ctx.fillRect(X + 0.15 * s, Y - 1.5 * s, 0.65 * s, 0.4 * s); ctx.fillStyle = '#151515'; circ(X - 1.3 * s, Y - 0.3 * s, 0.38 * s); ctx.fill(); circ(X + 1.3 * s, Y - 0.3 * s, 0.38 * s); ctx.fill(); if (trk.id.startsWith('newyork')) { ctx.fillStyle = '#222'; ctx.fillRect(X - 0.3 * s, Y - 1.85 * s, 0.6 * s, 0.25 * s); } if (trk.night) { ctx.fillStyle = 'rgba(255,240,190,.9)'; ctx.fillRect(X + 1.9 * s, Y - 0.9 * s, 0.2 * s, 0.15 * s); } break; }
    case 'bench': { ctx.fillStyle = '#6b4a2a'; ctx.fillRect(X - 1 * s, Y - 0.55 * s, 2 * s, 0.12 * s); ctx.fillRect(X - 1 * s, Y - 1 * s, 2 * s, 0.1 * s); ctx.fillStyle = '#333'; ctx.fillRect(X - 0.9 * s, Y - 0.55 * s, 0.1 * s, 0.55 * s); ctx.fillRect(X + 0.8 * s, Y - 0.55 * s, 0.1 * s, 0.55 * s); ctx.fillRect(X - 0.9 * s, Y - 1 * s, 0.08 * s, 0.45 * s); break; }
    case 'cafe': { const uc = ['#d0302b', '#1f5fb0', '#2f8a4a'][Math.floor(r * 3)]; ctx.fillStyle = '#ddd'; ctx.fillRect(X - 0.05 * s, Y - 2.2 * s, 0.1 * s, 2.2 * s); ctx.fillStyle = uc; ctx.beginPath(); ctx.moveTo(X - 1.4 * s, Y - 2 * s); ctx.lineTo(X, Y - 2.7 * s); ctx.lineTo(X + 1.4 * s, Y - 2 * s); ctx.fill(); ctx.fillStyle = '#fff'; for (let k = -1; k <= 1; k += 2) ctx.fillRect(X + k * 0.6 * s - 0.1 * s, Y - 2.05 * s, 0.2 * s, 0.1 * s); ctx.fillStyle = '#444'; ctx.fillRect(X - 0.5 * s, Y - 0.75 * s, 1 * s, 0.08 * s); ctx.fillRect(X - 0.04 * s, Y - 0.75 * s, 0.08 * s, 0.75 * s); for (const k of [-1, 1]) { ctx.fillRect(X + k * 0.85 * s - 0.2 * s, Y - 0.5 * s, 0.4 * s, 0.07 * s); ctx.fillRect(X + k * 0.85 * s + k * 0.17 * s, Y - 0.9 * s, 0.06 * s, 0.9 * s); } break; }
    case 'phonebox': { ctx.fillStyle = '#c8102e'; ctx.fillRect(X - 0.5 * s, Y - 2.5 * s, 1 * s, 2.5 * s); ctx.beginPath(); ctx.arc(X, Y - 2.5 * s, 0.5 * s, Math.PI, 0); ctx.fill(); ctx.fillStyle = 'rgba(200,230,250,.75)'; for (let r2 = 0; r2 < 3; r2++) ctx.fillRect(X - 0.35 * s, Y - 2.1 * s + r2 * 0.5 * s, 0.7 * s, 0.4 * s); ctx.fillStyle = '#111'; ctx.fillRect(X - 0.4 * s, Y - 2.45 * s, 0.8 * s, 0.18 * s); break; }
    case 'sign': { ctx.fillStyle = '#555'; ctx.fillRect(X - 0.08 * s, Y - 2.4 * s, 0.16 * s, 2.4 * s); ctx.fillStyle = '#ffd23f'; ctx.save(); ctx.translate(X, Y - 2.8 * s); ctx.rotate(Math.PI / 4); ctx.fillRect(-0.6 * s, -0.6 * s, 1.2 * s, 1.2 * s); ctx.restore(); ctx.fillStyle = '#111'; ctx.font = `900 ${0.42 * s}px system-ui`; ctx.textAlign = 'center'; ctx.fillText(['JUMP', 'FLIP', 'AIR!'][Math.floor(r * 3)], X, Y - 2.65 * s); break; }
  }
  if (dk < 1 && t !== 'lamp' && t !== 'billboard') { /* malam: sedikit gelap */ }
  ctx.restore();
}
function nameTag(b, SX, SY, ppm, u) {
  const x = SX(b.x), y = SY(b.y + 2.3);
  ctx.font = `800 ${11 * u}px system-ui,sans-serif`; ctx.textAlign = 'center';
  const t = b.name + (race.laps ? '  #' + (ranking().indexOf(b) + 1) : ''), w = ctx.measureText(t).width + 10 * u;
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x - w / 2, y - 12 * u, w, 16 * u); ctx.fillStyle = b.color; ctx.fillRect(x - w / 2, y + 3 * u, w, 2 * u);
  ctx.fillStyle = '#fff'; ctx.fillText(t, x, y);
}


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

})();
