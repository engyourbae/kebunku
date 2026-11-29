import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../lib/auth/AuthContext';
import { type PendingUser, listPendingUsers, setUserStatus } from '../lib/auth/authService';
import { envStatus } from '../lib/env';

function PendingList({ adminUid }: { adminUid: string }) {
  const [items, setItems] = useState<PendingUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyUid, setBusyUid] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setItems(await listPendingUsers());
    } catch (e) {
      setError(`Gagal memuat daftar (${e instanceof Error ? e.message : 'galat'}).`);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const act = async (u: PendingUser, kind: 'approve' | 'reject') => {
    const verb = kind === 'approve' ? 'menyetujui' : 'menolak';
    if (!window.confirm(`Yakin ${verb} akun "${u.username}"?`)) return;
    setBusyUid(u.uid);
    setError(null);
    try {
      await setUserStatus(adminUid, u.uid, kind === 'approve' ? 'approved' : 'rejected', kind);
      await load();
    } catch (e) {
      setError(`Aksi gagal (${e instanceof Error ? e.message : 'galat'}).`);
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <section className="space-y-2">
      <h2 className="font-semibold">Permintaan akun (menunggu)</h2>
      {error && <p role="alert" className="rounded bg-stop-100 p-2 text-sm text-stop-700">{error}</p>}
      {items === null && !error && <p role="status" className="text-sm">Memuat…</p>}
      {items?.length === 0 && <p className="text-sm">Tidak ada permintaan yang menunggu.</p>}
      <ul className="space-y-2">
        {items?.map((u) => (
          <li key={u.uid} className="flex items-center justify-between rounded border border-leaf-100 bg-white p-3 text-sm">
            <span>{u.username}</span>
            <span className="flex gap-2">
              <button type="button" disabled={busyUid === u.uid} onClick={() => void act(u, 'approve')} className="rounded bg-leaf-600 px-3 py-1 text-white disabled:opacity-50">Setujui</button>
              <button type="button" disabled={busyUid === u.uid} onClick={() => void act(u, 'reject')} className="rounded border border-stop-700 px-3 py-1 text-stop-700 disabled:opacity-50">Tolak</button>
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-soil-600">Suspend, aktifkan kembali, dan tampilan audit log menyusul di Phase 9.</p>
    </section>
  );
}

export default function Admin() {
  const { state, adminGoogle, logout, refresh } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const signIn = async () => {
    setError(null);
    try {
      await adminGoogle();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login gagal.');
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Admin</h1>
      <p className="text-xs text-soil-600">Halaman ini hanya membuka tampilan. Hak admin ditentukan Firestore Rules (adminUids), bukan alamat halaman.</p>
      {error && <p role="alert" className="rounded bg-stop-100 p-2 text-sm text-stop-700">{error}</p>}

      {state.kind === 'loading' && <p role="status">Memuat…</p>}
      {state.kind === 'error' && (
        <div className="space-y-3">
          <p role="alert" className="rounded bg-stop-100 p-2 text-sm text-stop-700">{state.message}</p>
          {state.uid && state.isGoogle && (
            <div className="space-y-2 rounded-lg border border-warn-700 bg-warn-100 p-4 text-sm text-warn-700">
              <p>
                Login Google berhasil, tetapi server menolak pembacaan data admin. Ini wajar jika Rules baru belum dideploy.
                UID akun ini (salin utuh):
              </p>
              <code className="block break-all rounded bg-white p-2 text-soil-900">{state.uid}</code>
              <p>
                Buat dokumen di Firestore Console: koleksi <code>adminUids</code>, Document ID = UID di atas. Lalu deploy Firestore Rules
                terbaru dan muat ulang halaman ini.
              </p>
            </div>
          )}
          <div className="flex gap-2">
            <button type="button" onClick={refresh} className="rounded border border-leaf-600 px-3 py-1 text-sm">Coba lagi</button>
            {state.uid && <button type="button" onClick={() => void logout()} className="rounded border border-leaf-600 px-3 py-1 text-sm">Keluar</button>}
          </div>
        </div>
      )}

      {(state.kind === 'signedOut' || state.kind === 'user') && (
        <div className="space-y-2">
          {state.kind === 'user' && <p className="text-sm">Anda sedang masuk sebagai pengguna biasa. Keluar dulu untuk login admin.</p>}
          <button type="button" disabled={!envStatus.ok || state.kind === 'user'} onClick={() => void signIn()} className="rounded-md bg-leaf-600 px-4 py-2 text-white disabled:opacity-50">
            Masuk dengan Google
          </button>
          {!envStatus.ok && <p className="text-sm">Konfigurasi Firebase belum lengkap.</p>}
        </div>
      )}

      {state.kind === 'google' && !state.isAdmin && (
        <div className="space-y-2 rounded-lg border border-warn-700 bg-warn-100 p-4 text-sm text-warn-700">
          <p className="font-medium">Akun Google ini belum terdaftar sebagai admin.</p>
          <p>Untuk menjadikannya admin, buat dokumen di Firestore Console: koleksi <code>adminUids</code>, Document ID berikut (salin utuh):</p>
          <code className="block break-all rounded bg-white p-2 text-soil-900">{state.uid}</code>
          <p>Setelah dokumen dibuat, muat ulang halaman ini.</p>
        </div>
      )}

      {state.kind === 'google' && state.isAdmin && (
        <div className="space-y-4">
          <p className="text-sm">Masuk sebagai admin{state.name ? `: ${state.name}` : ''}.</p>
          <PendingList adminUid={state.uid} />
        </div>
      )}

      {state.kind === 'google' && (
        <button type="button" onClick={() => void logout()} className="rounded border border-leaf-600 px-3 py-1 text-sm">Keluar</button>
      )}
    </div>
  );
}
