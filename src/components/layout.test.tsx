import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { AuthProvider } from '../lib/auth/AuthContext';

vi.mock('../lib/env', () => ({
  REQUIRED_ENV: [],
  validateEnv: () => ({ ok: false, missing: ['VITE_FIREBASE_API_KEY'] }),
  envStatus: { ok: false, missing: ['VITE_FIREBASE_API_KEY'] },
}));

const render = (path: string) =>
  renderToString(
    <StaticRouter location={path}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </StaticRouter>,
  );

describe('layout', () => {
  it('menampilkan tautan lompat, navigasi bawah, dan tombol tema di beranda', () => {
    const html = render('/');
    expect(html).toContain('Langsung ke konten');
    expect(html).toContain('aria-label="Navigasi bawah"');
    expect(html).toContain('Tema: ikuti perangkat');
  });
  it('tidak menampilkan navigasi bawah di area admin', () => {
    expect(render('/admin')).not.toContain('aria-label="Navigasi bawah"');
  });
  it('tidak menampilkan banner offline/update pada keadaan awal', () => {
    const html = render('/');
    expect(html).not.toContain('Versi baru Kebunku');
    expect(html).not.toContain('Anda sedang offline');
  });
});
