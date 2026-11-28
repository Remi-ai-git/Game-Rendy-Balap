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

