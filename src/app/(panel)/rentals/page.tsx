import type { Metadata } from 'next';
import { Suspense } from 'react';

import { RentalTable } from '@/components/rental-table';
import { Toolbar } from '@/components/toolbar';
import { Empty, PageTitle, Pager, TableSkeleton, ToolbarSkeleton } from '@/components/ui';
import { api } from '@/lib/api';
import { type Filter, readList, type Search } from '@/lib/search';
import type { Page, Rental } from '@/lib/types';

export const metadata: Metadata = { title: 'ჯავშნები' };

const FILTERS: Filter[] = [
  {
    name: 'status',
    label: 'სტატუსი',
    choices: [
      ['pending', 'ელოდება პასუხს'],
      ['cancelRequested', 'გაუქმებას ითხოვს'],
      ['confirmed', 'დადასტურებული'],
      ['active', 'გზაშია'],
      ['completed', 'დასრულებული'],
      ['declined', 'უარი ეთქვა'],
      ['cancelled', 'გაუქმებული'],
    ],
  },
];

export default function RentalsPage({ searchParams }: PageProps<'/rentals'>) {
  return (
    <>
      <PageTitle
        title="ჯავშნები"
        text="ჩვენს მანქანებზე ჯავშანს აქედან ადასტურებ, სხვის მანქანაზე კი მფლობელი."
      />
      <Suspense fallback={<ToolbarSkeleton />}>
        <Toolbar placeholder="მანქანა, ნომერი, სახელი, ტელეფონი" filters={FILTERS} />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: { searchParams: Search }) {
  const { path, query, page, filtered } = readList(await searchParams, FILTERS);
  const { items, ...pager } = await api<Page<Rental>>(`/admin/rentals?${path}`);
  if (!items.length) return <Empty filtered={filtered} text="ჯავშანი ჯერ არ არის." />;
  return (
    <>
      <RentalTable rentals={items} />
      <Pager path="/rentals" query={query} page={page} {...pager} />
    </>
  );
}
