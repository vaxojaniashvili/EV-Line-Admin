'use client';

import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

import type { Position, Texts } from '@/lib/types';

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

type AreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; invalid?: boolean };
export function Area({ label, invalid, ...input }: AreaProps) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <textarea
        aria-invalid={invalid || undefined}
        className={`mt-1.5 block py-2 font-normal ${inputClass.replace('h-10 ', '')}`}
        {...input}
      />
      {invalid && wrong}
    </label>
  );
}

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

type CheckListProps = { name: string; items: { id: string; name: Texts }[]; chosen?: string[] };
export const CheckList = ({ name, items, chosen = [] }: CheckListProps) => (
  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
    {items.map(({ id, name: label }) => (
      <CheckField key={id} name={name} value={id} label={label.ka} defaultChecked={chosen.includes(id)} />
    ))}
  </div>
);

const LANGUAGES: [keyof Texts, string][] = [
  ['ka', 'ქართულად'],
  ['en', 'ინგლისურად'],
  ['ru', 'რუსულად'],
];

type TextFieldsProps = Pick<
  AreaProps,
  'name' | 'invalid' | 'required' | 'minLength' | 'maxLength' | 'placeholder' | 'rows'
> & { label?: string; value?: Texts };
export function TextFields({ name, label = '', value, rows, ...input }: TextFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {LANGUAGES.map(([code, language]) => {
        const props = {
          ...input,
          name: `${name}-${code}`,
          label: `${label} ${language}`.trim(),
          defaultValue: value?.[code],
          lang: code,
        };
        return rows ? <Area key={code} rows={rows} {...props} /> : <Field key={code} {...props} />;
      })}
    </div>
  );
}

type PositionFieldProps = { name: string; value?: Position | null; invalid?: boolean; required?: boolean };
export const PositionField = ({ value, ...input }: PositionFieldProps) => (
  <Field
    label="კოორდინატები"
    defaultValue={value ? `${value.latitude}, ${value.longitude}` : ''}
    placeholder="41.7151, 44.8271"
    hint="Google Maps-ში ადგილს მარჯვენა ღილაკით დააჭირე და პირველი სტრიქონი დააკოპირე."
    {...input}
  />
);

export function FormEnd({ busy, error, back }: { busy: boolean; error?: string; back?: string }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-2 border-t border-line bg-canvas/95 px-4 py-4 lg:mx-0 lg:px-0">
      <button disabled={busy} className={button.main}>
        {busy && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
        შენახვა
      </button>
      {back && (
        <Link href={back} className={button.plain}>
          უკან
        </Link>
      )}
      {error && !busy && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
