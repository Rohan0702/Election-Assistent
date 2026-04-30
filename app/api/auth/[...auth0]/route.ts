import { handleAuth } from '@auth0/nextjs-auth0';
import { NextRequest, NextResponse } from 'next/server';

const authReady =
  Boolean(process.env.AUTH0_ISSUER_BASE_URL) &&
  !process.env.AUTH0_ISSUER_BASE_URL?.includes('your-tenant') &&
  Boolean(process.env.AUTH0_CLIENT_ID) &&
  process.env.AUTH0_CLIENT_ID !== 'your_client_id' &&
  Boolean(process.env.AUTH0_CLIENT_SECRET) &&
  process.env.AUTH0_CLIENT_SECRET !== 'your_client_secret' &&
  Boolean(process.env.AUTH0_SECRET) &&
  process.env.AUTH0_SECRET !== 'your_auth0_secret' &&
  Boolean(process.env.AUTH0_BASE_URL);

const authHandler = authReady ? handleAuth() : null;

export async function GET(req: NextRequest, context: { params: { auth0: string[] } }) {
  if (!authHandler) {
    const action = context.params.auth0?.[0];
    if (action === 'login' || action === 'callback') {
      return NextResponse.redirect(new URL('/', req.url));
    }
    if (action === 'me') {
      return new NextResponse(null, { status: 401 });
    }
    if (action === 'logout') {
      return NextResponse.redirect(new URL('/', req.url));
    }
    return NextResponse.json({ message: 'Auth0 is not configured.' }, { status: 401 });
  }

  return authHandler(req, context);
}
