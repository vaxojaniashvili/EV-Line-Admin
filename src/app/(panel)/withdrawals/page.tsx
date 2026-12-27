import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CommandMenu } from '@/components/commands';
import { CopyButton } from '@/components/copy-button';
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
import { api } from '@/lib/api';
import { withdrawalCommands } from '@/lib/commands';
import { formatDateTime, formatGel, formatIban } from '@/lib/format';
import { type Filter, readList, type Search } from '@/lib/search';
import type { Page, Withdrawal } from '@/lib/types';

export const metadata: Metadata = { title: 'თანხის გატანა' };

const FILTERS: Filter[] = [
  {
    name: 'status',
    label: 'სტატუსი',
    choices: [
      ['pending', 'ელოდება'],
      ['paid', 'გადარიცხული'],
      ['rejected', 'უარყოფილი'],
    ],
  },
];
const COLUMNS: Column[] = [
  { title: 'თანხა' },
  { title: 'მიმღები' },
  { title: 'ანგარიში', className: 'hidden lg:table-cell' },
  { title: 'მოთხოვნა', className: 'hidden md:table-cell' },
  { title: 'სტატუსი', className: 'hidden sm:table-cell' },
];

export default function WithdrawalsPage({ searchParams }: PageProps<'/withdrawals'>) {
  return (
    <>
      <PageTitle title="თანხის გატანა" text="ჯერ ბანკიდან გადარიცხე, მერე აქ მონიშნე." />
      <Suspense fallback={<ToolbarSkeleton />}>
        <Toolbar placeholder="სახელი ან ტელეფონი" filters={FILTERS} />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const Iban = ({ iban }: { iban: string }) => (
  <span className="inline-flex items-center gap-1 font-mono text-xs">
    {formatIban(iban)}
    <CopyButton text={iban} label="ანგარიშის დაკოპირება" />
  </span>
);

async function List({ searchParams }: { searchParams: Search }) {
  const { path, query, page, filtered } = readList(await searchParams, FILTERS);
  const { items, ...pager } = await api<Page<Withdrawal>>(`/admin/withdrawals?${path}`);
  if (!items.length) return <Empty filtered={filtered} text="თანხის გატანა ჯერ არავის მოუთხოვია." />;
  return (
    <>
      <Table columns={COLUMNS}>
        {items.map((row) => (
          <tr key={row.id}>
            <Cell className="font-bold whitespace-nowrap tabular-nums">
              {formatGel(row.amount)}
              <span className="mt-1 block font-normal sm:hidden">
                <StatusPill status={row.status} />
              </span>
            </Cell>
            <Cell className="max-w-56">
              <PersonLine person={row.user} />
              <span className="lg:hidden">
                <Iban iban={row.iban} />
              </span>
            </Cell>
            <Cell className="hidden whitespace-nowrap lg:table-cell">
              <Iban iban={row.iban} />
            </Cell>
            <Cell className="hidden whitespace-nowrap md:table-cell">{formatDateTime(row.createdAt)}</Cell>
            <Cell className="hidden sm:table-cell">
              <StatusPill status={row.status} />
            </Cell>
            <Cell>
              <CommandMenu
                label={`${row.user.name}, ${formatGel(row.amount)}`}
                links={[{ href: `/users/${row.user.id}`, label: 'მომხმარებლის ნახვა' }]}
                commands={withdrawalCommands(row)}
              />
            </Cell>
          </tr>
        ))}
      </Table>
      <Pager path="/withdrawals" query={query} page={page} {...pager} />
    </>
  );
}
