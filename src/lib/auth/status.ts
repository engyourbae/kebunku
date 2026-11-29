export const ACCOUNT_STATUSES = ['pending', 'approved', 'rejected', 'suspended'] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const isAccountStatus = (v: unknown): v is AccountStatus =>
  typeof v === 'string' && (ACCOUNT_STATUSES as readonly string[]).includes(v);

/** Hanya 'approved' yang boleh memakai data kebun. Rules menegakkan ini; fungsi ini hanya untuk UI. */
export const canUseApp = (s: AccountStatus | null): boolean => s === 'approved';

export const STATUS_TEXT: Record<AccountStatus, { title: string; body: string }> = {
  pending: { title: 'Menunggu persetujuan', body: 'Akun Anda sudah terdaftar dan menunggu persetujuan admin. Anda belum bisa memakai data kebun.' },
  approved: { title: 'Akun aktif', body: 'Akun Anda sudah disetujui.' },
  rejected: { title: 'Pendaftaran ditolak', body: 'Pendaftaran akun ini tidak disetujui.' },
  suspended: { title: 'Akun ditangguhkan', body: 'Akun ini sedang ditangguhkan oleh admin.' },
};
