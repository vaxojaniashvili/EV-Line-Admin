import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CarForm } from '@/components/car-form';
import { PageSkeleton, PageTitle } from '@/components/ui';
import { api, readId, readSettings } from '@/lib/api';
import type { Car } from '@/lib/types';

export const metadata: Metadata = { title: 'რედაქტირება' };

export default function EditCarPage({ params }: PageProps<'/cars/[id]/edit'>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Edit params={params} />
    </Suspense>
  );
}

async function Edit({ params }: { params: Promise<{ id: string }> }) {
  const id = await readId(params);
  const [car, settings] = await Promise.all([api<Car>(`/admin/cars/${id}`), readSettings()]);
  return (
    <>
      <PageTitle back={[`/cars/${car.id}`, `${car.brand} ${car.model}`]} title="მანქანის რედაქტირება" />
      <CarForm car={car} settings={settings} />
    </>
  );
}
