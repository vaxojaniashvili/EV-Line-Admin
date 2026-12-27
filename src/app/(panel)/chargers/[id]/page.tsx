import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { ChargerForm } from '@/components/charger-form';
import { CommandButtons } from '@/components/commands';
import { PageSkeleton, PageTitle } from '@/components/ui';
import { api, readId } from '@/lib/api';
import { chargerCommands } from '@/lib/commands';
import type { Charger } from '@/lib/types';

export const metadata: Metadata = { title: 'დამტენი' };

export default function ChargerPage({ params }: PageProps<'/chargers/[id]'>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Edit params={params} />
    </Suspense>
  );
}

async function Edit({ params }: { params: Promise<{ id: string }> }) {
  const id = await readId(params);
  const charger = (await api<Charger[]>('/chargers')).find((item) => item.id === id);
  if (!charger) notFound();
  const commands = chargerCommands(charger).map((command) => ({ ...command, leaveTo: '/chargers' }));
  return (
    <>
      <PageTitle back={['/chargers', 'დამტენები']} title={charger.name.ka} text={charger.address.ka}>
        <CommandButtons commands={commands} />
      </PageTitle>
      <ChargerForm charger={charger} />
    </>
  );
}
