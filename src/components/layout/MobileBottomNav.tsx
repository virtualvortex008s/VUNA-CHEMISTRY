'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, Heart, MessageCircle, UserRound, ShieldCheck } from 'lucide-react';
import { useIncomingLikesCount } from '@/lib/use-incoming-likes-count';

export function MobileBottomNav() {
  const pathname = usePathname();
  const incomingLikesCount = useIncomingLikesCount();

  const navItems = [
    { label: 'Discover', href: '/discover', icon: Sparkles },
    { label: 'Likes', href: '/likes', icon: Heart, badge: incomingLikesCount },
    { label: 'Messages', href: '/messages', icon: MessageCircle },
    { label: 'Profile', href: '/profile', icon: UserRound },
    { label: 'Safety', href: '/settings', icon: ShieldCheck },
  ];

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-blush/60 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-lg"
      aria-label="Mobile Navigation"
    >
      <div className="grid grid-cols-5 items-center max-w-lg mx-auto gap-1">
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
              className={`relative flex flex-col items-center justify-center py-1 rounded-xl active:scale-[0.98] transition-all duration-150 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-rose ${
                isActive ? 'text-wine font-semibold' : 'text-plum/60 hover:text-wine'
              }`}
            >
              <div
                className={`relative px-3 py-1 rounded-full transition-all duration-150 ${
                  isActive
                    ? 'bg-cream text-wine border border-blush/80 shadow-sm'
                    : 'border border-transparent'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.2]' : ''}`} />
                {item.badge && item.badge > 0 ? (
                  <span
                    aria-label={`${item.badge} incoming likes`}
                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center rounded-full text-[10px] font-bold bg-rose text-white ring-2 ring-white"
                  >
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[11px] tracking-tight mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
