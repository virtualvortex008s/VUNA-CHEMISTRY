'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getBackend } from '@/lib/backend';

export const LIKES_UPDATED_EVENT = 'vuna:likes-updated';

export function notifyLikesUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(LIKES_UPDATED_EVENT));
  }
}

/**
 * Tracks the current incoming likes count across navigation components,
 * refreshing on route changes, custom decision events, and periodic polling.
 */
export function useIncomingLikesCount() {
  const pathname = usePathname();
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadLikes() {
      try {
        const backend = getBackend();
        const likes = await backend.getIncomingLikes();
        if (active) {
          setCount(likes.length);
        }
      } catch {
        // Keep last known count on transient read failure
      }
    }

    loadLikes();

    const handleRefresh = () => {
      loadLikes();
    };
    window.addEventListener(LIKES_UPDATED_EVENT, handleRefresh);
    const interval = setInterval(loadLikes, 10000);

    return () => {
      active = false;
      window.removeEventListener(LIKES_UPDATED_EVENT, handleRefresh);
      clearInterval(interval);
    };
  }, [pathname]);

  return count;
}
