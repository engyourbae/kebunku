/** Domain email sintetis. ".invalid" dijamin tidak pernah menjadi domain nyata (RFC 2606). Belum diuji terhadap Firebase Auth sungguhan. */
export const SYNTHETIC_EMAIL_DOMAIN = 'kebunku.invalid';

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

const USERNAME_RE = /^[a-z][a-z0-9_.]*$/;

/** Nama yang tidak boleh diambil (cocok persis setelah normalisasi). */
const RESERVED = new Set([
  'admin', 'administrator', 'root', 'system', 'sistem', 'support', 'help', 'kebunku', 'null', 'undefined',
  'moderator', 'staff', 'owner', 'superuser', 'official', 'api', 'www', 'security', 'noreply', 'anonymous',
]);

const COMMON_PASSWORDS = new Set([
  '12345678', '123456789', '1234567890', 'password', 'password1', 'qwertyui', 'qwerty123', 'iloveyou',
  '11111111', '00000000', 'abc12345', 'kebunku123', 'admin123', 'password123',
]);

/** Normalisasi: NFKC, hapus spasi tepi, huruf kecil. Dipakai untuk keunikan dan ID dokumen. */
export function normalizeUsername(raw: string): string {
  return raw.normalize('NFKC').trim().toLowerCase();
}

export type FieldCheck = { ok: true } | { ok: false; message: string };
const fail = (message: string): FieldCheck => ({ ok: false, message });

export function validateUsername(raw: string): FieldCheck {
  const n = normalizeUsername(raw);
  if (n.length < USERNAME_MIN) return fail(`Username minimal ${USERNAME_MIN} karakter.`);
  if (n.length > USERNAME_MAX) return fail(`Username maksimal ${USERNAME_MAX} karakter.`);
  if (!USERNAME_RE.test(n)) return fail('Username harus diawali huruf dan hanya berisi huruf a-z, angka, titik, atau garis bawah.');
  if (/[._]{2}/.test(n) || /[._]$/.test(n)) return fail('Username tidak boleh berakhir dengan titik/garis bawah atau memuat dua simbol berurutan.');
  if (RESERVED.has(n) || n.startsWith('admin') || n.startsWith('system')) return fail('Username ini dicadangkan. Pilih yang lain.');
  return { ok: true };
}

export function validatePassword(password: string, username: string): FieldCheck {
  if (password.length < PASSWORD_MIN) return fail(`Kata sandi minimal ${PASSWORD_MIN} karakter.`);
  if (password.length > PASSWORD_MAX) return fail(`Kata sandi maksimal ${PASSWORD_MAX} karakter.`);
  const lower = password.toLowerCase();
  if (COMMON_PASSWORDS.has(lower)) return fail('Kata sandi terlalu umum. Pilih yang lebih sulit ditebak.');
  const u = normalizeUsername(username);
  if (u && lower.includes(u)) return fail('Kata sandi tidak boleh memuat username.');
  return { ok: true };
}

/** Username (sudah valid) -> email sintetis untuk Firebase Auth. Tidak untuk ditampilkan ke pengguna. */
export function usernameToEmail(raw: string): string {
  const n = normalizeUsername(raw);
  const v = validateUsername(n);
  if (!v.ok) throw new Error(v.message);
  return `${n}@${SYNTHETIC_EMAIL_DOMAIN}`;
}
