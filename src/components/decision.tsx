'use client';

import { Check, X } from 'lucide-react';
import { useId, useState, useTransition } from 'react';

import { decide, type DecisionKind } from '@/lib/actions';

type Props = {
  kind: DecisionKind;
  id: string;
  yes: string;
  no: string;
  /** Asks before "yes", for decisions that move money. */
  confirmYes?: string;
  /** Asks before "no". */
  confirmNo?: string;
  /** Ready answers. When set, "no" needs a reason, and the person will see it. */
  reasons?: string[];
};

const button =
  'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-50';
const primary = `${button} bg-primary text-white hover:bg-[#07593a]`;
const danger = `${button} bg-danger text-white hover:bg-[#a52721]`;
const plain = `${button} border border-line bg-surface hover:border-muted`;

export function Decision({ kind, id, yes, no, confirmYes, confirmNo, reasons }: Props) {
  const [step, setStep] = useState<'choose' | 'yes' | 'no'>('choose');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const field = useId();

  const send = (answer: 'yes' | 'no') =>
    startTransition(async () =>
      setError(await decide(kind, id, answer, answer === 'no' ? reason.trim() : '')),
    );
  const back = (
    <button type="button" disabled={pending} onClick={() => setStep('choose')} className={plain}>
      უკან
    </button>
  );

  return (
    <div className="border-t border-line pt-4">
      {step === 'choose' && (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={() => (confirmYes ? setStep('yes') : send('yes'))}
            className={primary}
          >
            <Check aria-hidden className="size-4" />
            {yes}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => (reasons || confirmNo ? setStep('no') : send('no'))}
            className={`${plain} text-danger`}
          >
            <X aria-hidden className="size-4" />
            {no}
          </button>
        </div>
      )}
      {step === 'yes' && (
        <div className="grid gap-3">
          <p className="text-sm">{confirmYes}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={pending} onClick={() => send('yes')} className={primary}>
              დიახ, {yes.toLowerCase()}
            </button>
            {back}
          </div>
        </div>
      )}
      {step === 'no' && (
        <div className="grid gap-3">
          {confirmNo && <p className="text-sm">{confirmNo}</p>}
          {reasons && (
            <>
              <label htmlFor={field} className="text-sm font-medium">
                მიზეზი, რომელსაც მომხმარებელი დაინახავს
              </label>
              <div className="flex flex-wrap gap-2">
                {reasons.map((text) => (
                  <button
                    key={text}
                    type="button"
                    onClick={() => setReason(text)}
                    className="rounded-full border border-line px-3 py-1.5 text-xs hover:border-primary hover:text-primary"
                  >
                    {text}
                  </button>
                ))}
              </div>
              <textarea
                id={field}
                rows={2}
                maxLength={500}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="w-full rounded-2xl border border-line bg-canvas px-4 py-3 text-sm"
              />
            </>
          )}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={pending || (!!reasons && !reason.trim())}
              onClick={() => send('no')}
              className={danger}
            >
              {no}
            </button>
            {back}
          </div>
        </div>
      )}
      {error && !pending && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
