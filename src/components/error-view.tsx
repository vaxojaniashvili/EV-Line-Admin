'use client';

import { useEffect } from 'react';

import { button } from './button';

export type ErrorProps = { error: Error & { digest?: string }; retry: () => void };

export function ErrorView({ error, retry }: ErrorProps) {
  useEffect(() => console.error(error), [error]);
  return (
    <div
      role="alert"
      className="grid justify-items-center gap-4 rounded-xl border border-line bg-surface px-5 py-20 text-center"
    >
      <h1 className="text-lg font-bold">გვერდი ვერ ჩაიტვირთა</h1>
      <p className="max-w-sm text-sm text-muted">შეამოწმე, ჩართულია თუ არა ბექენდი, და კიდევ სცადე.</p>
      {error.digest && <p className="text-xs text-muted">შეცდომის ნომერი: {error.digest}</p>}
      <button onClick={() => retry()} className={button.main}>
        კიდევ სცადე
      </button>
    </div>
  );
}
