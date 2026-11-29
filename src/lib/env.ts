export const REQUIRED_ENV = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

export interface EnvStatus {
  ok: boolean;
  missing: string[];
}

export function validateEnv(src: Record<string, string | undefined>): EnvStatus {
  const missing = REQUIRED_ENV.filter((k) => !src[k]?.trim());
  return { ok: missing.length === 0, missing };
}

export const envStatus = validateEnv(import.meta.env as unknown as Record<string, string | undefined>);
