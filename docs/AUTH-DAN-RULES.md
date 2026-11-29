# Autentikasi dan Firestore Rules (Sesi 4)

## Alur
- **Pengguna:** username + kata sandi. Username dinormalkan (NFKC, huruf kecil) lalu dipetakan ke email sintetis `<username>@kebunku.invalid` untuk Firebase Auth. Email ini tidak ditampilkan.
- **Daftar:** buat akun Auth → satu batch menulis `users/{uid}` (status `pending`) dan `usernames/{normalized}` (create-only). Jika batch gagal, akun Auth dihapus agar tidak yatim.
- **Status:** `pending | approved | rejected | suspended`, dibaca Rules dari `users/{uid}.status` pada setiap akses data kebun.
- **Admin:** login Google. Admin = login Google DAN dokumen `adminUids/{UID}` ada. Dokumen itu hanya bisa dibuat manual lewat Console; Rules menolak semua tulis dari klien.
- **Setujui/tolak:** di `/#admin`, mengubah `users/{uid}.status` + menulis `adminLogs` dalam satu batch.
- **Logout:** `signOut` lalu hapus IndexedDB `kb-{uid}` dan kunci `kb:*` di storage. Firestore persistence tidak diaktifkan. Phase 8 harus memeriksa antrean sinkronisasi sebelum menghapus.

## Bootstrap admin pertama
1. Aktifkan provider Google dan Email/Password, tambahkan `engyourbae.github.io` (dan `localhost` untuk lokal) ke Authorized domains.
2. Buka `/#admin`, klik **Masuk dengan Google**. Halaman akan menampilkan UID Anda.
3. Firestore Console → Data → **Start collection** → ID `adminUids` → Document ID = UID tadi (jangan Auto-ID) → tambah satu field (mis. `note`: `bootstrap`) → Save.
4. Muat ulang `/#admin`. Daftar permintaan akun akan muncul.

## Deploy Rules
Rules baru HARUS lolos `npm run test:rules` di komputer Anda dulu. Lalu: `npx firebase-tools login` dan `npx firebase-tools deploy --only firestore:rules` (proyek diambil dari `.firebaserc`).

## Keputusan dan batasan
- Hanya koleksi `gardens` yang punya aturan data pengguna sebagai contoh; koleksi lain ditambah di Phase 6 dengan validasi masing-masing. `accountRequests` tidak dipakai: `users` berstatus `pending` berfungsi sebagai permintaan.
- `publicKnowledge`, `plantCatalog`, dll. ditolak (default-deny) karena basis pengetahuan saat ini dibundel lokal.
- Reset kata sandi mandiri tidak tersedia (tanpa email asli). Reset aman butuh backend.
- Setiap akses data kebun menambah 1 pembacaan dokumen `users` (verifikasi status).
- Daftar nama reserved ada di dua tempat (`src/lib/auth/username.ts` dan `firestore.rules`); harus dijaga sama.

## Risiko yang belum terbukti
- Firebase Auth belum diuji menerima email `*.invalid`. Jika menolak, ganti `SYNTHETIC_EMAIL_DOMAIN` (dan pengguna lama perlu dimigrasikan).
- Rules belum dijalankan di emulator; sintaks dan perilaku belum terbukti.
- Tes Rules menganggap `authenticatedContext(uid, { firebase: { sign_in_provider } })` mengatur penyedia login; asumsi ini belum terverifikasi.
- Login popup Google bisa diblokir browser seluler.
