'use client';

import { formatGel } from '@/lib/format';
import type { FormReader } from '@/lib/form';
import { ICONS } from '@/lib/labels';
import type { Discount, SettingsValues } from '@/lib/types';

import { CheckField, Field, Labelled, TextFields } from './fields';
import { ListEditor } from './list-editor';
import { Select } from './select';
import { SettingsForm } from './settings-form';
import { Card } from './ui';

type Prices = Pick<
  SettingsValues,
  'commissionPercent' | 'minWithdrawal' | 'booking' | 'renter' | 'carPrice' | 'discounts' | 'extras'
>;

function read(form: FormReader): Prices {
  const prices = {
    commissionPercent: form.number('commissionPercent'),
    minWithdrawal: form.number('minWithdrawal'),
    booking: { maxDays: form.number('maxDays'), startWithinDays: form.number('startWithinDays') },
    renter: { minAge: form.number('minAge'), minExperience: form.number('minExperience') },
    carPrice: { min: form.number('priceMin'), max: form.number('priceMax') },
  };
  if (prices.carPrice.min > prices.carPrice.max)
    form.fail('priceMax', 'ყველაზე მაღალი ფასი ყველაზე დაბალზე ნაკლებია.');
  const used = new Set<number>();
  const discounts = form.list('discounts', (name): Discount => {
    const days = form.number(`${name}-days`);
    if (used.has(days)) form.fail(`${name}-days`, `${days} დღეზე ფასდაკლება ორჯერ წერია.`);
    used.add(days);
    return { days, percent: form.number(`${name}-percent`) };
  });
  const extras = form.list('extras', (name, id) => ({
    id,
    icon: form.text(`${name}-icon`),
    name: form.texts(`${name}-name`),
    note: form.optionalTexts(`${name}-note`),
    pricePerDay: form.number(`${name}-price`),
    active: form.has(`${name}-active`),
    needsAddress: form.has(`${name}-address`),
  }));
  return { ...prices, discounts, extras };
}

const grid = 'grid gap-4 sm:grid-cols-2';

export function PricesForm({ values }: { values: Prices }) {
  const number = { type: 'number', required: true };
  return (
    <SettingsForm read={read}>
      {(wrong) => (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="საკომისიო და გატანა">
              <div className={grid}>
                <Field
                  {...number}
                  name="commissionPercent"
                  label="ჩვენი საკომისიო, %"
                  min={0}
                  max={90}
                  defaultValue={values.commissionPercent}
                  invalid={wrong('commissionPercent')}
                  hint="მოქმედებს მხოლოდ ახალ ჯავშნებზე. ძველ ჯავშნებს ძველი პროცენტი რჩება."
                />
                <Field
                  {...number}
                  name="minWithdrawal"
                  label="გასატანი თანხა მინიმუმ, ₾"
                  min={1}
                  max={10000}
                  defaultValue={values.minWithdrawal}
                  invalid={wrong('minWithdrawal')}
                  hint="მფლობელი ამაზე ნაკლებს ვერ გაიტანს."
                />
              </div>
            </Card>
            <Card title="ჯავშანი">
              <div className={grid}>
                <Field
                  {...number}
                  name="maxDays"
                  label="მაქსიმუმ რამდენი დღით"
                  min={1}
                  max={365}
                  defaultValue={values.booking.maxDays}
                  invalid={wrong('booking')}
                  hint="ერთი ქირაობის ყველაზე დიდი ვადა."
                />
                <Field
                  {...number}
                  name="startWithinDays"
                  label="რამდენი დღით ადრე"
                  min={1}
                  max={365}
                  defaultValue={values.booking.startWithinDays}
                  invalid={wrong('booking')}
                  hint="დღევანდელი დღის ჩათვლით. 14 ნიშნავს ორ კვირას."
                />
              </div>
            </Card>
            <Card title="ვის შეუძლია ქირაობა">
              <div className={grid}>
                <Field
                  {...number}
                  name="minAge"
                  label="ასაკი მინიმუმ, წელი"
                  min={18}
                  max={80}
                  defaultValue={values.renter.minAge}
                  invalid={wrong('renter')}
                />
                <Field
                  {...number}
                  name="minExperience"
                  label="მართვის სტაჟი მინიმუმ, წელი"
                  min={0}
                  max={30}
                  defaultValue={values.renter.minExperience}
                  invalid={wrong('renter')}
                />
              </div>
              <p className="mt-3 text-xs text-muted">
                მომხმარებელი ამას საბუთების გაგზავნისას ადასტურებს. შენ საბუთებში გადაამოწმე.
              </p>
            </Card>
            <Card title="რა ფასს დაადებს მფლობელი">
              <div className={grid}>
                <Field
                  {...number}
                  name="priceMin"
                  label="დღეში მინიმუმ, ₾"
                  min={1}
                  max={100000}
                  defaultValue={values.carPrice.min}
                  invalid={wrong('priceMin') || wrong('carPrice')}
                />
                <Field
                  {...number}
                  name="priceMax"
                  label="დღეში მაქსიმუმ, ₾"
                  min={1}
                  max={100000}
                  defaultValue={values.carPrice.max}
                  invalid={wrong('priceMax') || wrong('carPrice')}
                />
              </div>
              <p className="mt-3 text-xs text-muted">შენ პანელიდან ნებისმიერ ფასს დაადებ.</p>
            </Card>
          </div>
          <ListEditor
            name="discounts"
            title="ფასდაკლება"
            hint="რაც უფრო დიდი ვადით იქირავებს, მით იაფი დაუჯდება. დამატებებს ფასდაკლება არ ეხება."
            empty="ფასდაკლება არ არის."
            items={values.discounts}
            max={10}
            ordered={false}
          >
            {(name, discount) => (
              <div className="grid grid-cols-2 gap-4 sm:max-w-md">
                <Field
                  {...number}
                  name={`${name}-days`}
                  label="რამდენი დღიდან"
                  min={2}
                  max={365}
                  defaultValue={discount?.days}
                  invalid={wrong(`${name}-days`)}
                />
                <Field
                  {...number}
                  name={`${name}-percent`}
                  label="ფასდაკლება, %"
                  min={0}
                  max={90}
                  defaultValue={discount?.percent}
                />
              </div>
            )}
          </ListEditor>
          <ListEditor
            name="extras"
            title="დამატებები"
            hint="რასაც მომხმარებელი ჯავშანს დაუმატებს. უკვე დაჯავშნილს ძველი სახელი და ფასი რჩება."
            empty="დამატება არ არის."
            items={values.extras}
            max={20}
            heading={(extra) => (
              <>
                {extra.name.ka}{' '}
                <span className="font-normal whitespace-nowrap text-muted">
                  {extra.active ? `${formatGel(extra.pricePerDay)} დღეში` : 'გამორთულია'}
                </span>
              </>
            )}
          >
            {(name, extra) => (
              <>
                <TextFields
                  name={`${name}-name`}
                  label="სახელი"
                  value={extra?.name}
                  maxLength={60}
                  invalid={wrong(`${name}-name`)}
                  required
                />
                <TextFields
                  name={`${name}-note`}
                  label="რა შედის, პირობები"
                  value={extra?.note}
                  rows={3}
                  maxLength={400}
                  invalid={wrong(`${name}-note`)}
                />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Field
                    {...number}
                    name={`${name}-price`}
                    label="ფასი დღეში, ₾"
                    min={0}
                    max={1000}
                    defaultValue={extra?.pricePerDay}
                  />
                  <Labelled label="ნიშანი">
                    <Select
                      label="ნიშანი"
                      name={`${name}-icon`}
                      defaultValue={extra?.icon ?? 'star'}
                      choices={Object.entries(ICONS)}
                    />
                  </Labelled>
                  <CheckField
                    name={`${name}-active`}
                    label="ჩანს აპში"
                    hint="გამორთულს ვერავინ აირჩევს."
                    defaultChecked={extra?.active ?? true}
                  />
                  <CheckField
                    name={`${name}-address`}
                    label="სჭირდება მისამართი"
                    hint="მაგალითად, მანქანის მიყვანას."
                    defaultChecked={extra?.needsAddress}
                  />
                </div>
              </>
            )}
          </ListEditor>
        </>
      )}
    </SettingsForm>
  );
}
