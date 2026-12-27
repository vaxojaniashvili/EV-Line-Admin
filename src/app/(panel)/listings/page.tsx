import { MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import { Suspense } from 'react';

import { Decision } from '@/components/decision';
import { Photos } from '@/components/photos';
import { Card, Empty, Fact, ListSkeleton, PageTitle, PersonLine, StatusPill, Tabs } from '@/components/ui';
import { api } from '@/lib/api';
import { formatDateTime, formatGel } from '@/lib/format';
import { REVIEW_TABS, readChoice, type Search } from '@/lib/search';
import type { Listing } from '@/lib/types';

export const metadata: Metadata = { title: 'მანქანები' };

const REASONS = [
  'ფოტოები ბუნდოვანია',
  'ტექპასპორტი არ იკითხება',
  'ნომერი არ ემთხვევა',
  'მფლობელი არ ემთხვევა',
];

export default function ListingsPage({ searchParams }: PageProps<'/listings'>) {
  return (
    <>
      <PageTitle title="მანქანები" text="დამტკიცების შემდეგ მანქანა აპში მაშინვე გამოჩნდება." />
      <Suspense fallback={<ListSkeleton />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function List({ searchParams }: { searchParams: Search }) {
  const status = readChoice((await searchParams).status, REVIEW_TABS);
  const cars = await api<Listing[]>(`/admin/listings?status=${status}`);
  return (
    <>
      <Tabs path="/listings" current={status} tabs={REVIEW_TABS} />
      {!cars.length && <Empty text="აქ არაფერია." />}
      <div className="grid gap-4">
        {cars.map((car) => (
          <Card key={car.id} className="grid gap-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">
                  {car.brand} {car.model}
                </h2>
                <p className="text-sm text-muted">{formatDateTime(car.createdAt)}</p>
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                {car.paused && <StatusPill status="paused" />}
                <StatusPill status={car.status} />
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              <Fact label="ნომერი">{car.plate}</Fact>
              <Fact label="წელი">{car.year}</Fact>
              <Fact label="დღეში">{formatGel(car.pricePerDay)}</Fact>
              <Fact label="საწვავი">{car.fuel === 'electric' ? 'ელექტრო' : 'ჰიბრიდი'}</Fact>
              <Fact label="მარაგი">{car.rangeKm} კმ</Fact>
              <Fact label="ადგილი">{car.seats}</Fact>
            </dl>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <PersonLine person={car.owner} label="მფლობელი" />
              {car.place && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${car.place.latitude},${car.place.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  <MapPin aria-hidden className="size-4 shrink-0" />
                  {car.place.address}
                </a>
              )}
            </div>
            {car.description.ka && <p className="max-w-prose text-sm">{car.description.ka}</p>}
            <Photos photos={car.photos} title="მანქანა" />
            <Photos photos={car.documents} title="საბუთები" />
            {car.rejectReason && <p className="text-sm text-danger">მიზეზი: {car.rejectReason}</p>}
            {car.status === 'pending' && (
              <Decision kind="listing" id={car.id} yes="დამტკიცება" no="უარყოფა" reasons={REASONS} />
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
