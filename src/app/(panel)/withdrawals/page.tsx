import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CopyButton } from '@/components/copy-button';
import { Decision } from '@/components/decision';
import { Card, Empty, ListSkeleton, PageTitle, PersonLine, StatusPill, Tabs } from '@/components/ui';
import { api } from '@/lib/api';
import { formatDateTime, formatGel, formatIban } from '@/lib/format';
import { readChoice, type Search } from '@/lib/search';
import type { Withdrawal } from '@/lib/types';

export const metadata: Metadata = { title: 'თანხის გატანა' };

const TABS: [string, string][] = [
  ['pending', 'ელოდება'],
  ['paid', 'გადარიცხული'],
  ['rejected', 'უარყოფილი'],
];

export default function WithdrawalsPage({ searchParams }: PageProps<'/withdrawals'>) {
  return (
    <>
      <PageTitle title="თანხის გატანა" text="ჯერ ბანკიდან გადარიცხე, მერე აქ მონიშნე." />
      <Suspense fallback={<ListSkeleton />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: { searchParams: Search }) {
  const status = readChoice((await searchParams).status, TABS);
  const rows = await api<Withdrawal[]>(`/admin/withdrawals?status=${status}`);
  return (
    <>
      <Tabs path="/withdrawals" current={status} tabs={TABS} />
      {!rows.length && <Empty text="აქ არაფერია." />}
      <div className="grid gap-4">
        {rows.map((row) => (
          <Card key={row.id} className="grid gap-5">
            <div className="flex items-start justify-between gap-4">
              <p className="text-2xl font-bold tabular-nums">{formatGel(row.amount)}</p>
              <div className="flex flex-col items-end gap-1.5">
                <StatusPill status={row.status} />
                <span className="text-xs text-muted">{formatDateTime(row.createdAt)}</span>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <PersonLine person={row.user} label="მიმღები" />
              <div>
                <p className="text-xs text-muted">ანგარიში</p>
                <p className="flex items-center gap-1 font-mono text-sm">
                  {formatIban(row.iban)}
                  <CopyButton text={row.iban} label="ანგარიშის დაკოპირება" />
                </p>
              </div>
            </div>
            {row.status === 'pending' && (
              <Decision
                kind="withdrawal"
                id={row.id}
                yes="გადარიცხულია"
                no="უარყოფა"
                confirmYes={`${formatGel(row.amount)} ბანკიდან უკვე გადარიცხე? ამ ღილაკით ფული არ იგზავნება.`}
                confirmNo="უარყოფის შემდეგ თანხა მომხმარებლის ბალანსზე დაბრუნდება."
              />
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
