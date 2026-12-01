'use client';

import React from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Camera,
  GraduationCap,
  MapPin,
  Pencil,
  Sparkles,
} from 'lucide-react';
import { Profile } from '@/types/domain';
import { ProfilePhoto } from '@/components/ui/ProfilePhoto';
import { PrimaryButton } from '@/components/ui/Buttons';

interface MyProfileViewProps {
  profile: Profile;
  onEdit: () => void;
  onCompleteProfile: () => void;
}

export function MyProfileView({
  profile,
  onEdit,
  onCompleteProfile,
}: MyProfileViewProps) {
  const completionItems = [
    Boolean(profile.displayName?.trim()),
    Boolean(profile.photoUrl),
    Boolean(profile.universityName),
    Boolean(profile.departmentName),
    Boolean(profile.bio?.trim()),
    profile.interests.length > 0,
  ];

  const completion = Math.round(
    (completionItems.filter(Boolean).length / completionItems.length) * 100
  );

  return (
    <div className="max-w-[900px] mx-auto pb-8">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[2px] text-rose mb-1">
            Your space
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-wine tracking-tight">
            My profile
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            This is how your campus profile comes together.
          </p>
        </div>

        <PrimaryButton onClick={onEdit} size="sm" icon={<Pencil className="w-4 h-4" />}>
          Edit profile
        </PrimaryButton>
      </div>

      <section className="relative overflow-hidden rounded-[28px] bg-white border border-blush/60 shadow-vuna-card">
        <div className="h-32 sm:h-44 bg-gradient-to-br from-wine via-plum to-rose relative overflow-hidden">
          <div className="absolute -top-16 -right-10 w-64 h-64 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -left-10 w-72 h-72 rounded-full border border-white/10" />
          <div className="absolute top-7 right-8 text-white/20">
            <Sparkles className="w-12 h-12" />
          </div>
        </div>

        <div className="px-5 sm:px-9 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-16 sm:-mt-[76px] relative">
            <div className="relative self-start">
              <div className="rounded-full p-1.5 bg-white shadow-lg">
                <ProfilePhoto
                  src={profile.photoUrl}
                  alt={profile.displayName || 'Your profile photo'}
                  size="custom"
                  className="w-28 h-28 sm:w-36 sm:h-36 border-4 border-white"
                />
              </div>
              <span className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-cream border-2 border-white flex items-center justify-center text-wine">
                <Camera className="w-4 h-4" />
              </span>
            </div>

            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-full border border-wine/20 bg-white px-4 py-2.5 text-xs font-semibold text-wine hover:bg-cream transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit profile
            </button>
          </div>

          <div className="mt-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-wine">
              {profile.displayName || 'Your name'}
            </h2>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-sm text-stone-600">
              {profile.universityName && (
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-rose" />
                  {profile.universityName}
                </span>
              )}

              {profile.departmentName && (
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-rose" />
                  {profile.departmentName}
                </span>
              )}
            </div>

            {profile.age && (
              <span className="inline-flex items-center gap-1.5 mt-3 rounded-full bg-cream border border-blush/70 px-3 py-1 text-xs font-semibold text-wine">
                <MapPin className="w-3.5 h-3.5" />
                {profile.age} years old
              </span>
            )}
          </div>

          <div className="my-7 border-t border-blush/60" />

          <section>
            <h3 className="text-sm font-bold text-plum">About me</h3>
            {profile.bio?.trim() ? (
              <p className="mt-3 text-sm sm:text-base leading-7 text-stone-600 whitespace-pre-wrap">
                {profile.bio}
              </p>
            ) : (
              <button
                type="button"
                onClick={onEdit}
                className="mt-3 text-sm text-wine hover:underline"
              >
                Add a little introduction about yourself.
              </button>
            )}
          </section>

          <div className="my-7 border-t border-blush/60" />

          <section>
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-plum">Things I enjoy</h3>
              <button
                type="button"
                onClick={onEdit}
                className="text-xs font-semibold text-wine hover:underline"
              >
                Edit interests
              </button>
            </div>

            {profile.interests.length > 0 ? (
              <div className="flex flex-wrap gap-2 mt-4">
                {profile.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full border border-blush bg-cream/70 px-4 py-2 text-xs font-semibold text-wine"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            ) : (
              <button
                type="button"
                onClick={onEdit}
                className="mt-3 text-sm text-wine hover:underline"
              >
                Add interests to show people what you enjoy.
              </button>
            )}
          </section>

          <div className="my-7 border-t border-blush/60" />

          <section className="rounded-2xl bg-cream/60 border border-blush/50 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-plum">Profile completion</h3>
                <p className="text-xs text-stone-500 mt-1">
                  A little more about you helps people get to know you.
                </p>
              </div>
              <span className="text-lg font-bold text-wine tabular-nums">
                {completion}%
              </span>
            </div>

            <div className="h-2 rounded-full bg-white overflow-hidden mt-4">
              <div
                className="h-full rounded-full bg-rose transition-all"
                style={{ width: `${completion}%` }}
              />
            </div>

            {completion < 100 && (
              <button
                type="button"
                onClick={onCompleteProfile}
                className="inline-flex items-center gap-1.5 mt-4 text-xs font-semibold text-wine hover:underline"
              >
                Complete your profile
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}
