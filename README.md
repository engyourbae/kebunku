# Kebunku

PWA kebun sayuran daun (Vite + React + TypeScript + Tailwind + Firebase). Repo: `engyourbae/kebunku`. Base `/kebunku/`, HashRouter. Admin: `/#admin` (dinormalkan ke `/#/admin`).

## Perintah
```
cp .env.example .env.local   # isi konfigurasi Firebase (lihat docs/AUTH-DAN-RULES.md)
npm install
npm run dev
npm run lint | typecheck | test | build
npm run test:rules           # tes Firestore Rules; butuh Java dan koneksi ke storage.googleapis.com
```

## Status
Dijalankan (sandbox): lint, typecheck, 52 tes vitest (termasuk gerbang kalkulator, username/password, render halaman), build.
**Belum pernah dijalankan:** tes Firestore Rules (emulator tidak bisa diunduh di sandbox), login/daftar/admin terhadap Firebase asli, uji di browser/perangkat, workflow Actions versi terbaru.
Belum dibuat: fitur kebun (Phase 6+), offline/sinkronisasi, dashboard admin lengkap (suspend/aktifkan/audit log), logo final, dark mode.

Dokumen: `docs/SCAFFOLD-NOTES.md` (data & kalkulator), `docs/AUTH-DAN-RULES.md` (autentikasi, Rules, bootstrap admin, risiko).
