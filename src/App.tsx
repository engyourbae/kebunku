import { NavLink, Route, Routes } from 'react-router-dom';
import { envStatus } from './lib/env';
import Home from './pages/Home';
import Knowledge from './pages/Knowledge';
import Calculator from './pages/Calculator';
import Admin from './pages/Admin';

const link = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-md text-sm ${isActive ? 'bg-leaf-600 text-white' : 'text-leaf-800 hover:bg-leaf-100'}`;

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-leaf-100 bg-white">
        <nav className="mx-auto flex max-w-3xl flex-wrap items-center gap-1 px-4 py-2" aria-label="Utama">
          <span className="mr-3 text-lg font-semibold text-leaf-800">Kebunku</span>
          <NavLink to="/" end className={link}>Beranda</NavLink>
          <NavLink to="/pengetahuan" className={link}>Pengetahuan</NavLink>
          <NavLink to="/kalkulator" className={link}>Kalkulator</NavLink>
        </nav>
      </header>
      {!envStatus.ok && (
        <p role="status" className="bg-warn-100 px-4 py-2 text-center text-sm text-warn-700">
          Konfigurasi Firebase belum lengkap ({envStatus.missing.join(', ')}). Akun dan sinkronisasi nonaktif; pengetahuan dan kalkulator tetap berjalan lokal.
        </p>
      )}
      <main className="mx-auto max-w-3xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pengetahuan" element={<Knowledge />} />
          <Route path="/kalkulator" element={<Calculator />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<p>Halaman tidak ditemukan.</p>} />
        </Routes>
      </main>
    </div>
  );
}
