import { ChevronLeft, ChevronRight, Inbox, MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { formatPhone, mapUrl, photoSrc } from '@/lib/format';
import type { Car, Person, Photos, Position, Rental } from '@/lib/types';

import { canBePaid } from '@/lib/commands';

import { button } from './button';

const TONES = {
  waiting: 'bg-warning-soft text-warning',
  good: 'bg-primary-soft text-primary-dark',
  bad: 'bg-danger-soft text-danger-dark',
  quiet: 'bg-line/60 text-muted',
};
const STATUSES: Record<string, { label: string; tone: keyof typeof TONES }> = {
  pending: { label: 'ელოდება', tone: 'waiting' },
  approved: { label: 'დამტკიცებული', tone: 'good' },
  live: { label: 'ჩანს აპში', tone: 'good' },
  confirmed: { label: 'დადასტურებული', tone: 'good' },
  active: { label: 'გზაშია', tone: 'good' },
  completed: { label: 'დასრულებული', tone: 'quiet' },
  paid: { label: 'გადარიცხული', tone: 'good' },
  rentPaid: { label: 'გადახდილია', tone: 'good' },
  rentPartly: { label: 'ნაწილობრივ გადახდილი', tone: 'waiting' },
  rentUnpaid: { label: 'არ არის გადახდილი', tone: 'waiting' },
  rejected: { label: 'უარყოფილი', tone: 'bad' },
  declined: { label: 'უარი ეთქვა', tone: 'bad' },
  cancelled: { label: 'გაუქმებული', tone: 'quiet' },
  cancelRequested: { label: 'გაუქმებას ითხოვს', tone: 'waiting' },
  none: { label: 'არ გაუგზავნია', tone: 'quiet' },
  paused: { label: 'დამალული', tone: 'quiet' },
  featured: { label: 'გამორჩეული', tone: 'good' },
  blocked: { label: 'დაბლოკილი', tone: 'bad' },
  admin: { label: 'ადმინი', tone: 'quiet' },
  company: { label: 'ჩვენი', tone: 'quiet' },
};

export function StatusPill({ status }: { status: string }) {
  const { label, tone } = STATUSES[status] ?? { label: status, tone: 'quiet' as const };
  return (
    <span
      className={`inline-flex shrink-0 rounded-md px-2 py-1 text-xs font-semibold whitespace-nowrap ${TONES[tone]}`}
    >
      {label}
    </span>
  );
}

export const carStatus = ({ status, paused }: Car) =>
  status === 'approved' ? (paused ? 'paused' : 'live') : status;

export function paymentStatus({ status, paidAmount, total }: Rental) {
  if (!canBePaid(status) && !paidAmount) return null;
  if (paidAmount >= total) return 'rentPaid';
  return paidAmount ? 'rentPartly' : 'rentUnpaid';
}

type PageTitleProps = {
  title: ReactNode;
  text?: ReactNode;
  back?: [href: string, label: string];
  children?: ReactNode;
};
export function PageTitle({ title, text, back, children }: PageTitleProps) {
  return (
    <header className="mb-6">
      {back && (
        <Link
          href={back[0]}
          className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-primary"
        >
          <ChevronLeft aria-hidden className="size-4" />
          {back[1]}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="flex flex-wrap items-center gap-2.5 text-2xl font-bold tracking-tight">{title}</h1>
          {text && <p className="mt-1 text-sm text-muted">{text}</p>}
        </div>
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
    </header>
  );
}

type CardProps = { title?: string; aside?: ReactNode; children: ReactNode; className?: string };
export function Card({ title, aside, children, className = '' }: CardProps) {
  return (
    <section className={`rounded-xl border border-line bg-surface p-5 ${className}`}>
      {title && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold">{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

export const Notice = ({ bad, children }: { bad?: boolean; children: ReactNode }) => (
  <p
    className={`rounded-xl px-5 py-4 text-sm ${bad ? 'bg-danger-soft text-danger-dark' : 'bg-warning-soft text-warning'}`}
  >
    {children}
  </p>
);

export function PlaceLink({ place, children }: { place: Position; children: ReactNode }) {
  return (
    <a
      href={mapUrl(place)}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 text-primary hover:underline"
    >
      <MapPin aria-hidden className="size-4 shrink-0" />
      {children}
    </a>
  );
}

export function PersonLine({ person, label }: { person: Person; label?: string }) {
  return (
    <div className="min-w-0">
      {label && <p className="text-xs text-muted">{label}</p>}
      <Link href={`/users/${person.id}`} className="block truncate font-medium hover:text-primary">
        {person.name}
      </Link>
      <a
        href={`tel:+995${person.phone}`}
        className="text-xs whitespace-nowrap text-muted tabular-nums hover:text-primary"
      >
        {formatPhone(person.phone)}
      </a>
    </div>
  );
}

type CarLineProps = {
  car: { brand: string; model: string; plate: string; photos: Photos };
  href: string;
};
export function CarLine({ car, href }: CarLineProps) {
  return (
    <Link href={href} className="group flex min-w-0 items-center gap-3">
      <span className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg bg-canvas">
        {car.photos.front && (
          <Image src={photoSrc(car.photos.front)} alt="" fill unoptimized className="object-cover" />
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-semibold group-hover:text-primary">
          {car.brand} {car.model}
        </span>
        <span className="text-xs whitespace-nowrap text-muted">{car.plate}</span>
      </span>
    </Link>
  );
}

export function Facts({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3 lg:grid-cols-4">{children}</dl>;
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium break-words">{children}</dd>
    </div>
  );
}

export type Column = { title: string; className?: string };
export function Table({ columns, children }: { columns: Column[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line bg-canvas/70 text-xs text-muted">
          <tr>
            {columns.map(({ title, className = '' }) => (
              <th
                key={title}
                scope="col"
                className={`px-2 py-3 font-medium whitespace-nowrap first:pl-4 sm:px-3 ${className}`}
              >
                {title}
              </th>
            ))}
            <th scope="col" className="w-12">
              <span className="sr-only">მოქმედებები</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line [&>tr]:transition-colors [&>tr:hover]:bg-canvas/50">
          {children}
        </tbody>
      </table>
    </div>
  );
}

export function Cell({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <td
      className={`px-2 py-2.5 first:pl-4 max-sm:first:w-full max-sm:first:max-w-0 sm:px-3 last:pr-3 last:text-right ${className}`}
    >
      {children}
    </td>
  );
}

export function Empty({ filtered, text }: { filtered?: boolean; text: string }) {
  return (
    <div className="grid place-items-center gap-3 rounded-xl border border-dashed border-line bg-surface px-5 py-16 text-center text-sm text-muted">
      <Inbox aria-hidden className="size-7" strokeWidth={1.5} />
      <p>{filtered ? 'ასეთი ვერ მოიძებნა. სცადე სხვა სიტყვა ან ფილტრი.' : text}</p>
    </div>
  );
}

type PagerProps = { path: string; query: string; page: number; total: number; pageSize: number };
export function Pager({ path, query, page, total, pageSize }: PagerProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const step = (to: number, label: string, icon: ReactNode) =>
    to < 1 || to > pages ? (
      <span aria-hidden className={`${button.icon} border border-line opacity-40`}>
        {icon}
      </span>
    ) : (
      <Link
        href={`${path}?${query}${query && '&'}page=${to}`}
        aria-label={label}
        className={`${button.icon} border border-line bg-surface`}
      >
        {icon}
      </Link>
    );
  return (
    <div className="mt-4 flex min-h-9 items-center justify-between gap-4 text-sm text-muted">
      <p className="tabular-nums">სულ {total}</p>
      {pages > 1 && (
        <nav aria-label="გვერდები" className="flex items-center gap-3">
          {step(page - 1, 'წინა გვერდი', <ChevronLeft className="size-4" />)}
          <span className="tabular-nums">
            {page} / {pages}
          </span>
          {step(page + 1, 'შემდეგი გვერდი', <ChevronRight className="size-4" />)}
        </nav>
      )}
    </div>
  );
}

const pulse = 'motion-safe:animate-pulse';
export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-label="იტვირთება"
      className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface"
    >
      <div className="h-10 bg-canvas/70" />
      {Array.from({ length: rows }, (_, key) => (
        <div key={key} className={`flex h-16 items-center gap-3 px-4 ${pulse}`}>
          <div className="h-11 w-16 rounded-lg bg-line/70" />
          <div className="h-4 w-40 rounded bg-line/70" />
          <div className="ml-auto h-4 w-20 rounded bg-line/70" />
        </div>
      ))}
    </div>
  );
}

export const ToolbarSkeleton = () => <div className="mb-4 h-10" />;

export function PageSkeleton() {
  return (
    <div role="status" aria-label="იტვირთება" className={`grid gap-4 ${pulse}`}>
      <div className="mb-2 h-9 w-64 rounded-lg bg-line/70" />
      <div className="h-44 rounded-xl bg-line/60" />
      <div className="h-60 rounded-xl bg-line/60" />
    </div>
  );
}
