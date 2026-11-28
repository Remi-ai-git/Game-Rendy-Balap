# RENDY MOTO X — Freestyle & Racing

Game balap motor listrik berbasis web (PWA) yang bisa di-install di HP Android/iPhone dan dimainkan offline.

- **91 lokasi** (Indonesia, Asia, Eropa, Amerika, Afrika & Timur Tengah, ekstrem, luar angkasa + varian Malam & Hujan) dengan atribut spesial: lava, api biru, boost pad, trampolin, es, oli, genangan, lumpur, angin, kabut, gravitasi planet.
- **122 motor listrik** dari 61 merek, garasi per pemain: 15 slot spare part, 13 extra, cat per bagian, decal, nomor start, suara mesin.
- **Sampai 8 pembalap**: 1–2 pemain manusia (layar dibagi) + bot. Nama awal P1–P8, bisa diganti.
- Freestyle: wheelie, stoppie, scrape bar berpercik api, backflip/frontflip, 5 gaya trik, combo, turbo, koin & baterai di lintasan.
- Training Land, jumlah lap bisa dipilih, rekor lap tersimpan.

## Menjalankan
Situs statis, tanpa build server. Upload semua file di root ke Netlify / Cloudflare Pages / GitHub Pages (harus HTTPS agar bisa di-install).

Lokal: `python3 -m http.server 8080` lalu buka `http://localhost:8080`.

## Struktur
| File | Isi |
|---|---|
| `index.html` | Layar, menu, CSS |
| `data.js` | Data motor, spare part, cat, extra |
| `tracks.js` | Daftar lokasi & atributnya |
| `core.js` | Terrain, fisika motor, AI |
| `game.js` | Hasil build dari `src/` (tampilan, kontrol, garasi, HUD, suara) |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | PWA (install & offline) |

Setelah mengubah file di `src/`, jalankan `sh build.sh` untuk membuat ulang `game.js`. Naikkan nama cache di `sw.js` (mis. `rmx-v6`) setiap rilis supaya HP pemain mengambil versi baru.

## Kontrol
Layar sentuh: GAS, REM, ◀ Tarik, ▶ Dorong, ★ Trik, ⚡ Turbo.
Keyboard: ↑ gas, ↓ rem, ←/→ condong, Spasi trik, Shift/E turbo. Mode 2 pemain: P1 = W/S/A/D + F + E, P2 = panah + Enter + Shift kanan.

> Angka performa motor adalah perkiraan untuk game, bukan spesifikasi resmi pabrikan.
