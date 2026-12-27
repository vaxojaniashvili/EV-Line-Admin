import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { button } from '@/components/button';
import { CommandMenu } from '@/components/commands';
import { Cell, type Column, Empty, PageTitle, Table, TableSkeleton } from '@/components/ui';
import { api } from '@/lib/api';
import { chargerCommands } from '@/lib/commands';
import type { Charger } from '@/lib/types';

export const metadata: Metadata = { title: 'დამტენები' };

const COLUMNS: Column[] = [
  { title: 'სადგური' },
  { title: 'სიმძლავრე', className: 'hidden sm:table-cell' },
  { title: 'ფასი', className: 'hidden md:table-cell' },
  { title: 'თავისუფალია' },
];

export default function ChargersPage() {
  return (
    <>
      <PageTitle title="დამტენები" text="სადგურები, რომლებიც აპის რუკაზე ჩანს.">
        <Link href="/chargers/new" className={button.main}>
          <Plus aria-hidden className="size-4" />
          დამტენის დამატება
        </Link>
      </PageTitle>
      <Suspense fallback={<TableSkeleton />}>
        <List />
      </Suspense>
    </>
  );
}

const freeNow = ({ connectors }: Charger, now = Date.now()) =>
  connectors.filter(
    ({ state }) => state.status === 'available' || (state.status === 'busy' && state.endsAt <= now),
  ).length;

async function List() {
  const chargers = await api<Charger[]>('/chargers');
  if (!chargers.length) return <Empty text="დამტენი ჯერ არ არის." />;
  return (
    <Table columns={COLUMNS}>
      {chargers.map((charger) => {
        const free = freeNow(charger);
        return (
          <tr key={charger.id}>
            <Cell>
              <Link
                href={`/chargers/${charger.id}`}
                className="block truncate font-semibold hover:text-primary"
              >
                {charger.name.ka}
              </Link>
              <span className="block truncate text-xs text-muted">{charger.address.ka}</span>
            </Cell>
            <Cell className="hidden whitespace-nowrap tabular-nums sm:table-cell">{charger.powerKw} კვტ</Cell>
            <Cell className="hidden whitespace-nowrap tabular-nums md:table-cell">
              {charger.pricePerKwh.toFixed(2)} ₾/კვტსთ
            </Cell>
            <Cell className="whitespace-nowrap tabular-nums">
              <span className={free ? 'font-semibold text-primary' : 'text-muted'}>{free}</span>
              <span className="text-muted"> / {charger.connectors.length}</span>
            </Cell>
            <Cell>
              <CommandMenu
                label={charger.name.ka}
                links={[{ href: `/chargers/${charger.id}`, label: 'რედაქტირება' }]}
                commands={chargerCommands(charger)}
              />
            </Cell>
          </tr>
        );
      })}
    </Table>
  );
}
