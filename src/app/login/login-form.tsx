'use client';

import { useActionState } from 'react';

import { login } from '@/lib/actions';

const input = 'mt-1.5 w-full rounded-2xl border border-line bg-canvas px-4 py-3 text-base';

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="mt-6 grid gap-4">
      <label className="text-sm font-medium">
        ტელეფონი
        <input
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="username"
          placeholder="5XX XX XX XX"
          defaultValue={state.phone}
          required
          className={input}
        />
      </label>
      <label className="text-sm font-medium">
        პაროლი
        <input name="password" type="password" autoComplete="current-password" required className={input} />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <button
        disabled={pending}
        className="mt-1 rounded-full bg-primary py-3 font-semibold text-white hover:bg-[#07593a] disabled:opacity-60"
      >
        {pending ? 'შევდივართ…' : 'შესვლა'}
      </button>
    </form>
  );
}
