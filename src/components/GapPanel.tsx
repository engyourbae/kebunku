import type { Gap } from '../lib/kb/types';

const STATUS: Record<string, string> = {
  sebagian: 'Sebagian terjawab',
  informasi_belum_cukup: 'Informasi belum cukup',
  terbuka: 'Masih terbuka',
  keputusan_sementara: 'Keputusan sementara',
};

export default function GapPanel({ gaps }: { gaps: Gap[] }) {
  return (
    <section aria-labelledby="gaps-h" className="rounded-lg border border-warn-700 bg-warn-100 p-4">
      <h2 id="gaps-h" className="font-semibold text-warn-700">Yang belum terjawab</h2>
      <p className="text-sm text-warn-700">Untuk butir di bawah ini aplikasi tidak memberi angka: informasi belum cukup.</p>
      <ul className="mt-2 space-y-2">
        {gaps.map((g) => (
          <li key={g.id} className="text-sm">
            <details>
              <summary className="cursor-pointer">{g.id} · {g.topic} — {STATUS[g.status] ?? g.status}</summary>
              {g.open?.length ? (
                <>
                  <p className="mt-1 font-medium">Informasi belum cukup:</p>
                  <ul className="list-disc pl-5">{g.open.map((o) => <li key={o}>{o}</li>)}</ul>
                </>
              ) : null}
              {g.closed?.length ? (
                <>
                  <p className="mt-1 font-medium">Sudah terisi (sebagian, cek tingkat baca):</p>
                  <ul className="list-disc pl-5">{g.closed.map((o) => <li key={o}>{o}</li>)}</ul>
                </>
              ) : null}
              {g.detail && <p className="mt-1">{g.detail}</p>}
              {g.decision && <p className="mt-1">Keputusan: {g.decision}</p>}
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
