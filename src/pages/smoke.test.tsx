import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { AuthProvider } from '../lib/auth/AuthContext';

// Env dipaksa kosong lewat mock agar hasil tes sama di lokal dan di CI (di CI, secrets Firebase terisi).
vi.mock('../lib/env', () => ({
  REQUIRED_ENV: [],
  validateEnv: () => ({ ok: false, missing: ['VITE_FIREBASE_API_KEY'] }),
  envStatus: { ok: false, missing: ['VITE_FIREBASE_API_KEY'] },
}));

// Tanpa env Firebase (kondisi tes): halaman harus tampil, bukan crash, dan menjelaskan konfigurasi yang kurang.
const render = (path: string) =>
  renderToString(
    <StaticRouter location={path}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </StaticRouter>,
  );

describe('render halaman tanpa env Firebase', () => {
  it.each([
    ['/', 'Panduan kebun'],
    ['/pengetahuan', 'Yang belum terjawab'],
    ['/kalkulator', 'Kalkulator pupuk dan kapur'],
    ['/sumber', 'Sumber rujukan'],
    ['/masuk', 'Konfigurasi Firebase belum lengkap'],
    ['/daftar', 'menunggu persetujuan admin'],
    ['/akun', 'Anda belum masuk'],
    ['/admin', 'bukan alamat halaman'],
  ])('%s', (path, text) => {
    expect(render(path)).toContain(text);
  });
});
