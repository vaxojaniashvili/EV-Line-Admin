'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useRef, useState, useTransition } from 'react';

import { saveCar } from '@/lib/actions';
import { FormReader } from '@/lib/form';
import { photoSrc } from '@/lib/format';
import { BODIES, FUELS } from '@/lib/labels';
import type { Choices } from '@/lib/search';
import type { Car, Settings } from '@/lib/types';

import { CarPlace } from './car-place';
import { CheckList, Field, FormEnd, Labelled, TextFields } from './fields';
import { PhotoField } from './photo-field';
import { Select } from './select';
import { toast } from './toast';
import { Card } from './ui';
import { useFreshKey } from './use-fresh-key';

const PHOTO_SLOTS = ['front', 'back', 'side', 'interior'];
const SEATS: Choices = Array.from({ length: 9 }, (_, i) => [String(i + 1), String(i + 1)]);

type CarSettings = Pick<Settings, 'features' | 'categories' | 'pickupPoints'>;
type Props = { car?: Car; settings: CarSettings };

const readCar = (form: FormReader) => ({
  brand: form.text('brand'),
  model: form.text('model'),
  plate: form.text('plate'),
  year: form.optionalNumber('year'),
  pricePerDay: form.optionalNumber('pricePerDay'),
  fuel: form.text('fuel'),
  body: form.text('body'),
  seats: form.optionalNumber('seats'),
  rangeKm: form.optionalNumber('rangeKm'),
  acceleration: form.optionalNumber('acceleration'),
  horsepower: form.optionalNumber('horsepower'),
  categories: form.all('categories'),
  features: form.all('features'),
  pickupIds: form.all('pickupIds'),
  place: readPlace(form),
  description: form.anyTexts('description'),
});

function readPlace(form: FormReader) {
  const address = form.text('place-address');
  if (!address && !form.text('place-position')) return null;
  if (address.length < 3) form.fail('place-address', 'ჩაწერე მისამართიც.');
  return { ...form.position('place-position'), address };
}

export const CarForm = (props: Props) => <Form key={useFreshKey()} {...props} />;

function Form({ car, settings }: Props) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [problem, setProblem] = useState<{ error?: string; fields: string[] }>({ fields: [] });
  const photos = useRef<Record<string, Blob>>({});
  const back = car ? `/cars/${car.id}` : '/cars';

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const reader = new FormReader(new FormData(event.currentTarget));
    const values = readCar(reader);
    if (reader.problem) return setProblem(reader.problem);
    const body = new FormData();
    body.set('data', JSON.stringify(values));
    for (const [slot, photo] of Object.entries(photos.current)) body.set(slot, photo, slot);
    startTransition(async () => {
      const result = await saveCar(car?.id ?? null, body);
      if ('error' in result) return setProblem(result);
      toast(car ? 'ცვლილება შენახულია' : 'მანქანა დაემატა');
      router.push(`/cars/${result.id}`);
    });
  };
  const wrong = (name: string) => problem.fields.includes(name);
  const field = (name: string) => ({ name, invalid: wrong(name) });
  const body = car && (['suv', 'sedan'].find((type) => car.categories.includes(type)) ?? 'other');

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-4">
      <Card title="მთავარი">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="მარკა" {...field('brand')} defaultValue={car?.brand} placeholder="Tesla" required />
          <Field
            label="მოდელი"
            {...field('model')}
            defaultValue={car?.model}
            placeholder="Model 3"
            required
          />
          <Field
            label="ნომერი"
            {...field('plate')}
            defaultValue={car?.plate}
            placeholder="AB-123-CD"
            required
          />
          <Field
            label="წელი"
            {...field('year')}
            type="number"
            min={1990}
            defaultValue={car?.year}
            placeholder="2024"
            required
          />
          <Field
            label="ფასი დღეში, ₾"
            {...field('pricePerDay')}
            type="number"
            min={1}
            max={100000}
            defaultValue={car?.pricePerDay}
            placeholder="150"
            required
          />
          <Field
            label="მარაგი, კმ"
            {...field('rangeKm')}
            type="number"
            min={50}
            max={1500}
            defaultValue={car?.rangeKm}
            placeholder="450"
            required
          />
          <Labelled label="საწვავი">
            <Select
              label="საწვავი"
              name="fuel"
              defaultValue={car?.fuel ?? 'electric'}
              choices={Object.entries(FUELS)}
            />
          </Labelled>
          <Labelled label="ძარა">
            <Select
              label="ძარა"
              name="body"
              defaultValue={body ?? 'sedan'}
              choices={Object.entries(BODIES)}
            />
          </Labelled>
          <Labelled label="ადგილი">
            <Select label="ადგილი" name="seats" defaultValue={String(car?.seats ?? 5)} choices={SEATS} />
          </Labelled>
          <Field
            label="ძალა, ცხ.ძ."
            {...field('horsepower')}
            type="number"
            defaultValue={car?.horsepower ?? ''}
            hint="არ არის სავალდებულო"
          />
          <Field
            label="0–100 კმ/სთ, წამი"
            {...field('acceleration')}
            type="number"
            step="0.1"
            defaultValue={car?.acceleration ?? ''}
            hint="არ არის სავალდებულო"
          />
        </div>
      </Card>
      <Card title="ფოტოები">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {PHOTO_SLOTS.map((slot) => (
            <PhotoField
              key={slot}
              slot={slot}
              saved={car?.photos[slot] && photoSrc(car.photos[slot])}
              onPick={(name, photo) => {
                photos.current[name] = photo;
              }}
            />
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">
          პირველი ფოტო მთავარია და სიაში ის ჩანს. დანარჩენი არ არის სავალდებულო.
        </p>
      </Card>
      <CarPlace car={car} points={settings.pickupPoints} wrong={wrong} />
      {settings.categories.length > 0 && (
        <Card title="კატეგორია">
          <CheckList name="categories" items={settings.categories} chosen={car?.categories} />
        </Card>
      )}
      {settings.features.length > 0 && (
        <Card title="რა აქვს">
          <CheckList name="features" items={settings.features} chosen={car?.features} />
        </Card>
      )}
      <Card title="აღწერა">
        <TextFields name="description" value={car?.description} rows={4} maxLength={500} />
      </Card>
      <FormEnd busy={busy} error={problem.error} back={back} />
    </form>
  );
}
