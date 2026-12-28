import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { CarTable } from '@/components/car-table';
import { CommandButtons } from '@/components/commands';
import { Photos } from '@/components/photos';
import { RentalTable } from '@/components/rental-table';
import { UserName } from '@/components/user-name';
import { Card, Fact, Facts, PageSkeleton, PageTitle, StatusPill } from '@/components/ui';
import { api, readId, readSettings } from '@/lib/api';
import { documentCommands, userCommands } from '@/lib/commands';
import { formatDate, formatDateTime, formatGel, formatPhone } from '@/lib/format';
import type { Car, Page, Rental, UserDetails } from '@/lib/types';

export const metadata: Metadata = { title: 'მომხმარებელი' };

export default function UserPage({ params }: PageProps<'/users/[id]'>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Details params={params} />
    </Suspense>
  );
}

async function Details({ params }: { params: Promise<{ id: string }> }) {
  const id = await readId(params);
  const [user, cars, rentals, settings] = await Promise.all([
    api<UserDetails>(`/admin/users/${id}`),
    api<Page<Car>>(`/admin/cars?ownerId=${id}`),
    api<Page<Rental>>(`/admin/rentals?userId=${id}`),
    readSettings(),
  ]);
  const { documents, balance } = user;
  const heading = (title: string, path: string, { total, items }: Page<unknown>) => (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="font-bold">
        {title} <span className="font-normal text-muted">{total}</span>
      </h2>
      {total > items.length && (
        <Link href={`${path}?q=${user.phone}`} className="text-sm font-medium text-primary hover:underline">
          ყველა
        </Link>
      )}
    </div>
  );
  return (
    <>
      <PageTitle
        back={['/users', 'მომხმარებლები']}
        title={
          <>
            {user.name}
            {user.blockedAt && <StatusPill status="blocked" />}
            {user.role === 'admin' && <StatusPill status="admin" />}
          </>
        }
        text={
          <a href={`tel:+995${user.phone}`} className="tabular-nums hover:text-primary">
            {formatPhone(user.phone)}
          </a>
        }
      >
        <UserName id={id} name={user.name} />
        <CommandButtons commands={userCommands(user)} />
      </PageTitle>
      <div className="grid gap-4">
        {user.role !== 'admin' && (
          <>
            <Card>
              <Facts>
                <Fact label="დარეგისტრირდა">{formatDate(user.createdAt)}</Fact>
                <Fact label="ბალანსი">{formatGel(balance.available)}</Fact>
                <Fact label="ჯერ ვერ გაიტანს">{formatGel(balance.held)}</Fact>
                <Fact label="ქირაობს">{user.rentals}-ჯერ</Fact>
              </Facts>
            </Card>
            <Card title="საბუთები" aside={<StatusPill status={user.verification} />}>
              {documents ? (
                <div className="grid gap-5">
                  <Photos photos={documents.photos} />
                  {documents.reason && <p className="text-sm text-danger">მიზეზი: {documents.reason}</p>}
                  <div className="flex flex-wrap items-center gap-2 border-t border-line pt-5">
                    <CommandButtons commands={documentCommands(documents, settings.rejectReasons)} />
                    <span className="text-xs text-muted sm:ml-auto">
                      გამოგზავნა {formatDateTime(documents.submittedAt)}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted">ჯერ არ გამოუგზავნია.</p>
              )}
            </Card>
          </>
        )}
        {cars.items.length > 0 && (
          <section className="mt-2">
            {heading('მანქანები', '/cars', cars)}
            <CarTable cars={cars.items} settings={settings} />
          </section>
        )}
        {rentals.items.length > 0 && (
          <section className="mt-2">
            {heading('ჯავშნები', '/rentals', rentals)}
            <RentalTable rentals={rentals.items} />
          </section>
        )}
      </div>
    </>
  );
}
