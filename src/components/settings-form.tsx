'use client';

import { type FormEvent, type ReactNode, useEffect, useRef, useState, useTransition } from 'react';

import { saveSettings } from '@/lib/actions';
import { FormReader, type Problem } from '@/lib/form';
import { SETTINGS } from '@/lib/labels';
import type { SettingsValues } from '@/lib/types';

import { FormEnd } from './fields';
import { toast } from './toast';

const explain = ({ error, fields }: Problem) => {
  const parts = fields.map((field) => SETTINGS[field]).filter(Boolean);
  return parts.length ? `${error} შეამოწმე: ${parts.join(', ')}.` : error;
};

type Props = {
  read: (form: FormReader) => Partial<SettingsValues>;
  children: (wrong: (name: string) => boolean) => ReactNode;
};
export function SettingsForm({ read, children }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const [busy, startTransition] = useTransition();
  const [problem, setProblem] = useState<Problem>();
  useEffect(() => {
    const field = problem && form.current?.querySelector<HTMLElement>('[aria-invalid]');
    field?.closest('details')?.setAttribute('open', '');
    field?.focus();
  }, [problem]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const reader = new FormReader(new FormData(event.currentTarget));
    const values = read(reader);
    if (reader.problem) return setProblem(reader.problem);
    startTransition(async () => {
      const failed = await saveSettings(values);
      setProblem(failed);
      if (!failed) toast('შენახულია');
    });
  };

  return (
    <form ref={form} onSubmit={submit} className="grid grid-cols-1 gap-4">
      {children((name) => !!problem?.fields.includes(name))}
      <FormEnd busy={busy} error={problem && explain(problem)} />
    </form>
  );
}
