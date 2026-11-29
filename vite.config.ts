import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const REQUIRED = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  // Build produksi di CI: set VITE_STRICT_ENV=true agar build gagal bila env kosong.
  if (mode === 'production' && env.VITE_STRICT_ENV === 'true') {
    const missing = REQUIRED.filter((k) => !env[k]);
    if (missing.length) throw new Error(`Env wajib belum diisi: ${missing.join(', ')}`);
  }
  return {
    base: '/kebunku/',
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg'],
        manifest: {
          name: 'Kebunku',
          short_name: 'Kebunku',
          description: 'Catatan dan panduan kebun sayuran daun, dengan sumber yang bisa diperiksa.',
          lang: 'id',
          start_url: '/kebunku/#/',
          scope: '/kebunku/',
          display: 'standalone',
          background_color: '#EEF3EC',
          theme_color: '#2F5D46',
          icons: [
            { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
      }),
    ],
    test: { environment: 'node', include: ['src/**/*.test.{ts,tsx}'] },
  };
});
