import { localDbName } from '../firebase';

/** Hapus data lokal milik satu akun. Catatan Phase 8: sebelum menghapus, antrean sinkronisasi yang belum terkirim harus diperiksa. */
export async function wipeLocalData(uid: string): Promise<void> {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith('kb:')) localStorage.removeItem(k);
    for (const k of Object.keys(sessionStorage)) if (k.startsWith('kb:')) sessionStorage.removeItem(k);
  } catch {
    // storage bisa diblokir browser; tidak ada data akun yang disimpan di sana saat ini
  }
  if (typeof indexedDB === 'undefined') return;
  await new Promise<void>((resolve, reject) => {
    const req = indexedDB.deleteDatabase(localDbName(uid));
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('Gagal menghapus IndexedDB'));
    req.onblocked = () => resolve();
  });
}
