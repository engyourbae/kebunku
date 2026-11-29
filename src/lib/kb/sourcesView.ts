import type { KbEntry, ReadRank, Source } from './types';
import { effectiveReadLevel } from './readLevel';

export interface SourceRow {
  source: Source;
  level: ReadRank;
  /** ID entri pengetahuan yang mengutip sumber ini. */
  usedBy: string[];
}

export const LEVELS: ReadRank[] = ['dokumen-penuh', 'dokumen-sebagian', 'snippet', 'tidak-tercatat'];

export function buildRows(sources: Source[], entries: Pick<KbEntry, 'id' | 'sourceIds'>[]): SourceRow[] {
  const used = new Map<string, string[]>();
  for (const e of entries) {
    for (const sid of e.sourceIds) used.set(sid, [...(used.get(sid) ?? []), e.id]);
  }
  return sources
    .map((source) => ({ source, level: effectiveReadLevel(source.readLevel).level, usedBy: (used.get(source.id) ?? []).sort() }))
    .sort((a, b) => a.source.id.localeCompare(b.source.id));
}

export function countByLevel(rows: SourceRow[]): Record<ReadRank, number> {
  const out: Record<ReadRank, number> = { 'dokumen-penuh': 0, 'dokumen-sebagian': 0, snippet: 0, 'tidak-tercatat': 0 };
  for (const r of rows) out[r.level] += 1;
  return out;
}

export function filterRows(rows: SourceRow[], level: ReadRank | '', term: string): SourceRow[] {
  const t = term.trim().toLowerCase();
  return rows.filter((r) => {
    if (level && r.level !== level) return false;
    if (!t) return true;
    const s = r.source;
    return [s.id, s.title, s.institution ?? ''].some((x) => x.toLowerCase().includes(t));
  });
}

/** Hanya http(s) yang dijadikan tautan; selain itu null (mis. javascript:). */
export function safeHttpUrl(u: string | undefined): string | null {
  if (!u) return null;
  try {
    const p = new URL(u);
    return p.protocol === 'https:' || p.protocol === 'http:' ? p.toString() : null;
  } catch {
    return null;
  }
}
