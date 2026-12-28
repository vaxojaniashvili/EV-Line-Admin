import type { NextRequest } from 'next/server';

import { API_URL, getToken } from '@/lib/api';

export async function GET(request: NextRequest) {
  const token = await getToken();
  if (!token) return new Response(null, { status: 204 });

  const encoder = new TextEncoder();
  let stop = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const socket = new WebSocket(`${API_URL.replace(/^http/, 'ws')}/v1/live`);
      let ended = false;
      stop = () => {
        if (ended) return;
        ended = true;
        socket.close();
        try {
          controller.close();
        } catch {}
      };
      request.signal.addEventListener('abort', stop);
      if (request.signal.aborted) return stop();
      socket.onopen = () => socket.send(JSON.stringify({ token }));
      socket.onmessage = ({ data }) => {
        if (ended) return;
        const { topics } = JSON.parse(String(data)) as { topics: string[] };
        controller.enqueue(encoder.encode(topics.includes('admin') ? 'data: changed\n\n' : ': alive\n\n'));
      };
      socket.onclose = stop;
      socket.onerror = stop;
    },
    cancel: () => stop(),
  });
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-store, no-transform',
      'X-Accel-Buffering': 'no',
    },
  });
}
