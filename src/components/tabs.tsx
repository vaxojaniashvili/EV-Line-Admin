'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Tabs({ label, items }: { label: string; items: [href: string, label: string][] }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="mb-6 flex flex-wrap gap-1 border-b border-line pb-3">
      {items.map(([href, text]) => (
        <Link
          key={href}
          href={href}
          aria-current={href === pathname ? 'page' : undefined}
          className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-surface hover:text-ink aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-dark"
        >
          {text}
        </Link>
      ))}
    </nav>
  );
}
