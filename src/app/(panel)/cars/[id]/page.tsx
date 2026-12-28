import { Pencil } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { button } from '@/components/button';
import { CommandButtons } from '@/components/commands';
import { Photos } from '@/components/photos';
import { RentalTable } from '@/components/rental-table';
import {
  Card,
  carStatus,
  Fact,
  Facts,
  Notice,
  PageSkeleton,
  PageTitle,
  PersonLine,
  PlaceLink,
  StatusPill,
} from '@/components/ui';
import { api, readId, readSettings } from '@/lib/api';
import { carCommands } from '@/lib/commands';
import { formatDateTime, formatGel } from '@/lib/format';
import { FUELS } from '@/lib/labels';
import type { Car, Page, Rental } from '@/lib/types';

export const metadata: Metadata = { title: 'მანქანა' };

export default function CarPage({ params }: PageProps<'/cars/[id]'>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Details params={params} />
    </Suspense>
  );
}

async function Details({ params }: { params: Promise<{ id: string }> }) {
  const id = await readId(params);
  const [car, { items: rentals }, settings] = await Promise.all([
    api<Car>(`/admin/cars/${id}`),
    api<Page<Rental>>(`/admin/rentals?carId=${id}`),
    readSettings(),
  ]);
  const commands = carCommands(car, settings.rejectReasons).map((command) =>
    command.change === 'deleteCar' ? { ...command, leaveTo: '/cars' } : command,
  );
  const features = settings.features.filter(({ id }) => car.features.includes(id));
  const categories = settings.categories.filter(({ id }) => car.categories.includes(id));
  const points = settings.pickupPoints.filter(({ id }) => car.pickupIds?.includes(id) ?? true);
  return (
    <>
      <PageTitle
        back={['/cars', 'მანქანები']}
        title={
          <>
            {car.brand} {car.model}
            <StatusPill status={carStatus(car)} />
            {car.featured && <StatusPill status="featured" />}
          </>
        }
        text={`დაემატა ${formatDateTime(car.createdAt)}`}
      >
        <Link href={`/cars/${id}/edit`} className={button.plain}>
          <Pencil aria-hidden className="size-4" />
          რედაქტირება
        </Link>
        <CommandButtons commands={commands} />
      </PageTitle>
      <div className="grid gap-4">
        {car.rejectReason && <Notice bad>უარყოფის მიზეზი: {car.rejectReason}</Notice>}
        <Card title="მონაცემები">
          <Facts>
            <Fact label="ნომერი">{car.plate}</Fact>
            <Fact label="ფასი დღეში">{formatGel(car.pricePerDay)}</Fact>
            <Fact label="წელი">{car.year}</Fact>
            <Fact label="საწვავი">{FUELS[car.fuel]}</Fact>
            <Fact label="მარაგი">{car.rangeKm} კმ</Fact>
            <Fact label="ადგილი">{car.seats}</Fact>
            {car.horsepower && <Fact label="ძალა">{car.horsepower} ცხ.ძ.</Fact>}
            {car.acceleration && <Fact label="0–100 კმ/სთ">{car.acceleration} წმ</Fact>}
            {car.isCompany ? (
              <Fact label="მფლობელი">ჩვენი მანქანა</Fact>
            ) : (
              <PersonLine person={car.owner} label="მფლობელი" />
            )}
            {categories.length > 0 && (
              <Fact label="კატეგორია">{categories.map(({ name }) => name.ka).join(', ')}</Fact>
            )}
            <Fact label="სად დგას">
              {car.place ? (
                <PlaceLink place={car.place}>{car.place.address}</PlaceLink>
              ) : (
                points.map(({ name }) => name.ka).join(', ') || 'მითითებული არ არის'
              )}
            </Fact>
          </Facts>
          {(car.description.ka || features.length > 0) && (
            <div className="mt-5 grid gap-3 border-t border-line pt-5">
              {car.description.ka && <p className="max-w-prose text-sm">{car.description.ka}</p>}
              {features.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {features.map(({ id, name }) => (
                    <li key={id} className="rounded-md bg-canvas px-2 py-1 text-xs">
                      {name.ka}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Card>
        <Card title="ფოტოები">
          <Photos photos={car.photos} />
        </Card>
        {Object.keys(car.documents).length > 0 && (
          <Card title="საბუთები">
            <Photos photos={car.documents} />
          </Card>
        )}
        {rentals.length > 0 && (
          <section className="mt-2">
            <h2 className="mb-3 font-bold">ჯავშნები</h2>
            <RentalTable rentals={rentals} />
          </section>
        )}
      </div>
    </>
  );
}
