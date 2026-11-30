'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { AdminDashboardView } from '@/features/admin/AdminDashboardView';

export default function AdminPage() {
  return (
    <AppShell>
      <AdminDashboardView />
    </AppShell>
  );
}
