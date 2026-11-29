import type { Gap, KbEntry, Source } from './types';
import sourcesFile from '../../data/sources/sources.json';
import gapsFile from '../../data/knowledge-base/gaps.json';

const EVIDENCE = ['sumber', 'estimasi'];
const CONFIDENCE = ['rendah', 'sedang', 'tinggi'];
const REQUIRED_STR = [
  'id', 'category', 'title', 'content', 'recommendation',
  'evidenceType', 'confidence', 'validationStatus', 'verifiedAt', 'limitations', 'applicability',
] as const;

export function validateEntry(raw: unknown, file: string): KbEntry {
  const e = raw as Record<string, unknown>;
  const where = `${file}:${String(e?.id ?? '?')}`;
  if (!e || typeof e !== 'object') throw new Error(`Entri bukan objek di ${file}`);
  for (const k of REQUIRED_STR) {
    if (typeof e[k] !== 'string' || !(e[k] as string).length) throw new Error(`Field '${k}' hilang/kosong di ${where}`);
  }
  if (!EVIDENCE.includes(e.evidenceType as string)) throw new Error(`evidenceType tidak valid di ${where}`);
  if (!CONFIDENCE.includes(e.confidence as string)) throw new Error(`confidence tidak valid di ${where}`);
  if (!Array.isArray(e.plants) || !Array.isArray(e.sourceIds)) throw new Error(`plants/sourceIds harus array di ${where}`);
  if (e.readLevel !== undefined && typeof e.readLevel !== 'string') throw new Error(`readLevel tidak valid di ${where}`);
  if (e.values !== undefined && (typeof e.values !== 'object' || e.values === null)) throw new Error(`values tidak valid di ${where}`);
  return e as unknown as KbEntry;
}

const files = import.meta.glob('../../data/knowledge-base/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;

const sources = new Map<string, Source>();
for (const s of (sourcesFile as { sources: Source[] }).sources) {
  if (sources.has(s.id)) throw new Error(`Sumber ganda: ${s.id}`);
  sources.set(s.id, s);
}

const entries = new Map<string, KbEntry>();
for (const [path, data] of Object.entries(files)) {
  if (path.endsWith('/gaps.json')) continue;
  const list = (data as { entries?: unknown[] }).entries;
  if (!Array.isArray(list)) throw new Error(`'entries' tidak ada di ${path}`);
  for (const raw of list) {
    const e = validateEntry(raw, path);
    if (entries.has(e.id)) throw new Error(`ID entri ganda: ${e.id} (dedupe dulu, jangan timpa diam-diam)`);
    for (const sid of e.sourceIds) {
      if (!sources.has(sid)) throw new Error(`sourceId '${sid}' di ${e.id} tidak ada di sources.json`);
    }
    entries.set(e.id, e);
  }
}

export const allEntries = (): KbEntry[] => [...entries.values()].sort((a, b) => a.id.localeCompare(b.id));
export const getEntry = (id: string): KbEntry => {
  const e = entries.get(id);
  if (!e) throw new Error(`Entri ${id} tidak ditemukan`);
  return e;
};
export const getSource = (id: string): Source | undefined => sources.get(id);
export const allGaps = (): Gap[] => (gapsFile as { gaps: Gap[] }).gaps;
