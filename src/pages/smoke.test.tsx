import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { AuthProvider } from '../lib/auth/AuthContext';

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
    ['/masuk', 'Konfigurasi Firebase belum lengkap'],
    ['/daftar', 'menunggu persetujuan admin'],
    ['/akun', 'Anda belum masuk'],
    ['/admin', 'bukan alamat halaman'],
  ])('%s', (path, text) => {
    expect(render(path)).toContain(text);
  });
});
