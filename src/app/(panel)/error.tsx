'use client';

import { useRouter } from 'next/navigation';
import { startTransition } from 'react';

export default function PanelError({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });
  return (
    <div
      role="alert"
      className="grid justify-items-center gap-4 rounded-3xl border border-line bg-surface py-20 text-center"
    >
      <h1 className="text-lg font-bold">გვერდი ვერ ჩაიტვირთა</h1>
      <p className="max-w-sm text-sm text-muted">შეამოწმე, ჩართულია თუ არა ბექენდი, და კიდევ სცადე.</p>
      <button
        onClick={retry}
        className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white"
      >
        კიდევ სცადე
      </button>
    </div>
  );
}
