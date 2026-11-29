import { describe, expect, it } from 'vitest';
import { ACCOUNT_STATUSES } from '../auth/status';
import { actionsFor, canApply, getAction } from './actions';

describe('transisi status admin', () => {
  it('pending: setujui atau tolak, tidak bisa suspend/aktifkan', () => {
    expect(actionsFor('pending').map((a) => a.action)).toEqual(['approve', 'reject']);
    expect(canApply('pending', 'suspend')).toBe(false);
    expect(canApply('pending', 'reactivate')).toBe(false);
  });
  it('approved hanya bisa ditangguhkan', () => {
    expect(actionsFor('approved').map((a) => a.action)).toEqual(['suspend']);
  });
  it('suspended hanya bisa diaktifkan kembali ke approved', () => {
    expect(actionsFor('suspended').map((a) => a.action)).toEqual(['reactivate']);
    expect(getAction('reactivate').toStatus).toBe('approved');
  });
  it('status tidak valid (null) tidak punya aksi', () => {
    expect(actionsFor(null)).toEqual([]);
    expect(canApply(null, 'approve')).toBe(false);
  });
  it('setiap aksi menuju status yang valid dan pesan konfirmasi memuat username', () => {
    for (const s of ACCOUNT_STATUSES) {
      for (const a of actionsFor(s)) {
        expect(ACCOUNT_STATUSES).toContain(a.toStatus);
        expect(a.confirm('budi')).toContain('"budi"');
      }
    }
  });
});
