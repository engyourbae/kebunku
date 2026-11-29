# Kebunku

PWA kebun sayuran daun (Vite + React + TypeScript + Tailwind). Repo: `engyourbae/kebunku`. Base `/kebunku/`, HashRouter (admin: `/#/admin`).

## Perintah
```
cp .env.example .env.local   # isi konfigurasi Firebase
npm install
npm run dev | typecheck | test | build
```

## Status (tahap scaffold)
Sudah dijalankan di sesi 3: `tsc --noEmit`, `vitest` (20 tes), `vite build`, `vite preview` (cek path `/kebunku/`), build ketat env gagal bila env kosong.
Belum: login/daftar, IndexedDB `kb-{uid}`, catatan kebun, Firestore Rules diuji di Emulator, workflow Actions dijalankan di GitHub, pengujian di browser/perangkat nyata, `npm audit` (tidak selesai di sandbox).

Lihat `docs/SCAFFOLD-NOTES.md` untuk catatan penggabungan data dan aturan gerbang kalkulator.
