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
