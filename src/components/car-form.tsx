'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useRef, useState, useTransition } from 'react';

import { saveCar } from '@/lib/actions';
import { photoSrc } from '@/lib/format';
import { BODIES, FEATURES, FUELS } from '@/lib/labels';
import type { Choices } from '@/lib/search';
import type { Car } from '@/lib/types';

import { inputClass } from './button';
import { CheckField, Field, FormEnd, Labelled, LANGUAGES, readNumber } from './fields';
import { PhotoField } from './photo-field';
import { Select } from './select';
import { toast } from './toast';
import { Card } from './ui';
import { useFreshKey } from './use-fresh-key';

const PHOTO_SLOTS = ['front', 'back', 'side', 'interior'];
const SEATS: Choices = Array.from({ length: 9 }, (_, i) => [String(i + 1), String(i + 1)]);

function readForm(form: FormData) {
  const text = (name: string) => String(form.get(name) ?? '').trim();
  return {
    brand: text('brand'),
    model: text('model'),
    plate: text('plate'),
    year: readNumber(form, 'year'),
    pricePerDay: readNumber(form, 'pricePerDay'),
    fuel: text('fuel'),
    body: text('body'),
    seats: readNumber(form, 'seats'),
    rangeKm: readNumber(form, 'rangeKm'),
    acceleration: readNumber(form, 'acceleration'),
    horsepower: readNumber(form, 'horsepower'),
    premium: form.has('premium'),
    features: form.getAll('features'),
    description: Object.fromEntries(LANGUAGES.map(([code]) => [code, text(`description-${code}`)])),
  };
}

/** Adds one of our own cars, or edits any car. */
export const CarForm = (props: { car?: Car }) => <Form key={useFreshKey()} {...props} />;

function Form({ car }: { car?: Car }) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [problem, setProblem] = useState<{ error?: string; fields: string[] }>({ fields: [] });
  const photos = useRef<Record<string, Blob>>({});
  const back = car ? `/cars/${car.id}` : '/cars';

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = new FormData();
    body.set('data', JSON.stringify(readForm(new FormData(event.currentTarget))));
    for (const [slot, photo] of Object.entries(photos.current)) body.set(slot, photo, slot);
    startTransition(async () => {
      const result = await saveCar(car?.id ?? null, body);
      if ('error' in result) return setProblem(result);
      toast(car ? 'ცვლილება შენახულია' : 'მანქანა დაემატა');
      router.push(`/cars/${result.id}`);
    });
  };
  const field = (name: string) => ({ name, invalid: problem.fields.includes(name) });
  const body = car && (['suv', 'sedan'].find((type) => car.categories.includes(type)) ?? 'other');

  return (
    <form onSubmit={submit} className="grid gap-4">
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
            min={30}
            max={5000}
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
          <Labelled label="კატეგორია">
            <CheckField
              name="premium"
              label="პრემიუმ კლასი"
              defaultChecked={car?.categories.includes('premium')}
            />
          </Labelled>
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
      <Card title="რა აქვს">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(FEATURES).map(([value, label]) => (
            <CheckField
              key={value}
              name="features"
              value={value}
              label={label}
              defaultChecked={car?.features.includes(value)}
            />
          ))}
        </div>
      </Card>
      <Card title="აღწერა">
        <div className="grid gap-4 lg:grid-cols-3">
          {LANGUAGES.map(([code, label]) => (
            <label key={code} className="block text-sm font-medium">
              {label}
              <textarea
                name={`description-${code}`}
                rows={4}
                maxLength={500}
                defaultValue={car?.description[code]}
                className={`mt-1.5 h-auto py-2 font-normal ${inputClass.replace('h-10 ', '')}`}
              />
            </label>
          ))}
        </div>
      </Card>
      <FormEnd busy={busy} error={problem.error} back={back} />
    </form>
  );
}
