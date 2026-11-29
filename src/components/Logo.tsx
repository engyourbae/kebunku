/** Ikon merek (berkas lokal di public/). Dekoratif: nama aplikasi selalu ada sebagai teks di sebelahnya. */
export default function Logo({ size = 32 }: { size?: number }) {
  return <img src={`${import.meta.env.BASE_URL}icon.svg`} width={size} height={size} alt="" className="rounded-lg" />;
}
