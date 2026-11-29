import { onAuthStateChanged } from 'firebase/auth';
import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { envStatus } from '../env';
import { getFirebase } from '../firebase';
import * as svc from './authService';
import type { AccountStatus } from './status';

export type AuthState =
  | { kind: 'loading' }
  | { kind: 'signedOut' }
  | { kind: 'user'; uid: string; username: string | null; status: AccountStatus | null }
  | { kind: 'google'; uid: string; name: string | null; isAdmin: boolean }
  | { kind: 'error'; message: string; uid?: string; isGoogle?: boolean };

interface Ctx {
  state: AuthState;
  register: (u: string, p: string, c: string) => Promise<void>;
  login: (u: string, p: string) => Promise<void>;
  adminGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => void;
}

const AuthCtx = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(envStatus.ok ? { kind: 'loading' } : { kind: 'signedOut' });
  const [tick, setTick] = useState(0);
  const registering = useRef(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `tick` sengaja dipakai untuk memicu langganan ulang (refresh).
  useEffect(() => {
    if (!envStatus.ok) return;
    let cancelled = false;
    const unsub = onAuthStateChanged(getFirebase().auth, async (user) => {
      if (cancelled || registering.current) return;
      if (!user) return setState({ kind: 'signedOut' });
      setState({ kind: 'loading' });
      const isGoogle = user.providerData.some((p) => p.providerId === 'google.com');
      try {
        if (isGoogle) {
          const isAdmin = await svc.fetchIsAdmin(user.uid);
          if (!cancelled) setState({ kind: 'google', uid: user.uid, name: user.displayName, isAdmin });
        } else {
          const profile = await svc.fetchProfile(user.uid);
          if (!cancelled) setState({ kind: 'user', uid: user.uid, username: profile.username, status: profile.status });
        }
      } catch (e) {
        const code = typeof e === 'object' && e !== null && 'code' in e ? String((e as { code: unknown }).code) : 'tidak diketahui';
        if (!cancelled) setState({ kind: 'error', message: `Gagal membaca status akun (${code}).`, uid: user.uid, isGoogle });
      }
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, [tick]);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  const value = useMemo<Ctx>(
    () => ({
      state,
      refresh,
      register: async (u, p, c) => {
        registering.current = true;
        try {
          await svc.registerUser(u, p, c);
        } finally {
          registering.current = false;
          refresh();
        }
      },
      login: svc.loginUser,
      adminGoogle: svc.signInAdminWithGoogle,
      logout: async () => {
        await svc.logout(state.kind === 'user' || state.kind === 'google' || (state.kind === 'error' && state.uid) ? (state.uid ?? null) : null);
      },
    }),
    [state, refresh],
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth(): Ctx {
  const c = useContext(AuthCtx);
  if (!c) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return c;
}
