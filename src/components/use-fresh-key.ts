import { useEffect, useState } from 'react';

/**
 * Next keeps the pages that were left, with everything typed in them. A form with this key starts again
 * from the saved data each time its page is opened.
 */
export function useFreshKey() {
  const [key, setKey] = useState(0);
  useEffect(() => () => setKey((current) => current + 1), []);
  return key;
}
