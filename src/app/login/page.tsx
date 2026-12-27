import type { Metadata } from 'next';

import { Logo } from '@/components/logo';

import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'შესვლა' };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-linear-135 from-forest via-[#07593a] to-[#0e9a5e] p-5">
      <div className="w-full max-w-sm rounded-4xl bg-surface p-8">
        <Logo className="mx-auto w-20 text-primary" />
        <h1 className="mt-5 text-center text-xl font-bold">EV Line ადმინი</h1>
        <LoginForm />
      </div>
    </main>
  );
}
