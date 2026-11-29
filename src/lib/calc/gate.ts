import { getEntry } from '../kb/loader';

export const S31_COMMODITIES = [
  'bayam', 'caisin_sawi', 'selada', 'pakchoi', 'bawang_daun', 'seledri', 'kangkung_air', 'kangkung_darat',
] as const;
export type Commodity = (typeof S31_COMMODITIES)[number];
export type Setting = 'lahan-terbuka' | 'pot' | 'raised-bed' | 'tidak-tahu';
export type PhInstrument = 'lab' | 'elektroda' | 'pH-truog' | 'pH-stick' | 'lakmus' | 'tidak-tahu';

export interface FertContext {
  commodity: Commodity | '';
  setting: Setting;
  altitudeM: number | null;
  /** Pengguna harus menegaskan: bedengan lahan terbuka, <500 mdpl, komoditas tercantum, bukan pot. */
  confirmed: boolean;
}

export type DoseResult =
  | { status: 'ok'; entryId: string; label: string; perM2: Range; totalForArea?: Range; unit: string; notes: string[] }
  | { status: 'range-only'; entryId: string; label: string; perM2: Range; unit: string; notes: string[] }
  | { status: 'no-trigger'; entryId: string; message: string }
  | { status: 'blocked'; entryId: string; reasons: string[] }
  | { status: 'insufficient'; entryId?: string; message: string };

export interface Range { min: number; max: number }

export const REFERENCE_LABEL = 'Acuan juknis BPTP Riau 2014 (lahan terbuka dataran rendah), bukan rekomendasi uji tanah.';

/** Parse "0,75-1,23", "2-4 (juga ...)", "4", 150 -> Range. */
export function parseRange(v: unknown): Range | null {
  if (typeof v === 'number' && Number.isFinite(v)) return { min: v, max: v };
  if (typeof v !== 'string') return null;
  const m = v.match(/^\s*(\d+(?:[.,]\d+)?)\s*(?:-\s*(\d+(?:[.,]\d+)?))?/);
  if (!m) return null;
  const a = parseFloat(m[1].replace(',', '.'));
  const b = m[2] ? parseFloat(m[2].replace(',', '.')) : a;
  return { min: Math.min(a, b), max: Math.max(a, b) };
}

const scale = (r: Range, k: number): Range => ({ min: r.min * k, max: r.max * k });

/** Syarat konteks dasar untuk SEMUA angka dosis S31. Mengembalikan daftar alasan blokir (kosong = lolos). */
export function contextBlockers(ctx: FertContext): string[] {
  const r: string[] = [];
  if (!ctx.confirmed) r.push('Konteks belum dikonfirmasi pengguna.');
  if (ctx.setting === 'pot' || ctx.setting === 'raised-bed') r.push('Dosis juknis S31 hanya untuk lahan terbuka, bukan pot/raised bed: informasi belum cukup untuk pot.');
  else if (ctx.setting !== 'lahan-terbuka') r.push('Jenis lahan belum diketahui: informasi belum cukup.');
  if (ctx.altitudeM === null || Number.isNaN(ctx.altitudeM)) r.push('Ketinggian lokasi belum diisi: informasi belum cukup.');
  else if (ctx.altitudeM < 0 || ctx.altitudeM >= 500) r.push('Dosis juknis S31 hanya untuk dataran rendah <500 mdpl.');
  if (!ctx.commodity || !S31_COMMODITIES.includes(ctx.commodity)) r.push('Komoditas tidak tercantum di juknis S31.');
  return r;
}

const blocked = (entryId: string, reasons: string[]): DoseResult => ({ status: 'blocked', entryId, reasons });
const toArea = (r: Range, areaM2: number | null): Range | undefined =>
  areaM2 !== null && areaM2 > 0 ? scale(r, areaM2) : undefined;

/** KB-FERT-102: urea susulan. kg/ha / 10 = g/m². */
export function ureaTopDress(ctx: FertContext, areaM2: number | null): DoseResult {
  const id = 'KB-FERT-102';
  const why = contextBlockers(ctx);
  if (why.length) return blocked(id, why);
  if (ctx.commodity === 'kangkung_air') return { status: 'insufficient', entryId: id, message: 'Sumber memberi dosis kangkung air dalam kg N/ha; konversi ke urea butuh kadar N produk: informasi belum cukup.' };
  if (ctx.commodity === 'kangkung_darat') return { status: 'insufficient', entryId: id, message: 'Tidak ada dosis tegas untuk kangkung darat di sumber: informasi belum cukup.' };
  const values = getEntry(id).values as { urea_kg_ha: Record<string, number>; timing: Record<string, string> };
  const kgHa = parseRange(values.urea_kg_ha[ctx.commodity]);
  if (!kgHa) return { status: 'insufficient', entryId: id, message: 'Tidak ada nilai untuk komoditas ini: informasi belum cukup.' };
  const perM2 = scale(kgHa, 0.1);
  return {
    status: 'ok', entryId: id, label: 'Urea susulan', unit: 'g', perM2, totalForArea: toArea(perM2, areaM2),
    notes: [REFERENCE_LABEL, `Waktu menurut sumber: ${values.timing[ctx.commodity] ?? 'tidak disebut'}.`, 'Ditabur dalam larikan; hindari butir mengenai daun (KB-NUT-104).'],
  };
}

/** KB-FERT-103: pupuk organik dasar (kg/m²). */
export function organicBase(ctx: FertContext, areaM2: number | null): DoseResult {
  const id = 'KB-FERT-103';
  const why = contextBlockers(ctx);
  if (why.length) return blocked(id, why);
  const values = getEntry(id).values as { kg_m2: Record<string, string> };
  const raw = values.kg_m2[ctx.commodity];
  const perM2 = parseRange(raw);
  if (raw === undefined || !perM2) return { status: 'insufficient', entryId: id, message: 'Sumber tidak memberi dosis pupuk organik untuk komoditas ini: informasi belum cukup.' };
  const notes = [REFERENCE_LABEL, 'Bahan harus terfermentasi/matang; basis berat segar/kering tidak ditentukan sumber.', 'Angka antar komoditas tidak konsisten (1 vs 2-4 kg/m²); pakai sebagai rentang kasar.'];
  if (/15 t\/ha/.test(raw)) notes.push('Sumber juga menulis 15 t/ha (≈1,5 kg/m²) untuk seledri: bertentangan dengan 2-4 kg/m².');
  return { status: 'ok', entryId: id, label: 'Pupuk organik dasar', unit: 'kg', perM2, totalForArea: toArea(perM2, areaM2), notes };
}

export interface PhReading { value: number | null; instrument: PhInstrument }

/** KB-FERT-104 + KB-SOIL-005: kapur hanya dengan pH lab; strip/lakmus/dll tidak memicu. 1 t/ha = 100 g/m². */
export function limeAdvice(ctx: FertContext, ph: PhReading, areaM2: number | null): DoseResult {
  const id = 'KB-FERT-104';
  const why = contextBlockers(ctx);
  if (ctx.commodity === 'bayam' || ctx.commodity === 'kangkung_air' || ctx.commodity === 'kangkung_darat') {
    why.push('Juknis S31 tidak memberi dosis kapur untuk komoditas ini: informasi belum cukup.');
  }
  if (ph.instrument !== 'lab') why.push('pH dari alat selain uji laboratorium (strip/lakmus/stick/elektroda/Truog, ketelitian ±0,5-1,0) tidak dipakai memicu kapur (KB-SOIL-005). Ukur ulang atau uji lab.');
  if (ph.value === null || Number.isNaN(ph.value)) why.push('pH belum diisi: informasi belum cukup.');
  else if (ph.value < 0 || ph.value > 14) why.push('Nilai pH di luar 0-14.');
  if (why.length) return blocked(id, why);

  const t = (getEntry(id).values as { t_ha: Record<string, string>; pemicu_pH: Record<string, string | null> });
  const key = ctx.commodity === 'caisin_sawi' ? 'caisin' : ctx.commodity;
  const tha = parseRange(t.t_ha[key]);
  if (!tha) return { status: 'insufficient', entryId: id, message: 'Tidak ada nilai kapur: informasi belum cukup.' };
  const perM2 = scale(tha, 100);
  const base = [REFERENCE_LABEL, 'Sulfur: informasi belum cukup.'];

  if (ctx.commodity === 'bawang_daun' || ctx.commodity === 'seledri') {
    if ((ph.value as number) >= 6.5) return { status: 'no-trigger', entryId: id, message: 'pH lab ≥ 6,5: tidak memenuhi pemicu sumber (<6,5).' };
    return { status: 'ok', entryId: id, label: 'Kapur/dolomit', unit: 'g', perM2, totalForArea: toArea(perM2, areaM2), notes: base };
  }
  const why2 = ctx.commodity === 'caisin_sawi'
    ? 'Pemicu caisin (pH 5,9-6) ambigu terhadap pH optimum sumber (6-6,5): hanya rentang, tanpa angka otomatis.'
    : 'Sumber tidak menulis ambang pH untuk komoditas ini (ambang belum cukup): hanya rentang, tanpa angka otomatis.';
  return { status: 'range-only', entryId: id, label: 'Kapur/dolomit (rentang acuan)', unit: 'g', perM2, notes: [...base, why2] };
}

/** KB-FERT-105: butir yang DIBLOKIR. */
const BLOCKED_PRODUCTS: { re: RegExp; item: string }[] = [
  { re: /mutiara/i, item: '(a) NPK Mutiara: angka sumber tertulis salah (50 kg/ha ≠ 0,5 g/m²)' },
  { re: /garam/i, item: '(b) Garam dapur: tanpa dosis dan bertentangan dengan peringatan salinitas' },
  { re: /\btsp\b/i, item: '(c) Paket urea+TSP+KCl kangkung: konteks sumber ambigu' },
  { re: /fungisida/i, item: '(d) Fungisida benih bermerek: ikuti label produk terdaftar' },
  { re: /pupuk\s*cair|\bpoc\b/i, item: '(e) Pupuk cair 3 L/ha: jenis produk tidak jelas' },
];
const NO_DATA_PRODUCTS = /sp-?36|\bkcl\b|\bza\b|belerang|sulfur|sulphur|mikro|npk/i;

export function requestOtherProduct(name: string): DoseResult {
  const hit = BLOCKED_PRODUCTS.find((b) => b.re.test(name));
  if (hit) return blocked('KB-FERT-105', [`Diblokir: ${hit.item}.`]);
  if (NO_DATA_PRODUCTS.test(name)) return { status: 'insufficient', entryId: 'KB-FERT-105', message: 'Tidak ada dosis bersumber untuk produk ini (butir f): informasi belum cukup.' };
  return { status: 'insufficient', message: 'Produk ini tidak ada di basis pengetahuan: informasi belum cukup.' };
}
