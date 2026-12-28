import { Banknote, CalendarDays, CalendarX, CarFront, ChevronRight, CircleCheck, IdCard } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';

import { RentalTable } from '@/components/rental-table';
import { SupportWarning } from '@/components/support-warning';
import { Card, Empty, PageSkeleton, PageTitle } from '@/components/ui';
import { api, readSettings } from '@/lib/api';
import { formatGel } from '@/lib/format';
import type { Page, Rental, Stats } from '@/lib/types';

const QUEUES = [
  { key: 'verifications', href: '/verifications', label: 'საბუთები შესამოწმებელია', icon: IdCard },
  { key: 'listings', href: '/cars?status=pending', label: 'მანქანები დასამტკიცებელია', icon: CarFront },
  { key: 'rentals', href: '/rentals?status=pending', label: 'ჯავშნები ჩვენს მანქანებზე', icon: CalendarDays },
  {
    key: 'cancellations',
    href: '/rentals?status=cancelRequested',
    label: 'გაუქმების მოთხოვნები',
    icon: CalendarX,
  },
  {
    key: 'withdrawals',
    href: '/withdrawals?status=pending',
    label: 'თანხა გადასარიცხია',
    icon: Banknote,
  },
] as const;

export default function OverviewPage() {
  return (
    <>
      <PageTitle title="მიმოხილვა" text="რა ელოდება შენს პასუხს და როგორ მიდის საქმე." />
      <Suspense fallback={<PageSkeleton />}>
        <Overview />
      </Suspense>
    </>
  );
}

async function Overview() {
  const [stats, latest, { support }] = await Promise.all([
    api<Stats>('/admin/stats'),
    api<Page<Rental>>('/admin/rentals'),
    readSettings(),
  ]);
  const numbers: [label: string, value: string | number, href: string][] = [
    ['საკომისიო სხვის მანქანებზე', formatGel(stats.commission), '/rentals?status=completed'],
    ['შემოსავალი ჩვენს მანქანებზე', formatGel(stats.companyIncome), '/rentals?status=completed'],
    ['ახლა გაქირავებული', stats.activeRentals, '/rentals?status=active'],
    ['დასრულებული ქირაობა', stats.completedRentals, '/rentals?status=completed'],
    ['მანქანა აპში', stats.liveCars, '/cars?status=live'],
    ['მომხმარებელი', stats.users, '/users'],
  ];
  const queues = QUEUES.filter(({ key }) => stats.waiting[key] > 0);
  return (
    <div className="grid gap-6">
      <SupportWarning support={support}>
        <Link href="/settings/support" className="font-semibold underline">
          შევსება
        </Link>
      </SupportWarning>
      <div className="grid gap-4 lg:grid-cols-[1fr_1.6fr]">
        <Card title="შენს პასუხს ელოდება">
          {queues.length ? (
            <ul className="-mx-2 grid gap-1">
              {queues.map(({ key, href, label, icon: Icon }) => (
                <li key={key}>
                  <Link
                    href={href}
                    className="flex items-center gap-3 rounded-lg p-2 text-sm hover:bg-canvas"
                  >
                    <span className="grid size-9 place-items-center rounded-lg bg-warning-soft text-warning">
                      <Icon aria-hidden className="size-4.5" strokeWidth={1.8} />
                    </span>
                    <span className="font-medium">{label}</span>
                    <span className="ml-auto text-base font-bold tabular-nums">{stats.waiting[key]}</span>
                    <ChevronRight aria-hidden className="size-4 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2.5 text-sm text-muted">
              <CircleCheck aria-hidden className="size-5 text-primary" />
              ყველაფერი ნაპასუხებია.
            </p>
          )}
        </Card>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
          {numbers.map(([label, value, href]) => (
            <div
              key={label}
              className="relative flex flex-col-reverse justify-end bg-surface p-5 hover:bg-canvas"
            >
              <dt className="mt-1 text-xs text-muted">
                <Link href={href} className="after:absolute after:inset-0">
                  {label}
                </Link>
              </dt>
              <dd className="text-2xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">ბოლო ჯავშნები</h2>
          <Link href="/rentals" className="text-sm font-medium text-primary hover:underline">
            ყველა
          </Link>
        </div>
        {latest.items.length ? (
          <RentalTable rentals={latest.items.slice(0, 6)} />
        ) : (
          <Empty text="ჯავშანი ჯერ არ არის." />
        )}
      </section>
    </div>
  );
}
