# Catatan Sesi 6

## Yang dikerjakan (kode), belum dijalankan
- Dashboard admin: daftar pengguna per status (Menunggu/Aktif/Ditolak/Ditangguhkan) dengan jumlah, pencarian awalan username, aksi Setujui/Tolak/Tangguhkan/Aktifkan kembali, audit log 30 terbaru.
  - `src/lib/admin/actions.ts` (transisi status, murni, diuji), `src/lib/admin/adminService.ts` (Firestore), `src/pages/admin/*`.
  - Sebelum menulis, status terkini dibaca ulang dan transisi diperiksa (tampilan basi tidak menimpa perubahan lain). Pembacaan dan penulisan tidak atomik; Rules **belum** memaksa urutan transisi (hanya status valid).
  - Pencarian dan daftar tanpa `orderBy` di server (hindari indeks komposit); diurutkan di klien, maksimal 50 akun.
  - Audit log memakai `orderBy('createdAt','desc')` (indeks satu field otomatis). Nama target diambil dengan satu pembacaan `users/{uid}` per UID unik (maks 30).
  - Jumlah per status memakai `getCountFromServer` (agregasi; tiap status gagal = tanda "?").
- Halaman `/sumber`: 54 sumber, tingkat baca (komponen terlemah), filter, pencarian, jumlah entri pengutip. `src/lib/kb/sourcesView.ts` diuji.

## Sengaja TIDAK dikerjakan
- Koleksi data pengguna di Rules (soilRecords, dst.): syarat "test:rules lolos" belum terpenuhi (hasil tidak dilampirkan).
- offline.html ke fallback service worker (injectManifest): tidak bisa dibangun/diuji di sandbox; mengubah service worker tanpa build berisiko merusak PWA yang sudah jalan.
