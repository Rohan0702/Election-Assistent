import Link from 'next/link';
import { UserPlus } from 'lucide-react';

const authReady =
  Boolean(process.env.AUTH0_ISSUER_BASE_URL) &&
  !process.env.AUTH0_ISSUER_BASE_URL?.includes('your-tenant') &&
  process.env.AUTH0_CLIENT_ID !== 'your_client_id';

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 text-white">
      <div className="w-full max-w-md p-8 glass-panel rounded-2xl shadow-2xl border-white/20 text-center animate-in fade-in zoom-in-95 duration-500">
        <div className="mx-auto mb-6 h-14 w-14 rounded-2xl bg-white/10 text-purple-300 flex items-center justify-center shadow-inner border border-white/20">
          <UserPlus size={28} />
        </div>
        <h1 className="text-3xl font-bold mb-3 drop-shadow-md">Create Account</h1>
        <p className="text-purple-200 mb-8 leading-relaxed">
          {authReady ? 'Create an account with your configured Auth0 tenant.' : 'Auth0 is not configured, so sign-up is skipped in local preview mode.'}
        </p>
        {authReady ? (
          <a href="/api/auth/login" className="block glass-button px-6 py-3.5 rounded-xl font-semibold shadow-lg text-lg">Sign up with Auth0</a>
        ) : (
          <Link href="/" className="block glass-button px-6 py-3.5 rounded-xl font-semibold shadow-lg text-lg">Continue to app</Link>
        )}
      </div>
    </div>
  );
}
