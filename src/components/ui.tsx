import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { formatPhone } from '@/lib/format';
import type { Person } from '@/lib/types';

const TONES = {
  waiting: 'bg-warning-soft text-warning',
  good: 'bg-primary-soft text-[#07593a]',
  bad: 'bg-danger-soft text-danger',
  quiet: 'bg-canvas text-muted',
};
const STATUSES: Record<string, { label: string; tone: keyof typeof TONES }> = {
  pending: { label: 'ელოდება', tone: 'waiting' },
  approved: { label: 'დამტკიცებული', tone: 'good' },
  confirmed: { label: 'დადასტურებული', tone: 'good' },
  active: { label: 'გზაშია', tone: 'good' },
  completed: { label: 'დასრულებული', tone: 'quiet' },
  paid: { label: 'გადარიცხული', tone: 'good' },
  rejected: { label: 'უარყოფილი', tone: 'bad' },
  declined: { label: 'უარი ეთქვა', tone: 'bad' },
  cancelled: { label: 'გაუქმებული', tone: 'quiet' },
  cancelRequested: { label: 'გაუქმებას ითხოვს', tone: 'waiting' },
  none: { label: 'არ გაუგზავნია', tone: 'quiet' },
  paused: { label: 'დამალული', tone: 'quiet' },
};

export function StatusPill({ status }: { status: string }) {
  const { label, tone } = STATUSES[status] ?? { label: status, tone: 'quiet' as const };
  return (
    <span className={`inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${TONES[tone]}`}>
      {label}
    </span>
  );
}

export function PageTitle({ title, text }: { title: string; text: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-muted">{text}</p>
    </header>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-line bg-surface p-5 ${className}`}>{children}</section>
  );
}

export function PersonLine({ person, label }: { person: Person; label?: string }) {
  return (
    <div className="min-w-0">
      {label && <p className="text-xs text-muted">{label}</p>}
      <p className="truncate font-semibold">{person.name}</p>
      <a href={`tel:+995${person.phone}`} className="text-sm text-muted tabular-nums hover:text-primary">
        {formatPhone(person.phone)}
      </a>
    </div>
  );
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium break-words">{children}</dd>
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return (
    <div className="grid place-items-center gap-3 rounded-3xl border border-dashed border-line py-20 text-center text-muted">
      <Inbox aria-hidden className="size-8" strokeWidth={1.5} />
      <p>{text}</p>
    </div>
  );
}

export function Tabs({ path, current, tabs }: { path: string; current: string; tabs: [string, string][] }) {
  return (
    <nav aria-label="სტატუსი" className="mb-5 flex gap-2 overflow-x-auto pb-1">
      {tabs.map(([value, label]) => {
        const selected = value === current;
        return (
          <Link
            key={value}
            href={`${path}?status=${value}`}
            aria-current={selected ? 'page' : undefined}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              selected
                ? 'border-primary bg-primary text-white'
                : 'border-line bg-surface text-muted hover:border-primary hover:text-primary'
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Pager(props: { path: string; query: string; page: number; total: number; pageSize: number }) {
  const { path, query, page, total, pageSize } = props;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages === 1) return null;
  const arrow = 'grid size-10 place-items-center rounded-full border border-line bg-surface';
  const step = (to: number, label: string, icon: ReactNode) =>
    to < 1 || to > pages ? (
      <span aria-hidden className={`${arrow} opacity-40`}>
        {icon}
      </span>
    ) : (
      <Link
        href={`${path}?${query}&page=${to}`}
        aria-label={label}
        className={`${arrow} hover:border-primary`}
      >
        {icon}
      </Link>
    );
  return (
    <nav aria-label="გვერდები" className="mt-6 flex items-center justify-center gap-4 text-sm">
      {step(page - 1, 'წინა გვერდი', <ChevronLeft className="size-4" />)}
      <span className="tabular-nums">
        {page} / {pages}
      </span>
      {step(page + 1, 'შემდეგი გვერდი', <ChevronRight className="size-4" />)}
    </nav>
  );
}

export function ListSkeleton() {
  return (
    <div role="status" aria-label="იტვირთება" className="grid gap-4">
      {[0, 1, 2].map((key) => (
        <div key={key} className="h-44 rounded-3xl bg-line/60 motion-safe:animate-pulse" />
      ))}
    </div>
  );
}
