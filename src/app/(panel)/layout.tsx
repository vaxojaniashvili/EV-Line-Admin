import { Suspense } from 'react';

import { LiveRefresh } from '@/components/live-refresh';
import { Sidebar, SidebarView } from '@/components/sidebar';
import { Toaster } from '@/components/toast';
import { api } from '@/lib/api';
import type { Stats } from '@/lib/types';

async function SidebarWithCounts() {
  // The page itself reports problems. The menu only loses its numbers.
  const stats = await api<Stats>('/admin/stats').catch((error) => {
    if (error?.digest) throw error;
    return undefined;
  });
  return <Sidebar waiting={stats?.waiting} />;
}

export default function PanelLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="lg:flex">
      <LiveRefresh />
      <Suspense fallback={<SidebarView />}>
        <SidebarWithCounts />
      </Suspense>
      <main className="mx-auto w-full max-w-7xl min-w-0 px-4 py-6 lg:p-8">{children}</main>
      <Toaster />
    </div>
  );
}
