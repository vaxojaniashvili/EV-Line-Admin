import type { NextRequest } from 'next/server';

import { getToken, sendToApi } from '@/lib/api';

export async function GET(_request: NextRequest, { params }: RouteContext<'/files/[id]'>) {
  const { id } = await params;
  const token = await getToken();
  if (!token || !/^[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const file = await sendToApi(`/files/${id}`, {}, token).catch(() => null);
  if (!file?.ok) return new Response(null, { status: 404 });
  return new Response(file.body, {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'private, no-store' },
  });
}
