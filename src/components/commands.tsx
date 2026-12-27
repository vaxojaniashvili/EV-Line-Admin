'use client';

import { Ellipsis, LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertDialog, DropdownMenu } from 'radix-ui';
import { Fragment, useId, useState, useTransition } from 'react';

import { change } from '@/lib/actions';
import type { Command } from '@/lib/commands';

import { button } from './button';
import { toast } from './toast';

function useCommands() {
  const router = useRouter();
  const [asking, setAsking] = useState<Command | null>(null);
  const [busy, startTransition] = useTransition();
  const run = (command: Command, reason?: string) =>
    startTransition(async () => {
      const leaving = !!command.leaveTo;
      const error = await change(command.change, command.id, { reason, leaving });
      toast(error ?? command.done, { bad: !!error });
      if (error) return;
      setAsking(null);
      if (command.leaveTo) router.push(command.leaveTo);
    });
  const start = (command: Command) => (command.confirm ? setAsking(command) : run(command));
  const dialog = asking?.confirm && (
    <Confirm command={asking} busy={busy} onClose={() => setAsking(null)} onRun={run} />
  );
  return { busy, start, dialog };
}

type ConfirmProps = {
  command: Command;
  busy: boolean;
  onClose: () => void;
  onRun: (command: Command, reason: string) => void;
};
function Confirm({ command, busy, onClose, onRun }: ConfirmProps) {
  const [reason, setReason] = useState('');
  const field = useId();
  const { title, text, button: label, reasons } = command.confirm!;
  return (
    <AlertDialog.Root open onOpenChange={(open) => !open && !busy && onClose()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/40 p-4">
          <AlertDialog.Content className="w-full max-w-md animate-appear rounded-2xl bg-surface p-6 shadow-2xl">
            <AlertDialog.Title className="text-lg font-bold">{title}</AlertDialog.Title>
            <AlertDialog.Description className="mt-2 text-sm text-muted">{text}</AlertDialog.Description>
            {reasons && (
              <div className="mt-5">
                <label htmlFor={field} className="text-sm font-medium">
                  მიზეზი, რომელსაც მომხმარებელი დაინახავს
                </label>
                <div className="my-2.5 flex flex-wrap gap-2">
                  {reasons.map((ready) => (
                    <button
                      key={ready}
                      type="button"
                      aria-pressed={reason === ready}
                      onClick={() => setReason(ready)}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary-soft aria-pressed:text-primary-dark"
                    >
                      {ready}
                    </button>
                  ))}
                </div>
                <textarea
                  id={field}
                  rows={2}
                  maxLength={500}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm"
                />
              </div>
            )}
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <AlertDialog.Cancel disabled={busy} className={button.plain}>
                უკან
              </AlertDialog.Cancel>
              <button
                type="button"
                disabled={busy || (!!reasons && !reason.trim())}
                onClick={() => onRun(command, reason.trim())}
                className={command.tone === 'danger' ? button.danger : button.main}
              >
                {busy && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
                {label}
              </button>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Overlay>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

const item =
  'flex h-9 cursor-pointer items-center rounded-lg px-3 text-sm outline-none select-none data-[highlighted]:bg-canvas';

type MenuProps = { label: string; links?: { href: string; label: string }[]; commands: Command[] };
/** The "⋯" at the end of a row. */
export function CommandMenu({ label, links = [], commands }: MenuProps) {
  const { busy, start, dialog } = useCommands();
  if (!links.length && !commands.length) return null;
  const firstDanger = commands.findIndex(({ tone }) => tone === 'danger');
  return (
    <>
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger aria-label={`მოქმედებები: ${label}`} disabled={busy} className={button.icon}>
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Ellipsis className="size-5" />}
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            sideOffset={4}
            collisionPadding={12}
            className="z-40 min-w-52 animate-appear rounded-xl border border-line bg-surface p-1 shadow-xl shadow-ink/10"
          >
            {links.map(({ href, label: text }) => (
              <DropdownMenu.Item key={href} asChild className={item}>
                <Link href={href}>{text}</Link>
              </DropdownMenu.Item>
            ))}
            {commands.map((command, index) => (
              <Fragment key={command.change}>
                {index === firstDanger && (links.length > 0 || index > 0) && (
                  <DropdownMenu.Separator className="mx-2 my-1 h-px bg-line" />
                )}
                <DropdownMenu.Item
                  onSelect={() => start(command)}
                  className={`${item} ${
                    command.tone === 'danger' ? 'text-danger data-[highlighted]:bg-danger-soft' : ''
                  }`}
                >
                  {command.label}
                </DropdownMenu.Item>
              </Fragment>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {dialog}
    </>
  );
}

/** The same commands as buttons, on the page of one thing. */
export function CommandButtons({ commands }: { commands: Command[] }) {
  const { busy, start, dialog } = useCommands();
  return (
    <>
      {commands.map((command) => (
        <button
          key={command.change}
          type="button"
          disabled={busy}
          onClick={() => start(command)}
          className={button[command.tone === 'danger' ? 'quietDanger' : (command.tone ?? 'plain')]}
        >
          {command.label}
        </button>
      ))}
      {dialog}
    </>
  );
}
