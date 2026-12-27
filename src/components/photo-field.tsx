'use client';

import { ImagePlus, LoaderCircle } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

import { SLOT_LABELS } from '@/lib/labels';

const MAX_SIDE = 1800;
/** Phone photos are many megabytes. Smaller ones look the same here and are sent at once. */
async function shrink(file: File) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext('2d')!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  // WebP keeps a clear background. Safari cannot write it and gives a PNG, which can be large.
  const webp = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.86));
  if (webp?.type === 'image/webp') return webp;
  return new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.88));
}

type Props = {
  slot: string;
  /** The photo that is already saved. */
  saved?: string;
  onPick: (slot: string, photo: Blob) => void;
};
export function PhotoField({ slot, saved, onPick }: Props) {
  const [picked, setPicked] = useState<string>();
  const [state, setState] = useState<'ready' | 'busy' | 'failed'>('ready');
  useEffect(() => () => void (picked && URL.revokeObjectURL(picked)), [picked]);

  const pick = async (file?: File) => {
    if (!file) return;
    setState('busy');
    try {
      const photo = await shrink(file);
      if (!photo) throw new Error('empty photo');
      onPick(slot, photo);
      setPicked(URL.createObjectURL(photo));
      setState('ready');
    } catch {
      setState('failed');
    }
  };
  const src = picked ?? saved;
  const Icon = state === 'busy' ? LoaderCircle : ImagePlus;
  return (
    <label className="group block cursor-pointer text-sm">
      <span className="relative grid aspect-4/3 place-items-center overflow-hidden rounded-lg border border-dashed border-muted/40 bg-canvas group-hover:border-primary group-has-focus-visible:outline-2 group-has-focus-visible:outline-primary">
        {src && <Image src={src} alt="" fill unoptimized className="object-cover" />}
        {(!src || state === 'busy') && (
          <Icon
            aria-hidden
            className={`relative size-6 text-muted ${state === 'busy' ? 'animate-spin' : ''}`}
            strokeWidth={1.6}
          />
        )}
      </span>
      <span className="mt-1.5 flex justify-between gap-2 text-xs">
        <span className="font-medium">{SLOT_LABELS[slot]}</span>
        <span className="text-primary">{src ? 'შეცვლა' : 'ატვირთვა'}</span>
      </span>
      {state === 'failed' && (
        <span role="alert" className="text-xs text-danger">
          ეს ფაილი ვერ გაიხსნა. აირჩიე JPG ან PNG.
        </span>
      )}
      <input
        type="file"
        accept="image/*"
        disabled={state === 'busy'}
        className="sr-only"
        onChange={(event) => pick(event.target.files?.[0])}
      />
    </label>
  );
}
