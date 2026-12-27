export type Search = Promise<Record<string, string | string[] | undefined>>;
/** Value and text of each choice in a dropdown. */
export type Choices = [value: string, label: string][];
export type Filter = { name: string; label: string; choices: Choices };

/** Ids go into the backend's address, so nothing else may get through. */
export const isId = (value: unknown): value is string =>
  typeof value === 'string' && /^[\w-]{1,64}$/.test(value);

export const REVIEW_CHOICES: Choices = [
  ['pending', 'ელოდება'],
  ['approved', 'დამტკიცებული'],
  ['rejected', 'უარყოფილი'],
];

/**
 * Turns the address bar into a request to the backend. It can hold anything, so unknown values are
 * dropped. `filtered` tells an empty list from a search without results.
 */
export function readList(search: Awaited<Search>, filters: Filter[]) {
  const query = new URLSearchParams();
  if (typeof search.q === 'string' && search.q.trim()) query.set('q', search.q.trim().slice(0, 80));
  for (const { name, choices } of filters) {
    const choice = choices.find(([value]) => value === search[name]);
    if (choice) query.set(name, choice[0]);
  }
  const filtered = query.size > 0;
  const page = Math.min(100_000, Math.max(1, Math.floor(Number(search.page)) || 1));
  return { query: query.toString(), page, filtered, path: `${query}&page=${page}` };
}
