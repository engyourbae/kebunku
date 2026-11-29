import { type FormEvent, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import FormField from '../components/FormField';
import { useAuth } from '../lib/auth/AuthContext';
import { USERNAME_MAX, USERNAME_MIN, PASSWORD_MIN } from '../lib/auth/username';
import { envStatus } from '../lib/env';

export default function Register() {
  const { state, register } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (state.kind === 'user') return <Navigate to="/akun" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await register(username, password, confirm);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pendaftaran gagal.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
      <h1 className="text-xl font-semibold">Daftar</h1>
      {!envStatus.ok && <p role="alert" className="rounded bg-warn-100 p-2 text-sm text-warn-700">Konfigurasi Firebase belum lengkap, pendaftaran belum tersedia.</p>}
      <FormField label="Username" autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} required
        hint={`${USERNAME_MIN}-${USERNAME_MAX} karakter, diawali huruf; boleh huruf, angka, titik, garis bawah.`} />
      <FormField label="Kata sandi" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required
        hint={`Minimal ${PASSWORD_MIN} karakter.`} />
      <FormField label="Ulangi kata sandi" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
      <p className="rounded bg-warn-100 p-2 text-xs text-warn-700">
        Akun memakai username saja, tanpa email. Karena itu kata sandi yang lupa belum bisa direset sendiri. Simpan kata sandi Anda.
        Setelah mendaftar, akun menunggu persetujuan admin.
      </p>
      {error && <p role="alert" className="rounded bg-stop-100 p-2 text-sm text-stop-700">{error}</p>}
      <button type="submit" disabled={busy || !envStatus.ok} className="w-full rounded-md bg-leaf-600 px-4 py-2 text-white disabled:opacity-50">
        {busy ? 'Memproses…' : 'Daftar'}
      </button>
      <p className="text-sm">Sudah punya akun? <Link className="underline" to="/masuk">Masuk</Link></p>
    </form>
  );
}
