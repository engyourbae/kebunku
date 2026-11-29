import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  type AdminUser,
  type StatusCounts,
  USER_PAGE,
  applyStatusAction,
  countByStatus,
  listUsersByStatus,
  searchUsers,
} from '../../lib/admin/adminService';
import { actionsFor } from '../../lib/admin/actions';
import { ACCOUNT_STATUSES, type AccountStatus } from '../../lib/auth/status';

const TAB_LABEL: Record<AccountStatus, string> = {
  pending: 'Menunggu',
  approved: 'Aktif',
  rejected: 'Ditolak',
  suspended: 'Ditangguhkan',
};

const fmt = (d: Date | null) => (d ? d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-');
const msg = (e: unknown) => (e instanceof Error ? e.message : 'galat');

export default function UserManager({ adminUid, onChanged }: { adminUid: string; onChanged: () => void }) {
  const [status, setStatus] = useState<AccountStatus>('pending');
  const [input, setInput] = useState('');
  const [term, setTerm] = useState('');
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [counts, setCounts] = useState<StatusCounts | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const seq = useRef(0);

  const load = useCallback(async () => {
    const id = ++seq.current;
    setError(null);
    setUsers(null);
    try {
      const list = term ? await searchUsers(term) : await listUsersByStatus(status);
      if (id === seq.current) setUsers(list);
    } catch (e) {
      if (id === seq.current) setError(`Gagal memuat daftar (${msg(e)}).`);
    }
  }, [status, term]);

  const loadCounts = useCallback(async () => setCounts(await countByStatus()), []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { void loadCounts(); }, [loadCounts]);

  const act = async (u: AdminUser, a: ReturnType<typeof actionsFor>[number]) => {
    if (!window.confirm(a.confirm(u.username))) return;
    setBusyUid(u.uid);
    setError(null);
    try {
      await applyStatusAction(adminUid, u.uid, a.action);
      await Promise.all([load(), loadCounts()]);
      onChanged();
    } catch (e) {
      setError(`Aksi gagal (${msg(e)}).`);
    } finally {
      setBusyUid(null);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTerm(input.trim());
  };

  return (
    <section className="space-y-3" aria-labelledby="h-pengguna">
      <h2 id="h-pengguna" className="font-semibold">Pengguna</h2>

      <search>
        <form onSubmit={submit} className="flex gap-2">
          <label className="flex-1 text-sm">
            <span className="sr-only">Cari username (awalan)</span>
            <input
              type="search"
              value={input}
              maxLength={20}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Cari username (awalan)"
              className="w-full rounded border border-leaf-600 bg-white px-2 py-1"
            />
          </label>
          <button type="submit" className="rounded bg-leaf-600 px-3 py-1 text-sm text-white">Cari</button>
          {term && (
            <button type="button" onClick={() => { setInput(''); setTerm(''); }} className="rounded border border-leaf-600 px-3 py-1 text-sm">Hapus</button>
          )}
        </form>
      </search>

      {!term && (
        <div role="tablist" aria-label="Status akun" className="flex flex-wrap gap-1">
          {ACCOUNT_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={status === s}
              onClick={() => setStatus(s)}
              className={`rounded border px-3 py-1 text-sm ${status === s ? 'bg-leaf-600 text-white' : 'border-leaf-600 text-leaf-800'}`}
            >
              {TAB_LABEL[s]}{counts ? ` (${counts[s] ?? '?'})` : ''}
            </button>
          ))}
        </div>
      )}
      {term && <p className="text-sm">Hasil pencarian untuk awalan “{term}” di semua status.</p>}

      {error && <p role="alert" className="rounded bg-stop-100 p-2 text-sm text-stop-700">{error}</p>}
      {users === null && !error && <p role="status" className="text-sm">Memuat…</p>}
      {users?.length === 0 && <p className="text-sm">{term ? 'Tidak ada username yang cocok.' : 'Tidak ada akun pada status ini.'}</p>}

      <ul className="space-y-2">
        {users?.map((u) => (
          <li key={u.uid} className="rounded border border-leaf-100 bg-white p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium">{u.username}</p>
                <p className="text-xs text-soil-600">
                  {u.status ? TAB_LABEL[u.status] : 'status tidak dikenal'} · daftar {fmt(u.createdAt)}
                </p>
              </div>
              <span className="flex flex-wrap gap-2">
                {actionsFor(u.status).map((a) => (
                  <button
                    key={a.action}
                    type="button"
                    disabled={busyUid === u.uid}
                    onClick={() => void act(u, a)}
                    className={a.danger ? 'rounded border border-stop-700 px-3 py-1 text-stop-700 disabled:opacity-50' : 'rounded bg-leaf-600 px-3 py-1 text-white disabled:opacity-50'}
                  >
                    {a.label}
                  </button>
                ))}
              </span>
            </div>
          </li>
        ))}
      </ul>
      {users && users.length >= USER_PAGE && (
        <p className="text-xs text-soil-600">Menampilkan maksimal {USER_PAGE} akun. Persempit dengan pencarian.</p>
      )}
    </section>
  );
}
