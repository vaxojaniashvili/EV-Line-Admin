import Link from 'next/link';

import type { Car, PickupPoint } from '@/lib/types';

import { CheckList, Field, PositionField } from './fields';
import { Card } from './ui';

const HINTS = {
  owner: 'აქედან აჰყავთ მანქანა. მისამართი მფლობელმა მიუთითა, შეგიძლია შეუსწორო.',
  ours: 'მონიშნე ადგილები, საიდანაც აიყვანენ, ან ჩაწერე ცალკე მისამართი.',
};

type Props = { car?: Car; points: PickupPoint[]; wrong: (name: string) => boolean };
export function CarPlace({ car, points, wrong }: Props) {
  const atOwner = !!car?.place && !car.isCompany;
  const everywhere = car && !car.place ? points.map(({ id }) => id) : [];
  return (
    <Card title="სად დგას">
      <p className="-mt-2 mb-4 max-w-prose text-sm text-muted">{HINTS[atOwner ? 'owner' : 'ours']}</p>
      {!atOwner && (
        <>
          {points.length ? (
            <CheckList name="pickupIds" items={points} chosen={car?.pickupIds ?? everywhere} />
          ) : (
            <p className="text-sm text-muted">
              აყვანის ადგილები ჯერ არ არის.{' '}
              <Link href="/settings/pickup" className="font-medium text-primary hover:underline">
                დამატება
              </Link>
            </p>
          )}
          <p className="mt-5 mb-3 text-sm text-muted">
            თუ აქ მისამართს ჩაწერ, მანქანას მხოლოდ იქიდან აიყვანენ და მონიშნული ადგილები აღარ გამოჩნდება.
          </p>
        </>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <Field
          name="place-address"
          label="მისამართი"
          minLength={3}
          maxLength={120}
          defaultValue={car?.place?.address}
          invalid={wrong('place-address') || wrong('place')}
          required={atOwner}
        />
        <PositionField
          name="place-position"
          value={car?.place}
          invalid={wrong('place-position') || wrong('place')}
          required={atOwner}
        />
      </div>
    </Card>
  );
}
