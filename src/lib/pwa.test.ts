import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pwaStore, watchConnectivity } from './pwa';

describe('pwaStore', () => {
  beforeEach(() => pwaStore.reset());

  it('memberi tahu pelanggan hanya saat nilai berubah', () => {
    const fn = vi.fn();
    pwaStore.subscribe(fn);
    pwaStore.setNeedRefresh(true);
    pwaStore.setNeedRefresh(true);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(pwaStore.getSnapshot().needRefresh).toBe(true);
  });

  it('snapshot berubah referensi hanya saat ada perubahan', () => {
    const a = pwaStore.getSnapshot();
    pwaStore.setOfflineReady(false);
    expect(pwaStore.getSnapshot()).toBe(a);
    pwaStore.setOfflineReady(true);
    expect(pwaStore.getSnapshot()).not.toBe(a);
  });

  it('applyUpdate false tanpa updater, memanggil updater(true) bila ada', async () => {
    expect(await pwaStore.applyUpdate()).toBe(false);
    const up = vi.fn().mockResolvedValue(undefined);
    pwaStore.setUpdater(up);
    expect(await pwaStore.applyUpdate()).toBe(true);
    expect(up).toHaveBeenCalledWith(true);
  });

  it('watchConnectivity mengikuti event online/offline dan bisa dilepas', () => {
    const target = new EventTarget();
    let online = true;
    const stop = watchConnectivity(target, () => online);
    expect(pwaStore.getSnapshot().online).toBe(true);
    online = false;
    target.dispatchEvent(new Event('offline'));
    expect(pwaStore.getSnapshot().online).toBe(false);
    online = true;
    target.dispatchEvent(new Event('online'));
    expect(pwaStore.getSnapshot().online).toBe(true);
    stop();
    online = false;
    target.dispatchEvent(new Event('offline'));
    expect(pwaStore.getSnapshot().online).toBe(true);
  });
});
