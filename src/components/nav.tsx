'use client';

import {
  Banknote,
  CalendarDays,
  CarFront,
  IdCard,
  LayoutDashboard,
  type LucideIcon,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import type { Stats } from '@/lib/types';

type Item = { href: string; label: string; icon: LucideIcon; waiting?: (keyof Stats['waiting'])[] };
const ITEMS: Item[] = [
  { href: '/', label: 'მიმოხილვა', icon: LayoutDashboard },
  { href: '/verifications', label: 'საბუთები', icon: IdCard, waiting: ['verifications'] },
  { href: '/listings', label: 'მანქანები', icon: CarFront, waiting: ['listings'] },
  { href: '/rentals', label: 'ჯავშნები', icon: CalendarDays, waiting: ['rentals', 'cancellations'] },
  { href: '/withdrawals', label: 'თანხის გატანა', icon: Banknote, waiting: ['withdrawals'] },
  { href: '/users', label: 'მომხმარებლები', icon: Users },
];

export function Nav({ waiting }: { waiting?: Stats['waiting'] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="მთავარი მენიუ" className="flex gap-1 overflow-x-auto lg:flex-col">
      {ITEMS.map(({ href, label, icon: Icon, waiting: keys = [] }) => {
        const selected = pathname === href;
        const count = waiting && keys.reduce((sum, key) => sum + waiting[key], 0);
        return (
          <Link
            key={href}
            href={href}
            aria-current={selected ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-lime ${
              selected
                ? 'bg-forest-soft text-white'
                : 'text-on-forest hover:bg-forest-soft/60 hover:text-white'
            }`}
          >
            <Icon aria-hidden className={`size-5 ${selected ? 'text-lime' : ''}`} strokeWidth={1.8} />
            {label}
            {!!count && (
              <span className="ml-auto min-w-6 rounded-full bg-lime px-2 py-0.5 text-center text-xs font-bold text-forest tabular-nums">
                {count}
                <span className="sr-only"> ელოდება</span>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
