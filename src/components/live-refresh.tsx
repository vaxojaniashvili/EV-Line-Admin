'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function LiveRefresh() {
  const router = useRouter();
  useEffect(() => {
    const news = new EventSource('/live');
    let timer: ReturnType<typeof setTimeout>;
    let wasConnected = false;
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 200);
    };
    news.onmessage = refresh;
    news.onopen = () => {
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
