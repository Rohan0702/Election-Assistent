'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Book, Calendar, CheckCircle, LogIn, MessageSquare } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Timeline', icon: Calendar },
  { href: '/ask', label: 'Ask AI', icon: MessageSquare },
  { href: '/eligibility', label: 'Eligibility', icon: CheckCircle },
  { href: '/glossary', label: 'Glossary', icon: Book },
];

function NavLink({ href, label, icon: Icon, mobile = false }: (typeof navItems)[number] & { mobile?: boolean }) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      prefetch
      className={
        mobile
          ? `inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
              isActive ? 'bg-white/15 text-white' : 'text-gray-200 hover:bg-white/10 hover:text-white'
            }`
          : `flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-300 ${
              isActive ? 'bg-white/15 text-white shadow-inner' : 'text-gray-200 hover:bg-white/10 hover:text-white'
            }`
      }
    >
      <Icon size={mobile ? 17 : 20} />
      <span className="font-medium">{label}</span>
    </Link>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:flex text-white">
      <header className="sticky top-0 z-20 md:hidden glass-panel rounded-b-xl mb-4 mx-2 mt-2">
        <div className="flex h-14 items-center justify-between px-4">
          <h1 className="text-base font-bold text-white">Election Guide</h1>
          <Link
            href="/login"
            prefetch
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-purple-100 hover:bg-white/10"
            aria-label="Log in"
          >
            <LogIn size={19} />
          </Link>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 hide-scrollbar">
          {navItems.map(item => (
            <NavLink key={item.href} {...item} mobile />
          ))}
        </nav>
      </header>

      <aside className="hidden w-64 shrink-0 glass-panel md:flex md:min-h-screen md:flex-col md:justify-between m-4 rounded-2xl">
        <div>
          <div className="h-20 flex items-center px-6 border-b border-white/10">
            <h1 className="font-bold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-200 to-white">
              Election Guide
            </h1>
          </div>
          <nav className="p-4 flex flex-col gap-2">
            {navItems.map(item => (
              <NavLink key={item.href} {...item} />
            ))}
          </nav>
        </div>
        <div className="p-4 border-t border-white/10">
          <Link href="/login" prefetch className="px-4 py-3 glass-button rounded-xl text-center block font-medium w-full shadow-lg">
            Log in
          </Link>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-auto p-4 md:py-4 md:pr-4 md:pl-0">
        <div className="h-full rounded-2xl glass-panel overflow-hidden relative">{children}</div>
      </main>
    </div>
  );
}
