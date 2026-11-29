import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { allEntries, allGaps } from '../lib/kb/loader';
import EntryCard from '../components/EntryCard';
import GapPanel from '../components/GapPanel';

export default function Knowledge() {
  const entries = useMemo(allEntries, []);
  const cats = useMemo(() => [...new Set(entries.map((e) => e.category))].sort(), [entries]);
  const [cat, setCat] = useState('');
  const shown = cat ? entries.filter((e) => e.category === cat) : entries;
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Pengetahuan</h1>
      <p className="text-sm">Setiap entri mencantumkan sumbernya. Lihat <Link className="underline" to="/sumber">daftar semua sumber dan tingkat bacanya</Link>.</p>
      <GapPanel gaps={allGaps()} />
      <label className="block text-sm">
        Kategori{' '}
        <select className="ml-1 rounded border border-leaf-600 bg-white px-2 py-1" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Semua ({entries.length})</option>
          {cats.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <div className="space-y-3">{shown.map((e) => <EntryCard key={e.id} entry={e} />)}</div>
    </div>
  );
}
