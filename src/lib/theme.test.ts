import { describe, expect, it } from 'vitest';
import { nextPref, parsePref, resolveTheme, THEME_KEY } from './theme';

describe('theme', () => {
  it('parsePref menolak nilai tak dikenal', () => {
    expect(parsePref('dark')).toBe('dark');
    expect(parsePref('light')).toBe('light');
    expect(parsePref('system')).toBe('system');
    expect(parsePref('ungu')).toBe('system');
    expect(parsePref(null)).toBe('system');
    expect(parsePref(undefined)).toBe('system');
  });
  it('resolveTheme mengikuti sistem hanya bila pref = system', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
  it('nextPref berputar system -> light -> dark -> system', () => {
    expect(nextPref('system')).toBe('light');
    expect(nextPref('light')).toBe('dark');
    expect(nextPref('dark')).toBe('system');
  });
  it('kunci tidak ikut dihapus pembersihan logout (awalan kb:)', () => {
    expect(THEME_KEY.startsWith('kb:')).toBe(false);
  });
});
