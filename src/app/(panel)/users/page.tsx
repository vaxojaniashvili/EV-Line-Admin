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
import { api } from '@/lib/api';
import { userCommands } from '@/lib/commands';
import { formatDate } from '@/lib/format';
import { type Filter, readList, type Search } from '@/lib/search';
import type { Page, UserRow } from '@/lib/types';

export const metadata: Metadata = { title: 'მომხმარებლები' };

const FILTERS: Filter[] = [
  {
    name: 'status',
    label: 'სტატუსი',
    choices: [
      ['approved', 'საბუთები დამტკიცებულია'],
      ['pending', 'საბუთები ელოდება'],
      ['rejected', 'საბუთები უარყოფილია'],
      ['none', 'საბუთები არ გაუგზავნია'],
      ['blocked', 'დაბლოკილი'],
      ['admin', 'ადმინი'],
    ],
  },
];
const COLUMNS: Column[] = [
  { title: 'სახელი' },
  { title: 'საბუთები' },
  { title: 'მანქანები', className: 'hidden md:table-cell' },
  { title: 'ქირაობები', className: 'hidden md:table-cell' },
  { title: 'დარეგისტრირდა', className: 'hidden lg:table-cell' },
];

export default function UsersPage({ searchParams }: PageProps<'/users'>) {
  return (
    <>
      <PageTitle title="მომხმარებლები" text="ყველა, ვინც აპში დარეგისტრირდა." />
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
  const { items, ...pager } = await api<Page<UserRow>>(`/admin/users?${path}`);
  if (!items.length) return <Empty filtered={filtered} text="ჯერ არავინ დარეგისტრირებულა." />;
  return (
    <>
      <Table columns={COLUMNS}>
        {items.map((user) => (
          <tr key={user.id}>
            <Cell className="max-w-56">
              <PersonLine person={user} />
            </Cell>
            <Cell>
              <StatusPill
                status={user.blockedAt ? 'blocked' : user.role === 'admin' ? 'admin' : user.verification}
              />
            </Cell>
            <Cell className="hidden tabular-nums md:table-cell">{user.cars}</Cell>
            <Cell className="hidden tabular-nums md:table-cell">{user.rentals}</Cell>
            <Cell className="hidden whitespace-nowrap lg:table-cell">{formatDate(user.createdAt)}</Cell>
            <Cell>
              <CommandMenu
                label={user.name}
                links={[{ href: `/users/${user.id}`, label: 'დეტალები' }]}
                commands={userCommands(user)}
              />
            </Cell>
          </tr>
        ))}
      </Table>
      <Pager path="/users" query={query} page={page} {...pager} />
    </>
  );
}
