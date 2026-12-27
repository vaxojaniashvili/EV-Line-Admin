import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CommandButtons } from '@/components/commands';
import { Photos } from '@/components/photos';
import { RentalStatus } from '@/components/rental-table';
import { Card, CarLine, Fact, Facts, PageSkeleton, PageTitle, PersonLine } from '@/components/ui';
import { api, readId } from '@/lib/api';
import { rentalCommands } from '@/lib/commands';
import { formatDateTime, formatGel, mapUrl } from '@/lib/format';
import { EXTRAS, PICKUPS } from '@/lib/labels';
import type { Rental } from '@/lib/types';

export const metadata: Metadata = { title: 'ჯავშანი' };

export default function RentalPage({ params }: PageProps<'/rentals/[id]'>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Details params={params} />
    </Suspense>
  );
}

async function Details({ params }: { params: Promise<{ id: string }> }) {
  const rental = await api<Rental>(`/admin/rentals/${await readId(params)}`);
  const { car, renter, owner, place } = rental;
  const waitsForOwner = rental.status === 'pending' && !rental.canAnswer && !rental.isCompany;
  return (
    <>
      <PageTitle
        back={['/rentals', 'ჯავშნები']}
        title={
          <>
            {car.brand} {car.model}
            <RentalStatus rental={rental} />
          </>
        }
        text={`დაიჯავშნა ${formatDateTime(rental.createdAt)}`}
      >
        <CommandButtons commands={rentalCommands(rental)} />
      </PageTitle>
      <div className="grid gap-4">
        {rental.cancelRequest === 'pending' && (
          <p className="rounded-xl bg-warning-soft px-5 py-4 text-sm text-warning">
            {renter.name} გაუქმებას ითხოვს. პასუხი შეგიძლია შენ ან მფლობელმა გასცეთ.
          </p>
        )}
        {waitsForOwner && rental.cancelRequest !== 'pending' && (
          <p className="rounded-xl bg-warning-soft px-5 py-4 text-sm text-warning">
            მფლობელის პასუხს ელოდება.
          </p>
        )}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CarLine car={car} href={`/cars/${car.id}`} />
          </Card>
          <Card>
            <PersonLine person={renter} label="ქირაობს" />
          </Card>
          <Card>
            {rental.isCompany ? (
              <Fact label="მფლობელი">ჩვენი მანქანა</Fact>
            ) : (
              <PersonLine person={owner} label="მფლობელი" />
            )}
          </Card>
        </div>
        <Card title="დეტალები">
          <Facts>
            <Fact label="იწყება">{formatDateTime(rental.startsAt)}</Fact>
            <Fact label="მთავრდება">{formatDateTime(rental.endsAt)}</Fact>
            <Fact label="ვადა">{rental.days} დღე</Fact>
            <Fact label="აყვანა">
              {place ? (
                <a
                  href={mapUrl(place)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary hover:underline"
                >
                  {place.address}
                </a>
              ) : (
                (PICKUPS[rental.pickupId] ?? rental.pickupId)
              )}
            </Fact>
            <Fact label="სულ">{formatGel(rental.total)}</Fact>
            {rental.commission > 0 && (
              <>
                <Fact label="ჩვენი საკომისიო">{formatGel(rental.commission)}</Fact>
                <Fact label="მფლობელს რჩება">{formatGel(rental.total - rental.commission)}</Fact>
              </>
            )}
            {rental.extras.length > 0 && (
              <Fact label="დამატებები">
                {rental.extras.map((extra) => EXTRAS[extra] ?? extra).join(', ')}
              </Fact>
            )}
            {rental.pickedUpAt && <Fact label="აიყვანა">{formatDateTime(rental.pickedUpAt)}</Fact>}
            {rental.returnedAt && <Fact label="დააბრუნა">{formatDateTime(rental.returnedAt)}</Fact>}
          </Facts>
        </Card>
        {rental.pickedUpAt && (
          <Card title="ფოტოები აყვანისას">
            <Photos photos={rental.pickupPhotos} />
          </Card>
        )}
        {rental.returnedAt && (
          <Card title="ფოტოები დაბრუნებისას">
            {Object.keys(rental.returnPhotos).length ? (
              <Photos photos={rental.returnPhotos} />
            ) : (
              <p className="text-sm text-muted">ფოტოები არ აიტვირთა, ქირაობა ადმინმა დაასრულა.</p>
            )}
          </Card>
        )}
      </div>
    </>
  );
}
