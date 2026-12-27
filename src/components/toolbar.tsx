'use client';

import { LoaderCircle, Search as SearchIcon, X } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useTransition } from 'react';

import type { Filter } from '@/lib/search';

import { button, inputClass } from './button';
import { Select } from './select';

/** Radix does not allow an empty value, so "everything" needs a name. */
const ALL = 'all';

/** Search and dropdowns above a list. What is chosen lives in the address, so it can be shared. */
export function Toolbar({ placeholder, filters }: { placeholder: string; filters: Filter[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [loading, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const q = params.get('q') ?? '';
  useEffect(() => {
    // The address can change without typing: through the menu, or when this page is opened again.
    const field = input.current;
    if (field && field !== document.activeElement) field.value = q;
    return () => clearTimeout(timer.current);
  }, [q]);

  const open = (next: URLSearchParams) =>
    startTransition(() => router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false }));
  const set = (name: string, value: string) => {
    clearTimeout(timer.current);
    const next = new URLSearchParams(params);
    // Text that was typed a moment ago is not in the address yet.
    const text = input.current?.value.trim();
    if (text) next.set('q', text);
    else next.delete('q');
    if (name !== 'q') {
      if (value === ALL) next.delete(name);
      else next.set(name, value);
    }
    next.delete('page');
    open(next);
  };
  const Icon = loading ? LoaderCircle : SearchIcon;
  const used = params.has('q') || filters.some(({ name }) => params.has(name));

  return (
    <div role="search" className="mb-4 flex flex-wrap gap-2">
      <div className="relative w-full sm:w-72">
        <Icon
          aria-hidden
          className={`absolute top-3 left-3 size-4 text-muted ${loading ? 'animate-spin' : ''}`}
        />
        <input
          ref={input}
          type="search"
          defaultValue={q}
          maxLength={80}
          aria-label="ძებნა"
          placeholder={placeholder}
          onChange={() => {
            clearTimeout(timer.current);
            timer.current = setTimeout(() => set('q', ''), 300);
          }}
          className={`${inputClass} pl-9`}
        />
      </div>
      {filters.map(({ name, label, choices }) => (
        <Select
          key={name}
          label={label}
          value={choices.find(([value]) => value === params.get(name))?.[0] ?? ALL}
          display={params.has(name) ? undefined : label}
          choices={[[ALL, 'ყველა'], ...choices]}
          onChange={(value) => set(name, value)}
          className="min-w-0 flex-1 sm:flex-none"
        />
      ))}
      {used && (
        <button
          type="button"
          onClick={() => {
            clearTimeout(timer.current);
            if (input.current) input.current.value = '';
            open(new URLSearchParams());
          }}
          className={`${button.plain} border-transparent bg-transparent text-muted hover:bg-line/60`}
        >
          <X aria-hidden className="size-4" />
          გასუფთავება
        </button>
      )}
    </div>
  );
}
