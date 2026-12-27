'use client';

import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';

import { photoSrc } from '@/lib/format';
import { SLOT_LABELS } from '@/lib/labels';
import type { Photos as PhotoMap } from '@/lib/types';

/** The database does not keep the order of the photos, the labels do. */
const ORDER = Object.keys(SLOT_LABELS);
const round = 'grid size-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30';

/** Small photos that open over the whole screen. Arrow keys move between them, Escape closes. */
export function Photos({ photos, title }: { photos: PhotoMap; title?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const list = Object.entries(photos)
    .sort(([a], [b]) => ORDER.indexOf(a) - ORDER.indexOf(b))
    .map(([slot, url]) => ({ label: SLOT_LABELS[slot] ?? slot, src: photoSrc(url) }));
  if (!list.length) return null;
  const open = index === null ? undefined : list[index];
  const move = (step: number) => setIndex((i) => ((i ?? 0) + step + list.length) % list.length);

  return (
    <div>
      {title && <p className="mb-2 text-sm font-medium">{title}</p>}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {list.map(({ label, src }, i) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => {
                setIndex(i);
                dialog.current?.showModal();
              }}
              className="group block w-full text-left"
            >
              <span className="relative block aspect-4/3 overflow-hidden rounded-lg border border-line bg-canvas">
                <Image
                  src={src}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </span>
              <span className="mt-1.5 block text-xs text-muted group-hover:text-primary">{label}</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        aria-label={open?.label}
        onClose={() => setIndex(null)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') move(-1);
          if (event.key === 'ArrowRight') move(1);
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-4 text-white"
      >
        {open && (
          <div className="flex h-full flex-col gap-4">
            <div className="flex items-center justify-between">
              <p className="font-semibold">
                {open.label}{' '}
                <span className="ml-2 font-normal text-white/60 tabular-nums">
                  {index! + 1} / {list.length}
                </span>
              </p>
              <button
                type="button"
                aria-label="დახურვა"
                onClick={() => dialog.current?.close()}
                className={round}
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="relative min-h-0 flex-1">
              <Image
                key={open.src}
                src={open.src}
                alt={open.label}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
            {list.length > 1 && (
              <div className="flex justify-center gap-4">
                <button type="button" aria-label="წინა" onClick={() => move(-1)} className={round}>
                  <ChevronLeft className="size-5" />
                </button>
                <button type="button" aria-label="შემდეგი" onClick={() => move(1)} className={round}>
                  <ChevronRight className="size-5" />
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
