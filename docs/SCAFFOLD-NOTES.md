# Catatan scaffold sesi 3

## Penggabungan data
- Dua zip masukan; folder di dalam `kebungku-sesi2b.zip` bertuliskan "kebungku" (salah ketik, tidak dipakai).
- `soil.json`: versi sesi 2b dipakai (memuat KB-SOIL-001..008; KB-SOIL-001 versi 2b lebih baru). Versi sesi 2 dibuang.
- `gaps.json`: versi sesi 2b menggantikan sesi 2.
- `sources.json`: 54 sumber (S09-S62). **S01-S08 belum ada**: dokumen Phase 1-2 tidak ada di unggahan. Tidak ada `sourceIds` entri yang menunjuk S01-S08 (loader melempar galat bila ada sourceId tak dikenal).
- Sumber S09-S30 diberi `readLevel: "snippet"` diturunkan dari `_meta` sesi 2 ("snippet-pencarian"); ini turunan, bukan hasil baca ulang.
- 17 entri sesi 2 tidak punya `readLevel`: ditampilkan "tingkat baca tidak tercatat" dan dianggap dasar lemah. Data tidak diubah.
- Dedupe S31 vs S01-S08: belum bisa (GAP-09).
- Rujukan nama berkas lama di `_meta` sesi 2 diganti dengan catatan baru di `sources.json`; dokumen lampiran Phase 1-2 tidak ada di unggahan sehingga tidak bisa diganti namanya.

## Aturan tampilan
- `readLevel` gabungan ("snippet+dokumen-penuh") dihitung dari komponen terlemah.
- Dasar lemah = tingkat baca bukan `dokumen-penuh`, atau keyakinan rendah, atau `estimasi`: kartu bergaris putus + peringatan.

## Gerbang kalkulator (`src/lib/calc/gate.ts`)
- Pupuk/kapur hanya: komoditas S31, bedengan lahan terbuka, <500 mdpl, dan konfirmasi pengguna. Pot/raised bed/ketinggian kosong = diblokir.
- Kapur hanya dengan pH uji laboratorium; strip/lakmus/stick/elektroda/Truog tidak memicu (KB-SOIL-005; pilihan konservatif untuk elektroda/Truog, bisa dilonggarkan bila sumber mendukung).
- Kapur otomatis hanya bawang daun dan seledri (pemicu <6,5). Caisin/selada/pakchoi: rentang saja. Bayam/kangkung: tidak ada data.
- KB-FERT-105 (a)-(e) diblokir; SP-36/KCl/ZA/sulfur/mikro: informasi belum cukup.
- Angka dibaca dari `values` entri KB-FERT-102/103/104, tidak ditulis ulang di kode.

## Firebase
- `firestore.rules` = default-deny (belum diuji).
- `firestore.rules.draft` = draf Phase 2 dengan asumsi di kepalanya; tidak dideploy.
- `src/lib/firebase.ts` belum dipakai halaman mana pun, jadi belum pernah dieksekusi.

## Rute admin
`/#admin` dinormalkan ke `/#/admin` oleh `src/lib/route.ts` (diuji unit; perilaku di browser belum dicoba). Halaman admin masih placeholder tanpa otorisasi.

## Kekurangan scaffold terhadap master prompt (belum dikerjakan)
- ESLint belum dipasang; workflow belum punya langkah lint.
- Belum ada: apple-touch-icon, meta Open Graph/Twitter/robots, halaman offline fallback, indikator update/offline, dark mode, bottom navigation, logo SVG final (ikon saat ini sementara).
- Belum ada tes Firebase Emulator/Rules, tes integrasi, validasi PWA (Lighthouse), uji perangkat.
- Penggantian nama di master prompt: "Nama Kebunku"→"Kebunku", "NAMA KEBUNKU"→"KEBUNKU", "nama-kebunku"→"kebunku", "NAMA-KEBUNKU"→"KEBUNKU".
