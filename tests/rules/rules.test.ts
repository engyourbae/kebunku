import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  type RulesTestEnvironment,
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

// Dijalankan lewat: npm run test:rules (dari folder utama). Butuh Java + Firestore Emulator.
let env: RulesTestEnvironment;

const PW = { firebase: { sign_in_provider: 'password' as const } };
const GOOGLE = { firebase: { sign_in_provider: 'google.com' as const } };
const ADMIN = 'admin-uid-1';

const asUser = (uid: string) => env.authenticatedContext(uid, PW).firestore();
const asGoogle = (uid: string) => env.authenticatedContext(uid, GOOGLE).firestore();
const anon = () => env.unauthenticatedContext().firestore();

async function seed(uid: string, status: string, name = uid) {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users', uid), {
      username: name, usernameNormalized: name, status, createdAt: new Date(), updatedAt: new Date(), version: 1,
    });
  });
}

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-kebunku',
    firestore: { rules: readFileSync(resolve(__dirname, '../../firestore.rules'), 'utf8') },
  });
});
afterAll(async () => { await env.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'adminUids', ADMIN), { note: 'bootstrap' });
  });
});

const newGarden = (uid: string) => ({
  ownerUid: uid, name: 'Kebun depan', createdAt: serverTimestamp(), updatedAt: serverTimestamp(), version: 1,
});

describe('registrasi', () => {
  const register = (db: ReturnType<typeof asUser>, uid: string, name: string, extra: Record<string, unknown> = {}) => {
    const b = writeBatch(db);
    b.set(doc(db, 'users', uid), {
      username: name, usernameNormalized: name.toLowerCase(), status: 'pending',
      createdAt: serverTimestamp(), updatedAt: serverTimestamp(), version: 1, ...extra,
    });
    b.set(doc(db, 'usernames', name.toLowerCase()), { uid, createdAt: serverTimestamp() });
    return b.commit();
  };

  it('user baru bisa mendaftar sebagai pending', async () => {
    await assertSucceeds(register(asUser('u1'), 'u1', 'budi'));
  });
  it('anonim tidak bisa mendaftar', async () => {
    await assertFails(register(anon(), 'u1', 'budi'));
  });
  it('tidak bisa mendaftar langsung approved', async () => {
    await assertFails(register(asUser('u1'), 'u1', 'budi', { status: 'approved' }));
  });
  it('tidak bisa menyelipkan field role/admin', async () => {
    await assertFails(register(asUser('u1'), 'u1', 'budi', { role: 'admin' }));
    await assertFails(register(asUser('u2'), 'u2', 'sari', { isAdmin: true }));
  });
  it('tidak bisa mengambil username reserved', async () => {
    await assertFails(register(asUser('u1'), 'u1', 'admin'));
    await assertFails(register(asUser('u2'), 'u2', 'system_x'));
  });
  it('username yang sama tidak bisa dibuat dua kali (create-only)', async () => {
    await assertSucceeds(register(asUser('u1'), 'u1', 'budi'));
    await assertFails(register(asUser('u2'), 'u2', 'budi'));
  });
  it('tidak bisa mendaftarkan atas nama UID lain', async () => {
    await assertFails(register(asUser('u1'), 'u2', 'budi'));
  });
});

describe('status akun dan isolasi data', () => {
  it('pending/rejected/suspended tidak bisa membaca atau menulis kebun', async () => {
    for (const s of ['pending', 'rejected', 'suspended']) {
      const uid = `x-${s}`;
      await seed(uid, s);
      const db = asUser(uid);
      await assertFails(getDoc(doc(db, 'users', uid, 'gardens', 'g1')));
      await assertFails(setDoc(doc(db, 'users', uid, 'gardens', 'g1'), newGarden(uid)));
    }
  });
  it('approved bisa membuat dan membaca kebun sendiri', async () => {
    await seed('u1', 'approved');
    const db = asUser('u1');
    await assertSucceeds(setDoc(doc(db, 'users', 'u1', 'gardens', 'g1'), newGarden('u1')));
    await assertSucceeds(getDoc(doc(db, 'users', 'u1', 'gardens', 'g1')));
  });
  it('approved tidak bisa menulis field di luar skema atau ownerUid orang lain', async () => {
    await seed('u1', 'approved');
    const db = asUser('u1');
    await assertFails(setDoc(doc(db, 'users', 'u1', 'gardens', 'g1'), { ...newGarden('u1'), extra: 1 }));
    await assertFails(setDoc(doc(db, 'users', 'u1', 'gardens', 'g2'), { ...newGarden('u1'), ownerUid: 'u2' }));
  });
  it('user approved tidak bisa membaca/menulis data user lain', async () => {
    await seed('u1', 'approved');
    await seed('u2', 'approved');
    await assertFails(getDoc(doc(asUser('u1'), 'users', 'u2', 'gardens', 'g1')));
    await assertFails(setDoc(doc(asUser('u1'), 'users', 'u2', 'gardens', 'g1'), newGarden('u2')));
    await assertFails(getDoc(doc(asUser('u1'), 'users', 'u2')));
  });
  it('user bisa membaca dokumen statusnya sendiri (pending sekalipun)', async () => {
    await seed('u1', 'pending');
    await assertSucceeds(getDoc(doc(asUser('u1'), 'users', 'u1')));
  });
  it('anonim tidak bisa membaca apa pun', async () => {
    await seed('u1', 'approved');
    await assertFails(getDoc(doc(anon(), 'users', 'u1')));
    await assertFails(getDoc(doc(anon(), 'adminUids', ADMIN)));
  });
  it('user tidak bisa mengubah status/role dirinya (approve diri sendiri)', async () => {
    await seed('u1', 'pending');
    const db = asUser('u1');
    await assertFails(updateDoc(doc(db, 'users', 'u1'), { status: 'approved', updatedAt: serverTimestamp(), statusChangedBy: 'u1' }));
    await assertFails(updateDoc(doc(db, 'users', 'u1'), { role: 'admin' }));
  });
  it('user tidak bisa membuat dirinya admin atau membaca adminUids orang lain', async () => {
    await seed('u1', 'approved');
    await assertFails(setDoc(doc(asUser('u1'), 'adminUids', 'u1'), { note: 'x' }));
    await assertFails(getDoc(doc(asUser('u1'), 'adminUids', ADMIN)));
  });
  it('user tidak bisa membaca adminLogs atau daftar users', async () => {
    await seed('u1', 'approved');
    await assertFails(getDocs(collection(asUser('u1'), 'adminLogs')));
    await assertFails(getDocs(collection(asUser('u1'), 'users')));
  });
});

describe('admin', () => {
  it('akun Google yang TIDAK ada di adminUids tidak punya hak admin', async () => {
    await seed('u1', 'pending');
    const db = asGoogle('stranger');
    await assertFails(getDoc(doc(db, 'users', 'u1')));
    await assertFails(updateDoc(doc(db, 'users', 'u1'), { status: 'approved', updatedAt: serverTimestamp(), statusChangedBy: 'stranger' }));
  });
  it('admin Google bisa membaca user dan menyetujui', async () => {
    await seed('u1', 'pending');
    const db = asGoogle(ADMIN);
    await assertSucceeds(getDoc(doc(db, 'users', 'u1')));
    await assertSucceeds(getDocs(collection(db, 'users')));
    await assertSucceeds(updateDoc(doc(db, 'users', 'u1'), { status: 'approved', updatedAt: serverTimestamp(), statusChangedBy: ADMIN }));
  });
  it('admin tidak bisa mengubah field selain status lewat jalur ini', async () => {
    await seed('u1', 'pending');
    await assertFails(updateDoc(doc(asGoogle(ADMIN), 'users', 'u1'), { username: 'hack', updatedAt: serverTimestamp(), statusChangedBy: ADMIN, status: 'approved' }));
  });
  it('admin bisa menulis adminLogs (append-only) dan tidak bisa mengubahnya', async () => {
    const db = asGoogle(ADMIN);
    const ref = doc(db, 'adminLogs', 'l1');
    await assertSucceeds(setDoc(ref, { adminUid: ADMIN, action: 'approve', targetUid: 'u1', toStatus: 'approved', createdAt: serverTimestamp() }));
    await assertSucceeds(getDoc(ref));
    await assertFails(updateDoc(ref, { action: 'reject' }));
  });
  it('admin tidak bisa memalsukan adminUid di log', async () => {
    await assertFails(setDoc(doc(asGoogle(ADMIN), 'adminLogs', 'l2'), { adminUid: 'orang-lain', action: 'approve', targetUid: 'u1', toStatus: 'approved', createdAt: serverTimestamp() }));
  });
  it('UID admin yang login lewat password (bukan Google) tidak dianggap admin', async () => {
    await seed('u1', 'pending');
    await assertFails(getDocs(collection(asUser(ADMIN), 'users')));
  });
});

describe('transisi status admin', () => {
  const setStatus = (uid: string, status: string) =>
    updateDoc(doc(asGoogle(ADMIN), 'users', uid), { status, updatedAt: serverTimestamp(), statusChangedBy: ADMIN });
  it('transisi yang sah: pending->approved/rejected, approved->suspended, suspended->approved, rejected->approved', async () => {
    await seed('a', 'pending'); await assertSucceeds(setStatus('a', 'approved'));
    await assertSucceeds(setStatus('a', 'suspended'));
    await assertSucceeds(setStatus('a', 'approved'));
    await seed('b', 'pending'); await assertSucceeds(setStatus('b', 'rejected'));
    await assertSucceeds(setStatus('b', 'approved'));
  });
  it('transisi tidak sah ditolak: pending->suspended, approved->pending, approved->rejected, suspended->rejected', async () => {
    await seed('c', 'pending'); await assertFails(setStatus('c', 'suspended'));
    await seed('d', 'approved'); await assertFails(setStatus('d', 'pending')); await assertFails(setStatus('d', 'rejected'));
    await seed('e', 'suspended'); await assertFails(setStatus('e', 'rejected'));
  });
  it('adminLogs: pasangan action/toStatus harus cocok', async () => {
    const db = asGoogle(ADMIN);
    const log = (action: string, toStatus: string) => setDoc(doc(collection(db, 'adminLogs')), { adminUid: ADMIN, action, targetUid: 'u1', toStatus, createdAt: serverTimestamp() });
    await assertSucceeds(log('suspend', 'suspended'));
    await assertSucceeds(log('reactivate', 'approved'));
    await assertFails(log('approve', 'suspended'));
    await assertFails(log('reject', 'approved'));
  });
});

// ---- Koleksi data pengguna (Sesi 7) ----
const D = () => new Date('2026-11-01T00:00:00Z');
const base = (uid: string) => ({ ownerUid: uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), version: 1 });
const COLLECTIONS: { name: string; valid: () => Record<string, unknown>; invalid: Record<string, unknown>[] }[] = [
  { name: 'soilRecords', valid: () => ({ date: D(), phValue: 6.5, phMethod: 'lab', texture: 'lempung', drainage: 'baik' }), invalid: [{ phValue: 15 }, { phMethod: 'tebakan' }, { date: 'kemarin' }] },
  { name: 'compostBatches', valid: () => ({ name: 'Batch 1', process: 'wadah', startDate: D(), status: 'active' }), invalid: [{ status: 'mature' }, { status: 'mature', maturityChecks: ['a', 'b'] }, { process: 'sihir' }, { name: '' }] },
  { name: 'plantings', valid: () => ({ plantId: 'cabai', status: 'planned', quantity: 3 }), invalid: [{ status: 'tumbuh' }, { quantity: 0 }, { plantId: '' }] },
  { name: 'tasks', valid: () => ({ title: 'Cek hama', type: 'pengamatan_hama', status: 'pending', priority: 'today' }), invalid: [{ type: 'terbang' }, { status: 'selesai' }, { estimatedMinutes: 99999 }] },
  { name: 'fertilizerRecords', valid: () => ({ date: D(), fertilizerName: 'Kompos', kind: 'organik', amount: 500, unit: 'g' }), invalid: [{ amount: -1 }, { amount: 0 }, { unit: 'karung' }] },
  { name: 'pestRecords', valid: () => ({ date: D(), symptoms: ['daun berlubang'] }), invalid: [{ symptoms: [] }, { symptoms: 'daun berlubang' }, { severity: 'parah' }] },
  { name: 'harvestRecords', valid: () => ({ date: D(), plantingId: 'p1', weightG: 250 }), invalid: [{ weightG: -5 }, { plantingId: '' }, { quality: 'super' }] },
  { name: 'activityLogs', valid: () => ({ type: 'siram', date: D(), durationMinutes: 10 }), invalid: [{ durationMinutes: 99999 }, { type: '' }] },
  { name: 'experiments', valid: () => ({ title: 'Mulsa vs tanpa', hypothesis: 'Mulsa menahan lembap', status: 'planned' }), invalid: [{ status: 'selesai' }, { hypothesis: '' }] },
];

describe.each(COLLECTIONS)('koleksi $name', ({ name, valid, invalid }) => {
  const mk = (uid: string, extra: Record<string, unknown> = {}) => ({ ...base(uid), ...valid(), ...extra });
  const ref = (db: ReturnType<typeof asUser>, uid: string, id = 'x1') => doc(db, 'users', uid, name, id);

  it('approved bisa membuat, membaca, dan menghapus miliknya', async () => {
    await seed('u1', 'approved');
    const db = asUser('u1');
    await assertSucceeds(setDoc(ref(db, 'u1'), mk('u1')));
    await assertSucceeds(getDoc(ref(db, 'u1')));
    await assertSucceeds(getDocs(collection(db, 'users', 'u1', name)));
    await assertSucceeds(deleteDoc(ref(db, 'u1')));
  });
  it('pending/rejected/suspended ditolak', async () => {
    for (const st of ['pending', 'rejected', 'suspended']) {
      const uid = `y-${st}`;
      await seed(uid, st);
      await assertFails(setDoc(ref(asUser(uid), uid), mk(uid)));
      await assertFails(getDoc(ref(asUser(uid), uid)));
    }
  });
  it('anonim dan akun Google non-admin ditolak', async () => {
    await seed('u1', 'approved');
    await assertFails(setDoc(ref(anon(), 'u1'), mk('u1')));
    await assertFails(getDoc(ref(asGoogle('stranger'), 'u1')));
  });
  it('tidak bisa menyentuh data user lain', async () => {
    await seed('u1', 'approved'); await seed('u2', 'approved');
    await assertFails(setDoc(ref(asUser('u1'), 'u2'), mk('u2')));
    await assertFails(getDoc(ref(asUser('u1'), 'u2')));
  });
  it('ownerUid orang lain, field tambahan, dan field wajib hilang ditolak', async () => {
    await seed('u1', 'approved');
    const db = asUser('u1');
    await assertFails(setDoc(ref(db, 'u1', 'a'), mk('u1', { ownerUid: 'u2' })));
    await assertFails(setDoc(ref(db, 'u1', 'b'), mk('u1', { isAdmin: true })));
    const { createdAt: _c, ...noCreated } = mk('u1');
    await assertFails(setDoc(ref(db, 'u1', 'c'), noCreated));
  });
  it.each(invalid.map((x, i) => [i, x] as const))('nilai tidak valid #%i ditolak', async (_i, bad) => {
    await seed('u1', 'approved');
    await assertFails(setDoc(ref(asUser('u1'), 'u1'), mk('u1', bad)));
  });
  it('createdAt tidak bisa diubah saat update', async () => {
    await seed('u1', 'approved');
    const db = asUser('u1');
    await assertSucceeds(setDoc(ref(db, 'u1'), mk('u1')));
    const created = (await getDoc(ref(db, 'u1'))).data()?.createdAt;
    await assertSucceeds(setDoc(ref(db, 'u1'), { ...mk('u1'), createdAt: created, notes: 'diubah' }));
    await assertFails(setDoc(ref(db, 'u1'), { ...mk('u1'), createdAt: new Date('2020-01-01T00:00:00Z') }));
  });
  it('suspended tidak bisa menghapus data lamanya', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', 'z', name, 'old'), { ...valid(), ownerUid: 'z', createdAt: new Date(), updatedAt: new Date(), version: 1 });
    });
    await seed('z', 'suspended');
    await assertFails(deleteDoc(doc(asUser('z'), 'users', 'z', name, 'old')));
  });
});

describe('kompos: status mature butuh indikator', () => {
  it('mature dengan >=3 indikator diterima', async () => {
    await seed('u1', 'approved');
    await assertSucceeds(setDoc(doc(asUser('u1'), 'users', 'u1', 'compostBatches', 'm1'), {
      ...base('u1'), name: 'B', process: 'wadah', startDate: D(), status: 'mature', maturityChecks: ['bau tanah', 'suhu stabil', 'remah gembur'],
    }));
  });
});

describe('default deny', () => {
  it('koleksi tak dikenal ditolak untuk semua', async () => {
    await seed('u1', 'approved');
    await assertFails(setDoc(doc(asUser('u1'), 'sembarang', 'a'), { x: 1 }));
    await assertFails(setDoc(doc(asGoogle(ADMIN), 'sembarang', 'a'), { x: 1 }));
    await assertFails(getDoc(doc(asUser('u1'), 'publicKnowledge', 'a')));
  });
});
