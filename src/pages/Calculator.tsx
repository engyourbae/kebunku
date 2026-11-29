import { useState } from 'react';
import {
  S31_COMMODITIES, limeAdvice, organicBase, requestOtherProduct, ureaTopDress,
  type Commodity, type DoseResult, type FertContext, type PhInstrument, type Setting,
} from '../lib/calc/gate';
import { getEntry } from '../lib/kb/loader';
import EvidenceBadges from '../components/EvidenceBadges';

const fmt = (n: number) => (Math.round(n * 100) / 100).toLocaleString('id-ID');
const range = (r: { min: number; max: number }, u: string) => (r.min === r.max ? `${fmt(r.min)} ${u}` : `${fmt(r.min)}-${fmt(r.max)} ${u}`);

function Result({ title, r }: { title: string; r: DoseResult }) {
  const entry = r.entryId ? getEntry(r.entryId) : null;
  return (
    <section className="rounded-lg border border-leaf-100 bg-white p-4" aria-label={title}>
      <h3 className="font-semibold">{title}</h3>
      {r.status === 'blocked' && (
        <div className="mt-1 rounded bg-stop-100 p-2 text-sm text-stop-700">
          <p className="font-medium">Tidak ditampilkan:</p>
          <ul className="list-disc pl-5">{r.reasons.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      )}
      {r.status === 'insufficient' && <p className="mt-1 rounded bg-warn-100 p-2 text-sm text-warn-700">Informasi belum cukup. {r.message}</p>}
      {r.status === 'no-trigger' && <p className="mt-1 text-sm">{r.message}</p>}
      {(r.status === 'ok' || r.status === 'range-only') && (
        <div className="mt-1 text-sm">
          <p>{r.label}: {range(r.perM2, r.unit === 'g' ? 'g/m²' : 'kg/m²')}</p>
          {r.status === 'ok' && r.totalForArea && <p>Untuk luas bedengan Anda: {range(r.totalForArea, r.unit)}</p>}
          <ul className="mt-1 list-disc pl-5 text-soil-600">{r.notes.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      )}
      {entry && <div className="mt-2"><p className="mb-1 text-xs text-soil-600">{entry.id}</p><EvidenceBadges entry={entry} /></div>}
    </section>
  );
}

export default function Calculator() {
  const [commodity, setCommodity] = useState<Commodity | ''>('');
  const [setting, setSetting] = useState<Setting>('tidak-tahu');
  const [alt, setAlt] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [area, setArea] = useState('');
  const [phVal, setPhVal] = useState('');
  const [phTool, setPhTool] = useState<PhInstrument>('tidak-tahu');
  const [other, setOther] = useState('');

  const num = (s: string) => (s.trim() === '' ? null : Number(s.replace(',', '.')));
  const ctx: FertContext = { commodity, setting, altitudeM: num(alt), confirmed };
  const areaM2 = num(area);
  const field = 'mt-1 w-full rounded border border-leaf-600 bg-white px-2 py-1';

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Kalkulator pupuk dan kapur</h1>
      <p className="text-sm">Hanya acuan juknis S31 untuk sayuran daun di bedengan lahan terbuka dataran rendah. Bukan untuk pot, bukan rekomendasi uji tanah.</p>
      <form className="grid gap-3 rounded-lg border border-leaf-100 bg-white p-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        <label className="text-sm">Komoditas
          <select className={field} value={commodity} onChange={(e) => setCommodity(e.target.value as Commodity | '')}>
            <option value="">Pilih…</option>
            {S31_COMMODITIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
          </select>
        </label>
        <label className="text-sm">Tempat tanam
          <select className={field} value={setting} onChange={(e) => setSetting(e.target.value as Setting)}>
            <option value="tidak-tahu">Belum dipilih</option>
            <option value="lahan-terbuka">Bedengan lahan terbuka</option>
            <option value="pot">Pot</option>
            <option value="raised-bed">Raised bed</option>
          </select>
        </label>
        <label className="text-sm">Ketinggian lokasi (mdpl)
          <input className={field} inputMode="numeric" value={alt} onChange={(e) => setAlt(e.target.value)} />
        </label>
        <label className="text-sm">Luas bedengan (m²)
          <input className={field} inputMode="decimal" value={area} onChange={(e) => setArea(e.target.value)} />
        </label>
        <label className="text-sm">pH terukur
          <input className={field} inputMode="decimal" value={phVal} onChange={(e) => setPhVal(e.target.value)} />
        </label>
        <label className="text-sm">Alat ukur pH
          <select className={field} value={phTool} onChange={(e) => setPhTool(e.target.value as PhInstrument)}>
            <option value="tidak-tahu">Belum dipilih</option>
            <option value="lab">Uji laboratorium</option>
            <option value="elektroda">Elektroda</option>
            <option value="pH-truog">pH Truog</option>
            <option value="pH-stick">pH stick/strip</option>
            <option value="lakmus">Lakmus</option>
          </select>
        </label>
        <label className="flex items-start gap-2 text-sm sm:col-span-2">
          <input type="checkbox" className="mt-1" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
          Saya konfirmasi: ini bedengan lahan terbuka, di bawah 500 mdpl, komoditasnya tercantum di atas, dan bukan pot.
        </label>
      </form>

      <Result title="Urea susulan" r={ureaTopDress(ctx, areaM2)} />
      <Result title="Pupuk organik dasar" r={organicBase(ctx, areaM2)} />
      <Result title="Kapur/dolomit" r={limeAdvice(ctx, { value: num(phVal), instrument: phTool }, areaM2)} />

      <section className="rounded-lg border border-leaf-100 bg-white p-4">
        <h3 className="font-semibold">Produk lain</h3>
        <label className="text-sm">Nama produk (mis. SP-36, sulfur, NPK Mutiara)
          <input className={field} value={other} onChange={(e) => setOther(e.target.value)} />
        </label>
        {other.trim() && <div className="mt-2"><Result title={other} r={requestOtherProduct(other)} /></div>}
      </section>
    </div>
  );
}
