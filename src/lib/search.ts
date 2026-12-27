export type Search = Promise<Record<string, string | string[] | undefined>>;

export const REVIEW_TABS: [string, string][] = [
  ['pending', 'ელოდება'],
  ['approved', 'დამტკიცებული'],
  ['rejected', 'უარყოფილი'],
];

/** The address bar can hold anything, so an unknown value becomes the first tab. */
export const readChoice = (value: unknown, tabs: [string, string][]) =>
  tabs.find(([tab]) => tab === value)?.[0] ?? tabs[0]![0];

export const readPage = (value: unknown) => Math.min(100_000, Math.max(1, Math.floor(Number(value)) || 1));
