'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Send,
  MessageCircle,
  Flag,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { PageHeading } from '@/components/layout/PageHeading';
import { ProfilePhoto } from '@/components/ui/ProfilePhoto';
import { Dialog } from '@/components/ui/Dialog';
import { DropdownSelect } from '@/components/ui/DropdownSelect';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/components/feedback/StatusToast';
import { getBackend } from '@/lib/backend';
import { REPORT_REASON_OPTIONS } from '@/lib/preferences';
import { Match, Message, Profile, ReportReason } from '@/types/domain';

function buildIcebreakers(counterpart: Profile, currentProfile?: Profile | null): string[] {
  const sharedInterest = currentProfile?.interests?.find((interest) =>
    counterpart.interests?.includes(interest)
  );
  const firstInterest = sharedInterest || counterpart.interests?.[0];
  const dept = counterpart.departmentName;

  const prompts: string[] = [];
  if (sharedInterest) {
    prompts.push(`I saw you’re into ${sharedInterest} too — what’s your current favorite?`);
  } else if (firstInterest) {
    prompts.push(`Hey ${counterpart.displayName}! How did you get into ${firstInterest}?`);
  } else {
    prompts.push(`Hey ${counterpart.displayName}! Really glad we matched on here.`);
  }

  if (dept) {
    prompts.push(`How has ${dept} been treating you this semester at Veritas?`);
  } else {
    prompts.push('What’s your favorite spot to unwind on Veritas campus?');
  }

  prompts.push('Coffee, chapman, or a campus walk after lectures sometime?');
  return prompts;
}

export function MessagingView() {
  const searchParams = useSearchParams();
  const initialMatchId = searchParams.get('match');
  const { session } = useAuth();
  const { showToast } = useToast();

  const [matches, setMatches] = useState<Match[]>([]);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(initialMatchId);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputBody, setInputBody] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Safety / Report Modal
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('Inappropriate behavior');
  const [submittingReport, setSubmittingReport] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load matches
  useEffect(() => {
    async function loadMatches() {
      setLoadingMatches(true);
      try {
        const backend = getBackend();
        const data = await backend.getMatches();
        setMatches(data);
        if (initialMatchId && data.some((m) => m.id === initialMatchId)) {
          setSelectedMatchId(initialMatchId);
        } else if (!selectedMatchId && data.length > 0) {
          if (typeof window !== 'undefined' && window.innerWidth >= 800) {
            setSelectedMatchId(data[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load matches', err);
      } finally {
        setLoadingMatches(false);
      }
    }
    loadMatches();
  }, [initialMatchId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load messages for selected match & subscribe
  useEffect(() => {
    if (!selectedMatchId) {
      setMessages([]);
      return;
    }

    let active = true;
    const backend = getBackend();
    setLoadingMessages(true);

    backend
      .getMessages(selectedMatchId)
      .then((msgs) => {
        if (active) setMessages(msgs);
      })
      .finally(() => {
        if (active) setLoadingMessages(false);
      });

    const unsubscribe = backend.subscribeToMessages(selectedMatchId, (newMsg) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMsg.id)) return prev;
        return [...prev, newMsg];
      });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [selectedMatchId]);

  // Scroll smoothly to bottom on thread open or new message
  useEffect(() => {
    if (!selectedMatchId) return;
    const raf = requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    });
    return () => cancelAnimationFrame(raf);
  }, [messages, selectedMatchId]);

  const activeMatch = matches.find((m) => m.id === selectedMatchId);

  const icebreakers = useMemo(() => {
    if (!activeMatch) return [];
    return buildIcebreakers(activeMatch.counterpart, session.profile);
  }, [activeMatch, session.profile]);

  const handleSelectIcebreaker = (text: string) => {
    setInputBody(text);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputBody.trim() || !selectedMatchId || sending) return;

    const trimmed = inputBody.trim();
    if (trimmed.length > 1000) {
      showToast('Message must be 1000 characters or fewer', 'error');
      return;
    }

    setSending(true);
    setInputBody('');

    try {
      const backend = getBackend();
      const sent = await backend.sendMessage(selectedMatchId, trimmed);
      setMessages((prev) => {
        if (prev.some((m) => m.id === sent.id)) return prev;
        return [...prev, sent];
      });
      setMatches((prev) =>
        prev.map((m) =>
          m.id === selectedMatchId ? { ...m, lastMessage: sent } : m
        )
      );
    } catch (err: any) {
      showToast(err.message || 'Failed to send message', 'error');
      setInputBody(trimmed);
    } finally {
      setSending(false);
    }
  };

  const handleReportUser = async () => {
    if (!activeMatch || submittingReport) return;
    setSubmittingReport(true);
    try {
      const backend = getBackend();
      await backend.reportProfile(
        activeMatch.counterpart.id,
        reportReason,
        undefined,
        activeMatch.id
      );
      showToast('Report submitted and user blocked.', 'success');
      setReportModalOpen(false);
      setMatches((prev) => prev.filter((m) => m.id !== activeMatch.id));
      setSelectedMatchId(null);
    } catch (err: any) {
      showToast(err.message || 'Report failed', 'error');
    } finally {
      setSubmittingReport(false);
    }
  };

  return (
    <div className="w-full">
      <div className={selectedMatchId ? 'hidden md:block' : 'block'}>
        <PageHeading
          eyebrow="Campus conversations"
          title="A hello can change everything."
          subtitle="Thoughtful chats with mutual matches. Safe, private, and always mutual."
        />
      </div>

      {/* Main Two-Column Card Container using dynamic viewport height for mobile keyboard adaptation */}
      <div
        className={`w-full bg-white rounded-2xl border border-blush/60 shadow-vuna-card overflow-hidden flex flex-col md:flex-row ${
          selectedMatchId
            ? 'h-[calc(100dvh-13rem)] min-h-[420px] md:h-[calc(100dvh-14.5rem)] md:min-h-[540px] max-h-[760px]'
            : 'min-h-[480px] md:h-[calc(100dvh-14.5rem)] md:min-h-[540px] max-h-[760px]'
        }`}
      >
        {/* Left Column: Conversations List */}
        <div
          className={`w-full md:w-[260px] lg:w-[280px] md:border-r border-wine/10 flex flex-col min-h-0 ${
            selectedMatchId ? 'hidden md:flex' : 'flex flex-1 md:flex-none'
          }`}
        >
          <div className="p-4 border-b border-wine/10 flex items-center justify-between bg-cream/30 shrink-0">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose">
              Your conversations · {matches.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain divide-y divide-wine/5">
            {loadingMatches ? (
              <div className="p-4 flex flex-col gap-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-14 rounded-xl bg-cream/70 animate-pulse" />
                ))}
              </div>
            ) : matches.length > 0 ? (
              matches.map((match) => {
                const isSelected = match.id === selectedMatchId;
                const profile = match.counterpart;

                return (
                  <button
                    key={match.id}
                    type="button"
                    onClick={() => setSelectedMatchId(match.id)}
                    className={`w-full p-4 flex items-center gap-3 text-left active:scale-[0.99] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose ${
                      isSelected
                        ? 'bg-cream text-wine font-semibold border-l-2 border-l-wine'
                        : 'hover:bg-cream/40 text-plum'
                    }`}
                  >
                    <ProfilePhoto
                      src={profile.photoUrl}
                      alt={profile.displayName}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold truncate">
                          {profile.displayName}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 truncate mt-0.5">
                        {match.lastMessage?.body || 'Matched recently · Say hello'}
                      </p>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-8 text-center flex flex-col items-center">
                <MessageCircle className="w-8 h-8 text-blush mb-2" />
                <span className="text-xs font-semibold text-plum">
                  No matches yet
                </span>
                <p className="text-[11px] text-stone-400 mt-1">
                  Like profiles in discovery to start conversations.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Active Conversation Panel */}
        <div
          className={`flex-1 flex flex-col min-h-0 bg-vuna-bg/40 ${
            !selectedMatchId ? 'hidden md:flex' : 'flex'
          }`}
        >
          {activeMatch ? (
            <>
              {/* Sticky Thread Header */}
              <div className="sticky top-0 z-10 shrink-0 px-4 sm:px-6 py-3.5 bg-white/95 backdrop-blur-sm border-b border-wine/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedMatchId(null)}
                    className="md:hidden p-2 -ml-1 rounded-full text-wine hover:bg-cream active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
                    aria-label="Back to conversations"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  <ProfilePhoto
                    src={activeMatch.counterpart.photoUrl}
                    alt={activeMatch.counterpart.displayName}
                    size="sm"
                  />

                  <div className="min-w-0">
                    <h3 className="font-serif text-lg font-bold text-wine leading-tight truncate">
                      {activeMatch.counterpart.displayName}
                    </h3>
                    <span className="text-[11px] text-rose font-medium block truncate">
                      {activeMatch.counterpart.departmentName}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setReportModalOpen(true)}
                  className="p-2 rounded-full text-stone-400 hover:text-rose hover:bg-cream active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-rose shrink-0"
                  title="Report or safety options"
                  aria-label="Report conversation"
                >
                  <Flag className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Message List */}
              <div className="flex-1 min-h-0 p-4 sm:p-6 overflow-y-auto overscroll-contain vuna-scrollbar flex flex-col gap-3">
                {/* Match announcement */}
                <div className="mx-auto my-2 bg-cream border border-blush/60 rounded-full px-4 py-1.5 text-xs text-wine flex items-center gap-2 shadow-sm shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-rose shrink-0" />
                  <span>
                    You and {activeMatch.counterpart.displayName} matched!
                  </span>
                </div>

                {!loadingMessages && messages.length === 0 && (
                  <div className="my-auto py-4 flex flex-col items-center text-center max-w-md mx-auto vuna-fade-in">
                    <span className="font-script text-2xl text-rose mb-1">
                      Break the ice gently.
                    </span>
                    <p className="text-xs text-stone-500 mb-4 leading-relaxed">
                      Not sure what to say first? Tap a campus prompt below to drop it into your message box.
                    </p>
                    <div className="flex flex-col gap-2 w-full">
                      {icebreakers.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => handleSelectIcebreaker(prompt)}
                          className="w-full text-left px-4 py-2.5 rounded-xl bg-white border border-blush text-xs sm:text-sm text-plum hover:bg-cream hover:border-wine/40 active:scale-[0.99] transition-all duration-150 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
                        >
                          “{prompt}”
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((msg) => {
                  const isMine =
                    msg.senderId === session.user?.id ||
                    msg.senderId === 'demo-user-me' ||
                    msg.senderId === 'me';
                  const isSystem = msg.senderId === 'system';

                  if (isSystem) {
                    return (
                      <div
                        key={msg.id}
                        className="mx-auto my-2 text-[11px] text-stone-500 italic bg-white/60 px-3 py-1 rounded-full border border-wine/10"
                      >
                        {msg.body}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[82%] sm:max-w-[70%] ${
                        isMine ? 'self-end items-end' : 'self-start items-start'
                      }`}
                    >
                      <div
                        className={`px-4 py-2.5 text-sm leading-relaxed shadow-sm break-words ${
                          isMine
                            ? 'bg-wine text-white rounded-2xl rounded-tr-sm'
                            : 'bg-cream text-plum border border-blush rounded-2xl rounded-tl-sm'
                        }`}
                      >
                        {msg.body}
                      </div>
                      <span className="text-[10px] text-stone-400 mt-1 px-1">
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Sticky Message Composer */}
              <form
                onSubmit={handleSendMessage}
                className="sticky bottom-0 z-10 shrink-0 p-3 sm:p-4 bg-white border-t border-wine/10 flex items-center gap-2.5 sm:gap-3"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={inputBody}
                  onChange={(e) => setInputBody(e.target.value.slice(0, 1000))}
                  placeholder="A simple hello is a good start…"
                  aria-label="Message input"
                  className="flex-1 min-h-[46px] px-4 rounded-full bg-vuna-bg border border-wine/15 text-sm text-plum placeholder:text-stone-400 transition-colors focus:outline-none focus:border-wine focus:ring-4 focus:ring-blush/50"
                />
                <button
                  type="submit"
                  disabled={!inputBody.trim() || sending}
                  className="w-11 h-11 rounded-full bg-wine text-white flex items-center justify-center hover:bg-rose active:scale-95 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 flex-shrink-0 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4 ml-0.5" />
                </button>
              </form>
            </>
          ) : (
            /* Empty conversation panel illustration */
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center my-auto">
              <div className="w-16 h-16 rounded-full bg-cream border border-blush/60 flex items-center justify-center mb-4 text-rose">
                <MessageCircle className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-wine mb-2">
                Start something lovely.
              </h3>
              <p className="text-stone-500 text-sm max-w-sm mb-6 leading-relaxed">
                Choose a match from the left to begin a conversation, or explore new connections.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Safety Report Dialog */}
      <Dialog
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report & block conversation"
      >
        <div className="flex flex-col gap-4 text-left">
          <p className="text-xs text-stone-600 leading-relaxed">
            If you feel uncomfortable or noticed inappropriate behavior, report it below. This will immediately end the match and block this user.
          </p>

          <DropdownSelect
            ariaLabel="Reason for reporting"
            value={reportReason}
            onChange={(val) => setReportReason(val as ReportReason)}
            options={[...REPORT_REASON_OPTIONS]}
          />

          <div className="flex items-center justify-end gap-3 mt-4">
            <SecondaryButton onClick={() => setReportModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton onClick={handleReportUser} disabled={submittingReport}>
              {submittingReport ? 'Saving...' : 'Save report & block'}
            </PrimaryButton>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
