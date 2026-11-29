import type { KbEntry, ReadRank } from './types';

const RANK: Record<ReadRank, number> = {
  'tidak-tercatat': 0,
  snippet: 1,
  'dokumen-sebagian': 2,
  'dokumen-penuh': 3,
};

export interface EffectiveRead {
  /** Tingkat terlemah dari semua komponen (konservatif). */
  level: ReadRank;
  /** Nilai mentah dari data; null bila entri tidak mencatatnya. */
  raw: string | null;
}

/** 'snippet+dokumen-penuh' dihitung sebagai 'snippet': komponen terlemah menentukan. */
export function effectiveReadLevel(raw: string | undefined | null): EffectiveRead {
  if (!raw) return { level: 'tidak-tercatat', raw: null };
  let min: ReadRank = 'dokumen-penuh';
  for (const part of raw.split('+').map((p) => p.trim())) {
    const known = (Object.keys(RANK) as ReadRank[]).find((k) => k === part);
    const r: ReadRank = known ?? 'tidak-tercatat';
    if (RANK[r] < RANK[min]) min = r;
  }
  return { level: min, raw };
}

/** Dasar lemah = jangan ditampilkan sebagai fakta kuat. */
export function isWeakBasis(e: Pick<KbEntry, 'readLevel' | 'confidence' | 'evidenceType'>): boolean {
  return (
    effectiveReadLevel(e.readLevel).level !== 'dokumen-penuh' ||
    e.confidence === 'rendah' ||
    e.evidenceType === 'estimasi'
  );
}

export const READ_LABEL: Record<ReadRank, string> = {
  'tidak-tercatat': 'tingkat baca tidak tercatat',
  snippet: 'hanya snippet/abstrak',
  'dokumen-sebagian': 'dokumen dibaca sebagian',
  'dokumen-penuh': 'dokumen dibaca penuh',
};
