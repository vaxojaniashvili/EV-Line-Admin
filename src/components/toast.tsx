'use client';

import { CircleAlert, CircleCheck } from 'lucide-react';
import { useSyncExternalStore } from 'react';

type Toast = { id: number; text: string; bad: boolean };
let current: Toast | null = null;
let timer: ReturnType<typeof setTimeout>;
const listeners = new Set<() => void>();
const show = (toast: Toast | null) => {
  current = toast;
  listeners.forEach((listener) => listener());
};

/** A short message at the bottom. It stays when the row or the page that caused it is gone. */
export function toast(text: string, { bad = false } = {}) {
  clearTimeout(timer);
  show({ id: (current?.id ?? 0) + 1, text, bad });
  timer = setTimeout(() => show(null), bad ? 7000 : 4000);
}

export function Toaster() {
  const shown = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
    () => null,
  );
  const Icon = shown?.bad ? CircleAlert : CircleCheck;
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-60 flex justify-center">
      {shown && (
        <p
          key={shown.id}
          className="flex animate-appear items-center gap-3 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-xl"
        >
          <Icon aria-hidden className={`size-5 shrink-0 ${shown.bad ? 'text-[#ff9d97]' : 'text-lime'}`} />
          {shown.text}
        </p>
      )}
    </div>
  );
}
