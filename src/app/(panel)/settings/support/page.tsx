import type { Metadata } from 'next';
import { Suspense } from 'react';

import { SupportForm } from '@/components/support-form';
import { SupportWarning } from '@/components/support-warning';
import { PageSkeleton } from '@/components/ui';
import { readSettings } from '@/lib/api';

export const metadata: Metadata = { title: 'დახმარება' };

export default function SupportPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Edit />
    </Suspense>
  );
}

async function Edit() {
  const { support, faq } = await readSettings();
  const values = { support, faq };
  return (
    <div className="grid grid-cols-1 gap-4">
      <SupportWarning support={support} />
      <SupportForm key={JSON.stringify(values)} values={values} />
    </div>
  );
}
