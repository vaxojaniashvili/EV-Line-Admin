import type { Metadata } from 'next';

import { Logo } from '@/components/logo';

import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'შესვლა' };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-8 shadow-sm">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-forest">
          <Logo className="w-10 text-lime" />
        </span>
        <h1 className="mt-5 text-center text-xl font-bold">EV Line ადმინი</h1>
        <LoginForm />
      </div>
    </main>
  );
}
