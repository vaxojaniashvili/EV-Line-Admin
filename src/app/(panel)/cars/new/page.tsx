import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CarForm } from '@/components/car-form';
import { PageSkeleton, PageTitle } from '@/components/ui';
import { readSettings } from '@/lib/api';

export const metadata: Metadata = { title: 'ახალი მანქანა' };

export default function NewCarPage() {
  return (
    <>
      <PageTitle
        back={['/cars', 'მანქანები']}
        title="ჩვენი მანქანის დამატება"
        text="შენახვისთანავე აპში გამოჩნდება."
      />
      <Suspense fallback={<PageSkeleton />}>
        <NewCar />
      </Suspense>
    </>
  );
}

const NewCar = async () => <CarForm settings={await readSettings()} />;
