import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { AuthProvider } from './lib/auth/AuthContext';
import './index.css';
import { pwaStore, watchConnectivity } from './lib/pwa';
import { normalizeAdminHash } from './lib/route';
import { applyTheme, readPref } from './lib/theme';

applyTheme(readPref());

// Mode "prompt": versi baru tidak diterapkan diam-diam; pengguna memilih lewat banner (StatusBanners).
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh: () => pwaStore.setNeedRefresh(true),
  onOfflineReady: () => pwaStore.setOfflineReady(true),
  onRegisterError: (e) => console.error('Pendaftaran service worker gagal', e),
});
pwaStore.setUpdater(updateSW);
watchConnectivity(window, () => navigator.onLine);

// "/#admin" -> "/#/admin" (saat dimuat dan saat hash diubah manual). Ini hanya membuka halaman; otorisasi tetap di Firebase/Rules.
const fixAdminHash = () => {
  const next = normalizeAdminHash(window.location.hash);
  if (next) window.location.hash = next;
};
fixAdminHash();
window.addEventListener('hashchange', fixAdminHash);

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Elemen #root tidak ditemukan di index.html');

createRoot(rootEl).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
);
