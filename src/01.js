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
