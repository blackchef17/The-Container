import { NextResponse } from 'next/server';
// Content-Security-Policy with a fresh nonce on every request: only our own scripts can run (blocks injected scripts / XSS)
export function proxy(req) {
  const dev = process.env.NODE_ENV !== 'production';
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "connect-src 'self'",
    "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
    ...(dev ? [] : ['upgrade-insecure-requests']),
  ].join('; ');
  const h = new Headers(req.headers);
  h.set('x-nonce', nonce); h.set('content-security-policy', csp);
  const res = NextResponse.next({ request: { headers: h } });
  res.headers.set('content-security-policy', csp);
  return res;
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|food/|shop.jpg|api/img/).*)'] };
