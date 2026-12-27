import type { Metadata } from 'next';
import { Suspense } from 'react';

import { Decision } from '@/components/decision';
import { Photos } from '@/components/photos';
import {
  Card,
  Empty,
  Fact,
  ListSkeleton,
  PageTitle,
  Pager,
  PersonLine,
  StatusPill,
  Tabs,
} from '@/components/ui';
import { api } from '@/lib/api';
import { formatDateTime, formatGel } from '@/lib/format';
import { readChoice, readPage, type Search } from '@/lib/search';
import type { Page, Rental } from '@/lib/types';

export const metadata: Metadata = { title: 'ჯავშნები' };

const TABS: [string, string][] = [
  ['all', 'ყველა'],
  ['pending', 'ელოდება'],
  ['cancelRequested', 'გაუქმების მოთხოვნა'],
  ['confirmed', 'დადასტურებული'],
  ['active', 'გზაშია'],
  ['completed', 'დასრულებული'],
  ['declined', 'უარი ეთქვა'],
  ['cancelled', 'გაუქმებული'],
];

export default function RentalsPage({ searchParams }: PageProps<'/rentals'>) {
  return (
    <>
      <PageTitle
        title="ჯავშნები"
        text="ჩვენს მანქანებზე ჯავშანს აქედან ადასტურებ. სხვის მანქანაზე მისი მფლობელი პასუხობს. გაუქმებას შენ ან მფლობელი ეთანხმებით."
      />
      <Suspense fallback={<ListSkeleton />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: { searchParams: Search }) {
  const search = await searchParams;
  const status = readChoice(search.status, TABS);
  const page = readPage(search.page);
  const filter = status === 'all' ? '' : `&status=${status}`;
  const { items, ...pager } = await api<Page<Rental>>(`/admin/rentals?page=${page}${filter}`);
  return (
    <>
      <Tabs path="/rentals" current={status} tabs={TABS} />
      {!items.length && <Empty text="ჯავშანი არ არის." />}
      <div className="grid gap-4">
        {items.map((rental) => (
          <Card key={rental.id} className="grid gap-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">
                  {rental.car.brand} {rental.car.model}
                </h2>
                <p className="text-sm text-muted">{rental.car.plate}</p>
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                {rental.cancelRequest === 'pending' && <StatusPill status="cancelRequested" />}
                <StatusPill status={rental.status} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <PersonLine person={rental.renter} label="ქირაობს" />
              <PersonLine person={rental.owner} label="მფლობელი" />
            </div>
            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <Fact label="იწყება">{formatDateTime(rental.startsAt)}</Fact>
              <Fact label="მთავრდება">{formatDateTime(rental.endsAt)}</Fact>
              <Fact label="ვადა">{rental.days} დღე</Fact>
              <Fact label="სულ">{formatGel(rental.total)}</Fact>
              {rental.commission > 0 && <Fact label="საკომისიო">{formatGel(rental.commission)}</Fact>}
            </dl>
            <Photos photos={rental.pickupPhotos} title="აყვანისას" />
            <Photos photos={rental.returnPhotos} title="დაბრუნებისას" />
            {rental.cancelRequest === 'pending' && (
              <Decision
                key="cancellation"
                kind="cancellation"
                id={rental.id}
                yes="გაუქმებაზე თანხმობა"
                no="ჯავშანი ძალაში დარჩეს"
                confirmYes="მომხმარებელს ჯავშნის გაუქმება სურს. დაეთანხმო? უკან ვეღარ დააბრუნებ."
              />
            )}
            {rental.canAnswer && (
              <Decision
                key="rental"
                kind="rental"
                id={rental.id}
                yes="დადასტურება"
                no="უარის თქმა"
                confirmNo="უარი უთხრა ამ ჯავშანს? უკან ვეღარ დააბრუნებ."
              />
            )}
          </Card>
        ))}
      </div>
      <Pager path="/rentals" query={`status=${status}`} page={page} {...pager} />
    </>
  );
}
