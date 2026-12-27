import type { Metadata } from 'next';
import { Suspense } from 'react';

import { Decision } from '@/components/decision';
import { Photos } from '@/components/photos';
import { Card, Empty, ListSkeleton, PageTitle, PersonLine, StatusPill, Tabs } from '@/components/ui';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { REVIEW_TABS, readChoice, type Search } from '@/lib/search';
import type { Verification } from '@/lib/types';

export const metadata: Metadata = { title: 'საბუთები' };

const REASONS = ['ფოტო ბუნდოვანია', 'საბუთი ბოლომდე არ ჩანს', 'საბუთს ვადა გაუვიდა', 'სახელი არ ემთხვევა'];

export default function VerificationsPage({ searchParams }: PageProps<'/verifications'>) {
  return (
    <>
      <PageTitle title="საბუთები" text="მომხმარებელი მანქანას მხოლოდ დამტკიცების შემდეგ დაჯავშნის." />
      <Suspense fallback={<ListSkeleton />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: { searchParams: Search }) {
  const status = readChoice((await searchParams).status, REVIEW_TABS);
  const rows = await api<Verification[]>(`/admin/verifications?status=${status}`);
  return (
    <>
      <Tabs path="/verifications" current={status} tabs={REVIEW_TABS} />
      {!rows.length && <Empty text="აქ არაფერია." />}
      <div className="grid gap-4">
        {rows.map((row) => (
          <Card key={row.userId} className="grid gap-5">
            <div className="flex items-start justify-between gap-4">
              <PersonLine person={row.user} />
              <div className="flex flex-col items-end gap-1.5">
                <StatusPill status={row.status} />
                <span className="text-xs text-muted">{formatDateTime(row.submittedAt)}</span>
              </div>
            </div>
            <Photos photos={row.photos} />
            {row.reason && <p className="text-sm text-danger">მიზეზი: {row.reason}</p>}
            {row.status === 'pending' && (
              <Decision kind="verification" id={row.userId} yes="დამტკიცება" no="უარყოფა" reasons={REASONS} />
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
