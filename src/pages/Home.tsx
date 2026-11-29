import { Link } from 'react-router-dom';
import { allEntries, allGaps } from '../lib/kb/loader';
import { effectiveReadLevel } from '../lib/kb/readLevel';

export default function Home() {
  const entries = allEntries();
  const full = entries.filter((e) => effectiveReadLevel(e.readLevel).level === 'dokumen-penuh').length;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-leaf-800">Kebunku</h1>
      <p>Panduan kebun sayuran daun yang menunjukkan dari mana tiap angka berasal dan seberapa kuat dasarnya.</p>
      <p className="text-sm">
        Basis pengetahuan saat ini: {entries.length} entri, hanya {full} yang bertumpu pada dokumen yang dibaca penuh; {allGaps().length} celah dicatat.
        Tahap ini masih kerangka: belum ada akun, catatan kebun, atau sinkronisasi.
      </p>
      <div className="flex gap-2">
        <Link className="rounded-md bg-leaf-600 px-4 py-2 text-white" to="/pengetahuan">Lihat pengetahuan</Link>
        <Link className="rounded-md border border-leaf-600 px-4 py-2 text-leaf-800" to="/kalkulator">Kalkulator</Link>
      </div>
    </div>
  );
}
