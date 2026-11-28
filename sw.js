const CACHE = 'rmx-v7';
const FILES = ['./', './data.js', './tracks.js', './core.js', './game.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
// Respons hasil redirect (mis. Cloudflare Pages: /index.html -> /) tidak boleh dipakai untuk navigasi, jadi dibersihkan dulu
function clean(res) {
  if (!res || !res.redirected) return Promise.resolve(res);
  return res.blob().then(b => new Response(b, { status: res.status, statusText: res.statusText, headers: res.headers }));
}
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => fetch(f, { cache: 'reload' }).then(clean).then(r => r && r.ok ? c.put(f, r) : null).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  if (req.mode === 'navigate') {
    // halaman: ambil dari jaringan dulu (selalu versi terbaru), kalau offline pakai cache
    e.respondWith(fetch(req).then(clean).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./', cp)).catch(() => {}); return res; })
      .catch(() => caches.match('./').then(r => r || caches.match(req))));
    return;
  }
  e.respondWith(fetch(req).then(clean).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)).catch(() => {}); } return res; })
    .catch(() => caches.match(req, { ignoreSearch: true })));
});
