import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import sourcesFile from '../data/sources/sources.json';
import { allEntries } from '../lib/kb/loader';
import { READ_LABEL } from '../lib/kb/readLevel';
import { LEVELS, buildRows, countByLevel, filterRows, safeHttpUrl } from '../lib/kb/sourcesView';
import type { ReadRank, Source } from '../lib/kb/types';

const file = sourcesFile as unknown as { _meta?: { missingFromUpload?: string[] }; sources: Source[] };

export default function Sources() {
  const rows = useMemo(() => buildRows(file.sources, allEntries()), []);
  const counts = useMemo(() => countByLevel(rows), [rows]);
  const [level, setLevel] = useState<ReadRank | ''>('');
  const [term, setTerm] = useState('');
  const shown = useMemo(() => filterRows(rows, level, term), [rows, level, term]);
  const missing = file._meta?.missingFromUpload ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Sumber rujukan</h1>
      <p className="text-sm">
        {rows.length} sumber dipakai oleh basis pengetahuan. <strong>Tingkat baca</strong> menunjukkan seberapa jauh sumber benar-benar dibaca;
        selain “dokumen dibaca penuh”, isinya dianggap dasar lemah. Kembali ke <Link className="underline" to="/pengetahuan">Pengetahuan</Link>.
      </p>

      <ul className="flex flex-wrap gap-1.5 text-xs" aria-label="Ringkasan tingkat baca">
        {LEVELS.map((l) => (
          <li key={l} className={`rounded border px-2 py-0.5 ${l === 'dokumen-penuh' ? 'border-leaf-600 text-leaf-800' : 'border-warn-700 bg-warn-100 text-warn-700'}`}>
            {READ_LABEL[l]}: {counts[l]}
          </li>
        ))}
      </ul>

      {missing.length > 0 && (
        <p role="note" className="rounded bg-warn-100 p-2 text-sm text-warn-700">
          Belum tercakup: {missing.join(', ')} (ada di dokumen riset awal yang belum digabung). Daftar ini belum lengkap.
        </p>
      )}

      <div className="flex flex-wrap items-end gap-3 text-sm">
        <label className="block">
          Tingkat baca{' '}
          <select className="ml-1 rounded border border-leaf-600 bg-white px-2 py-1" value={level} onChange={(e) => setLevel(e.target.value as ReadRank | '')}>
            <option value="">Semua ({rows.length})</option>
            {LEVELS.map((l) => <option key={l} value={l}>{READ_LABEL[l]} ({counts[l]})</option>)}
          </select>
        </label>
        <label className="block">
          Cari{' '}
          <input type="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="ID, judul, institusi" className="ml-1 rounded border border-leaf-600 bg-white px-2 py-1" />
        </label>
      </div>

      <p role="status" className="text-xs text-soil-600">Menampilkan {shown.length} dari {rows.length} sumber.</p>
      {shown.length === 0 && <p className="text-sm">Tidak ada sumber yang cocok.</p>}

      <ul className="space-y-3">
        {shown.map(({ source: s, level: lv, usedBy }) => {
          const url = safeHttpUrl(s.url);
          return (
            <li key={s.id} className={`rounded-lg bg-white p-4 text-sm ${lv === 'dokumen-penuh' ? 'border border-leaf-100' : 'border border-dashed border-warn-700'}`}>
              <h2 className="font-semibold">{s.title}</h2>
              <p className="text-xs text-soil-600">
                {s.id}{s.institution ? ` · ${s.institution}` : ''}{s.publishedAt ? ` · ${s.publishedAt}` : ''}
              </p>
              <p className="mt-1">Tingkat baca: <strong>{READ_LABEL[lv]}</strong>{s.readLevel && s.readLevel !== lv ? ` (tercatat: ${s.readLevel})` : ''}</p>
              {s.readLevelNote && <p className="text-xs text-soil-600">{s.readLevelNote}</p>}
              {s.note && <p className="mt-1">{s.note}</p>}
              <p className="mt-1 text-xs text-soil-600">
                {s.verifiedAt ? `Diperiksa ${s.verifiedAt}. ` : 'Tanggal pemeriksaan tidak tercatat. '}
                {usedBy.length ? `Dikutip oleh ${usedBy.length} entri: ${usedBy.join(', ')}.` : 'Belum dikutip entri mana pun.'}
              </p>
              {url ? (
                <p className="mt-1"><a className="underline" href={url} target="_blank" rel="noopener noreferrer">Buka sumber</a></p>
              ) : (
                <p className="mt-1 text-xs">Tautan tidak tersedia.</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
