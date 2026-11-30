'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  SlidersHorizontal,
  X,
  Heart,
  GraduationCap,
  Info,
  Shield,
  Flag,
  RotateCcw,
} from 'lucide-react';
import { PageHeading } from '@/components/layout/PageHeading';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
import { Dialog } from '@/components/ui/Dialog';
import { DropdownSelect } from '@/components/ui/DropdownSelect';
import { ProfilePhoto } from '@/components/ui/ProfilePhoto';
import { MatchCelebrationDialog } from '@/components/feedback/MatchCelebrationDialog';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/components/feedback/StatusToast';
import { getBackend } from '@/lib/backend';
import { DEPARTMENT_DROPDOWN_GROUPS } from '@/lib/departments';
import {
  INTERESTED_IN_OPTIONS,
  REPORT_REASON_OPTIONS,
  getDefaultInterestedIn,
  normalizeInterestedIn,
} from '@/lib/preferences';
import { notifyLikesUpdated } from '@/lib/use-incoming-likes-count';
import { Profile, InterestedIn, ReportReason } from '@/types/domain';

export function DiscoveryView() {
  const router = useRouter();
  const { session, isDemo } = useAuth();
  const { showToast } = useToast();

  const [queue, setQueue] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Filters state
  const [interestedIn, setInterestedIn] = useState<InterestedIn>(() =>
    getDefaultInterestedIn(session.profile?.gender)
  );
  const [settingsReady, setSettingsReady] = useState(false);
  const [department, setDepartment] = useState('all');

  // Card transition & photo indicator state
  const [exitingDirection, setExitingDirection] = useState<'like' | 'pass' | null>(null);
  const [deciding, setDeciding] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);

  // Modals state
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [matchedProfile, setMatchedProfile] = useState<Profile | null>(null);
  const [matchedId, setMatchedId] = useState<string | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('Inappropriate behavior');
  const [submittingReport, setSubmittingReport] = useState(false);

  // Swipe drag tracking
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadQueue = async () => {
    setLoading(true);
    try {
      const backend = getBackend();
      const profiles = await backend.getDiscoveryQueue({
        interestedIn,
        departmentId: department,
      });
      setQueue(profiles);
    } catch (err) {
      console.error('Failed to load discovery queue', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadUserPreference() {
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
      } finally {
        if (active) setSettingsReady(true);
      }
    }
    loadUserPreference();
    return () => {
      active = false;
    };
  }, [session.profile?.gender]);

  useEffect(() => {
    if (!settingsReady) return;
    loadQueue();
  }, [settingsReady, interestedIn, department]);

  const currentProfile = queue[0];

  useEffect(() => {
    setPhotoIndex(0);
  }, [currentProfile?.id]);

  const currentPhotos = currentProfile?.photoUrl ? [currentProfile.photoUrl] : [];
  const activePhotoSrc = currentPhotos[photoIndex] ?? currentProfile?.photoUrl;

  const handleDecision = async (decision: 'like' | 'pass') => {
    if (!currentProfile || deciding) return;

    const target = currentProfile;
    setDeciding(true);
    setExitingDirection(decision);

    exitTimerRef.current = setTimeout(async () => {
      setQueue((prev) => prev.slice(1));
      setDragOffset({ x: 0, y: 0 });
      setExitingDirection(null);
      setDeciding(false);

      try {
        const backend = getBackend();
        const res = await backend.recordDecision(target.id, decision);
        notifyLikesUpdated();

        if (decision === 'like' && res.matchCreated) {
          setMatchedProfile(target);
          setMatchedId(res.matchId || null);
        }
      } catch (err: any) {
        showToast(err.message || 'Action failed', 'error');
        // Rollback on failure
        setQueue((prev) => [target, ...prev]);
      }
    }, 170);
  };

  const handleReset = async () => {
    if (resetting) return;
    setResetting(true);
    try {
      const backend = getBackend();
      await backend.resetDiscovery();
      setDepartment('all');
      await loadQueue();
      notifyLikesUpdated();
      showToast('Discovery reset! Ready to explore again.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Could not reset discovery', 'error');
    } finally {
      setResetting(false);
    }
  };

  const handleAdjustFilters = () => {
    setFiltersOpen(true);
    if (department !== 'all') {
      setDepartment('all');
    }
  };

  // Touch swipe events
  const handleTouchStart = (e: React.TouchEvent) => {
    if (deciding) return;
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || deciding) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      setDragOffset({ x: dx, y: 0 });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    const threshold = 70;
    if (dragOffset.x > threshold) {
      handleDecision('like');
    } else if (dragOffset.x < -threshold) {
      handleDecision('pass');
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
    touchStartRef.current = null;
  };

  const handlePhotoTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (currentPhotos.length <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const tapX = e.clientX - rect.left;
    if (tapX < rect.width * 0.4) {
      setPhotoIndex((prev) => Math.max(0, prev - 1));
    } else {
      setPhotoIndex((prev) => Math.min(currentPhotos.length - 1, prev + 1));
    }
  };

  const handleReport = async () => {
    if (!selectedProfile || submittingReport) return;
    setSubmittingReport(true);
    try {
      const backend = getBackend();
      await backend.reportProfile(selectedProfile.id, reportReason);
      showToast('Report received and user blocked. Thank you for keeping our community safe.', 'success');
      setReportModalOpen(false);
      setQueue((prev) => prev.filter((p) => p.id !== selectedProfile.id));
      setSelectedProfile(null);
      notifyLikesUpdated();
    } catch (err: any) {
      showToast(err.message || 'Report failed', 'error');
    } finally {
      setSubmittingReport(false);
    }
  };

  const handleBlock = async () => {
    if (!selectedProfile) return;
    try {
      const backend = getBackend();
      await backend.blockProfile(selectedProfile.id);
      showToast(`${selectedProfile.displayName} has been blocked.`, 'info');
      setQueue((prev) => prev.filter((p) => p.id !== selectedProfile.id));
      setSelectedProfile(null);
      notifyLikesUpdated();
    } catch (err: any) {
      showToast(err.message || 'Block failed', 'error');
    }
  };

  const activeFilterCount = department !== 'all' ? 1 : 0;

  const cardTransform = exitingDirection
    ? exitingDirection === 'like'
      ? 'translate3d(44px, 0, 0) rotate(4deg)'
      : 'translate3d(-44px, 0, 0) rotate(-4deg)'
    : `translate3d(${dragOffset.x}px, 0, 0) rotate(${dragOffset.x * 0.04}deg)`;

  const cardOpacity = exitingDirection
    ? 0
    : 1 - Math.min(Math.abs(dragOffset.x) / 320, 0.35);

  return (
    <div className="max-w-2xl mx-auto flex flex-col items-center">
      {/* Page Heading */}
      <div className="w-full">
        <PageHeading
          eyebrow={`A new hello, ${session.profile?.displayName || 'there'}`}
          title="Find your kind of chemistry."
          action={
            <button
              type="button"
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold active:scale-[0.98] transition-all duration-150 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-rose ${
                filtersOpen || activeFilterCount > 0
                  ? 'border-rose bg-cream text-wine'
                  : 'border-wine/20 bg-white text-wine hover:bg-cream'
              }`}
              aria-expanded={filtersOpen}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-rose text-white text-[10px] font-bold inline-flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          }
        />
      </div>

      {/* In-flow Filters Panel */}
      {filtersOpen && (
        <div className="w-full bg-white rounded-2xl border border-blush/60 p-5 mb-8 shadow-sm flex flex-col gap-4 vuna-slide-top-in">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="text-xs font-semibold text-plum block mb-1.5">
                Interested in
              </label>
              <DropdownSelect
                ariaLabel="Interested in"
                value={interestedIn}
                onChange={(val) => setInterestedIn(val as InterestedIn)}
                options={INTERESTED_IN_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
              />
            </div>

            <div className="flex-1">
              <label className="text-xs font-semibold text-plum block mb-1.5">
                Department
              </label>
              <DropdownSelect
                ariaLabel="Department"
                value={department}
                onChange={(val) => setDepartment(val)}
                options={[{ value: 'all', label: 'All departments' }]}
                groups={DEPARTMENT_DROPDOWN_GROUPS}
                searchPlaceholder="Search department..."
              />
            </div>
          </div>

          {department !== 'all' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDepartment('all')}
                className="text-xs font-semibold text-rose hover:text-wine hover:underline transition-colors"
              >
                Clear department filter
              </button>
            </div>
          )}
        </div>
      )}

      {/* Discovery Stack Card */}
      {loading ? (
        <div className="w-full max-w-[448px] bg-white rounded-[24px] border border-blush/60 overflow-hidden shadow-vuna-card">
          <div className="w-full aspect-[4/4.2] bg-hero-backing animate-pulse" />
          <div className="p-6 md:p-7 flex flex-col gap-3">
            <div className="h-7 w-44 rounded-lg bg-hero-backing animate-pulse" />
            <div className="h-4 w-56 rounded-lg bg-cream animate-pulse" />
            <div className="h-12 w-full rounded-lg bg-cream animate-pulse mt-1" />
          </div>
        </div>
      ) : currentProfile ? (
        <div className="w-full max-w-[448px] flex flex-col items-center">
          {/* Main Card with Swipe Support */}
          <div
            key={currentProfile.id}
            className={`relative w-full bg-white rounded-[24px] border border-blush/60 overflow-hidden shadow-vuna-hover select-none cursor-grab active:cursor-grabbing vuna-card-in ${
              isDragging
                ? 'transition-none'
                : 'transition-[transform,opacity] duration-200 ease-out'
            }`}
            style={{
              transform: cardTransform,
              opacity: cardOpacity,
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {/* Profile Photo with aspect ratio lock and top indicator bars */}
            <div
              onClick={handlePhotoTap}
              className="relative w-full aspect-[4/4.2] sm:aspect-[4/4.1] bg-hero-backing overflow-hidden"
            >
              <ProfilePhoto
                src={activePhotoSrc}
                alt={currentProfile.displayName}
                size="custom"
                className="w-full h-full rounded-none"
              />

              {/* Top photo indicator dots/bars */}
              <div
                className="absolute top-3 left-3 right-3 z-10 flex items-center gap-1.5 pointer-events-none"
                aria-hidden="true"
              >
                {(currentPhotos.length > 0 ? currentPhotos : ['placeholder']).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1 flex-1 rounded-full transition-all duration-200 ${
                      idx === photoIndex
                        ? 'bg-white shadow-sm'
                        : 'bg-white/45'
                    }`}
                  />
                ))}
              </div>

              {/* Demo badge if in demo mode */}
              {isDemo && (
                <div className="absolute top-6 left-4 bg-white/90 backdrop-blur-sm text-wine text-[11px] font-bold px-3 py-1 rounded-full shadow-sm border border-blush/60">
                  Demo profile
                </div>
              )}

              {/* Circular profile-details button at lower right */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedProfile(currentProfile);
                }}
                className="absolute bottom-4 right-4 w-11 h-11 rounded-full bg-white/95 backdrop-blur-sm border border-blush/60 flex items-center justify-center text-wine shadow-md hover:scale-105 hover:bg-cream active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
                aria-label={`View details for ${currentProfile.displayName}`}
              >
                <Info className="w-5 h-5 text-wine" />
              </button>
            </div>

            {/* Profile Details Content */}
            <div className="p-6 md:p-7 flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-2xl md:text-3xl font-bold text-wine tracking-tight">
                  {currentProfile.displayName}
                  {currentProfile.age && (
                    <span className="font-sans font-normal text-xl text-stone-500 ml-2">
                      {currentProfile.age}
                    </span>
                  )}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedProfile(currentProfile)}
                  className="text-xs font-semibold text-rose hover:text-wine hover:underline shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose rounded px-1"
                >
                  Full bio
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-rose">
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>
                  {currentProfile.departmentName || 'Student'} · Veritas University
                </span>
              </div>

              {currentProfile.bio && (
                <p className="text-stone-600 text-sm leading-relaxed line-clamp-3">
                  {currentProfile.bio}
                </p>
              )}

              {/* Interest pills */}
              {currentProfile.interests && currentProfile.interests.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {currentProfile.interests.map((interest) => (
                    <span
                      key={interest}
                      className="bg-cream border border-blush/60 text-wine text-xs px-3 py-1 rounded-full font-medium"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons: 64px Circular Pass & Like */}
          <div className="flex items-center gap-6 mt-7">
            <button
              type="button"
              disabled={deciding}
              onClick={() => handleDecision('pass')}
              className="w-16 h-16 rounded-full bg-white border border-blush text-stone-500 shadow-sm flex items-center justify-center hover:scale-105 hover:border-wine/40 hover:text-wine active:scale-95 transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
              aria-label="Pass"
            >
              <X className="w-7 h-7" />
            </button>

            <button
              type="button"
              disabled={deciding}
              onClick={() => handleDecision('like')}
              className="w-16 h-16 rounded-full bg-wine text-white shadow-vuna-hover flex items-center justify-center hover:scale-105 hover:bg-rose active:scale-95 transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
              aria-label="Like"
            >
              <Heart className="w-7 h-7 fill-white" />
            </button>
          </div>

          <p className="text-xs text-stone-400 mt-4">
            {queue.length} {queue.length === 1 ? 'profile' : 'profiles'} available in stack
          </p>
        </div>
      ) : (
        /* Warm Branded Empty State */
        <div className="w-full max-w-lg mx-auto bg-white rounded-[24px] border border-blush/60 p-8 md:p-12 text-center flex flex-col items-center justify-center shadow-vuna-card vuna-card-in">
          <div className="w-14 h-14 rounded-full bg-cream border border-blush/60 flex items-center justify-center mb-4 text-rose">
            <RotateCcw className="w-6 h-6" />
          </div>
          <span className="font-script text-2xl text-rose mb-1">
            Take a breath, spark awaits.
          </span>
          <h3 className="font-serif text-2xl md:text-3xl font-bold text-wine mb-2">
            You’re all caught up.
          </h3>
          <p className="text-stone-600 text-sm md:text-base leading-relaxed mb-6 max-w-md">
            {department !== 'all'
              ? `No more profiles match "${department}" right now. Try adjusting your filters or resetting discovery.`
              : 'You have viewed everyone in your current stack. Adjust your filters or revisit discovery.'}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
            {isDemo && (
              <PrimaryButton
                onClick={handleReset}
                disabled={resetting}
                icon={<RotateCcw className="w-4 h-4" />}
              >
                {resetting ? 'Resetting...' : 'Reset discovery'}
              </PrimaryButton>
            )}
            <SecondaryButton
              onClick={handleAdjustFilters}
              icon={<SlidersHorizontal className="w-4 h-4" />}
            >
              Adjust filters
            </SecondaryButton>
          </div>
        </div>
      )}

      {/* Profile Details Dialog */}
      <Dialog
        isOpen={!!selectedProfile}
        onClose={() => setSelectedProfile(null)}
        title={selectedProfile ? `${selectedProfile.displayName}, ${selectedProfile.age || 21}` : ''}
      >
        {selectedProfile && (
          <div className="flex flex-col gap-5 pb-1">
            <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-hero-backing relative border border-blush/40">
              <ProfilePhoto
                src={selectedProfile.photoUrl}
                alt={selectedProfile.displayName}
                size="custom"
                className="w-full h-full rounded-none"
              />
              {isDemo && (
                <div className="absolute top-3 left-3 bg-white/90 text-wine text-[10px] font-bold px-2.5 py-1 rounded-full border border-blush">
                  Fictional demo record
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-rose">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>
                {selectedProfile.departmentName} · Veritas University Abuja
              </span>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1">
                About
              </h4>
              <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                {selectedProfile.bio || 'No bio provided yet.'}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
                Interests
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedProfile.interests.map((interest) => (
                  <span
                    key={interest}
                    className="bg-white border border-blush text-wine text-xs px-3 py-1 rounded-full font-medium"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            {/* Safety actions */}
            <div className="pt-4 border-t border-blush/40 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setReportModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-rose font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose rounded px-1 py-1"
              >
                <Flag className="w-3.5 h-3.5" />
                Report profile
              </button>

              <button
                type="button"
                onClick={handleBlock}
                className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-wine font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose rounded px-1 py-1"
              >
                <Shield className="w-3.5 h-3.5" />
                Block profile
              </button>
            </div>
          </div>
        )}
      </Dialog>

      {/* Match Celebration Dialog */}
      <MatchCelebrationDialog
        matchedProfile={matchedProfile}
        currentProfile={session.profile}
        onClose={() => setMatchedProfile(null)}
        onSendMessage={() => {
          if (!matchedProfile) return;
          const mId = matchedId || `demo-match-${matchedProfile.id}`;
          setMatchedProfile(null);
          router.push(`/messages?match=${mId}`);
        }}
      />

      {/* Report Profile Dialog */}
      <Dialog
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Your voice matters."
        description={`Report ${selectedProfile?.displayName || 'this user'} to community moderation.`}
      >
        <div className="flex flex-col gap-4 text-left">
          <label className="text-xs font-semibold text-plum">
            Reason for reporting
          </label>
          <DropdownSelect
            ariaLabel="Reason for reporting"
            value={reportReason}
            onChange={(val) => setReportReason(val as ReportReason)}
            options={[...REPORT_REASON_OPTIONS]}
          />

          <p className="text-xs text-stone-500 leading-relaxed">
            Submitting a report will automatically block this user and prevent them from contacting you or appearing in your discovery stack.
          </p>

          <div className="flex items-center justify-end gap-3 mt-4">
            <SecondaryButton onClick={() => setReportModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton onClick={handleReport} disabled={submittingReport}>
              {submittingReport ? 'Saving...' : 'Save report & block'}
            </PrimaryButton>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
