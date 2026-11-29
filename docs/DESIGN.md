# Desain Kebunku (Sesi 5, Phase 3)

## Identitas
- **Logo**: tunas dua daun di atas garis tanah, di dalam cincin terbuka (siklus tanam). Dibuat sendiri sebagai SVG; teks "Kebunku" pada `logo.svg`/`logo-dark.svg` dan `og-image.png` diubah menjadi path dari font Lora (lisensi OFL) sehingga tidak bergantung font terpasang.
- **Berkas** (`public/`): `icon.svg` (ikon utama), `favicon.svg` (versi sederhana untuk 16-32 px), `favicon.ico` (32 + 48 px), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (konten dalam area aman ±74%), `apple-touch-icon.png` (180 px), `logo.svg`, `logo-dark.svg`, `og-image.png` (1200x630), `offline.html`.
- **Palet**: forest `#1E3D2E`, daun `#2F5D46`, krem `#F6F1E6`, sage `#A9BFA0`, tanah `#C29A72` (ikon) / `#6B4F3A` (teks).

## Token warna dan kontras (dihitung dengan rumus WCAG 2.x, bukan alat pihak ketiga)
| Pasangan | Terang | Gelap |
|---|---|---|
| Teks / latar | 14,04 | 14,55 |
| Teks / permukaan | 15,80 | 12,83 |
| Judul / latar | 10,59 | 13,28 |
| Teks sekunder / latar | 6,66 | 8,73 |
| Teks tombol / tombol | 7,57 | 7,57 |
| Peringatan (warn) | 5,03 | 8,71 |
| Galat (stop) | 5,71 | 8,51 |
| Garis aksen / latar (UI, min 3) | 6,73 | 7,72 |
Pengecualian: tombol isi `leaf-600` terhadap latar gelap hanya 2,35, sehingga mode gelap menambah garis tepi `#7DB88F` (CSS `.dark .bg-leaf-600`). Pengaruh ini belum dilihat di layar nyata.

## Dark mode
Kelas `dark` pada `<html>`. Pilihan pengguna: Otomatis / Terang / Gelap (tombol di header), disimpan di `localStorage['kebunku.theme']`. Kunci sengaja tidak berawalan `kb:` agar tidak terhapus saat logout (ini preferensi tampilan, bukan data akun). Skrip kecil di `index.html` menerapkan tema sebelum render pertama.

## Navigasi
- Layar < 768 px: header ringkas + **bottom navigation** (Beranda, Pengetahuan, Kalkulator, Akun/Masuk), target sentuh ≥ 56 px, memakai `safe-area-inset-bottom`. Tidak tampil di `/admin`.
- Layar ≥ 768 px: tautan di header seperti sebelumnya.
- Tautan "Langsung ke konten" untuk papan ketik.

## PWA
- `registerType: 'prompt'`: versi baru **tidak** diterapkan diam-diam. Banner menawarkan "Muat ulang"/"Nanti".
- Banner: offline (dari `navigator.onLine`, hanya petunjuk), pembaruan tersedia, "siap dipakai offline".
- Fallback navigasi offline = `index.html` yang di-precache (aplikasi satu halaman). `offline.html` ikut di-precache dan bisa dibuka langsung di `/kebunku/offline.html`, tetapi **belum dihubungkan** ke penangan galat service worker (itu butuh strategi injectManifest; belum dikerjakan).
- Status sinkronisasi data (pending/syncing/conflict) belum ada: itu Phase 8.

## Meta tag
Title, description, robots, theme-color (terang/gelap), Open Graph, Twitter card, canonical `https://engyourbae.github.io/kebunku/`, favicon, apple-touch-icon, manifest (via plugin). Canonical dan `og:*` memakai URL GitHub Pages standar untuk repo `engyourbae/kebunku`; ganti bila domain berbeda.

## Belum diuji
Build Vite/Tailwind, lint Biome, tes vitest asli, Lighthouse/installability, tampilan di perangkat nyata, kontras di layar nyata.
