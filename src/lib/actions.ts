'use server';

import { refresh } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { ApiError, getToken, readAnswer, send, sendToApi } from './api';
import { errorText } from './labels';
import { isId } from './search';
import { SESSION_COOKIE } from './session-cookie';
import type { ChargerInput } from './types';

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

type Change = { method: string; path: (id: string) => string; body?: object };
/** Everything the buttons and menus can do. The browser picks from this list and cannot name addresses. */
const CHANGES = {
  approveDocuments: {
    method: 'POST',
    path: (id) => `/admin/verifications/${id}`,
    body: { status: 'approved' },
  },
  rejectDocuments: {
    method: 'POST',
    path: (id) => `/admin/verifications/${id}`,
    body: { status: 'rejected' },
  },
  approveCar: { method: 'POST', path: (id) => `/admin/listings/${id}`, body: { status: 'approved' } },
  rejectCar: { method: 'POST', path: (id) => `/admin/listings/${id}`, body: { status: 'rejected' } },
  hideCar: { method: 'PATCH', path: (id) => `/admin/cars/${id}`, body: { paused: true } },
  showCar: { method: 'PATCH', path: (id) => `/admin/cars/${id}`, body: { paused: false } },
  featureCar: { method: 'PATCH', path: (id) => `/admin/cars/${id}`, body: { featured: true } },
  unfeatureCar: { method: 'PATCH', path: (id) => `/admin/cars/${id}`, body: { featured: false } },
  deleteCar: { method: 'DELETE', path: (id) => `/admin/cars/${id}` },
  confirmRental: {
    method: 'POST',
    path: (id) => `/hosting/requests/${id}/answer`,
    body: { answer: 'confirmed' },
  },
  declineRental: {
    method: 'POST',
    path: (id) => `/hosting/requests/${id}/answer`,
    body: { answer: 'declined' },
  },
  agreeToCancel: {
    method: 'POST',
    path: (id) => `/admin/rentals/${id}/cancellation`,
    body: { status: 'approved' },
  },
  refuseToCancel: {
    method: 'POST',
    path: (id) => `/admin/rentals/${id}/cancellation`,
    body: { status: 'rejected' },
  },
  cancelRental: { method: 'POST', path: (id) => `/admin/rentals/${id}/cancel` },
  completeRental: { method: 'POST', path: (id) => `/admin/rentals/${id}/complete` },
  payWithdrawal: { method: 'POST', path: (id) => `/admin/withdrawals/${id}`, body: { status: 'paid' } },
  rejectWithdrawal: {
    method: 'POST',
    path: (id) => `/admin/withdrawals/${id}`,
    body: { status: 'rejected' },
  },
  blockUser: { method: 'POST', path: (id) => `/admin/users/${id}/block`, body: { blocked: true } },
  unblockUser: { method: 'POST', path: (id) => `/admin/users/${id}/block`, body: { blocked: false } },
  deleteCharger: { method: 'DELETE', path: (id) => `/admin/chargers/${id}` },
} satisfies Record<string, Change>;
export type ChangeName = keyof typeof CHANGES;

type Options = {
  reason?: string;
  /** The browser opens another page next, so this one is not loaded again. */
  leaving?: boolean;
};
/** Returns the error text, or nothing when it worked. */
export async function change(name: ChangeName, id: string, { reason, leaving }: Options = {}) {
  if (!Object.hasOwn(CHANGES, name) || !isId(id)) return errorText('invalid-input');
  const { method, path, body }: Change = CHANGES[name];
  try {
    await send(method, path(id), { ...body, ...(reason && { reason: String(reason) }) });
  } catch (error) {
    if (error instanceof ApiError) return errorText(error.code);
    throw error;
  }
  if (!leaving) refresh();
}

export type SaveResult = { id: string } | { error: string; fields: string[] };
async function save(path: string, id: string | null, body: unknown): Promise<SaveResult> {
  if (id !== null && !isId(id)) return { error: errorText('invalid-input'), fields: [] };
  try {
    if (id === null) return await send<{ id: string }>('POST', path, body);
    await send('PUT', `${path}/${id}`, body);
    return { id };
  } catch (error) {
    if (error instanceof ApiError) return { error: errorText(error.code), fields: error.fields };
    throw error;
  }
}

/** The form holds the photos and a `data` field with everything else. The backend checks all of it. */
export const saveCar = async (id: string | null, form: FormData) => save('/admin/cars', id, form);
export const saveCharger = async (id: string | null, charger: ChargerInput) =>
  save('/admin/chargers', id, charger);
