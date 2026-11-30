'use client';

import React, { Suspense } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { MessagingView } from '@/features/messaging/MessagingView';

export default function MessageThreadPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="p-8 text-center text-sm font-serif text-wine">Loading conversation...</div>}>
        <MessagingView />
      </Suspense>
    </AppShell>
  );
}
