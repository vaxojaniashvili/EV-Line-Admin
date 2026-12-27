'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** Loads the page's data again when something changes in the app. Typed text and open dialogs stay. */
export function LiveRefresh() {
  const router = useRouter();
  useEffect(() => {
    const news = new EventSource('/live');
    let timer: ReturnType<typeof setTimeout>;
    let wasConnected = false;
    const refresh = () => {
      // One action can bring several messages.
      clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 200);
    };
    news.onmessage = refresh;
    news.onopen = () => {
      // Something may have changed while there was no connection.
      if (wasConnected) refresh();
      wasConnected = true;
    };
    return () => {
      clearTimeout(timer);
      news.close();
    };
  }, [router]);
  return null;
}
