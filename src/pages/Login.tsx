import { type FormEvent, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import FormField from '../components/FormField';
import { useAuth } from '../lib/auth/AuthContext';
import { envStatus } from '../lib/env';

export default function Login() {
  const { state, login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (state.kind === 'user') return <Navigate to="/akun" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(username, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
      <h1 className="text-xl font-semibold">Masuk</h1>
      {!envStatus.ok && <p role="alert" className="rounded bg-warn-100 p-2 text-sm text-warn-700">Konfigurasi Firebase belum lengkap, login belum tersedia.</p>}
      <FormField label="Username" autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} required />
      <FormField label="Kata sandi" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {error && <p role="alert" className="rounded bg-stop-100 p-2 text-sm text-stop-700">{error}</p>}
      <button type="submit" disabled={busy || !envStatus.ok} className="w-full rounded-md bg-leaf-600 px-4 py-2 text-white disabled:opacity-50">
        {busy ? 'Memproses…' : 'Masuk'}
      </button>
      <p className="text-sm">Belum punya akun? <Link className="underline" to="/daftar">Daftar</Link></p>
    </form>
  );
}
