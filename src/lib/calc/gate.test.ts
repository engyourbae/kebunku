import { describe, expect, it } from 'vitest';
import { limeAdvice, organicBase, parseRange, requestOtherProduct, ureaTopDress, type FertContext } from './gate';
import { allEntries, getEntry } from '../kb/loader';
import { effectiveReadLevel, isWeakBasis } from '../kb/readLevel';

const ok: FertContext = { commodity: 'bayam', setting: 'lahan-terbuka', altitudeM: 200, confirmed: true };
const lab = { value: 6.0, instrument: 'lab' as const };

describe('knowledge base loader', () => {
  it('memuat 48 entri unik dan semua field wajib lolos validasi', () => {
    expect(allEntries()).toHaveLength(48);
  });
  it('readLevel gabungan dihitung dari komponen terlemah; kosong = tidak tercatat', () => {
    expect(effectiveReadLevel('snippet+dokumen-penuh').level).toBe('snippet');
    expect(effectiveReadLevel('dokumen-penuh+snippet').level).toBe('snippet');
    expect(effectiveReadLevel('dokumen-penuh').level).toBe('dokumen-penuh');
    expect(effectiveReadLevel(undefined).level).toBe('tidak-tercatat');
  });
  it('entri snippet dan tanpa readLevel dianggap dasar lemah', () => {
    expect(isWeakBasis(getEntry('KB-SOIL-002'))).toBe(true);
    expect(isWeakBasis(getEntry('KB-FERT-001'))).toBe(true);
  });
});

describe('gerbang kalkulator', () => {
  it('parseRange koma desimal dan rentang', () => {
    expect(parseRange('0,75-1,23')).toEqual({ min: 0.75, max: 1.23 });
    expect(parseRange('2-4 (juga 15 t/ha tertulis)')).toEqual({ min: 2, max: 4 });
  });
  it('urea bayam 150 kg/ha = 15 g/m2, 10 m2 = 150 g', () => {
    const r = ureaTopDress(ok, 10);
    expect(r.status).toBe('ok');
    if (r.status === 'ok') { expect(r.perM2).toEqual({ min: 15, max: 15 }); expect(r.totalForArea).toEqual({ min: 150, max: 150 }); }
  });
  it.each([
    ['belum konfirmasi', { ...ok, confirmed: false }],
    ['pot', { ...ok, setting: 'pot' as const }],
    ['raised bed', { ...ok, setting: 'raised-bed' as const }],
    ['ketinggian 600', { ...ok, altitudeM: 600 }],
    ['ketinggian kosong', { ...ok, altitudeM: null }],
    ['komoditas kosong', { ...ok, commodity: '' as const }],
  ])('urea/pukan terblokir: %s', (_n, ctx) => {
    expect(ureaTopDress(ctx, 5).status).toBe('blocked');
    expect(organicBase(ctx, 5).status).toBe('blocked');
  });
  it('kangkung air (satuan N) dan kangkung darat urea: informasi belum cukup', () => {
    expect(ureaTopDress({ ...ok, commodity: 'kangkung_air' }, 5).status).toBe('insufficient');
    expect(ureaTopDress({ ...ok, commodity: 'kangkung_darat' }, 5).status).toBe('insufficient');
  });
  it('butir KB-FERT-105 diblokir; SP-36/KCl/ZA/sulfur: informasi belum cukup', () => {
    for (const n of ['NPK Mutiara', 'garam dapur', 'TSP', 'fungisida benih', 'pupuk cair']) expect(requestOtherProduct(n).status).toBe('blocked');
    for (const n of ['SP-36', 'KCl', 'ZA', 'sulfur']) expect(requestOtherProduct(n).status).toBe('insufficient');
  });
  it.each(['pH-stick', 'lakmus', 'elektroda', 'pH-truog', 'tidak-tahu'] as const)('pH %s tidak memicu kapur', (instrument) => {
    expect(limeAdvice({ ...ok, commodity: 'bawang_daun' }, { value: 5.0, instrument }, 10).status).toBe('blocked');
  });
  it('kapur bawang daun pH lab 6,0: 1-2 t/ha = 100-200 g/m2; pH 6,8 tidak memicu', () => {
    const r = limeAdvice({ ...ok, commodity: 'bawang_daun' }, lab, 10);
    expect(r.status).toBe('ok');
    if (r.status === 'ok') expect(r.totalForArea).toEqual({ min: 1000, max: 2000 });
    expect(limeAdvice({ ...ok, commodity: 'bawang_daun' }, { value: 6.8, instrument: 'lab' }, 10).status).toBe('no-trigger');
  });
  it('caisin/selada/pakchoi hanya rentang tanpa total otomatis; bayam tanpa data kapur', () => {
    for (const c of ['caisin_sawi', 'selada', 'pakchoi'] as const) {
      const r = limeAdvice({ ...ok, commodity: c }, lab, 10);
      expect(r.status).toBe('range-only');
      expect('totalForArea' in r).toBe(false);
    }
    expect(limeAdvice(ok, lab, 10).status).toBe('blocked');
  });
});
