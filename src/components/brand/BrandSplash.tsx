'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { BrandLoadingScreen } from './BrandLoadingScreen';

export function BrandSplash() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const timers = useRef<number[]>([]);
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  const clearTimers = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  };

  useEffect(() => {
    timers.current.push(
      window.setTimeout(() => setExiting(true), 1000),
      window.setTimeout(() => setVisible(false), 1400),
    );

    return clearTimers;
  }, []);

  useEffect(() => {
    const handleShowSplash = () => {
      clearTimers();
      setVisible(true);
      setExiting(false);

      // Safety fallback in case navigation does not complete.
      timers.current.push(
        window.setTimeout(() => {
          setExiting(true);
          timers.current.push(
            window.setTimeout(() => setVisible(false), 420),
          );
        }, 6000),
      );
    };

    window.addEventListener('vuna:show-splash', handleShowSplash);

    return () => {
      window.removeEventListener('vuna:show-splash', handleShowSplash);
    };
  }, []);

  useEffect(() => {
    if (previousPath.current === pathname) return;

    previousPath.current = pathname;
    clearTimers();

    setExiting(true);
    timers.current.push(
      window.setTimeout(() => setVisible(false), 420),
    );
  }, [pathname]);

  if (!visible) return null;

  return <BrandLoadingScreen exiting={exiting} />;
}
