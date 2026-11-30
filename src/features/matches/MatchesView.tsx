'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MessageCircle, GraduationCap } from 'lucide-react';
import { PageHeading } from '@/components/layout/PageHeading';
import { PrimaryButton } from '@/components/ui/Buttons';
import { ProfilePhoto } from '@/components/ui/ProfilePhoto';
import { EmptyState } from '@/components/feedback/EmptyState';
import { getBackend } from '@/lib/backend';
import { Match } from '@/types/domain';

export function MatchesView() {
  const router = useRouter();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMatches() {
      setLoading(true);
      try {
        const backend = getBackend();
        const data = await backend.getMatches();
        setMatches(data);
      } catch (err) {
        console.error('Failed to load matches', err);
      } finally {
        setLoading(false);
      }
    }
    loadMatches();
  }, []);

  return (
    <div className="w-full">
      <PageHeading
        eyebrow="Mutual sparks"
        title="The feeling is mutual."
        subtitle="Connections where you both liked each other. Say hello to get things rolling."
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white rounded-card-md h-80 border border-blush/40 animate-pulse" />
          ))}
        </div>
      ) : matches.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-6">
          {matches.map((match) => {
            const profile = match.counterpart;
            return (
              <div
                key={match.id}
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
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>{profile.departmentName || 'Student'}</span>
                    </div>

                    {profile.bio && (
                      <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                        {profile.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <PrimaryButton
                    fullWidth
                    size="sm"
                    onClick={() => router.push(`/messages?match=${match.id}`)}
                    icon={<MessageCircle className="w-4 h-4" />}
                  >
                    Say hello
                  </PrimaryButton>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Your first spark is out there."
          description="You haven’t matched with anyone yet. Explore profiles in discovery and send a spark to someone who catches your eye."
          actionLabel="Discover people"
          onAction={() => router.push('/discover')}
        />
      )}
    </div>
  );
}
