import { NextRequest, NextResponse } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis/cloudflare';

const hasRedisConfig =
  Boolean(process.env.UPSTASH_REDIS_REST_URL) &&
  Boolean(process.env.UPSTASH_REDIS_REST_TOKEN) &&
  !process.env.UPSTASH_REDIS_REST_URL?.includes('xxxxxxxxxx');

const ratelimit = hasRedisConfig
  ? new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(30, '15 m'),
      analytics: true,
    })
  : null;

const API_ROUTES = ['/api/chat', '/api/eligibility'];

export default async function middleware(req: NextRequest) {
  const res = NextResponse.next();

  // Security headers
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.headers.set('Content-Security-Policy', [
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://cdn.auth0.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "connect-src 'self' https://*.auth0.com https://generativelanguage.googleapis.com",
    "img-src 'self' data: https:",
  ].join('; '));

  // Rate limiting on API routes
  if (ratelimit && API_ROUTES.some(r => req.nextUrl.pathname.startsWith(r))) {
    const ip = req.ip ?? req.headers.get('x-forwarded-for') ?? 'unknown';
    const { success, limit, remaining } = await ratelimit.limit(ip);
    res.headers.set('X-RateLimit-Limit', String(limit));
    res.headers.set('X-RateLimit-Remaining', String(remaining));
    if (!success) {
      return NextResponse.json({ error: 'Too many requests. Please wait before trying again.' }, { status: 429 });
    }
  }

  return res;
}

export const config = {
  matcher: [
    '/api/chat/:path*', 
    '/api/eligibility/:path*',
    '/api/sessions/:path*'
  ],
};
