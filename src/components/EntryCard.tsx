import type { KbEntry } from '../lib/kb/types';
import { getSource } from '../lib/kb/loader';
import { isWeakBasis } from '../lib/kb/readLevel';
import EvidenceBadges from './EvidenceBadges';

function Values({ v }: { v: unknown }) {
  if (v === null) return <em>informasi belum cukup</em>;
  if (typeof v !== 'object') return <>{String(v)}</>;
  return (
    <dl className="ml-3 border-l border-leaf-100 pl-3">
      {Object.entries(v as Record<string, unknown>).map(([k, x]) => (
        <div key={k} className="py-0.5">
          <dt className="inline font-medium">{k.replace(/_/g, ' ')}: </dt>
          <dd className="inline"><Values v={x} /></dd>
        </div>
      ))}
    </dl>
  );
}

export default function EntryCard({ entry }: { entry: KbEntry }) {
  const weak = isWeakBasis(entry);
  return (
    <article className={`rounded-lg bg-white p-4 ${weak ? 'border border-dashed border-warn-700' : 'border border-leaf-100'}`}>
      <h3 className="font-semibold">{entry.title}</h3>
      <p className="mb-2 text-xs text-soil-600">{entry.id} · {entry.category}{entry.plants.length ? ` · ${entry.plants.join(', ')}` : ''}</p>
      <EvidenceBadges entry={entry} />
      <p className="mt-3 text-sm">{entry.content}</p>
      <p className="mt-2 text-sm"><strong>Cara memakai di aplikasi:</strong> {entry.recommendation}</p>
      <p className="mt-2 text-sm"><strong>Batasan:</strong> {entry.limitations}</p>
      <p className="mt-1 text-sm"><strong>Berlaku untuk:</strong> {entry.applicability}</p>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer">Sumber ({entry.sourceIds.length})</summary>
        <ul className="mt-1 list-disc pl-5">
          {entry.sourceIds.map((id) => {
            const s = getSource(id);
            return (
              <li key={id}>
                {id}: {s?.title ?? 'sumber tidak ditemukan'}
                {s?.readLevel ? ` [dibaca: ${s.readLevel}]` : ''}
                {s?.url && <> · <a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">tautan</a></>}
              </li>
            );
          })}
        </ul>
      </details>
      {entry.values && (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer">Nilai terstruktur</summary>
          <div className="mt-1"><Values v={entry.values} /></div>
        </details>
      )}
    </article>
  );
}
