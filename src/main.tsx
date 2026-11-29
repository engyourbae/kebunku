import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { AuthProvider } from './lib/auth/AuthContext';
import './index.css';
import { normalizeAdminHash } from './lib/route';

registerSW({ immediate: true });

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
