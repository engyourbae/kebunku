import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth/AuthContext';

type IconProps = { d: string };
const Icon = ({ d }: IconProps) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const ICON = {
  home: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  book: 'M4 5.5A1.5 1.5 0 0 1 5.5 4H20v15H5.5A1.5 1.5 0 0 0 4 20.5zM8 8h8',
  calc: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8M8 12h2M14 12h2M8 16h2M14 16h2',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
};

const item = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs ${isActive ? 'font-semibold text-leaf-800' : 'text-soil-600'}`;

/** Navigasi bawah untuk layar kecil. Area admin punya tampilan sendiri, jadi tidak ditampilkan di sana. */
export default function BottomNav() {
  const { pathname } = useLocation();
  const { state } = useAuth();
  if (pathname.startsWith('/admin')) return null;

  const account =
    state.kind === 'user'
      ? { to: '/akun', label: 'Akun' }
      : { to: '/masuk', label: 'Masuk' };

  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-leaf-100 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <NavLink to="/" end className={item}>
        <Icon d={ICON.home} />
        Beranda
      </NavLink>
      <NavLink to="/pengetahuan" className={item}>
        <Icon d={ICON.book} />
        Pengetahuan
      </NavLink>
      <NavLink to="/kalkulator" className={item}>
        <Icon d={ICON.calc} />
        Kalkulator
      </NavLink>
      <NavLink to={account.to} className={item}>
        <Icon d={ICON.user} />
        {account.label}
      </NavLink>
    </nav>
  );
}
