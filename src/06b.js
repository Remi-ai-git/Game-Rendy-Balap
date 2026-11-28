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
