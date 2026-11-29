import { describe, expect, it } from 'vitest';
import { normalizeAdminHash } from './route';

describe('normalizeAdminHash', () => {
  it('#admin dipetakan ke #/admin', () => {
    expect(normalizeAdminHash('#admin')).toBe('#/admin');
    expect(normalizeAdminHash('#admin/')).toBe('#/admin');
  });
  it('hash lain tidak diubah', () => {
    for (const h of ['', '#/', '#/admin', '#/pengetahuan', '#administrator']) expect(normalizeAdminHash(h)).toBeNull();
  });
});
