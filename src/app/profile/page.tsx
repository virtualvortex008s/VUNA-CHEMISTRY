'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { ProfileEditView } from '@/features/profiles/ProfileEditView';
import { MyProfileView } from '@/features/profiles/MyProfileView';
import { useAuth } from '@/features/auth/AuthContext';

export default function ProfilePage() {
  const { session, loading } = useAuth();
  const router = useRouter();
  const [editing, setEditing] = useState(false);

  if (loading) {
    return (
      <AppShell>
        <div className="max-w-[900px] mx-auto animate-pulse space-y-5">
          <div className="h-10 w-48 rounded-xl bg-cream" />
          <div className="h-80 rounded-[28px] bg-cream" />
        </div>
      </AppShell>
    );
  }

  if (!session.profile) {
    return (
      <AppShell>
        <div className="max-w-[600px] mx-auto py-16 text-center">
          <h1 className="font-serif text-3xl font-bold text-wine">
            Your profile isn't ready yet
          </h1>
          <p className="text-sm text-stone-500 mt-3">
            Please complete your profile setup before viewing it.
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      {editing ? (
        <div>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="mb-5 text-sm font-semibold text-wine hover:underline"
          >
            ← Back to my profile
          </button>
          <ProfileEditView />
        </div>
      ) : (
        <MyProfileView
          profile={session.profile}
          onEdit={() => setEditing(true)}
          onCompleteProfile={() => router.push('/onboarding')}
        />
      )}
    </AppShell>
  );
}
