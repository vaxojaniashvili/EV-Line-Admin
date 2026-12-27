import { LogOut } from 'lucide-react';
import { Suspense } from 'react';

import { LiveRefresh } from '@/components/live-refresh';
import { Logo } from '@/components/logo';
import { Nav } from '@/components/nav';
import { logout } from '@/lib/actions';
import { api } from '@/lib/api';
import type { Stats } from '@/lib/types';

async function NavWithCounts() {
  // The page itself reports problems. The menu only loses its numbers.
  const stats = await api<Stats>('/admin/stats').catch((error) => {
    if (error?.digest) throw error;
    return undefined;
  });
  return <Nav waiting={stats?.waiting} />;
}

export default function PanelLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="lg:flex">
      <LiveRefresh />
      <aside className="flex flex-col gap-3 bg-forest p-4 text-white lg:sticky lg:top-0 lg:h-dvh lg:w-68 lg:shrink-0 lg:gap-8 lg:p-5">
        <div className="flex items-center gap-3 px-2 lg:pt-2">
          <Logo className="w-11 text-lime" />
          <p className="font-bold">
            EV Line <span className="font-normal text-on-forest">ადმინი</span>
          </p>
          <LogoutButton className="ml-auto lg:hidden" />
        </div>
        <Suspense fallback={<Nav />}>
          <NavWithCounts />
        </Suspense>
        <LogoutButton className="mt-auto hidden lg:block" />
      </aside>
      <main className="mx-auto w-full max-w-6xl min-w-0 p-5 lg:p-10">{children}</main>
    </div>
  );
}

function LogoutButton({ className }: { className: string }) {
  return (
    <form action={logout} className={className}>
      <button className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-on-forest hover:text-white focus-visible:outline-lime">
        <LogOut aria-hidden className="size-5" strokeWidth={1.8} />
        გასვლა
      </button>
    </form>
  );
}
