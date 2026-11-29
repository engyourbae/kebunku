import type { AccountStatus } from '../auth/status';

export type AdminActionKey = 'approve' | 'reject' | 'suspend' | 'reactivate';

export interface AdminAction {
  action: AdminActionKey;
  toStatus: AccountStatus;
  label: string;
  /** Pesan konfirmasi; dibuat dari username agar admin tahu persis targetnya. */
  confirm: (username: string) => string;
  danger: boolean;
}

const A: Record<AdminActionKey, AdminAction> = {
  approve: { action: 'approve', toStatus: 'approved', label: 'Setujui', danger: false, confirm: (u) => `Yakin menyetujui akun "${u}"?` },
  reject: { action: 'reject', toStatus: 'rejected', label: 'Tolak', danger: true, confirm: (u) => `Yakin menolak akun "${u}"?` },
  suspend: { action: 'suspend', toStatus: 'suspended', label: 'Tangguhkan', danger: true, confirm: (u) => `Yakin menangguhkan akun "${u}"? Pengguna tidak bisa memakai data kebun sampai diaktifkan kembali.` },
  reactivate: { action: 'reactivate', toStatus: 'approved', label: 'Aktifkan kembali', danger: false, confirm: (u) => `Yakin mengaktifkan kembali akun "${u}"?` },
};

/** Transisi yang diizinkan UI. Rules hanya memeriksa status valid; urutan transisi dijaga di sini dan di adminService (belum di Rules). */
const ALLOWED: Record<AccountStatus, AdminActionKey[]> = {
  pending: ['approve', 'reject'],
  approved: ['suspend'],
  rejected: ['approve'],
  suspended: ['reactivate'],
};

export const actionsFor = (status: AccountStatus | null): AdminAction[] => (status ? ALLOWED[status].map((k) => A[k]) : []);

export const canApply = (status: AccountStatus | null, key: AdminActionKey): boolean => !!status && ALLOWED[status].includes(key);

export const getAction = (key: AdminActionKey): AdminAction => A[key];

export const ACTION_LABEL: Record<AdminActionKey, string> = {
  approve: 'Disetujui',
  reject: 'Ditolak',
  suspend: 'Ditangguhkan',
  reactivate: 'Diaktifkan kembali',
};
