import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CommandButtons } from '@/components/commands';
import { Photos } from '@/components/photos';
import { RentalStatus } from '@/components/rental-table';
import {
  Card,
  CarLine,
  Fact,
  Facts,
  Notice,
  PageSkeleton,
  PageTitle,
  paymentStatus,
  PersonLine,
  PlaceLink,
  StatusPill,
} from '@/components/ui';
import { api, readId } from '@/lib/api';
import { rentalCommands } from '@/lib/commands';
import { formatDateTime, formatGel } from '@/lib/format';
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
  const { car, renter, owner, place, pickup, paidAmount, total } = rental;
  const payment = paymentStatus(rental);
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
          <Notice>{renter.name} გაუქმებას ითხოვს. პასუხი შეგიძლია შენ ან მფლობელმა გასცეთ.</Notice>
        )}
        {waitsForOwner && rental.cancelRequest !== 'pending' && <Notice>მფლობელის პასუხს ელოდება.</Notice>}
        {rental.status === 'cancelled' && paidAmount > 0 && (
          <Notice>
            ჯავშანი გაუქმდა, მაგრამ {formatGel(paidAmount)} გადახდილია. თუ საჭიროა, თანხა დააბრუნე და გადახდის
            ნიშანი მოხსენი.
          </Notice>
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
            <Fact label="საიდან აიყვანს">
              {place ? <PlaceLink place={place}>{place.address}</PlaceLink> : <Pickup pickup={pickup} />}
            </Fact>
            {rental.deliveryAddress && <Fact label="სად მივუყვანოთ">{rental.deliveryAddress}</Fact>}
            <Fact label="სულ">{formatGel(total)}</Fact>
            {payment && (
              <Fact label="გადახდა">
                <StatusPill status={payment} />
                {payment === 'rentPartly' && (
                  <span className="mt-1.5 block">
                    მიღებულია {formatGel(paidAmount)}, დარჩა {formatGel(total - paidAmount)}
                  </span>
                )}
              </Fact>
            )}
            {rental.commission > 0 && (
              <>
                <Fact label="ჩვენი საკომისიო">{formatGel(rental.commission)}</Fact>
                <Fact label="მფლობელს რჩება">{formatGel(total - rental.commission)}</Fact>
              </>
            )}
            {rental.extras.length > 0 && (
              <Fact label="დამატებები">{rental.extras.map(({ ka }) => ka).join(', ')}</Fact>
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

function Pickup({ pickup }: Pick<Rental, 'pickup'>) {
  if (!pickup) return 'უცნობია';
  const { name, address, position } = pickup;
  return (
    <>
      {position ? <PlaceLink place={position}>{name.ka}</PlaceLink> : name.ka}
      <span className="block text-xs font-normal text-muted">{address.ka}</span>
    </>
  );
}
