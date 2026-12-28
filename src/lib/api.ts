import 'server-only';

import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';

import { isId } from './search';
import { SESSION_COOKIE } from './session-cookie';
import type { Settings } from './types';

export const API_URL = process.env.API_URL || 'http://localhost:4000';

export class ApiError extends Error {
  constructor(
    readonly code: string,
    readonly fields: string[] = [],
  ) {
    super(code);
  }
}

export async function sendToApi(path: string, init: RequestInit = {}, token?: string) {
  try {
    return await fetch(`${API_URL}/v1${path}`, {
      ...init,
      headers: { ...init.headers, ...(token && { Authorization: `Bearer ${token}` }) },
      signal: AbortSignal.timeout(90_000),
    });
  } catch {
    throw new ApiError('offline');
  }
}

export async function readAnswer<T>(response: Response): Promise<T> {
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok)
    throw new ApiError(body?.error?.code ?? 'server-error', Object.keys(body?.error?.fields ?? {}));
  return body as T;
}

export const getToken = async () => (await cookies()).get(SESSION_COOKIE)?.value;

async function request<T>(path: string, init?: RequestInit) {
  const token = await getToken();
  if (!token) redirect('/login');
  const response = await sendToApi(path, init, token);
  if (response.status === 401 || response.status === 403) redirect('/login');
  return readAnswer<T>(response);
}

export async function api<T>(path: string): Promise<T> {
  try {
    return await request<T>(path);
  } catch (error) {
    if (error instanceof ApiError && ['not-found', 'invalid-input'].includes(error.code)) notFound();
    throw error;
  }
}

export const readSettings = () => api<Settings>('/admin/settings');

export async function readId(params: Promise<{ id: string }>) {
  const { id } = await params;
  if (!isId(id)) notFound();
  return id;
}

export function send<T>(method: string, path: string, body?: unknown) {
  if (body instanceof FormData) return request<T>(path, { method, body });
  return request<T>(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  });
}
