/** Master prompt: admin dibuka lewat "/#admin". HashRouter butuh "#/admin". Mengembalikan hash baru atau null bila tak perlu diubah. */
export function normalizeAdminHash(hash: string): string | null {
  return hash === '#admin' || hash === '#admin/' ? '#/admin' : null;
}
