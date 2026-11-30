'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Sparkles,
  Heart,
  Users,
  MessageCircle,
  UserRound,
  ShieldCheck,
  ShieldAlert,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';
import { useIncomingLikesCount } from '@/lib/use-incoming-likes-count';

export function DesktopSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isDemo, signOut } = useAuth();
  const incomingLikesCount = useIncomingLikesCount();

  const navItems = [
    { label: 'Discover', href: '/discover', icon: Sparkles },
    { label: 'Likes', href: '/likes', icon: Heart, badge: incomingLikesCount },
    { label: 'Matches', href: '/matches', icon: Users },
    { label: 'Messages', href: '/messages', icon: MessageCircle },
    { label: 'My profile', href: '/profile', icon: UserRound },
    { label: 'Settings & safety', href: '/settings', icon: ShieldCheck },
  ];

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <aside className="hidden lg:flex flex-col w-[240px] shrink-0 sticky top-[88px] h-[calc(100vh-88px)] bg-white border-r border-wine/10 p-6 justify-between select-none">
      <div>
        {/* Handwritten phrase */}
        <div className="mb-6 px-3">
          <span className="font-script text-2xl text-rose block leading-tight">
            A little spark awaits.
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1.5" aria-label="Main Navigation">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/discover' && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl text-sm active:scale-[0.98] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose ${
                  isActive
                    ? 'bg-cream text-wine font-semibold border border-blush shadow-sm'
                    : 'text-plum/80 border border-transparent hover:bg-cream/50 hover:text-wine font-medium'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-wine stroke-[2.2]' : 'text-plum/60'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge && item.badge > 0 ? (
                  <span className="min-w-[20px] h-5 px-1.5 inline-flex items-center justify-center rounded-full text-[11px] font-bold bg-rose text-white">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Lower Section */}
      <div className="pt-6 border-t border-wine/10 flex flex-col gap-2">
        <Link
          href="/admin"
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-stone-600 hover:text-wine hover:bg-cream/50 active:scale-[0.98] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
        >
          <ShieldAlert className="w-4 h-4 text-rose" />
          <span>{isDemo ? 'Demo Admin' : 'Administration'}</span>
        </Link>

        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-wine/80 hover:text-wine hover:bg-cream/50 active:scale-[0.98] transition-all duration-150 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
        >
          <LogOut className="w-4 h-4" />
          <span>{isDemo ? 'Leave demo' : 'Sign out'}</span>
        </button>

        {isDemo && (
          <p className="text-[10px] text-stone-400 px-4 mt-2 leading-snug">
            Demo mode active. Fictional profiles and isolated browser state.
          </p>
        )}
      </div>
    </aside>
  );
}
