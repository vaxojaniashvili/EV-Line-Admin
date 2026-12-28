import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CommandMenu } from '@/components/commands';
import { Toolbar } from '@/components/toolbar';
import {
  Cell,
  type Column,
  Empty,
  PageTitle,
  Pager,
  PersonLine,
  StatusPill,
  Table,
  TableSkeleton,
  ToolbarSkeleton,
} from '@/components/ui';
import { api, readSettings } from '@/lib/api';
import { documentCommands } from '@/lib/commands';
import { formatDateTime } from '@/lib/format';
import { type Filter, readList, REVIEW_CHOICES, type Search } from '@/lib/search';
import type { Page, Verification } from '@/lib/types';

export const metadata: Metadata = { title: 'საბუთები' };

const FILTERS: Filter[] = [{ name: 'status', label: 'სტატუსი', choices: REVIEW_CHOICES }];
const COLUMNS: Column[] = [
  { title: 'სახელი' },
  { title: 'საბუთი', className: 'hidden sm:table-cell' },
  { title: 'გამოგზავნა', className: 'hidden md:table-cell' },
  { title: 'სტატუსი' },
];

export default function VerificationsPage({ searchParams }: PageProps<'/verifications'>) {
  return (
    <>
      <PageTitle
        title="საბუთები"
        text="ფოტოების სანახავად სახელს დააჭირე. მანქანას მხოლოდ დამტკიცებული მომხმარებელი დაჯავშნის."
      />
      <Suspense fallback={<ToolbarSkeleton />}>
        <Toolbar placeholder="სახელი ან ტელეფონი" filters={FILTERS} />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: { searchParams: Search }) {
  const { path, query, page, filtered } = readList(await searchParams, FILTERS);
  const [{ items, ...pager }, { rejectReasons }] = await Promise.all([
    api<Page<Verification>>(`/admin/verifications?${path}`),
    readSettings(),
  ]);
  if (!items.length) return <Empty filtered={filtered} text="საბუთები ჯერ არავის გამოუგზავნია." />;
  return (
    <>
      <Table columns={COLUMNS}>
        {items.map((row) => (
          <tr key={row.userId}>
            <Cell className="max-w-56">
              <PersonLine person={row.user} />
            </Cell>
            <Cell className="hidden sm:table-cell">
              მოწმობა და {row.identity === 'passport' ? 'პასპორტი' : 'პირადობა'}
            </Cell>
            <Cell className="hidden whitespace-nowrap md:table-cell">{formatDateTime(row.submittedAt)}</Cell>
            <Cell>
              <StatusPill status={row.status} />
            </Cell>
            <Cell>
              <CommandMenu
                label={row.user.name}
                links={[{ href: `/users/${row.userId}`, label: 'ფოტოების ნახვა' }]}
                commands={documentCommands(row, rejectReasons).filter(
                  ({ change }) => change !== 'approveDocuments',
                )}
              />
            </Cell>
          </tr>
        ))}
      </Table>
      <Pager path="/verifications" query={query} page={page} {...pager} />
    </>
  );
}
