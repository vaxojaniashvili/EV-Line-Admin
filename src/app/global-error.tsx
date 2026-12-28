'use client';

import { type ErrorProps, ErrorView } from '@/components/error-view';

import './globals.css';

export default function GlobalError(props: ErrorProps) {
  return (
    <html lang="ka">
      <body className="font-sans">
        <title>შეცდომა · EV Line ადმინი</title>
        <main className="mx-auto max-w-lg px-4 py-20">
          <ErrorView {...props} />
        </main>
      </body>
    </html>
  );
}
