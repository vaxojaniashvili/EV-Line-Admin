'use client';

import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import type { InputHTMLAttributes, ReactNode } from 'react';

import type { Texts } from '@/lib/types';

import { button, inputClass } from './button';

const wrong = <span className="mt-1 block text-xs font-normal text-danger">შეასწორე ეს ველი</span>;

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; invalid?: boolean };
export function Field({ label, hint, invalid, className = '', ...input }: FieldProps) {
  return (
    <label className={`block text-sm font-medium ${className}`}>
      {label}
      <input aria-invalid={invalid || undefined} className={`mt-1.5 font-normal ${inputClass}`} {...input} />
      {invalid ? wrong : hint && <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
}

/** For fields that are not a plain input, such as a dropdown. */
export function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid content-start gap-1.5 text-sm font-medium">
      <span aria-hidden>{label}</span>
      {children}
    </div>
  );
}

export function CheckField({
  label,
  hint,
  ...input
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-line px-3 py-2.5 text-sm has-checked:border-primary has-checked:bg-primary-soft">
      <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-primary" {...input} />
      <span>
        {label}
        {hint && <span className="mt-0.5 block text-xs text-muted">{hint}</span>}
      </span>
    </label>
  );
}

export const LANGUAGES: [keyof Texts, string][] = [
  ['ka', 'ქართულად'],
  ['en', 'ინგლისურად'],
  ['ru', 'რუსულად'],
];

/** `null` for an empty field, `NaN` for something that is not a number, which the backend refuses. */
export function readNumber(form: FormData, name: string) {
  const text = String(form.get(name) ?? '')
    .trim()
    .replace(',', '.');
  return text ? Number(text) : null;
}

export function FormEnd({ busy, error, back }: { busy: boolean; error?: string; back: string }) {
  return (
    <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-2 border-t border-line bg-canvas/95 px-4 py-4 lg:mx-0 lg:px-0">
      <button disabled={busy} className={button.main}>
        {busy && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
        შენახვა
      </button>
      <Link href={back} className={button.plain}>
        უკან
      </Link>
      {error && !busy && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
