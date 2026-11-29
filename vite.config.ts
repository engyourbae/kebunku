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
        // 'prompt': versi baru menunggu persetujuan pengguna lewat banner (src/components/StatusBanners.tsx).
        registerType: 'prompt',
        includeAssets: ['icon.svg', 'favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'offline.html'],
        workbox: { navigateFallback: 'index.html', cleanupOutdatedCaches: true },
        manifest: {
          name: 'Kebunku',
          short_name: 'Kebunku',
          description: 'Pendamping budidaya pekarangan dengan panduan bersumber dan batas yang jelas.',
          lang: 'id',
          id: '/kebunku/',
          categories: ['lifestyle', 'productivity', 'education'],
          start_url: '/kebunku/#/',
          scope: '/kebunku/',
          display: 'standalone',
          background_color: '#EEF3EC',
          theme_color: '#2F5D46',
          icons: [
            { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
      }),
    ],
    test: { environment: 'node', include: ['src/**/*.test.{ts,tsx}'] },
  };
});
