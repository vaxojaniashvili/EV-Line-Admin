import Link from 'next/link';

import { button } from '@/components/button';

export default function NotFound() {
  return (
    <div className="grid justify-items-center gap-4 rounded-xl border border-line bg-surface px-5 py-20 text-center">
      <h1 className="text-lg font-bold">ვერ მოიძებნა</h1>
      <p className="max-w-sm text-sm text-muted">ეს უკვე წაშლილია ან მისამართი არასწორია.</p>
      <Link href="/" className={button.main}>
        მიმოხილვაზე დაბრუნება
      </Link>
    </div>
  );
}
