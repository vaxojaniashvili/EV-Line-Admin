'use server';

import { refresh } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { api, ApiError, getToken, readAnswer, sendToApi } from './api';
import { errorText } from './labels';
import { SESSION_COOKIE } from './session-cookie';

const DAY = 24 * 60 * 60;
export type LoginState = { error?: string; phone?: string };

export async function login(_state: LoginState, form: FormData): Promise<LoginState> {
  const phone = String(form.get('phone') ?? '')
    .replace(/\D/g, '')
    .replace(/^995(?=\d{9}$)/, '');
  const password = String(form.get('password') ?? '');
  try {
    const response = await sendToApi('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, password }),
    });
    const { token, user } = await readAnswer<{ token: string; user: { role: string } }>(response);
    if (user.role !== 'admin') {
      await sendToApi('/auth/logout', { method: 'POST' }, token);
      throw new ApiError('not-admin');
    }
    (await cookies()).set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 30 * DAY,
    });
  } catch (error) {
    if (error instanceof ApiError) return { error: errorText(error.code), phone };
    throw error;
  }
  redirect('/');
}

export async function logout() {
  const token = await getToken();
  // The person is signed out here even when the backend cannot be reached.
  if (token) await sendToApi('/auth/logout', { method: 'POST' }, token).catch(() => null);
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/login');
}

/** Everything an admin can decide. The browser picks from this list and cannot name other addresses. */
const DECISIONS = {
  verification: {
    path: (id: string) => `/admin/verifications/${id}`,
    yes: { status: 'approved' },
    no: { status: 'rejected' },
  },
  listing: {
    path: (id: string) => `/admin/listings/${id}`,
    yes: { status: 'approved' },
    no: { status: 'rejected' },
  },
  withdrawal: {
    path: (id: string) => `/admin/withdrawals/${id}`,
    yes: { status: 'paid' },
    no: { status: 'rejected' },
  },
  cancellation: {
    path: (id: string) => `/admin/rentals/${id}/cancellation`,
    yes: { status: 'approved' },
    no: { status: 'rejected' },
  },
  rental: {
    path: (id: string) => `/hosting/requests/${id}/answer`,
    yes: { answer: 'confirmed' },
    no: { answer: 'declined' },
  },
};
export type DecisionKind = keyof typeof DECISIONS;

/** Returns the error text, or nothing when it worked. */
export async function decide(kind: DecisionKind, id: string, answer: 'yes' | 'no', reason?: string) {
  if (!Object.hasOwn(DECISIONS, kind) || !/^[0-9a-f-]{36}$/.test(id)) return errorText('invalid-input');
  const { path, ...answers } = DECISIONS[kind];
  try {
    await api(path(id), { ...(answer === 'yes' ? answers.yes : answers.no), reason: reason || undefined });
  } catch (error) {
    if (error instanceof ApiError) return errorText(error.code);
    throw error;
  }
  refresh();
}
