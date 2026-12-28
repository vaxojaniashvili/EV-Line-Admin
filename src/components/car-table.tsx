import { carCommands } from '@/lib/commands';
import { formatGel, formatPhone } from '@/lib/format';
import { FUELS } from '@/lib/labels';
import type { Car, Settings } from '@/lib/types';

import { CommandMenu } from './commands';
import { CarLine, carStatus, Cell, type Column, StatusPill, Table } from './ui';

const COLUMNS: Column[] = [
  { title: 'მანქანა' },
  { title: 'მფლობელი', className: 'hidden md:table-cell' },
  { title: 'დღეში', className: 'hidden sm:table-cell' },
  { title: 'საწვავი', className: 'hidden xl:table-cell' },
  { title: 'ჯავშნები', className: 'hidden lg:table-cell' },
  { title: 'სტატუსი' },
];

export function CarTable({ cars, settings }: { cars: Car[]; settings: Settings }) {
  return (
    <Table columns={COLUMNS}>
      {cars.map((car) => (
        <tr key={car.id}>
          <Cell>
            <CarLine car={car} href={`/cars/${car.id}`} />
          </Cell>
          <Cell className="hidden md:table-cell">
            {car.isCompany ? (
              <StatusPill status="company" />
            ) : (
              <>
                <span className="block max-w-44 truncate font-medium">{car.owner.name}</span>
                <span className="text-xs whitespace-nowrap text-muted tabular-nums">
                  {formatPhone(car.owner.phone)}
                </span>
              </>
            )}
          </Cell>
          <Cell className="hidden whitespace-nowrap tabular-nums sm:table-cell">
            {formatGel(car.pricePerDay)}
          </Cell>
          <Cell className="hidden xl:table-cell">{FUELS[car.fuel]}</Cell>
          <Cell className="hidden tabular-nums lg:table-cell">{car.rentals}</Cell>
          <Cell>
            <span className="flex flex-wrap gap-1.5">
              <StatusPill status={carStatus(car)} />
              {car.featured && (
                <span className="hidden sm:inline">
                  <StatusPill status="featured" />
                </span>
              )}
            </span>
          </Cell>
          <Cell>
            <CommandMenu
              label={`${car.brand} ${car.model}`}
              links={[
                { href: `/cars/${car.id}`, label: 'დეტალები' },
                { href: `/cars/${car.id}/edit`, label: 'რედაქტირება' },
              ]}
              commands={carCommands(car, settings.rejectReasons)}
            />
          </Cell>
        </tr>
      ))}
    </Table>
  );
}
