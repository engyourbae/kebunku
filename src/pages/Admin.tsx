import { useState } from 'react';
import { useAuth } from '../lib/auth/AuthContext';
import { envStatus } from '../lib/env';
import AuditLog from './admin/AuditLog';
import UserManager from './admin/UserManager';

function AdminPanel({ adminUid }: { adminUid: string }) {
  const [changes, setChanges] = useState(0);
  return (
    <div className="space-y-6">
      <UserManager adminUid={adminUid} onChanged={() => setChanges((n) => n + 1)} />
      <AuditLog key={changes} />
    </div>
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
          <AdminPanel adminUid={state.uid} />
        </div>
      )}

      {state.kind === 'google' && (
        <button type="button" onClick={() => void logout()} className="rounded border border-leaf-600 px-3 py-1 text-sm">Keluar</button>
      )}
    </div>
  );
}
