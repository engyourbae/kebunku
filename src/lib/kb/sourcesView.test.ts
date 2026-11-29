import { describe, expect, it } from 'vitest';
import type { Source } from './types';
import { buildRows, countByLevel, filterRows, safeHttpUrl } from './sourcesView';

const S: Source[] = [
  { id: 'S2', title: 'Panduan Bawang Daun', institution: 'BRMP', readLevel: 'dokumen-penuh' },
  { id: 'S1', title: 'Kompos SNI', institution: 'BSN', readLevel: 'snippet+dokumen-penuh' },
  { id: 'S3', title: 'Tanpa catatan' },
];
const E = [
  { id: 'KB-B', sourceIds: ['S1', 'S2'] },
  { id: 'KB-A', sourceIds: ['S1'] },
];

describe('tampilan sumber', () => {
  const rows = buildRows(S, E);
  it('urut per ID dan menghitung pemakaian entri', () => {
    expect(rows.map((r) => r.source.id)).toEqual(['S1', 'S2', 'S3']);
    expect(rows[0].usedBy).toEqual(['KB-A', 'KB-B']);
    expect(rows[2].usedBy).toEqual([]);
  });
  it('tingkat gabungan dihitung dari komponen terlemah; tanpa catatan = tidak-tercatat', () => {
    expect(rows[0].level).toBe('snippet');
    expect(rows[1].level).toBe('dokumen-penuh');
    expect(rows[2].level).toBe('tidak-tercatat');
  });
  it('jumlah per tingkat total sama dengan jumlah sumber', () => {
    const c = countByLevel(rows);
    expect(c).toEqual({ 'dokumen-penuh': 1, 'dokumen-sebagian': 0, snippet: 1, 'tidak-tercatat': 1 });
  });
  it('filter tingkat dan kata kunci (id/judul/institusi)', () => {
    expect(filterRows(rows, 'snippet', '').map((r) => r.source.id)).toEqual(['S1']);
    expect(filterRows(rows, '', 'brmp').map((r) => r.source.id)).toEqual(['S2']);
    expect(filterRows(rows, 'snippet', 'brmp')).toEqual([]);
  });
  it('hanya tautan http(s) yang lolos', () => {
    expect(safeHttpUrl('https://example.org/a')).toBe('https://example.org/a');
    expect(safeHttpUrl('javascript:alert(1)')).toBeNull();
    expect(safeHttpUrl('bukan url')).toBeNull();
    expect(safeHttpUrl(undefined)).toBeNull();
  });
});
