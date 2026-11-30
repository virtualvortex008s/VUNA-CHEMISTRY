'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ProfileEditView } from '@/features/profiles/ProfileEditView';

export default function ProfilePage() {
  return (
    <AppShell>
      <ProfileEditView />
    </AppShell>
  );
}
