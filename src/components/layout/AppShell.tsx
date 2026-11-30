'use client';

import React from 'react';
import { AppHeader } from './AppHeader';
import { DesktopSidebar } from './DesktopSidebar';
import { MobileBottomNav } from './MobileBottomNav';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-vuna-bg flex flex-col font-sans">
      <AppHeader />
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        <DesktopSidebar />
        <main className="flex-1 w-full min-w-0 px-4 sm:px-5 md:px-10 lg:px-14 pt-6 md:pt-8 pb-[calc(6.5rem+env(safe-area-inset-bottom))] lg:pb-16 overflow-x-clip">
          {children}
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
