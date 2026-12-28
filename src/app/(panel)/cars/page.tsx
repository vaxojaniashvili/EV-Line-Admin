import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { button } from '@/components/button';
import { CarTable } from '@/components/car-table';
import { Toolbar } from '@/components/toolbar';
import { Empty, PageTitle, Pager, TableSkeleton, ToolbarSkeleton } from '@/components/ui';
import { api, readSettings } from '@/lib/api';
import { type Filter, readList, type Search } from '@/lib/search';
import type { Car, Page } from '@/lib/types';

export const metadata: Metadata = { title: 'მანქანები' };

const FILTERS: Filter[] = [
  {
    name: 'status',
    label: 'სტატუსი',
    choices: [
      ['pending', 'ელოდება დამტკიცებას'],
      ['live', 'ჩანს აპში'],
      ['paused', 'დამალული'],
      ['rejected', 'უარყოფილი'],
    ],
  },
  {
    name: 'owner',
    label: 'მფლობელი',
    choices: [
      ['company', 'ჩვენი'],
      ['people', 'მომხმარებლების'],
    ],
  },
  {
    name: 'fuel',
    label: 'საწვავი',
    choices: [
      ['electric', 'ელექტრო'],
      ['hybrid', 'ჰიბრიდი'],
    ],
  },
];

export default function CarsPage({ searchParams }: PageProps<'/cars'>) {
  return (
    <>
      <PageTitle title="მანქანები" text="ყველა მანქანა: ჩვენი და მომხმარებლების დამატებული.">
        <Link href="/cars/new" className={button.main}>
          <Plus aria-hidden className="size-4" />
          ჩვენი მანქანის დამატება
        </Link>
      </PageTitle>
      <Suspense fallback={<ToolbarSkeleton />}>
        <Toolbar placeholder="მარკა, ნომერი ან მფლობელი" filters={FILTERS} />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: { searchParams: Search }) {
  const { path, query, page, filtered } = readList(await searchParams, FILTERS);
  const [{ items, ...pager }, settings] = await Promise.all([
    api<Page<Car>>(`/admin/cars?${path}`),
    readSettings(),
  ]);
  if (!items.length) return <Empty filtered={filtered} text="მანქანა ჯერ არ არის." />;
  return (
    <>
      <CarTable cars={items} settings={settings} />
      <Pager path="/cars" query={query} page={page} {...pager} />
    </>
  );
}
