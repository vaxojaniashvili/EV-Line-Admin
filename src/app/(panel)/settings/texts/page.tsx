import type { Metadata } from 'next';
import { Suspense } from 'react';

import { TextsForm } from '@/components/texts-form';
import { PageSkeleton } from '@/components/ui';
import { readSettings } from '@/lib/api';

export const metadata: Metadata = { title: 'ტექსტები' };

export default function TextsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Edit />
    </Suspense>
  );
}

async function Edit() {
  const { announcement, promo, terms, privacy, promoImageUrl } = await readSettings();
  const values = { announcement, promo, terms, privacy };
  return <TextsForm key={JSON.stringify(values)} values={values} promoImageUrl={promoImageUrl} />;
}
