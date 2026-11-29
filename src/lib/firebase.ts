import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { envStatus } from './env';

let app: FirebaseApp | null = null;

/** Inisialisasi lazy: halaman pengetahuan/kalkulator tetap jalan tanpa Firebase. */
export function getFirebase(): { app: FirebaseApp; auth: Auth; db: Firestore } {
  if (!envStatus.ok) throw new Error(`Env Firebase belum lengkap: ${envStatus.missing.join(', ')}`);
  if (!app) {
    const e = import.meta.env;
    app = initializeApp({
      apiKey: e.VITE_FIREBASE_API_KEY,
      authDomain: e.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: e.VITE_FIREBASE_PROJECT_ID,
      appId: e.VITE_FIREBASE_APP_ID,
      storageBucket: e.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: e.VITE_FIREBASE_MESSAGING_SENDER_ID,
    });
  }
  return { app, auth: getAuth(app), db: getFirestore(app) };
}

/** Nama IndexedDB per akun (Phase 2). */
export function localDbName(uid: string): string {
  if (!uid) throw new Error('uid kosong');
  return `kb-${uid}`;
}
