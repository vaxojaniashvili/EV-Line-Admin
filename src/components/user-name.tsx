'use client';

import { LoaderCircle, Pencil } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { type FormEvent, useState, useTransition } from 'react';

import { saveUserName } from '@/lib/actions';
import { FormReader } from '@/lib/form';

import { button } from './button';
import { Field } from './fields';
import { toast } from './toast';

export function UserName({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = new FormReader(new FormData(event.currentTarget)).text('name');
    if (text.length < 2) return setError('სახელში ორი ასო მაინც უნდა იყოს.');
    startTransition(async () => {
      const failed = await saveUserName(id, text);
      setError(failed?.error);
      if (failed) return;
      toast('სახელი შეიცვალა');
      setOpen(false);
    });
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        setError(undefined);
        setOpen(next);
      }}
    >
      <Dialog.Trigger className={button.plain}>
        <Pencil aria-hidden className="size-4" />
        სახელის შეცვლა
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/40 p-4">
          <Dialog.Content className="w-full max-w-md animate-appear rounded-2xl bg-surface p-6 shadow-2xl">
            <Dialog.Title className="text-lg font-bold">სახელის შეცვლა</Dialog.Title>
            <Dialog.Description className="mt-2 mb-5 text-sm text-muted">
              ჩაწერე ისე, როგორც საბუთშია. მომხმარებელი ახალ სახელს აპში დაინახავს.
            </Dialog.Description>
            <form onSubmit={submit}>
              <Field
                name="name"
                label="სახელი და გვარი"
                defaultValue={name}
                minLength={2}
                maxLength={80}
                invalid={!!error}
                required
              />
              {error && (
                <p role="alert" className="mt-2 text-sm text-danger">
                  {error}
                </p>
              )}
              <div className="mt-6 flex flex-wrap justify-end gap-2">
                <Dialog.Close disabled={busy} className={button.plain}>
                  უკან
                </Dialog.Close>
                <button disabled={busy} className={button.main}>
                  {busy && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
                  შენახვა
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
