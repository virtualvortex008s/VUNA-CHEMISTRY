'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { DiscoveryView } from '@/features/discovery/DiscoveryView';

export default function DiscoverPage() {
  return (
    <AppShell>
      <DiscoveryView />
    </AppShell>
  );
}
