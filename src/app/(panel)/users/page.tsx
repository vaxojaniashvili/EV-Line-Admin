import { Search as SearchIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Form from 'next/form';
import { Suspense } from 'react';

import { Empty, ListSkeleton, PageTitle, Pager, StatusPill } from '@/components/ui';
import { api } from '@/lib/api';
import { formatDate, formatPhone } from '@/lib/format';
import { readPage, type Search } from '@/lib/search';
import type { Page, UserRow } from '@/lib/types';

export const metadata: Metadata = { title: 'მომხმარებლები' };

export default function UsersPage({ searchParams }: PageProps<'/users'>) {
  return (
    <>
      <PageTitle title="მომხმარებლები" text="ყველა, ვინც აპში დარეგისტრირდა." />
      <Suspense fallback={<ListSkeleton />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: { searchParams: Search }) {
  const search = await searchParams;
  const q = typeof search.q === 'string' ? search.q.slice(0, 80) : '';
  const page = readPage(search.page);
  const query = `q=${encodeURIComponent(q)}`;
  const { items, ...pager } = await api<Page<UserRow>>(`/admin/users?${query}&page=${page}`);
  return (
    <>
      <Form action="/users" className="relative mb-5 max-w-md">
        <SearchIcon aria-hidden className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          name="q"
          defaultValue={q}
          aria-label="ძებნა"
          placeholder="სახელი ან ტელეფონი"
          className="w-full rounded-full border border-line bg-surface py-3 pr-5 pl-11 text-sm"
        />
      </Form>
      {!items.length ? (
        <Empty text="ვერავინ მოიძებნა." />
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-line bg-surface">
          <table className="w-full min-w-3xl text-left text-sm">
            <thead className="text-xs text-muted">
              <tr>
                {['სახელი', 'ტელეფონი', 'საბუთები', 'მანქანები', 'ქირაობები', 'დარეგისტრირდა'].map(
                  (title) => (
                    <th key={title} scope="col" className="px-5 py-4 font-medium">
                      {title}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {items.map((user) => (
                <tr key={user.id} className="border-t border-line">
                  <td className="px-5 py-4 font-semibold">
                    {user.name}
                    {user.role === 'admin' && <span className="ml-2 text-xs text-primary">ადმინი</span>}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap tabular-nums">{formatPhone(user.phone)}</td>
                  <td className="px-5 py-4">
                    <StatusPill status={user.verification} />
                  </td>
                  <td className="px-5 py-4 tabular-nums">{user.cars}</td>
                  <td className="px-5 py-4 tabular-nums">{user.rentals}</td>
                  <td className="px-5 py-4 whitespace-nowrap">{formatDate(user.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager path="/users" query={query} page={page} {...pager} />
    </>
  );
}
