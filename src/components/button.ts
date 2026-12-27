const base =
  'inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors disabled:opacity-50';

/** Classes, because the same look is needed on links, buttons and the parts of a menu. */
export const button = {
  main: `${base} bg-primary text-white hover:bg-primary-dark`,
  danger: `${base} bg-danger text-white hover:bg-danger-dark`,
  plain: `${base} border border-line bg-surface hover:bg-canvas`,
  quietDanger: `${base} border border-line bg-surface text-danger hover:bg-danger-soft`,
  icon: 'grid size-9 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink data-[state=open]:bg-canvas data-[state=open]:text-ink',
};
export const inputClass =
  'h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm placeholder:text-muted/70 aria-invalid:border-danger';
