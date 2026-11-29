import type { InputHTMLAttributes } from 'react';

export default function FormField({ label, hint, ...props }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm">
      {label}
      <input className="mt-1 w-full rounded border border-leaf-600 bg-white px-3 py-2" {...props} />
      {hint && <span className="mt-1 block text-xs text-soil-600">{hint}</span>}
    </label>
  );
}
