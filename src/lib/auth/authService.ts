import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getFirebase } from '../firebase';
import { wipeLocalData } from './cleanup';
import { type AccountStatus, isAccountStatus } from './status';
import { normalizeUsername, usernameToEmail, validatePassword, validateUsername } from './username';

/** Galat dengan pesan yang aman ditampilkan ke pengguna (tidak memuat kata sandi/email sintetis). */
export class UserFacingError extends Error {}

const codeOf = (e: unknown): string => (typeof e === 'object' && e !== null && 'code' in e ? String((e as { code: unknown }).code) : '');

export async function registerUser(usernameRaw: string, password: string, confirm: string): Promise<void> {
  const u = validateUsername(usernameRaw);
  if (!u.ok) throw new UserFacingError(u.message);
  const p = validatePassword(password, usernameRaw);
  if (!p.ok) throw new UserFacingError(p.message);
  if (password !== confirm) throw new UserFacingError('Konfirmasi kata sandi tidak sama.');

  const { auth, db } = getFirebase();
  const normalized = normalizeUsername(usernameRaw);
  let cred: Awaited<ReturnType<typeof createUserWithEmailAndPassword>>;
  try {
    cred = await createUserWithEmailAndPassword(auth, usernameToEmail(usernameRaw), password);
  } catch (e) {
    const c = codeOf(e);
    if (c === 'auth/email-already-in-use') throw new UserFacingError('Username sudah dipakai.');
    if (c === 'auth/network-request-failed') throw new UserFacingError('Tidak ada koneksi internet.');
    if (c === 'auth/operation-not-allowed') throw new UserFacingError('Pendaftaran belum diaktifkan di Firebase (Email/Password).');
    if (c === 'auth/invalid-email') throw new UserFacingError('Username ditolak oleh layanan autentikasi. Hubungi admin.');
    throw new UserFacingError(`Pendaftaran gagal (${c || 'galat tidak dikenal'}).`);
  }

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', cred.user.uid), {
      username: usernameRaw.normalize('NFKC').trim(),
      usernameNormalized: normalized,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      version: 1,
    });
    batch.set(doc(db, 'usernames', normalized), { uid: cred.user.uid, createdAt: serverTimestamp() });
    await batch.commit();
  } catch (e) {
    // Jangan biarkan akun Auth yatim tanpa profil.
    try {
      await deleteUser(cred.user);
    } catch {
      await signOut(auth);
    }
    const c = codeOf(e);
    if (c === 'permission-denied') throw new UserFacingError('Pendaftaran ditolak server (username sudah dipakai atau tidak valid).');
    throw new UserFacingError(`Pendaftaran gagal menyimpan profil (${c || 'galat tidak dikenal'}).`);
  }
}

export async function loginUser(usernameRaw: string, password: string): Promise<void> {
  const { auth } = getFirebase();
  const GENERIC = 'Username atau kata sandi salah.';
  if (!validateUsername(usernameRaw).ok || !password) throw new UserFacingError(GENERIC);
  try {
    await signInWithEmailAndPassword(auth, usernameToEmail(usernameRaw), password);
  } catch (e) {
    const c = codeOf(e);
    if (c === 'auth/too-many-requests') throw new UserFacingError('Terlalu banyak percobaan. Coba lagi beberapa menit lagi.');
    if (c === 'auth/network-request-failed') throw new UserFacingError('Tidak ada koneksi internet.');
    if (c === 'auth/user-disabled') throw new UserFacingError('Akun ini dinonaktifkan.');
    throw new UserFacingError(GENERIC);
  }
}

export async function signInAdminWithGoogle(): Promise<void> {
  const { auth } = getFirebase();
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch (e) {
    const c = codeOf(e);
    if (c === 'auth/popup-blocked') throw new UserFacingError('Popup diblokir browser. Izinkan popup untuk situs ini lalu coba lagi.');
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') throw new UserFacingError('Login dibatalkan.');
    if (c === 'auth/unauthorized-domain') throw new UserFacingError('Domain situs ini belum ada di Authorized domains Firebase.');
    if (c === 'auth/operation-not-allowed') throw new UserFacingError('Login Google belum diaktifkan di Firebase.');
    throw new UserFacingError(`Login Google gagal (${c || 'galat tidak dikenal'}).`);
  }
}

export async function logout(uid: string | null): Promise<void> {
  const { auth } = getFirebase();
  await signOut(auth);
  if (uid) await wipeLocalData(uid);
}

export interface AccountProfile { username: string | null; status: AccountStatus | null }

/** Membaca users/{uid}. status null = profil tidak ada atau tidak valid. Galat dilempar, tidak disembunyikan. */
export async function fetchProfile(uid: string): Promise<AccountProfile> {
  const { db } = getFirebase();
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return { username: null, status: null };
  const d = snap.data();
  return { username: typeof d.username === 'string' ? d.username : null, status: isAccountStatus(d.status) ? d.status : null };
}

export async function fetchIsAdmin(uid: string): Promise<boolean> {
  const { db } = getFirebase();
  return (await getDoc(doc(db, 'adminUids', uid))).exists();
}

export interface PendingUser { uid: string; username: string }

export async function listPendingUsers(): Promise<PendingUser[]> {
  const { db } = getFirebase();
  const snap = await getDocs(query(collection(db, 'users'), where('status', '==', 'pending'), limit(50)));
  return snap.docs.map((d) => ({ uid: d.id, username: String(d.data().username ?? '(tanpa nama)') }));
}

/** Ubah status + catat di adminLogs dalam satu batch atomik. */
export async function setUserStatus(adminUid: string, targetUid: string, toStatus: AccountStatus, action: 'approve' | 'reject' | 'suspend' | 'reactivate'): Promise<void> {
  const { db } = getFirebase();
  const batch = writeBatch(db);
  batch.update(doc(db, 'users', targetUid), { status: toStatus, updatedAt: serverTimestamp(), statusChangedBy: adminUid });
  batch.set(doc(collection(db, 'adminLogs')), { adminUid, action, targetUid, toStatus, createdAt: serverTimestamp() });
  await batch.commit();
}
