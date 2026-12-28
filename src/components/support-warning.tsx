import type { ReactNode } from 'react';

import type { SettingsValues } from '@/lib/types';

import { Notice } from './ui';

type Props = { support: SettingsValues['support']; children?: ReactNode };
export function SupportWarning({ support: { phone, email }, children }: Props) {
  if (phone && email) return null;
  const missing = phone ? 'ელფოსტა' : email ? 'ტელეფონი' : 'ტელეფონი და ელფოსტა';
  return (
    <Notice>
      დახმარების {missing} შევსებული არ არის. სანამ არ შეავსებ, აპში არ გამოჩნდება. {children}
    </Notice>
  );
}
