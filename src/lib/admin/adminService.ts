import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { UserFacingError, setUserStatus } from '../auth/authService';
import { type AccountStatus, ACCOUNT_STATUSES, isAccountStatus } from '../auth/status';
import { normalizeUsername } from '../auth/username';
import { getFirebase } from '../firebase';
import { type AdminActionKey, canApply, getAction } from './actions';

export interface AdminUser {
  uid: string;
  username: string;
  /** null = nilai status di database tidak dikenal (ditampilkan apa adanya, tanpa aksi). */
  status: AccountStatus | null;
  createdAt: Date | null;
}

export interface AuditEntry {
  id: string;
  adminUid: string;
  action: string;
  targetUid: string;
  toStatus: string;
  createdAt: Date | null;
}

export const USER_PAGE = 50;
export const LOG_PAGE = 30;

const toDate = (v: unknown): Date | null =>
  typeof v === 'object' && v !== null && 'toDate' in v && typeof (v as { toDate: unknown }).toDate === 'function'
    ? (v as { toDate: () => Date }).toDate()
    : null;

const mapUser = (id: string, d: Record<string, unknown>): AdminUser => ({
  uid: id,
  username: typeof d.username === 'string' ? d.username : '(tanpa nama)',
  status: isAccountStatus(d.status) ? d.status : null,
  createdAt: toDate(d.createdAt),
});

const byNewest = (a: AdminUser, b: AdminUser) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0);

/** Tanpa orderBy di server agar tidak butuh indeks komposit; diurutkan di klien. Maksimal USER_PAGE data. */
export async function listUsersByStatus(status: AccountStatus): Promise<AdminUser[]> {
  const { db } = getFirebase();
  const snap = await getDocs(query(collection(db, 'users'), where('status', '==', status), limit(USER_PAGE)));
  return snap.docs.map((d) => mapUser(d.id, d.data())).sort(byNewest);
}

/** Pencarian awalan pada usernameNormalized (rentang pada satu field, tanpa indeks komposit). */
export async function searchUsers(term: string): Promise<AdminUser[]> {
  const { db } = getFirebase();
  const q = normalizeUsername(term);
  if (!q) return [];
  const snap = await getDocs(
    query(collection(db, 'users'), where('usernameNormalized', '>=', q), where('usernameNormalized', '<=', `${q}`), limit(USER_PAGE)),
  );
  return snap.docs.map((d) => mapUser(d.id, d.data())).sort(byNewest);
}

export type StatusCounts = Record<AccountStatus, number | null>;

/** Jumlah per status lewat agregasi server. Satu status gagal = null untuk status itu, tidak menggagalkan semuanya. */
export async function countByStatus(): Promise<StatusCounts> {
  const { db } = getFirebase();
  const out = { pending: null, approved: null, rejected: null, suspended: null } as StatusCounts;
  await Promise.all(
    ACCOUNT_STATUSES.map(async (s) => {
      try {
        const r = await getCountFromServer(query(collection(db, 'users'), where('status', '==', s)));
        out[s] = r.data().count;
      } catch {
        out[s] = null;
      }
    }),
  );
  return out;
}

/** Baca status terkini dulu agar tampilan basi tidak menimpa perubahan admin lain, lalu tulis status + log (batch atomik). */
export async function applyStatusAction(adminUid: string, targetUid: string, key: AdminActionKey): Promise<void> {
  const { db } = getFirebase();
  const snap = await getDoc(doc(db, 'users', targetUid));
  if (!snap.exists()) throw new UserFacingError('Akun tidak ditemukan.');
  const raw = snap.data().status;
  const current = isAccountStatus(raw) ? raw : null;
  if (!canApply(current, key)) {
    throw new UserFacingError(`Aksi tidak berlaku: status akun sekarang "${String(raw)}". Muat ulang daftar.`);
  }
  await setUserStatus(adminUid, targetUid, getAction(key).toStatus, key);
}

export async function listAuditLog(): Promise<AuditEntry[]> {
  const { db } = getFirebase();
  const snap = await getDocs(query(collection(db, 'adminLogs'), orderBy('createdAt', 'desc'), limit(LOG_PAGE)));
  return snap.docs.map((d) => {
    const x = d.data();
    return {
      id: d.id,
      adminUid: String(x.adminUid ?? ''),
      action: String(x.action ?? ''),
      targetUid: String(x.targetUid ?? ''),
      toStatus: String(x.toStatus ?? ''),
      createdAt: toDate(x.createdAt),
    };
  });
}

/** Nama pengguna untuk UID target log (admin boleh membaca users/{uid}). UID yang gagal dibaca tidak dimasukkan. */
export async function resolveUsernames(uids: string[]): Promise<Map<string, string>> {
  const { db } = getFirebase();
  const out = new Map<string, string>();
  await Promise.all(
    [...new Set(uids)].map(async (uid) => {
      try {
        const s = await getDoc(doc(db, 'users', uid));
        if (s.exists() && typeof s.data().username === 'string') out.set(uid, s.data().username as string);
      } catch {
        /* biarkan: UID mentah ditampilkan */
      }
    }),
  );
  return out;
}
