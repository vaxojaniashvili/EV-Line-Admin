'use client';

import type { FormReader } from '@/lib/form';
import type { SettingsValues } from '@/lib/types';

import { PositionField, TextFields } from './fields';
import { ListEditor } from './list-editor';
import { SettingsForm } from './settings-form';

type Pickup = Pick<SettingsValues, 'pickupPoints'>;

const read = (form: FormReader): Pickup => ({
  pickupPoints: form.list('pickupPoints', (name, id) => ({
    id,
    name: form.texts(`${name}-name`),
    address: form.texts(`${name}-address`),
    position: form.optionalPosition(`${name}-position`),
  })),
});

export const PickupForm = ({ values }: { values: Pickup }) => (
  <SettingsForm read={read}>
    {(wrong) => (
      <ListEditor
        name="pickupPoints"
        title="აყვანის ადგილები"
        hint="აქედან აჰყავთ ჩვენი მანქანები. თუ მანქანა ყველა ადგილზეა, ახალიც თავისით დაემატება. სხვა მანქანაზე თვითონ მონიშნე."
        empty="ადგილი ჯერ არ არის."
        items={values.pickupPoints}
        max={50}
        heading={(point) => (
          <>
            {point.name.ka}{' '}
            {!point.position && <span className="font-normal text-warning">კოორდინატები აკლია</span>}
          </>
        )}
      >
        {(name, point) => (
          <>
            <TextFields
              name={`${name}-name`}
              label="სახელი"
              value={point?.name}
              maxLength={80}
              invalid={wrong(`${name}-name`)}
              required
            />
            <TextFields
              name={`${name}-address`}
              label="მისამართი"
              value={point?.address}
              maxLength={160}
              invalid={wrong(`${name}-address`)}
              required
            />
            <div>
              <PositionField
                name={`${name}-position`}
                value={point?.position}
                invalid={wrong(`${name}-position`)}
              />
              <p className="mt-1 text-xs text-muted">
                თუ ცარიელს დატოვებ, აპში გზის ჩვენების ღილაკი არ გამოჩნდება.
              </p>
            </div>
          </>
        )}
      </ListEditor>
    )}
  </SettingsForm>
);
