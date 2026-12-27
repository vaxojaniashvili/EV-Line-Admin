'use client';

import { Check, ChevronDown } from 'lucide-react';
import { Select as Parts } from 'radix-ui';

import type { Choices } from '@/lib/search';

type Props = {
  label: string;
  choices: Choices;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Sends the choice with a form. */
  name?: string;
  /** Shown on the button instead of the chosen text. */
  display?: string;
  className?: string;
};

export function Select({ label, choices, onChange, display, className = '', ...rest }: Props) {
  return (
    <Parts.Root onValueChange={onChange} {...rest}>
      <Parts.Trigger
        aria-label={label}
        className={`inline-flex h-10 items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 text-left text-sm transition-colors hover:border-muted/50 data-[state=open]:border-primary ${className}`}
      >
        <span className="truncate">
          <Parts.Value>{display}</Parts.Value>
        </span>
        <Parts.Icon>
          <ChevronDown aria-hidden className="size-4 text-muted" />
        </Parts.Icon>
      </Parts.Trigger>
      <Parts.Portal>
        <Parts.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) animate-appear overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-xl shadow-ink/10"
        >
          <Parts.Viewport>
            {choices.map(([value, text]) => (
              <Parts.Item
                key={value}
                value={value}
                className="flex h-9 cursor-pointer items-center justify-between gap-6 rounded-lg px-3 text-sm outline-none select-none data-[highlighted]:bg-canvas data-[state=checked]:font-semibold data-[state=checked]:text-primary"
              >
                <Parts.ItemText>{text}</Parts.ItemText>
                <Parts.ItemIndicator>
                  <Check aria-hidden className="size-4" />
                </Parts.ItemIndicator>
              </Parts.Item>
            ))}
          </Parts.Viewport>
        </Parts.Content>
      </Parts.Portal>
    </Parts.Root>
  );
}
