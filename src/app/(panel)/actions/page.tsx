import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { Cell, type Column, Empty, PageTitle, Pager, Table, TableSkeleton } from '@/components/ui';
import { nameAction } from '@/lib/action-names';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { readList, type Search } from '@/lib/search';
import type { Action, Page } from '@/lib/types';

export const metadata: Metadata = { title: 'ცვლილებები' };

const COLUMNS: Column[] = [
  { title: 'რა შეიცვალა' },
  { title: 'ვინ', className: 'hidden sm:table-cell' },
  { title: 'როდის', className: 'hidden sm:table-cell' },
];

export default function ActionsPage({ searchParams }: PageProps<'/actions'>) {
  return (
    <>
      <PageTitle title="ცვლილებები" text="რა შეცვალეს ადმინებმა ამ პანელიდან და როდის." />
      <Suspense fallback={<TableSkeleton />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: { searchParams: Search }) {
  const { page } = readList(await searchParams, []);
  const { items, ...pager } = await api<Page<Action>>(`/admin/actions?page=${page}`);
  if (!items.length) return <Empty text="ცვლილება ჯერ არ არის." />;
  return (
    <>
      <Table columns={COLUMNS}>
        {items.map((item) => {
          const { label, choice, href } = nameAction(item.action, item.choice);
          const when = formatDateTime(item.createdAt);
          return (
            <tr key={item.id}>
              <Cell>
                {href ? (
                  <Link href={href} className="font-medium hover:text-primary">
                    {label}
                  </Link>
                ) : (
                  <span className="font-medium">{label}</span>
                )}
                {choice && <span className="block text-xs text-muted">{choice}</span>}
                {(item.status ?? 0) >= 400 && <span className="block text-xs text-danger">ვერ შესრულდა</span>}
                <span className="block text-xs text-muted sm:hidden">
                  {item.admin}, {when}
                </span>
              </Cell>
              <Cell className="hidden sm:table-cell">{item.admin}</Cell>
              <Cell className="hidden whitespace-nowrap sm:table-cell">{when}</Cell>
              <Cell />
            </tr>
          );
        })}
      </Table>
      <Pager path="/actions" query="" page={page} {...pager} />
    </>
  );
}
