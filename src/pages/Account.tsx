import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth/AuthContext';
import { STATUS_TEXT, canUseApp } from '../lib/auth/status';

export default function Account() {
  const { state, logout, refresh } = useAuth();

  if (state.kind === 'loading') return <p role="status">Memuat status akun…</p>;
  if (state.kind === 'error') {
    return (
      <div className="space-y-2">
        <p role="alert" className="rounded bg-stop-100 p-2 text-sm text-stop-700">{state.message}</p>
        <div className="flex gap-2">
          <button type="button" className="rounded border border-leaf-600 px-3 py-1 text-sm" onClick={refresh}>Coba lagi</button>
          {state.uid && <button type="button" className="rounded border border-leaf-600 px-3 py-1 text-sm" onClick={() => void logout()}>Keluar</button>}
        </div>
      </div>
    );
  }
  if (state.kind !== 'user') {
    return <p>Anda belum masuk. <Link className="underline" to="/masuk">Masuk</Link> atau <Link className="underline" to="/daftar">daftar</Link>.</p>;
  }
  if (state.status === null) {
    return (
      <div className="space-y-2">
        <h1 className="text-xl font-semibold">Profil tidak ditemukan</h1>
        <p className="text-sm">Akun login ada tetapi profil pendaftarannya tidak ada atau tidak valid. Hubungi admin.</p>
        <button type="button" className="rounded border border-leaf-600 px-3 py-1 text-sm" onClick={() => void logout()}>Keluar</button>
      </div>
    );
  }
  const t = STATUS_TEXT[state.status];
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">{state.username ?? 'Akun'}</h1>
      <section className="rounded-lg border border-leaf-100 bg-white p-4">
        <h2 className="font-semibold">{t.title}</h2>
        <p className="text-sm">{t.body}</p>
        {canUseApp(state.status) && <p className="mt-2 text-sm">Fitur kebun belum dibuat; ini baru tahap autentikasi.</p>}
      </section>
      <div className="flex gap-2">
        <button type="button" className="rounded border border-leaf-600 px-3 py-1 text-sm" onClick={refresh}>Periksa ulang status</button>
        <button type="button" className="rounded border border-leaf-600 px-3 py-1 text-sm" onClick={() => void logout()}>Keluar</button>
      </div>
    </div>
  );
}
