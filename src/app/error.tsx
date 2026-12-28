'use client';

import { type ErrorProps, ErrorView } from '@/components/error-view';

export default function AppError(props: ErrorProps) {
  return (
    <main className="mx-auto max-w-lg px-4 py-20">
      <ErrorView {...props} />
    </main>
  );
}
