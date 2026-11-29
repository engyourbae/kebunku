import type { KbEntry } from '../lib/kb/types';
import { READ_LABEL, effectiveReadLevel, isWeakBasis } from '../lib/kb/readLevel';

const chip = 'inline-block rounded px-2 py-0.5 text-xs border';

export default function EvidenceBadges({ entry }: { entry: KbEntry }) {
  const read = effectiveReadLevel(entry.readLevel);
  const weak = isWeakBasis(entry);
  return (
    <div className="space-y-1">
      <ul className="flex flex-wrap gap-1.5">
        <li className={`${chip} border-leaf-600 text-leaf-800`}>Jenis bukti: {entry.evidenceType}</li>
        <li className={`${chip} border-leaf-600 text-leaf-800`}>Keyakinan: {entry.confidence}</li>
        <li className={`${chip} ${read.level === 'dokumen-penuh' ? 'border-leaf-600 text-leaf-800' : 'border-warn-700 bg-warn-100 text-warn-700'}`}
            title={read.raw ? `Nilai data: ${read.raw}` : 'Entri tidak mencatat readLevel'}>
          Tingkat baca: {READ_LABEL[read.level]}
        </li>
      </ul>
      {read.raw && read.raw !== read.level && (
        <p className="text-xs text-soil-600">Tercatat di data: {read.raw}. Yang dihitung: komponen terlemah.</p>
      )}
      {weak && (
        <p className="rounded bg-warn-100 px-2 py-1 text-xs text-warn-700">
          Dasar lemah: bukan fakta kuat. Jangan dipakai sebagai satu-satunya dasar keputusan.
        </p>
      )}
    </div>
  );
}
