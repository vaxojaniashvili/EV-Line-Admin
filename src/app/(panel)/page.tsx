import { ArrowRight, Banknote, CalendarDays, CalendarX, CarFront, IdCard } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';

import { Card, ListSkeleton, PageTitle } from '@/components/ui';
import { api } from '@/lib/api';
import { formatGel } from '@/lib/format';
import type { Stats } from '@/lib/types';

const QUEUES = [
  { key: 'verifications', href: '/verifications', label: 'საბუთი შესამოწმებელი', icon: IdCard },
  { key: 'listings', href: '/listings', label: 'მანქანა დასამტკიცებელი', icon: CarFront },
  { key: 'rentals', href: '/rentals?status=pending', label: 'ჯავშანი ჩვენს მანქანებზე', icon: CalendarDays },
  {
    key: 'cancellations',
    href: '/rentals?status=cancelRequested',
    label: 'გაუქმების მოთხოვნა',
    icon: CalendarX,
  },
  { key: 'withdrawals', href: '/withdrawals', label: 'თანხა გადასარიცხი', icon: Banknote },
] as const;

export default function OverviewPage() {
  return (
    <>
      <PageTitle title="მიმოხილვა" text="რა ელოდება შენს პასუხს და როგორ მიდის საქმე." />
      <Suspense fallback={<ListSkeleton />}>
        <Overview />
      </Suspense>
    </>
  );
}

async function Overview() {
  const stats = await api<Stats>('/admin/stats');
  const numbers: [string, string | number][] = [
    ['მომხმარებელი', stats.users],
    ['მანქანა აპში', stats.liveCars],
    ['ახლა გაქირავებული', stats.activeRentals],
    ['დასრულებული ქირაობა', stats.completedRentals],
    ['საკომისიო სხვის მანქანებზე', formatGel(stats.commission)],
    ['შემოსავალი ჩვენს მანქანებზე', formatGel(stats.companyIncome)],
  ];
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {QUEUES.map(({ key, href, label, icon: Icon }) => {
          const count = stats.waiting[key];
          return (
            <Link
              key={key}
              href={href}
              className={`group flex flex-col rounded-3xl p-5 transition-transform motion-safe:hover:-translate-y-0.5 ${
                count ? 'bg-forest text-white' : 'border border-line bg-surface'
              }`}
            >
              <span className="flex items-center justify-between">
                <Icon
                  aria-hidden
                  className={`size-6 ${count ? 'text-lime' : 'text-muted'}`}
                  strokeWidth={1.7}
                />
                <ArrowRight aria-hidden className="size-4 opacity-50 group-hover:opacity-100" />
              </span>
              <span className={`mt-8 text-4xl font-bold tabular-nums ${count ? '' : 'text-muted'}`}>
                {count}
              </span>
              <span className={`mt-1 text-sm ${count ? 'text-on-forest' : 'text-muted'}`}>{label}</span>
            </Link>
          );
        })}
      </div>
      <Card className="mt-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-3">
          {numbers.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-sm text-muted">{label}</dt>
              <dd className="text-2xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </>
  );
}
