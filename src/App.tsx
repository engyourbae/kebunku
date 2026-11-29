import { NavLink, Route, Routes } from 'react-router-dom';
import BottomNav from './components/BottomNav';
import Logo from './components/Logo';
import StatusBanners from './components/StatusBanners';
import ThemeToggle from './components/ThemeToggle';
import { useAuth } from './lib/auth/AuthContext';
import { envStatus } from './lib/env';
import Account from './pages/Account';
import Admin from './pages/Admin';
import Calculator from './pages/Calculator';
import Home from './pages/Home';
import Knowledge from './pages/Knowledge';
import Login from './pages/Login';
import Register from './pages/Register';
import Sources from './pages/Sources';

const link = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-md text-sm ${isActive ? 'bg-leaf-600 text-white' : 'text-leaf-800 hover:bg-leaf-100'}`;

export default function App() {
  const { state } = useAuth();
  return (
    <div className="min-h-screen">
      {/* Tombol (bukan tautan): HashRouter memakai hash untuk rute, jadi cukup memindahkan fokus ke <main>. */}
      <button
        type="button"
        onClick={() => document.getElementById('konten')?.focus()}
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-30 focus:rounded-md focus:bg-leaf-600 focus:px-3 focus:py-2 focus:text-white"
      >
        Langsung ke konten
      </button>
      <header className="border-b border-leaf-100 bg-white">
        <nav className="mx-auto flex max-w-3xl items-center gap-1 px-4 py-2" aria-label="Utama">
          <NavLink to="/" end className="mr-3 flex items-center gap-2" aria-label="Kebunku, ke beranda">
            <Logo size={32} />
            <span className="font-brand text-lg font-semibold text-leaf-800">Kebunku</span>
          </NavLink>
          <span className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={link}>Beranda</NavLink>
            <NavLink to="/pengetahuan" className={link}>Pengetahuan</NavLink>
            <NavLink to="/kalkulator" className={link}>Kalkulator</NavLink>
            <NavLink to="/sumber" className={link}>Sumber</NavLink>
          </span>
          <span className="ml-auto flex items-center gap-1">
            <span className="hidden gap-1 md:flex">
              {state.kind === 'user' ? (
                <NavLink to="/akun" className={link}>{state.username ?? 'Akun'}</NavLink>
              ) : state.kind === 'signedOut' ? (
                <>
                  <NavLink to="/masuk" className={link}>Masuk</NavLink>
                  <NavLink to="/daftar" className={link}>Daftar</NavLink>
                </>
              ) : null}
            </span>
            <ThemeToggle />
          </span>
        </nav>
      </header>
      <StatusBanners />
      {!envStatus.ok && (
        <p role="status" className="bg-warn-100 px-4 py-2 text-center text-sm text-warn-700">
          Konfigurasi Firebase belum lengkap ({envStatus.missing.join(', ')}). Akun dan sinkronisasi nonaktif; pengetahuan dan kalkulator tetap berjalan lokal.
        </p>
      )}
      <main id="konten" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-6 pb-24 focus:outline-none md:pb-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pengetahuan" element={<Knowledge />} />
          <Route path="/kalkulator" element={<Calculator />} />
          <Route path="/sumber" element={<Sources />} />
          <Route path="/masuk" element={<Login />} />
          <Route path="/daftar" element={<Register />} />
          <Route path="/akun" element={<Account />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<p>Halaman tidak ditemukan.</p>} />
        </Routes>
      </main>
      <BottomNav />
    </div>
  );
}
