'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { LikesView } from '@/features/likes/LikesView';

export default function LikesPage() {
  return (
    <AppShell>
      <LikesView />
    </AppShell>
  );
}
