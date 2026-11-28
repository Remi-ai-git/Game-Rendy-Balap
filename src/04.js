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

