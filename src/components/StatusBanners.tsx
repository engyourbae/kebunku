import { useState, useSyncExternalStore } from 'react';
import { pwaStore } from '../lib/pwa';

/** Banner status PWA: offline, pembaruan tersedia, siap dipakai offline. Status sinkronisasi data menyusul di Phase 8. */
export default function StatusBanners() {
  const s = useSyncExternalStore(pwaStore.subscribe, pwaStore.getSnapshot, pwaStore.getSnapshot);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [laterDismissed, setLaterDismissed] = useState(false);

  const update = async () => {
    setUpdating(true);
    setUpdateError(null);
    try {
      const ok = await pwaStore.applyUpdate();
      if (!ok) setUpdateError('Pembaruan belum siap. Muat ulang halaman secara manual.');
    } catch {
      setUpdateError('Gagal menerapkan pembaruan. Muat ulang halaman secara manual.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <>
      {!s.online && (
        <p role="status" className="bg-warn-100 px-4 py-2 text-center text-sm text-warn-700">
          Anda sedang offline. Halaman yang sudah tersimpan tetap bisa dibuka; masuk, daftar, dan data akun butuh internet.
        </p>
      )}
      {s.needRefresh && !laterDismissed && (
        <div role="status" className="flex flex-wrap items-center justify-center gap-2 bg-leaf-100 px-4 py-2 text-center text-sm text-leaf-800">
          <span>Versi baru Kebunku tersedia.</span>
          <button type="button" onClick={update} disabled={updating} className="min-h-11 rounded-md bg-leaf-600 px-3 text-white disabled:opacity-60">
            {updating ? 'Memperbarui…' : 'Muat ulang'}
          </button>
          <button type="button" onClick={() => setLaterDismissed(true)} className="min-h-11 rounded-md border border-leaf-600 px-3">
            Nanti
          </button>
          {updateError && <span role="alert" className="w-full text-stop-700">{updateError}</span>}
        </div>
      )}
      {s.offlineReady && (
        <div role="status" className="flex items-center justify-center gap-2 bg-leaf-100 px-4 py-2 text-center text-sm text-leaf-800">
          <span>Aplikasi sudah tersimpan di perangkat dan siap dibuka tanpa internet.</span>
          <button type="button" onClick={() => pwaStore.setOfflineReady(false)} className="min-h-11 rounded-md border border-leaf-600 px-3">
            Tutup
          </button>
        </div>
      )}
    </>
  );
}
