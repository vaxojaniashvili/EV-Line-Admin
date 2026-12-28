import type { Metadata } from 'next';
import { Suspense } from 'react';

import { PricesForm } from '@/components/prices-form';
import { PageSkeleton } from '@/components/ui';
import { readSettings } from '@/lib/api';

export const metadata: Metadata = { title: 'ფასები და ჯავშანი' };

export default function PricesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Edit />
    </Suspense>
  );
}

async function Edit() {
  const { commissionPercent, minWithdrawal, booking, renter, carPrice, discounts, extras } =
    await readSettings();
  const values = { commissionPercent, minWithdrawal, booking, renter, carPrice, discounts, extras };
  return <PricesForm key={JSON.stringify(values)} values={values} />;
}
