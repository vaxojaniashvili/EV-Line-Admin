'use client';

import type { FormReader } from '@/lib/form';
import { ICONS } from '@/lib/labels';
import type { SettingsValues, Texts } from '@/lib/types';

import { Field, Labelled, PositionField, TextFields } from './fields';
import { ListEditor } from './list-editor';
import { Select } from './select';
import { SettingsForm } from './settings-form';
import { Card } from './ui';

type Lists = Pick<SettingsValues, 'categories' | 'features' | 'rejectReasons' | 'map' | 'fastChargerKw'>;

const read = (form: FormReader): Lists => ({
  categories: form.list('categories', (name, id) => ({
    id,
    icon: form.text(`${name}-icon`),
    name: form.texts(`${name}-name`),
  })),
  features: form.list('features', (name, id) => ({ id, name: form.texts(`${name}-name`) })),
  rejectReasons: {
    cars: form.list('carReasons', (name) => form.texts(name)),
    documents: form.list('documentReasons', (name) => form.texts(name)),
  },
  map: { ...form.position('position'), city: form.texts('city') },
  fastChargerKw: form.number('fastChargerKw'),
});

export function ListsForm({ values }: { values: Lists }) {
  const reasons = (name: string, title: string, items: Texts[], wrong: (name: string) => boolean) => (
    <ListEditor
      name={name}
      title={title}
      hint="მზა პასუხები უარყოფისას. მომხმარებელი თავის ენაზე დაინახავს."
      empty="მიზეზი ჯერ არ არის."
      items={items}
      max={20}
    >
      {(row, reason) => (
        <TextFields name={row} value={reason} maxLength={200} invalid={wrong(row)} required />
      )}
    </ListEditor>
  );
  return (
    <SettingsForm read={read}>
      {(wrong) => (
        <>
          <ListEditor
            name="categories"
            title="კატეგორიები"
            hint="ელექტრო, ჯიპი და სედანი აპში ყოველთვის არის. აქ დანარჩენი ჩაწერე."
            empty="სხვა კატეგორია არ არის."
            items={values.categories}
            max={20}
          >
            {(name, category) => (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-[10rem_minmax(0,1fr)]">
                <Labelled label="ნიშანი">
                  <Select
                    label="ნიშანი"
                    name={`${name}-icon`}
                    defaultValue={category?.icon ?? 'star'}
                    choices={Object.entries(ICONS)}
                  />
                </Labelled>
                <TextFields
                  name={`${name}-name`}
                  label="სახელი"
                  value={category?.name}
                  maxLength={40}
                  invalid={wrong(`${name}-name`)}
                  required
                />
              </div>
            )}
          </ListEditor>
          <ListEditor
            name="features"
            title="რა აქვს მანქანას"
            hint="თუ აქ წაშლი, მანქანების გვერდზეც აღარ გამოჩნდება."
            empty="სია ცარიელია."
            items={values.features}
            max={60}
          >
            {(name, feature) => (
              <TextFields
                name={`${name}-name`}
                value={feature?.name}
                maxLength={60}
                invalid={wrong(`${name}-name`)}
                required
              />
            )}
          </ListEditor>
          {reasons('carReasons', 'მანქანის უარყოფის მიზეზები', values.rejectReasons.cars, wrong)}
          {reasons('documentReasons', 'საბუთების უარყოფის მიზეზები', values.rejectReasons.documents, wrong)}
          <Card title="რუკა და დამტენები">
            <div className="grid grid-cols-1 gap-4">
              <TextFields
                name="city"
                label="ქალაქი"
                value={values.map.city}
                maxLength={60}
                invalid={wrong('city') || wrong('map')}
                required
              />
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <PositionField
                  name="position"
                  value={values.map}
                  invalid={wrong('position') || wrong('map')}
                  required
                />
                <Field
                  name="fastChargerKw"
                  label="სწრაფი დამტენი, კვტ-დან"
                  type="number"
                  min={1}
                  max={1000}
                  defaultValue={values.fastChargerKw}
                  invalid={wrong('fastChargerKw')}
                  hint="ამ სიმძლავრიდან სადგური სწრაფად ითვლება."
                  required
                />
              </div>
              <p className="text-xs text-muted">აპში რუკა ამ წერტილიდან იხსნება.</p>
            </div>
          </Card>
        </>
      )}
    </SettingsForm>
  );
}
