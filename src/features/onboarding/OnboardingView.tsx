'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Check, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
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

export function OnboardingView() {
  const router = useRouter();
  const { session, updateProfileState } = useAuth();
  const { showToast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [saving, setSaving] = useState(false);

  // Form State
  const [name, setName] = useState(session.profile?.displayName || session.user?.name || '');
  const [department, setDepartment] = useState(session.profile?.departmentName || 'Mass Communication');
  const [bio, setBio] = useState(session.profile?.bio || '');
  const [interestedIn, setInterestedIn] = useState<InterestedIn>(() =>
    getDefaultInterestedIn(session.profile?.gender)
  );

  useEffect(() => {
    let active = true;
    async function loadPreference() {
      try {
        const backend = getBackend();
        const settings = await backend.getSettings();
        if (active) {
          setInterestedIn(
            normalizeInterestedIn(settings.interestedIn, session.profile?.gender)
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
  }, [session.profile?.gender]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    session.profile?.interests && session.profile.interests.length > 0
      ? session.profile.interests
      : ['Music', 'Food adventures']
  );
  const [photoUrl, setPhotoUrl] = useState<string>(session.profile?.photoUrl || '');
  const [uploading, setUploading] = useState(false);
  const [photoFeedback, setPhotoFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const stepHeadings = {
    1: 'Let’s put a face to the name.',
    2: 'What makes you, you?',
    3: 'Looking good. Feeling ready?',
  };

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
      const msg = 'Image size should be less than 2MB.';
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
      setPhotoFeedback({ type: 'success', text: 'Photo uploaded!' });
      showToast('Photo uploaded successfully!', 'success');
    } catch (err: any) {
      const msg = err.message || 'Failed to upload photo';
      setPhotoFeedback({ type: 'error', text: msg });
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleNext = () => {
    if (step === 1 || step === 2) {
      if (!name.trim()) {
        showToast('Please enter your name', 'error');
        return;
      }
      setStep((prev) => (prev + 1) as 2 | 3);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((prev) => (prev - 1) as 1 | 2);
    }
  };

  const handleSaveForLater = async () => {
    if (!name.trim()) {
      showToast('Please enter your name before saving.', 'error');
      return;
    }

    setSaving(true);
    try {
      const backend = getBackend();
      const [updated] = await Promise.all([
        backend.updateProfile({
          displayName: name.trim(),
          departmentName: department,
          bio,
          interests: selectedInterests,
          photoUrl,
        }),
        backend.updateSettings({ interestedIn }),
      ]);

      updateProfileState(updated);
      showToast('Your progress has been saved. You can finish your profile later.', 'success');
      router.push('/profile');
    } catch (err: any) {
      showToast(err.message || 'Could not save your progress.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      const backend = getBackend();
      const [updated] = await Promise.all([
        backend.completeOnboarding({
          displayName: name,
          departmentName: department,
          bio,
          interests: selectedInterests,
          photoUrl,
        }),
        backend.updateSettings({ interestedIn }),
      ]);

      updateProfileState(updated);
      showToast('Welcome to VunaChemistry! Discover people nearby.', 'success');
      router.push('/discover');
    } catch (err: any) {
      showToast(err.message || 'Failed to complete profile', 'error');
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-vuna-bg flex flex-col items-center py-10 px-4">
      {/* Brand logo at top */}
      <div className="mb-8">
        <BrandLogo href="/" />
      </div>

      <div className="w-full max-w-[576px] bg-white rounded-[24px] border border-blush/60 p-6 sm:p-10 shadow-vuna-card vuna-card-in">
        {/* Progress indicator */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-rose mb-2">
            <span>Your story starts here</span>
            <span>{step} of 3</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-colors duration-300 ${
                  s <= step ? 'bg-wine' : 'bg-blush'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step Heading */}
        <div className="mb-8 text-center sm:text-left">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-wine tracking-tight">
            {stepHeadings[step]}
          </h1>
          <p className="text-stone-500 text-xs sm:text-sm mt-1.5">
            Only share what feels right. You can edit this any time.
          </p>
        </div>

        {/* Step 1 & Step 2 form */}
        {(step === 1 || step === 2) && (
          <div className="flex flex-col gap-6">
            {/* Photo Uploader */}
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-cream/60 border border-blush/40">
              <div className="relative w-24 h-24 rounded-full overflow-hidden bg-blush/40 flex items-center justify-center border-2 border-white shadow-sm flex-shrink-0">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt="Uploaded preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Camera className="w-8 h-8 text-wine/50" />
                )}
                {uploading && (
                  <div className="absolute inset-0 bg-plum/45 backdrop-blur-[1px] flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-white animate-spin" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
                <label className="cursor-pointer">
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-wine/20 bg-white text-wine text-xs font-semibold hover:bg-cream active:scale-[0.98] transition-all shadow-sm">
                    {uploading ? 'Uploading photo...' : 'Upload photo'}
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
                  JPG or PNG, up to 2MB. Optional for now.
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
              </div>
            </div>

            {/* Profile fields */}
            <FormField label="Your Name" required>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="What should people call you?"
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

            <FormField
              label="A little about you (Bio)"
              helperText={`${300 - bio.length} characters remaining`}
            >
              <Textarea
                value={bio}
                onChange={(e) => setBio(e.target.value.slice(0, 300))}
                placeholder="A favorite book, playlist vibe, or how you spend weekends on campus..."
              />
            </FormField>

            <FormField label="Interested in meeting">
              <DropdownSelect
                ariaLabel="Interested in meeting"
                value={interestedIn}
                onChange={(val) => setInterestedIn(val as InterestedIn)}
                options={INTERESTED_IN_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
              />
            </FormField>

            {/* Interests Toggle Chips */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-plum">
                Things you love ({selectedInterests.length} selected)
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

            {/* Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-blush/40">
              {step > 1 ? (
                <SecondaryButton onClick={handleBack} icon={<ArrowLeft className="w-4 h-4" />}>
                  Back
                </SecondaryButton>
              ) : (
                <div />
              )}
              <PrimaryButton onClick={handleNext} icon={<ArrowRight className="w-4 h-4" />}>
                Continue
              </PrimaryButton>
            </div>
          </div>
        )}

        {/* Step 3: Profile Preview */}
        {step === 3 && (
          <div className="flex flex-col gap-6">
            <div className="bg-white rounded-2xl border border-blush p-6 shadow-sm flex flex-col items-center text-center">
              <ProfilePhoto
                src={photoUrl}
                alt={name}
                size="xl"
                className="mb-4 border-4 border-cream shadow-sm"
              />

              <h2 className="font-serif text-2xl font-bold text-wine">
                {name || 'Your Name'}
                {session.profile?.age && (
                  <span className="font-sans font-normal text-lg text-stone-500 ml-2">
                    {session.profile.age}
                  </span>
                )}
              </h2>
              <span className="text-xs font-semibold text-rose uppercase tracking-wider mt-1">
                {department} · Veritas University Abuja
              </span>

              <p className="text-stone-600 text-sm mt-4 italic max-w-md leading-relaxed">
                {bio || '“A lover of good conversations and genuine campus chemistry.”'}
              </p>

              <div className="flex flex-wrap justify-center gap-1.5 mt-5">
                {selectedInterests.map((interest) => (
                  <span
                    key={interest}
                    className="bg-cream border border-blush/60 text-wine text-xs px-3 py-1 rounded-full font-medium"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 pt-4 border-t border-blush/40">
              <div className="flex items-center justify-between gap-3">
                <SecondaryButton onClick={handleBack} icon={<ArrowLeft className="w-4 h-4" />}>
                  Edit
                </SecondaryButton>
                <PrimaryButton
                  onClick={handleFinish}
                  disabled={saving}
                  icon={<Check className="w-4 h-4" />}
                >
                  {saving ? 'Saving...' : 'Start discovering'}
                </PrimaryButton>
              </div>
              <button
                type="button"
                onClick={handleSaveForLater}
                disabled={saving || uploading}
                className="text-xs font-semibold text-wine hover:underline disabled:opacity-50"
              >
                Save and finish later
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
