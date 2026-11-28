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
