'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { MatchesView } from '@/features/matches/MatchesView';

export default function MatchesPage() {
  return (
    <AppShell>
      <MatchesView />
    </AppShell>
  );
}
