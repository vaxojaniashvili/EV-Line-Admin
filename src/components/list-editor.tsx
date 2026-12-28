'use client';

import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { newId } from '@/lib/form';

import { button } from './button';
import { Card } from './ui';

type Row<T> = { key: string; item?: T };
type Props<T> = {
  name: string;
  title: string;
  hint?: ReactNode;
  empty: string;
  items: T[];
  max: number;
  ordered?: boolean;
  heading?: (item: T) => ReactNode;
  children: (name: string, item?: T) => ReactNode;
};

const rowOf = <T,>(item: T, index: number): Row<T> => ({
  key: (item as { id?: string }).id ?? String(index),
  item,
});

export function ListEditor<T>({
  name,
  title,
  hint,
  empty,
  items,
  max,
  ordered = true,
  heading,
  children,
}: Props<T>) {
  const [rows, setRows] = useState<Row<T>[]>(() => items.map(rowOf));
  const move = (index: number, step: number) =>
    setRows((list) => {
      const next = [...list];
      [next[index], next[index + step]] = [next[index + step], next[index]];
      return next;
    });
  const remove = (key: string) => setRows((list) => list.filter((row) => row.key !== key));

  const tools = (key: string, index: number) => (
    <span className={`flex ${heading ? 'absolute top-3 right-0' : 'ml-auto'}`}>
      {ordered && (
        <>
          <button
            type="button"
            aria-label={`${title} ${index + 1}: ზემოთ`}
            disabled={index === 0}
            onClick={() => move(index, -1)}
            className={`${button.icon} disabled:opacity-30`}
          >
            <ChevronUp className="size-4" />
          </button>
          <button
            type="button"
            aria-label={`${title} ${index + 1}: ქვემოთ`}
            disabled={index === rows.length - 1}
            onClick={() => move(index, 1)}
            className={`${button.icon} disabled:opacity-30`}
          >
            <ChevronDown className="size-4" />
          </button>
        </>
      )}
      <button
        type="button"
        aria-label={`${title} ${index + 1}: წაშლა`}
        onClick={() => remove(key)}
        className={button.icon}
      >
        <Trash2 className="size-4" />
      </button>
    </span>
  );

  return (
    <Card title={title}>
      {hint && <p className="-mt-2 mb-4 max-w-prose text-sm text-muted">{hint}</p>}
      {rows.length ? (
        <ul className="divide-y divide-line border-y border-line">
          {rows.map(({ key, item }, index) => (
            <li key={key} className="relative flex flex-wrap items-center gap-2 py-3">
              <input type="hidden" name={name} value={key} />
              {heading ? (
                <details
                  open={!item}
                  onInvalidCapture={(event) => {
                    event.currentTarget.open = true;
                  }}
                  className="group w-full"
                >
                  <summary className="flex min-h-9 cursor-pointer list-none pr-30 items-center gap-2 text-sm font-medium hover:text-primary [&::-webkit-details-marker]:hidden">
                    <ChevronDown
                      aria-hidden
                      className="size-4 shrink-0 -rotate-90 text-muted transition-transform group-open:rotate-0"
                    />
                    <span className="min-w-0">{item ? heading(item) : 'ახალი'}</span>
                  </summary>
                  <div className="grid grid-cols-1 gap-4 pt-3 pb-2">{children(`${name}-${key}`, item)}</div>
                </details>
              ) : (
                <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
                  {children(`${name}-${key}`, item)}
                </div>
              )}
              {tools(key, index)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">{empty}</p>
      )}
      <button
        type="button"
        disabled={rows.length >= max}
        onClick={() => setRows((list) => [...list, { key: newId() }])}
        className={`mt-4 ${button.plain}`}
      >
        <Plus aria-hidden className="size-4" />
        დამატება
      </button>
    </Card>
  );
}
