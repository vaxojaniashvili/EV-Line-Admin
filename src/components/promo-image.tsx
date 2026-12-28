'use client';

import { LoaderCircle, Trash2 } from 'lucide-react';
import { useTransition } from 'react';

import { deletePromoImage, savePromoImage } from '@/lib/actions';
import type { Problem } from '@/lib/form';
import { photoSrc } from '@/lib/format';

import { button } from './button';
import { PhotoField } from './photo-field';
import { toast } from './toast';

export function PromoImage({ url }: { url: string | null }) {
  const [busy, startTransition] = useTransition();
  const run = (work: () => Promise<Problem | undefined>, done: string) =>
    startTransition(async () => {
      const failed = await work();
      toast(failed?.error ?? done, { bad: !!failed });
    });
  const upload = (slot: string, photo: Blob) => {
    const form = new FormData();
    form.set(slot, photo, slot);
    run(() => savePromoImage(form), 'სურათი შენახულია');
  };
  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="w-56">
        <PhotoField slot="image" saved={url ? photoSrc(url) : undefined} onPick={upload} />
      </div>
      <div className="grid max-w-sm justify-items-start gap-3 pb-6 text-xs text-muted">
        <p>სურათი არჩევისთანავე ინახება. თუ არ დაამატებ, აპში ჩვეულებრივი სურათი გამოჩნდება.</p>
        {busy ? (
          <LoaderCircle aria-label="ინახება" className="size-5 animate-spin" />
        ) : (
          url && (
            <button
              type="button"
              onClick={() => run(deletePromoImage, 'სურათი წაიშალა')}
              className={button.quietDanger}
            >
              <Trash2 aria-hidden className="size-4" />
              სურათის წაშლა
            </button>
          )
        )}
      </div>
    </div>
  );
}
