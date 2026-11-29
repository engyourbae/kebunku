import { useEffect, useState } from 'react';
import { ACTION_LABEL } from '../../lib/admin/actions';
import { type AuditEntry, LOG_PAGE, listAuditLog, resolveUsernames } from '../../lib/admin/adminService';

const fmt = (d: Date | null) => (d ? d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' }) : '-');
const short = (uid: string) => (uid.length > 10 ? `${uid.slice(0, 8)}…` : uid);
const label = (a: string) => (a in ACTION_LABEL ? ACTION_LABEL[a as keyof typeof ACTION_LABEL] : a);

/** Induk memberi `key` yang berubah setiap ada aksi admin, sehingga komponen dipasang ulang dan memuat log terbaru. */
export default function AuditLog() {
  const [rows, setRows] = useState<AuditEntry[] | null>(null);
  const [names, setNames] = useState<Map<string, string>>(new Map());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const list = await listAuditLog();
        if (!alive) return;
        setRows(list);
        const n = await resolveUsernames(list.map((r) => r.targetUid));
        if (alive) setNames(n);
      } catch (e) {
        if (alive) setError(`Gagal memuat audit log (${e instanceof Error ? e.message : 'galat'}).`);
      }
    })();
    return () => { alive = false; };
  }, []);

  return (
    <section className="space-y-2" aria-labelledby="h-log">
      <h2 id="h-log" className="font-semibold">Audit log</h2>
      <p className="text-xs text-soil-600">Hanya admin yang bisa membaca. Log tidak bisa diubah atau dihapus dari aplikasi. Menampilkan {LOG_PAGE} terbaru.</p>
      {error && <p role="alert" className="rounded bg-stop-100 p-2 text-sm text-stop-700">{error}</p>}
      {rows === null && !error && <p role="status" className="text-sm">Memuat…</p>}
      {rows?.length === 0 && <p className="text-sm">Belum ada aktivitas admin.</p>}
      <ul className="space-y-1">
        {rows?.map((r) => (
          <li key={r.id} className="rounded border border-leaf-100 bg-white p-2 text-sm">
            <p>
              <strong>{label(r.action)}</strong>: {names.get(r.targetUid) ?? `UID ${short(r.targetUid)}`}
            </p>
            <p className="text-xs text-soil-600">{fmt(r.createdAt)} · oleh admin {short(r.adminUid)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
