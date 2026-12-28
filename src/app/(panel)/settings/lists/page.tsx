import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ListsForm } from '@/components/lists-form';
import { PageSkeleton } from '@/components/ui';
import { readSettings } from '@/lib/api';

export const metadata: Metadata = { title: 'სიები' };

export default function ListsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Edit />
    </Suspense>
  );
}

async function Edit() {
  const { categories, features, rejectReasons, map, fastChargerKw } = await readSettings();
  const values = { categories, features, rejectReasons, map, fastChargerKw };
  return <ListsForm key={JSON.stringify(values)} values={values} />;
}
