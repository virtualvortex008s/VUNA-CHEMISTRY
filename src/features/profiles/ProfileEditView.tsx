'use client';

import React, { useState, useEffect } from 'react';
import { Camera, Check, Loader2 } from 'lucide-react';
import { PageHeading } from '@/components/layout/PageHeading';
import { PrimaryButton } from '@/components/ui/Buttons';
import { FormField, Input, Textarea } from '@/components/ui/FormField';
import { DropdownSelect } from '@/components/ui/DropdownSelect';
import { InterestChip } from '@/components/ui/InterestChip';
import { ProfilePhoto } from '@/components/ui/ProfilePhoto';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/components/feedback/StatusToast';
import { getBackend } from '@/lib/backend';
import {
  DEPARTMENT_DROPDOWN_GROUPS,
  getCustomDepartmentOptions,
} from '@/lib/departments';
import {
  INTERESTED_IN_OPTIONS,
  getDefaultInterestedIn,
  normalizeInterestedIn,
} from '@/lib/preferences';
import { InterestedIn } from '@/types/domain';
import { ProfilePhotoGallery } from './ProfilePhotoGallery';

const INTEREST_OPTIONS = [
  'Music',
  'Art & design',
  'Food adventures',
  'Faith',
  'Travel',
  'Movies',
  'Reading',
  'Football',
];

export function ProfileEditView() {
  const { session, updateProfileState } = useAuth();
  const { showToast } = useToast();
  const profile = session.profile;

  const [name, setName] = useState('');
  const [department, setDepartment] = useState('Mass Communication');
  const [interestedIn, setInterestedIn] = useState<InterestedIn>(() =>
    getDefaultInterestedIn(profile?.gender)
  );
  const [bio, setBio] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photoFeedback, setPhotoFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    if (profile) {
      setName(profile.displayName || '');
      setDepartment(profile.departmentName || 'Mass Communication');
      setBio(profile.bio || '');
      setPhotoUrl(profile.photoUrl || '');
      setSelectedInterests(profile.interests || []);
    }
  }, [profile]);

  useEffect(() => {
    let active = true;
    async function loadPreference() {
      try {
        const backend = getBackend();
        const settings = await backend.getSettings();
        if (active) {
          setInterestedIn(
            normalizeInterestedIn(settings.interestedIn, profile?.gender)
          );
        }
      } catch {
        // Keep gender-derived default
      }
    }
    loadPreference();
    return () => {
      active = false;
    };
  }, [profile?.gender]);

  const handleToggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      const msg = 'Please choose a JPG or PNG image.';
      setPhotoFeedback({ type: 'error', text: msg });
      showToast(msg, 'error');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      const msg = 'Photo must be less than 2MB.';
      setPhotoFeedback({ type: 'error', text: msg });
      showToast(msg, 'error');
      return;
    }

    setPhotoFeedback(null);
    setUploading(true);
    try {
      const backend = getBackend();
      const res = await backend.uploadPhoto(file);
      setPhotoUrl(res.url);
      setPhotoFeedback({ type: 'success', text: 'Photo ready! Save your profile to keep changes.' });
      showToast('Photo uploaded!', 'success');
    } catch (err: any) {
      const msg = err.message || 'Failed to upload photo';
      setPhotoFeedback({ type: 'error', text: msg });
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Name is required', 'error');
      return;
    }

    setSaving(true);
    setSavedNotice(false);
    try {
      const backend = getBackend();
      const [updated] = await Promise.all([
        backend.updateProfile({
          displayName: name,
          departmentName: department,
          bio,
          photoUrl,
          interests: selectedInterests,
        }),
        backend.updateSettings({ interestedIn }),
      ]);

      updateProfileState(updated);
      setSavedNotice(true);
      showToast('Profile updated successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[672px] mx-auto">
      <PageHeading
        eyebrow="Express yourself"
        title="Unmistakably you."
        subtitle="Keep your profile authentic and up to date for your campus connections."
      />

      <div className="bg-white rounded-[24px] border border-blush/60 p-6 sm:p-10 shadow-vuna-card">
        <form onSubmit={handleSave} className="flex flex-col gap-6">
          {/* Photo Section */}
          <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-cream/50 border border-blush/40">
            <div className="relative w-24 h-24 rounded-full overflow-hidden bg-cream flex items-center justify-center border-2 border-white shadow-sm flex-shrink-0">
              <ProfilePhoto
                src={photoUrl}
                alt={name || 'Profile photo'}
                size="custom"
                className="w-full h-full"
              />
              {uploading && (
                <div className="absolute inset-0 bg-plum/45 backdrop-blur-[1px] flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-white animate-spin" aria-hidden="true" />
                </div>
              )}
            </div>

            <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
              <label className="cursor-pointer">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-wine/20 bg-white text-wine text-xs font-semibold hover:bg-cream active:scale-[0.98] transition-all shadow-sm">
                  <Camera className="w-4 h-4" />
                  {uploading ? 'Uploading photo...' : 'Change photo'}
                </span>
                <input
                  type="file"
                  accept="image/png, image/jpeg"
                  className="hidden"
                  onChange={handlePhotoUpload}
                  disabled={uploading}
                />
              </label>
              <span className="text-[11px] text-stone-500 mt-2">
                JPG or PNG under 2MB. Clear smiling faces make the best first impression.
              </span>
              {photoFeedback && (
                <span
                  role="status"
                  className={`text-xs font-medium mt-1.5 ${
                    photoFeedback.type === 'error' ? 'text-rose' : 'text-wine'
                  }`}
                >
                  {photoFeedback.text}
                </span>
              )}
              {profile?.age && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white border border-blush text-[11px] font-semibold text-wine mt-2">
                  Age {profile.age} · {profile.universityName || 'Veritas University'}
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-blush/50 bg-white p-4 sm:p-5">
            <ProfilePhotoGallery initialPhotoUrl={profile?.photoUrl || ''} />
          </div>

          <FormField label="Full Name" required>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </FormField>

          <FormField label="Department" required>
            <DropdownSelect
              value={department}
              onChange={(val) => setDepartment(val)}
              options={getCustomDepartmentOptions(department)}
              groups={DEPARTMENT_DROPDOWN_GROUPS}
              placeholder="Select department"
              searchPlaceholder="Search department..."
              ariaLabel="Department"
            />
          </FormField>

          <FormField label="Interested in" required>
            <DropdownSelect
              ariaLabel="Interested in"
              value={interestedIn}
              onChange={(val) => setInterestedIn(val as InterestedIn)}
              options={INTERESTED_IN_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
            />
          </FormField>

          <FormField
            label="Biography"
            helperText={`${300 - bio.length} characters left`}
          >
            <Textarea
              value={bio}
              onChange={(e) => setBio(e.target.value.slice(0, 300))}
              placeholder="Tell others what you love, study, or enjoy doing on campus..."
            />
          </FormField>

          {/* Interests */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-plum">
              Your Interests ({selectedInterests.length} selected)
            </label>
            <div className="flex flex-wrap gap-2 pt-1">
              {INTEREST_OPTIONS.map((interest) => (
                <InterestChip
                  key={interest}
                  label={interest}
                  selected={selectedInterests.includes(interest)}
                  onClick={() => handleToggleInterest(interest)}
                />
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-blush/40 flex flex-wrap items-center justify-between gap-3">
            <div>
              {savedNotice && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream border border-blush text-xs font-semibold text-wine vuna-fade-in">
                  <Check className="w-3.5 h-3.5 text-rose" />
                  Changes saved
                </span>
              )}
            </div>

            <PrimaryButton
              type="submit"
              disabled={saving || uploading}
              icon={<Check className="w-4 h-4" />}
            >
              {saving ? 'Saving changes...' : 'Save my profile'}
            </PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
}
