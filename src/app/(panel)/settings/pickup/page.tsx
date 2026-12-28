import type { Metadata } from 'next';
import { Suspense } from 'react';

import { PickupForm } from '@/components/pickup-form';
import { PageSkeleton } from '@/components/ui';
import { readSettings } from '@/lib/api';

export const metadata: Metadata = { title: 'აყვანის ადგილები' };

export default function PickupPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Edit />
    </Suspense>
  );
}

async function Edit() {
  const { pickupPoints } = await readSettings();
  const values = { pickupPoints };
  return <PickupForm key={JSON.stringify(values)} values={values} />;
}
