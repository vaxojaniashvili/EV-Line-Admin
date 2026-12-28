import { rentalCommands } from '@/lib/commands';
import { formatDate, formatGel } from '@/lib/format';
import type { Rental } from '@/lib/types';

import { CommandMenu } from './commands';
import { CarLine, Cell, type Column, PersonLine, paymentStatus, StatusPill, Table } from './ui';

const COLUMNS: Column[] = [
  { title: 'მანქანა' },
  { title: 'ქირაობს', className: 'hidden md:table-cell' },
  { title: 'მფლობელი', className: 'hidden xl:table-cell' },
  { title: 'როდის', className: 'hidden lg:table-cell' },
  { title: 'სულ', className: 'hidden sm:table-cell' },
  { title: 'სტატუსი' },
];

export const RentalStatus = ({ rental }: { rental: Rental }) => (
  <StatusPill status={rental.cancelRequest === 'pending' ? 'cancelRequested' : rental.status} />
);

const PAYMENTS = {
  rentPaid: { label: 'გადახდილია', color: 'text-primary' },
  rentPartly: { label: 'ნაწილობრივ', color: 'text-warning' },
  rentUnpaid: { label: 'გადაუხდელია', color: 'text-warning' },
};
function Payment({ rental }: { rental: Rental }) {
  const status = paymentStatus(rental);
  if (!status) return null;
  const { label, color } = PAYMENTS[status];
  return <span className={`block text-xs ${color}`}>{label}</span>;
}

export function RentalTable({ rentals }: { rentals: Rental[] }) {
  return (
    <Table columns={COLUMNS}>
      {rentals.map((rental) => (
        <tr key={rental.id}>
          <Cell>
            <CarLine car={rental.car} href={`/rentals/${rental.id}`} />
          </Cell>
          <Cell className="hidden max-w-48 md:table-cell">
            <PersonLine person={rental.renter} />
          </Cell>
          <Cell className="hidden max-w-48 xl:table-cell">
            {rental.isCompany ? <StatusPill status="company" /> : <PersonLine person={rental.owner} />}
          </Cell>
          <Cell className="hidden whitespace-nowrap lg:table-cell">
            {formatDate(rental.startsAt)}
            <span className="block text-xs text-muted">{rental.days} დღე</span>
          </Cell>
          <Cell className="hidden whitespace-nowrap tabular-nums sm:table-cell">
            {formatGel(rental.total)}
            <Payment rental={rental} />
          </Cell>
          <Cell>
            <RentalStatus rental={rental} />
          </Cell>
          <Cell>
            <CommandMenu
              label={`${rental.car.brand} ${rental.car.model}, ${rental.renter.name}`}
              links={[{ href: `/rentals/${rental.id}`, label: 'დეტალები' }]}
              commands={rentalCommands(rental)}
            />
          </Cell>
        </tr>
      ))}
    </Table>
  );
}
