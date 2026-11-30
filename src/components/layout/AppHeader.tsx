'use client';

import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { useAuth } from '@/features/auth/AuthContext';
import { ProfilePhoto } from '@/components/ui/ProfilePhoto';

export function AppHeader() {
  const { session, isDemo } = useAuth();
  const profile = session.profile;

  return (
    <header className="sticky top-0 z-30 bg-white min-h-[88px] border-b border-wine/10 px-5 md:px-10 lg:px-14 flex items-center justify-between">
      {/* Brand logo linked to discover */}
      <BrandLogo href="/discover" />

      {/* Right-side status and avatar */}
      <div className="flex items-center gap-4">
        {isDemo ? (
          <span className="bg-cream border border-blush/60 text-rose text-xs font-semibold px-3 py-1 rounded-full select-none">
            18+ · Demo mode
          </span>
        ) : (
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-stone-600 bg-cream px-3 py-1 rounded-full border border-blush/40">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Veritas Campus
          </span>
        )}

        <Link
          href="/profile"
          className="flex items-center gap-2.5 p-1 rounded-full hover:bg-cream active:scale-[0.98] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
          aria-label="View your profile"
        >
          <ProfilePhoto
            src={profile?.photoUrl}
            alt={profile?.displayName || 'My profile'}
            size="sm"
          />
          <span className="hidden sm:block text-xs font-semibold text-plum max-w-[120px] truncate">
            {profile?.displayName || 'Student'}
          </span>
        </Link>
      </div>
    </header>
  );
}
