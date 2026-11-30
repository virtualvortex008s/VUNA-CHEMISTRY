'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Bell, Eye, Heart, Trash2, LogOut, ShieldAlert } from 'lucide-react';
import { PageHeading } from '@/components/layout/PageHeading';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
import { DropdownSelect } from '@/components/ui/DropdownSelect';
import { Dialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/components/feedback/StatusToast';
import { getBackend } from '@/lib/backend';
import {
  INTERESTED_IN_OPTIONS,
  getDefaultInterestedIn,
  normalizeInterestedIn,
} from '@/lib/preferences';
import { InterestedIn, UserSettings } from '@/types/domain';

export function SettingsView() {
  const router = useRouter();
  const { session, isDemo, signOut } = useAuth();
  const { showToast } = useToast();

  const [settings, setSettings] = useState<UserSettings>({
    userId: '',
    discoverable: true,
    matchNotifications: true,
    interestedIn: getDefaultInterestedIn(session.profile?.gender),
  });
  const [blockedCount, setBlockedCount] = useState(0);
  const [unblocking, setUnblocking] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const backend = getBackend();
        const [s, count] = await Promise.all([
          backend.getSettings(),
          backend.getBlockedCount(),
        ]);
        setSettings({
          ...s,
          interestedIn: normalizeInterestedIn(s.interestedIn, session.profile?.gender),
        });
        setBlockedCount(count);
      } catch (err) {
        console.error('Failed to load settings', err);
      }
    }
    loadData();
  }, [session.profile?.gender]);

  const handleToggleDiscoverable = async () => {
    const nextVal = !settings.discoverable;
    setSettings((prev) => ({ ...prev, discoverable: nextVal }));
    try {
      const backend = getBackend();
      await backend.updateSettings({ discoverable: nextVal });
      showToast(
        nextVal ? 'Your profile is now discoverable' : 'Profile hidden from discovery',
        'info'
      );
    } catch {
      setSettings((prev) => ({ ...prev, discoverable: !nextVal }));
    }
  };

  const handleToggleNotifications = async () => {
    const nextVal = !settings.matchNotifications;
    setSettings((prev) => ({ ...prev, matchNotifications: nextVal }));
    try {
      const backend = getBackend();
      await backend.updateSettings({ matchNotifications: nextVal });
      showToast(
        nextVal ? 'Match notifications enabled' : 'Match notifications muted',
        'info'
      );
    } catch {
      setSettings((prev) => ({ ...prev, matchNotifications: !nextVal }));
    }
  };

  const handleInterestedInChange = async (nextVal: InterestedIn) => {
    const prevVal = settings.interestedIn;
    setSettings((prev) => ({ ...prev, interestedIn: nextVal }));
    try {
      const backend = getBackend();
      await backend.updateSettings({ interestedIn: nextVal });
      showToast(`Discovery preference updated to ${nextVal}`, 'info');
    } catch {
      setSettings((prev) => ({ ...prev, interestedIn: prevVal }));
    }
  };

  const handleUnblockAll = async () => {
    if (unblocking) return;
    setUnblocking(true);
    try {
      const backend = getBackend();
      await backend.unblockAll();
      setBlockedCount(0);
      showToast('All blocked profiles have been cleared', 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to unblock profiles', 'error');
    } finally {
      setUnblocking(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const backend = getBackend();
      await backend.deleteAccount();
      showToast('Your account and profile data have been deleted.', 'info');
      await signOut();
      router.push('/');
    } catch (err: any) {
      showToast(err.message || 'Deletion failed', 'error');
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-[672px] mx-auto flex flex-col gap-8">
      <PageHeading
        eyebrow="Privacy & security"
        title="Your comfort comes first."
        subtitle="Control your profile visibility, notification preferences, and community safety."
      />

      {/* Card 1: Privacy & notifications */}
      <div className="bg-white rounded-[24px] border border-blush/60 p-6 sm:p-8 shadow-vuna-card flex flex-col gap-6">
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-wine">
          Privacy & notifications
        </h2>

        {/* Discoverable Switch */}
        <div className="flex items-center justify-between gap-4 py-2 border-b border-wine/10">
          <div className="flex items-start gap-3">
            <Eye className="w-5 h-5 text-wine mt-0.5 flex-shrink-0" />
            <div>
              <span className="text-sm font-semibold text-plum block">
                Show my profile
              </span>
              <span className="text-xs text-stone-500 leading-snug">
                When active, eligible students can discover your profile on campus.
              </span>
            </div>
          </div>

          {/* Custom Pill Switch (approx 64x44px) */}
          <button
            type="button"
            role="switch"
            aria-label="Show my profile in discovery"
            aria-checked={settings.discoverable}
            onClick={handleToggleDiscoverable}
            className={`relative inline-flex w-16 h-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-4 focus-visible:ring-blush/50 ${
              settings.discoverable ? 'bg-wine' : 'bg-stone-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-8 w-8 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                settings.discoverable ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Notifications Switch */}
        <div className="flex items-center justify-between gap-4 py-2 border-b border-wine/10">
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 text-wine mt-0.5 flex-shrink-0" />
            <div>
              <span className="text-sm font-semibold text-plum block">
                Match notifications
              </span>
              <span className="text-xs text-stone-500 leading-snug">
                Receive notifications when mutual sparks occur.
              </span>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-label="Match notifications"
            aria-checked={settings.matchNotifications}
            onClick={handleToggleNotifications}
            className={`relative inline-flex w-16 h-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-4 focus-visible:ring-blush/50 ${
              settings.matchNotifications ? 'bg-wine' : 'bg-stone-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-8 w-8 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                settings.matchNotifications ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Interested In Preference */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2">
          <div className="flex items-start gap-3">
            <Heart className="w-5 h-5 text-wine mt-0.5 flex-shrink-0" />
            <div>
              <span className="text-sm font-semibold text-plum block">
                Interested in
              </span>
              <span className="text-xs text-stone-500 leading-snug">
                Choose who appears in your campus discovery stack.
              </span>
            </div>
          </div>

          <div className="w-full sm:w-40 flex-shrink-0">
            <DropdownSelect
              ariaLabel="Interested in"
              value={settings.interestedIn}
              onChange={(val) => handleInterestedInChange(val as InterestedIn)}
              options={INTERESTED_IN_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
            />
          </div>
        </div>
      </div>

      {/* Card 2: Safe connections, always */}
      <div className="bg-white rounded-[24px] border border-blush/60 p-6 sm:p-8 shadow-vuna-card flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-wine" />
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-wine">
            Safe connections, always
          </h2>
        </div>

        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
          You are always in control of who can interact with you. Blocking a profile
          permanently removes them from your discovery stack and prevents all
          communications.
        </p>

        <div className="bg-cream/60 rounded-xl p-4 border border-blush/40 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-plum block">
              Blocked profiles
            </span>
            <span className="text-xs text-stone-500">
              {blockedCount} {blockedCount === 1 ? 'profile' : 'profiles'} currently blocked
            </span>
          </div>

          {blockedCount > 0 && (
            <button
              type="button"
              disabled={unblocking}
              onClick={handleUnblockAll}
              className="text-xs text-wine font-semibold hover:text-rose hover:underline disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-rose rounded px-1.5 py-1 transition-colors"
            >
              {unblocking ? 'Clearing...' : 'Unblock all'}
            </button>
          )}
        </div>
      </div>

      {/* Account Actions */}
      <div className="bg-white rounded-[24px] border border-blush/60 p-6 sm:p-8 shadow-vuna-card flex flex-col gap-4">
        <h3 className="font-serif text-lg font-bold text-wine">Account actions</h3>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <SecondaryButton
            onClick={async () => {
              await signOut();
              router.push('/');
            }}
            icon={<LogOut className="w-4 h-4" />}
          >
            {isDemo ? 'Leave demo' : 'Sign out'}
          </SecondaryButton>

          <button
            onClick={() => setDeleteModalOpen(true)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-rose hover:text-wine py-2 px-4 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete account and data
          </button>
        </div>

        {isDemo && (
          <div className="mt-4 pt-4 border-t border-wine/10 flex items-center justify-between">
            <span className="text-xs text-stone-500">
              Demo administration panel
            </span>
            <button
              onClick={() => router.push('/admin')}
              className="inline-flex items-center gap-1.5 text-xs text-wine font-semibold hover:underline"
            >
              <ShieldAlert className="w-4 h-4 text-rose" />
              Open demo admin
            </button>
          </div>
        )}
      </div>

      {/* Account Deletion Dialog */}
      <Dialog
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Ready to say goodbye?"
        description="Deleting your account will remove your profile, discovery history, and mutual matches. This action cannot be undone."
      >
        <div className="flex flex-col gap-4">
          <div className="bg-rose/10 border border-rose/20 rounded-xl p-4 text-xs text-rose leading-relaxed">
            {isDemo
              ? 'Demo mode note: This will reset your local demo session and clear your browser storage namespace.'
              : 'All your profile photos, messages, and settings will be permanently deleted.'}
          </div>

          <div className="flex items-center justify-end gap-3 mt-4">
            <SecondaryButton onClick={() => setDeleteModalOpen(false)}>
              Keep my profile
            </SecondaryButton>
            <PrimaryButton
              onClick={handleDeleteAccount}
              disabled={deleting}
              className="bg-rose hover:bg-wine text-white"
            >
              {deleting ? 'Deleting...' : 'Delete permanently'}
            </PrimaryButton>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
