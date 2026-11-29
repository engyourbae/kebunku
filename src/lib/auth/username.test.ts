import { describe, expect, it } from 'vitest';
import { normalizeUsername, usernameToEmail, validatePassword, validateUsername } from './username';

describe('username', () => {
  it('dinormalisasi: spasi tepi dan huruf besar', () => {
    expect(normalizeUsername('  Budi.Tani ')).toBe('budi.tani');
  });
  it.each(['budi', 'budi_tani', 'budi.tani9', 'abc'])('valid: %s', (u) => {
    expect(validateUsername(u).ok).toBe(true);
  });
  it.each([
    ['ab', 'terlalu pendek'],
    ['a'.repeat(21), 'terlalu panjang'],
    ['1budi', 'diawali angka'],
    ['bu di', 'ada spasi'],
    ['budi!', 'simbol terlarang'],
    ['budi.', 'berakhir titik'],
    ['bu..di', 'simbol ganda'],
    ['admin', 'reserved'],
    ['Admin', 'reserved huruf besar'],
    ['administrator1', 'diawali admin'],
    ['system_ops', 'diawali system'],
    ['kebunku', 'reserved'],
    ['budi@x', 'email'],
  ])('ditolak: %s (%s)', (u) => {
    expect(validateUsername(u).ok).toBe(false);
  });
  it('huruf besar/kecil dianggap username yang sama', () => {
    expect(usernameToEmail('Budi')).toBe(usernameToEmail('budi'));
    expect(usernameToEmail('Budi')).toBe('budi@kebunku.invalid');
  });
  it('usernameToEmail menolak username tidak valid', () => {
    expect(() => usernameToEmail('admin')).toThrow();
  });
});

describe('password', () => {
  it('menolak pendek, umum, dan memuat username', () => {
    expect(validatePassword('abc123', 'budi').ok).toBe(false);
    expect(validatePassword('password123', 'budi').ok).toBe(false);
    expect(validatePassword('xxbudi-aman-1', 'budi').ok).toBe(false);
  });
  it('menerima kata sandi panjang tanpa aturan campuran paksa', () => {
    expect(validatePassword('kebun hijau subur', 'budi').ok).toBe(true);
  });
  it('menolak terlalu panjang', () => {
    expect(validatePassword('a'.repeat(129), 'budi').ok).toBe(false);
  });
});
