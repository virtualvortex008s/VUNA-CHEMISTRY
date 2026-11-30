'use client';

import React from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
import { ProfilePhoto } from '@/components/ui/ProfilePhoto';
import { Profile } from '@/types/domain';

interface MatchCelebrationDialogProps {
  matchedProfile: Profile | null;
  currentProfile?: Profile | null;
  onClose: () => void;
  onSendMessage: () => void;
}

export function MatchCelebrationDialog({
  matchedProfile,
  currentProfile,
  onClose,
  onSendMessage,
}: MatchCelebrationDialogProps) {
  return (
    <Dialog
      isOpen={!!matchedProfile}
      onClose={onClose}
      maxWidth="max-w-[440px]"
    >
      {matchedProfile && (
        <div className="flex flex-col items-center text-center p-1 sm:p-2">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-wine mb-6">
            It’s a Match!
          </h2>

          {/* Dual overlapping avatars framed in Blush / Wine rings */}
          <div className="relative flex items-center justify-center mb-7">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-blush ring-2 ring-wine/20 overflow-hidden bg-cream shadow-md -mr-4 z-10">
              <ProfilePhoto
                src={currentProfile?.photoUrl}
                alt={currentProfile?.displayName || 'Your profile'}
                size="custom"
                className="w-full h-full"
              />
            </div>

            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-wine/85 ring-2 ring-blush overflow-hidden bg-cream shadow-md -ml-4">
              <ProfilePhoto
                src={matchedProfile.photoUrl}
                alt={matchedProfile.displayName}
                size="custom"
                className="w-full h-full"
              />
            </div>

            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 z-20 w-11 h-11 rounded-full bg-wine text-white flex items-center justify-center shadow-lg border-2 border-white">
              <Heart className="w-5 h-5 fill-white" />
            </div>
          </div>

          <span className="font-script text-2xl text-rose mb-2.5 block">
            A little spark. A lovely possibility.
          </span>

          <p className="text-stone-600 text-sm leading-relaxed mb-7 max-w-xs">
            You and <strong className="text-plum">{matchedProfile.displayName}</strong> both
            liked each other’s vibe.
          </p>

          <div className="flex flex-col gap-3 w-full">
            <PrimaryButton
              fullWidth
              size="lg"
              icon={<MessageCircle className="w-4 h-4" />}
              onClick={onSendMessage}
            >
              Say hello
            </PrimaryButton>

            <SecondaryButton fullWidth onClick={onClose}>
              Keep discovering
            </SecondaryButton>
          </div>
        </div>
      )}
    </Dialog>
  );
}
