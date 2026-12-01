'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, X, GraduationCap } from 'lucide-react';
import { PageHeading } from '@/components/layout/PageHeading';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
import { ProfilePhoto } from '@/components/ui/ProfilePhoto';
import { EmptyState } from '@/components/feedback/EmptyState';
import { MatchCelebrationDialog } from '@/components/feedback/MatchCelebrationDialog';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/components/feedback/StatusToast';
import { getBackend } from '@/lib/backend';
import { notifyLikesUpdated } from '@/lib/use-incoming-likes-count';
import { Profile } from '@/types/domain';

export function LikesView() {
  const router = useRouter();
  const { session } = useAuth();
  const { showToast } = useToast();
  const [incomingLikes, setIncomingLikes] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingIds, setPendingIds] = useState<Record<string, 'like' | 'pass'>>({});

  // Match celebration state
  const [celebratedMatch, setCelebratedMatch] = useState<{ profile: Profile; matchId: string } | null>(null);

  const loadIncoming = async () => {
    setLoading(true);
    try {
      const backend = getBackend();
      const likes = await backend.getIncomingLikes();
      setIncomingLikes(likes);
    } catch (err) {
      console.error('Failed to load incoming likes', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIncoming();
  }, []);

  const handleLikeBack = async (profile: Profile) => {
    if (pendingIds[profile.id]) return;
    setPendingIds((prev) => ({ ...prev, [profile.id]: 'like' }));
    try {
      const backend = getBackend();
      const res = await backend.recordDecision(profile.id, 'like');
      setIncomingLikes((prev) => prev.filter((p) => p.id !== profile.id));
      notifyLikesUpdated();

      if (res.matchCreated) {
        if (res.matchId) {
          setCelebratedMatch({ profile, matchId: res.matchId });
        } else {
          showToast('Your match was created. Open Matches to start the conversation.', 'success');
        }
      } else {
        showToast(`You liked ${profile.displayName}!`, 'success');
      }
    } catch (err: any) {
      showToast(err.message || 'Action failed', 'error');
    } finally {
      setPendingIds((prev) => {
        const next = { ...prev };
        delete next[profile.id];
        return next;
      });
    }
  };

  const handlePass = async (profileId: string) => {
    if (pendingIds[profileId]) return;
    setPendingIds((prev) => ({ ...prev, [profileId]: 'pass' }));
    try {
      const backend = getBackend();
      await backend.passIncomingLike(profileId);
      setIncomingLikes((prev) => prev.filter((p) => p.id !== profileId));
      notifyLikesUpdated();
      showToast('Passed on incoming like', 'info');
    } catch (err: any) {
      showToast(err.message || 'Action failed', 'error');
    } finally {
      setPendingIds((prev) => {
        const next = { ...prev };
        delete next[profileId];
        return next;
      });
    }
  };

  return (
    <div className="w-full">
      <PageHeading
        eyebrow="Mutual curiosity"
        title="Someone likes your vibe."
        subtitle="Students who have sent you a spark. Like them back to start chatting."
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white rounded-card-md h-80 border border-blush/40 animate-pulse" />
          ))}
        </div>
      ) : incomingLikes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-6">
          {incomingLikes.map((profile) => {
            const pendingAction = pendingIds[profile.id];
            const isBusy = Boolean(pendingAction);

            return (
              <div
                key={profile.id}
                className="bg-white rounded-card-md border border-blush/60 overflow-hidden shadow-vuna-card hover:shadow-vuna-hover transition-all flex flex-col justify-between vuna-card-in"
              >
                <div>
                  <div className="relative w-full aspect-[4/3] bg-hero-backing">
                    <ProfilePhoto
                      src={profile.photoUrl}
                      alt={profile.displayName}
                      size="custom"
                      className="w-full h-full rounded-none"
                    />
                  </div>

                  <div className="p-5">
                    <div className="flex items-baseline justify-between mb-1">
                      <h3 className="font-serif text-xl font-bold text-wine">
                        {profile.displayName}
                        {profile.age && (
                          <span className="font-sans font-normal text-stone-500 ml-1.5 text-base">
                            {profile.age}
                          </span>
                        )}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-rose font-medium mb-3">
                      <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                      <span>{profile.departmentName || 'Student'}</span>
                    </div>

                    {profile.bio && (
                      <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                        {profile.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-5 pt-0 grid grid-cols-2 gap-3">
                  <SecondaryButton
                    size="sm"
                    disabled={isBusy}
                    onClick={() => handlePass(profile.id)}
                    icon={<X className="w-4 h-4" />}
                  >
                    {pendingAction === 'pass' ? 'Passing...' : 'Pass'}
                  </SecondaryButton>

                  <PrimaryButton
                    size="sm"
                    disabled={isBusy}
                    onClick={() => handleLikeBack(profile)}
                    icon={<Heart className="w-4 h-4 fill-white" />}
                  >
                    {pendingAction === 'like' ? 'Matching...' : 'Like back'}
                  </PrimaryButton>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="You’re up to date."
          description="No pending likes at the moment. Explore discovery to find students who match your campus vibe."
          actionLabel="Discover people"
          onAction={() => router.push('/discover')}
        />
      )}

      {/* Match Celebration Dialog */}
      <MatchCelebrationDialog
        matchedProfile={celebratedMatch?.profile ?? null}
        currentProfile={session.profile}
        onClose={() => setCelebratedMatch(null)}
        onSendMessage={() => {
          if (!celebratedMatch) return;
          const mId = celebratedMatch.matchId;
          setCelebratedMatch(null);
          router.push(`/messages?match=${mId}`);
        }}
      />
    </div>
  );
}
