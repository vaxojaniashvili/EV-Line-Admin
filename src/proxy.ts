import { type NextRequest, NextResponse } from 'next/server';

import { SESSION_COOKIE } from './lib/session-cookie';

export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  return NextResponse.redirect(new URL('/login', request.url));
}

export const config = { matcher: ['/((?!login|files|_next|icon).*)'] };
