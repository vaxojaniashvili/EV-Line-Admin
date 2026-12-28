'use client';

import {
  Banknote,
  CalendarDays,
  CarFront,
  History,
  IdCard,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Menu,
  PlugZap,
  Settings,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dialog } from 'radix-ui';
import { useState } from 'react';

import { logout } from '@/lib/actions';
import type { Stats } from '@/lib/types';

import { button } from './button';
import { Logo } from './logo';

type Item = { href: string; label: string; icon: LucideIcon; waiting?: (keyof Stats['waiting'])[] };
const ITEMS: Item[] = [
  { href: '/', label: 'მიმოხილვა', icon: LayoutDashboard },
  { href: '/rentals', label: 'ჯავშნები', icon: CalendarDays, waiting: ['rentals', 'cancellations'] },
  { href: '/cars', label: 'მანქანები', icon: CarFront, waiting: ['listings'] },
  { href: '/users', label: 'მომხმარებლები', icon: Users },
  { href: '/verifications', label: 'საბუთები', icon: IdCard, waiting: ['verifications'] },
  { href: '/withdrawals', label: 'თანხის გატანა', icon: Banknote, waiting: ['withdrawals'] },
  { href: '/chargers', label: 'დამტენები', icon: PlugZap },
  { href: '/settings', label: 'პარამეტრები', icon: Settings },
  { href: '/actions', label: 'ცვლილებები', icon: History },
];

type Props = { waiting?: Stats['waiting'] };
type ViewProps = Props & { pathname?: string };

function Links({ waiting, pathname, onOpen }: ViewProps & { onOpen?: () => void }) {
  return (
    <>
      <nav aria-label="მთავარი მენიუ" className="grid gap-0.5">
        {ITEMS.map(({ href, label, icon: Icon, waiting: keys = [] }) => {
          const selected = href === '/' ? pathname === '/' : pathname?.startsWith(href);
          const count = waiting && keys.reduce((sum, key) => sum + waiting[key], 0);
          return (
            <Link
              key={href}
              href={href}
              onClick={onOpen}
              aria-current={selected ? 'page' : undefined}
              className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors ${
                selected
                  ? 'bg-primary-soft font-semibold text-primary-dark'
                  : 'font-medium text-muted hover:bg-canvas hover:text-ink'
              }`}
            >
              <Icon aria-hidden className="size-4.5" strokeWidth={1.8} />
              {label}
              {!!count && (
                <span className="ml-auto min-w-5 rounded-md bg-primary px-1.5 py-0.5 text-center text-xs font-semibold text-white tabular-nums">
                  {count}
                  <span className="sr-only"> ელოდება</span>
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <form action={logout} className="mt-auto">
        <button className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted hover:bg-canvas hover:text-ink">
          <LogOut aria-hidden className="size-4.5" strokeWidth={1.8} />
          გასვლა
        </button>
      </form>
    </>
  );
}

const Brand = () => (
  <span className="flex items-center gap-2.5 px-2 font-bold">
    <span className="grid size-9 place-items-center rounded-lg bg-forest">
      <Logo className="w-6 text-lime" />
    </span>
    EV Line
  </span>
);

export function SidebarView(props: ViewProps) {
  const [open, setOpen] = useState(false);
  const waiting = props.waiting && Object.values(props.waiting).some(Boolean);
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 border-r border-line bg-surface p-4 lg:flex">
        <Brand />
        <Links {...props} />
      </aside>
      <div className="sticky top-0 z-30 flex h-15 items-center justify-between border-b border-line bg-surface px-3 lg:hidden">
        <Brand />
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger aria-label="მენიუ" className={`${button.icon} relative`}>
            <Menu className="size-5" />
            {waiting && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary" />}
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/40" />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col gap-6 bg-surface p-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <Dialog.Title asChild>
                  <div>
                    <Brand />
                  </div>
                </Dialog.Title>
                <Dialog.Close aria-label="დახურვა" className={button.icon}>
                  <X className="size-5" />
                </Dialog.Close>
              </div>
              <Links {...props} onOpen={() => setOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </>
  );
}

export const Sidebar = ({ waiting }: Props) => <SidebarView waiting={waiting} pathname={usePathname()} />;
