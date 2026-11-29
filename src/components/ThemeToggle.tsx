import { useEffect, useState } from 'react';
import { applyTheme, nextPref, readPref, type ThemePref, writePref } from '../lib/theme';

const LABEL: Record<ThemePref, string> = { system: 'Tema: ikuti perangkat', light: 'Tema: terang', dark: 'Tema: gelap' };
const SHORT: Record<ThemePref, string> = { system: 'Otomatis', light: 'Terang', dark: 'Gelap' };

export default function ThemeToggle() {
  const [pref, setPref] = useState<ThemePref>(readPref);

  useEffect(() => {
    applyTheme(pref);
    if (pref !== 'system' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [pref]);

  return (
    <button
      type="button"
      onClick={() => {
        const next = nextPref(pref);
        writePref(next);
        setPref(next);
      }}
      aria-label={`${LABEL[pref]}. Ketuk untuk mengganti.`}
      className="min-h-11 rounded-md border border-leaf-100 px-3 text-sm text-leaf-800 hover:bg-leaf-100"
    >
      {SHORT[pref]}
    </button>
  );
}
