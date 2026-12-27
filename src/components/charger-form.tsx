'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState, useTransition } from 'react';

import { saveCharger } from '@/lib/actions';
import { CONNECTOR_STATES } from '@/lib/labels';
import type { Choices } from '@/lib/search';
import type { Charger, Texts } from '@/lib/types';

import { button, inputClass } from './button';
import { Field, FormEnd, LANGUAGES, readNumber } from './fields';
import { Select } from './select';
import { toast } from './toast';
import { Card } from './ui';
import { useFreshKey } from './use-fresh-key';

const TYPES: Choices = ['CCS2', 'Type 2', 'CHAdeMO', 'GB/T'].map((type) => [type, type]);
const MAX_CONNECTORS = 12;

type Row = { key: number; type: string; status: string; minutes: string };
const newRow = (key: number): Row => ({ key, type: 'CCS2', status: 'available', minutes: '30' });

function toRows({ connectors }: Charger): Row[] {
  const now = Date.now();
  return connectors.map(({ type, state }, key) => {
    const left = state.status === 'busy' ? Math.ceil((state.endsAt - now) / 60_000) : 0;
    // A busy time that is over means that the connector is free.
    const status = state.status === 'busy' && left <= 0 ? 'available' : state.status;
    return { key, type, status, minutes: String(left > 0 ? left : 30) };
  });
}

export const ChargerForm = (props: { charger?: Charger }) => <Form key={useFreshKey()} {...props} />;

function Form({ charger }: { charger?: Charger }) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [problem, setProblem] = useState<{ error?: string; fields: string[] }>({ fields: [] });
  const [rows, setRows] = useState(() => (charger ? toRows(charger) : [newRow(0)]));
  const setRow = (key: number, values: Partial<Row>) =>
    setRows((list) => list.map((row) => (row.key === key ? { ...row, ...values } : row)));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const texts = (name: string) =>
      Object.fromEntries(
        LANGUAGES.map(([code]) => [code, String(form.get(`${name}-${code}`)).trim()]),
      ) as Texts;
    const [latitude, longitude, ...more] = String(form.get('position')).split(',').map(parseFloat);
    if (more.length || !Number.isFinite(latitude) || !Number.isFinite(longitude))
      return setProblem({ error: 'კოორდინატები ასე ჩაწერე: 41.7151, 44.8271', fields: ['latitude'] });
    startTransition(async () => {
      const result = await saveCharger(charger?.id ?? null, {
        name: texts('name'),
        address: texts('address'),
        latitude,
        longitude,
        powerKw: readNumber(form, 'powerKw') ?? NaN,
        pricePerKwh: readNumber(form, 'pricePerKwh') ?? NaN,
        connectors: rows.map(({ type, status, minutes }) => ({
          type,
          status,
          minutes: status === 'busy' ? Number(minutes) : null,
        })),
      });
      if ('error' in result) return setProblem(result);
      toast(charger ? 'ცვლილება შენახულია' : 'დამტენი დაემატა');
      router.push('/chargers');
    });
  };
  const wrong = (name: string) => problem.fields.includes(name);

  return (
    <form onSubmit={submit} className="grid gap-4">
      <Card title="სახელი და მისამართი">
        <div className="grid gap-4 lg:grid-cols-3">
          {LANGUAGES.map(([code, label]) => (
            <Field
              key={code}
              name={`name-${code}`}
              label={`სახელი ${label}`}
              defaultValue={charger?.name[code]}
              invalid={wrong('name')}
              minLength={2}
              maxLength={120}
              required
            />
          ))}
          {LANGUAGES.map(([code, label]) => (
            <Field
              key={code}
              name={`address-${code}`}
              label={`მისამართი ${label}`}
              defaultValue={charger?.address[code]}
              invalid={wrong('address')}
              minLength={2}
              maxLength={120}
              required
            />
          ))}
        </div>
      </Card>
      <Card title="მონაცემები">
        <div className="grid gap-4 lg:grid-cols-3">
          <Field
            name="position"
            label="კოორდინატები"
            defaultValue={charger && `${charger.latitude}, ${charger.longitude}`}
            placeholder="41.7151, 44.8271"
            hint="Google Maps-ში ადგილს მარჯვენა ღილაკით დააჭირე და პირველი სტრიქონი დააკოპირე."
            invalid={wrong('latitude') || wrong('longitude')}
            required
          />
          <Field
            name="powerKw"
            label="სიმძლავრე, კვტ"
            type="number"
            min={1}
            max={1000}
            defaultValue={charger?.powerKw}
            invalid={wrong('powerKw')}
            required
          />
          <Field
            name="pricePerKwh"
            label="ფასი, ₾/კვტსთ"
            type="number"
            min={0}
            max={100}
            step="0.01"
            defaultValue={charger?.pricePerKwh}
            invalid={wrong('pricePerKwh')}
            required
          />
        </div>
      </Card>
      <Card
        title="შტეკერები"
        aside={
          <button
            type="button"
            disabled={rows.length >= MAX_CONNECTORS}
            onClick={() => setRows((list) => [...list, newRow(Math.max(-1, ...list.map((r) => r.key)) + 1)])}
            className={button.plain}
          >
            <Plus aria-hidden className="size-4" />
            დამატება
          </button>
        }
      >
        <ul className="grid gap-2">
          {rows.map(({ key, type, status, minutes }, index) => (
            <li key={key} className="flex flex-wrap items-center gap-2">
              <span className="w-5 text-sm text-muted tabular-nums">{index + 1}</span>
              <Select
                label="ტიპი"
                value={type}
                choices={TYPES}
                onChange={(value) => setRow(key, { type: value })}
                className="w-32"
              />
              <Select
                label="მდგომარეობა"
                value={status}
                choices={Object.entries(CONNECTOR_STATES)}
                onChange={(value) => setRow(key, { status: value })}
                className="w-40"
              />
              {status === 'busy' && (
                <label className="flex items-center gap-2 text-sm text-muted">
                  <input
                    type="number"
                    min={1}
                    max={1440}
                    required
                    value={minutes}
                    onChange={(event) => setRow(key, { minutes: event.target.value })}
                    className={`${inputClass} w-20`}
                  />
                  წუთში გათავისუფლდება
                </label>
              )}
              <button
                type="button"
                aria-label={`შტეკერი ${index + 1}: წაშლა`}
                disabled={rows.length === 1}
                onClick={() => setRows((list) => list.filter((row) => row.key !== key))}
                className={`${button.icon} ml-auto disabled:opacity-40`}
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </Card>
      <FormEnd busy={busy} error={problem.error} back="/chargers" />
    </form>
  );
}
