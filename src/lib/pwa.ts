/** Status PWA (update tersedia, siap offline, online/offline). Tanpa dependensi virtual:pwa-register agar bisa dites di Node. */
export interface PwaState {
  needRefresh: boolean;
  offlineReady: boolean;
  online: boolean;
}

type Listener = () => void;

let state: PwaState = { needRefresh: false, offlineReady: false, online: true };
const listeners = new Set<Listener>();
let updater: ((reload?: boolean) => Promise<void>) | null = null;

function set(patch: Partial<PwaState>): void {
  const next = { ...state, ...patch };
  if (next.needRefresh === state.needRefresh && next.offlineReady === state.offlineReady && next.online === state.online) return;
  state = next;
  for (const l of listeners) l();
}

export const pwaStore = {
  subscribe(l: Listener): () => void {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  getSnapshot(): PwaState {
    return state;
  },
  setNeedRefresh(v: boolean): void {
    set({ needRefresh: v });
  },
  setOfflineReady(v: boolean): void {
    set({ offlineReady: v });
  },
  setOnline(v: boolean): void {
    set({ online: v });
  },
  setUpdater(fn: (reload?: boolean) => Promise<void>): void {
    updater = fn;
  },
  /** Aktifkan service worker baru dan muat ulang. Mengembalikan false bila belum ada pembaruan terdaftar. */
  async applyUpdate(): Promise<boolean> {
    if (!updater) return false;
    await updater(true);
    return true;
  },
  /** Hanya untuk tes. */
  reset(): void {
    state = { needRefresh: false, offlineReady: false, online: true };
    updater = null;
    listeners.clear();
  },
};

/** Pantau status jaringan. navigator.onLine hanya petunjuk: true tidak menjamin server dapat dijangkau. */
export function watchConnectivity(target: EventTarget, isOnline: () => boolean): () => void {
  const sync = () => pwaStore.setOnline(isOnline());
  target.addEventListener('online', sync);
  target.addEventListener('offline', sync);
  sync();
  return () => {
    target.removeEventListener('online', sync);
    target.removeEventListener('offline', sync);
  };
}
