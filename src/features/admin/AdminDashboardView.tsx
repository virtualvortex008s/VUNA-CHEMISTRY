'use client';

import React, { useState, useEffect } from 'react';
import {
  Users,
  Heart,
  Flag,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/components/feedback/StatusToast';
import { getBackend } from '@/lib/backend';
import { AdminMetrics, CommunityAccount, ModerationReport } from '@/types/domain';

export function AdminDashboardView() {
  const { session, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState<AdminMetrics>({
    totalProfiles: 0,
    activeMatches: 0,
    openReports: 0,
    suspendedCount: 0,
  });
  const [accounts, setAccounts] = useState<CommunityAccount[]>([]);
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const backend = getBackend();
      const [st, accs, reps] = await Promise.all([
        backend.getAdminStats(),
        backend.getAccounts(),
        backend.getReports(),
      ]);
      setStats(st);
      setAccounts(accs);
      setReports(reps);
    } catch (err) {
      console.error('Failed to load admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session.user?.role === 'admin') {
      loadAdminData();
    }
  }, [session.user?.role]);

  const handleToggleSuspend = async (account: CommunityAccount) => {
    try {
      const backend = getBackend();
      if (account.status === 'suspended') {
        await backend.restoreAccount(account.id);
        showToast(`Account for ${account.displayName} restored`, 'success');
      } else {
        await backend.suspendAccount(account.id);
        showToast(`Account for ${account.displayName} suspended`, 'info');
      }
      await loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Action failed', 'error');
    }
  };

  const handleResolveReport = async (reportId: string) => {
    try {
      const backend = getBackend();
      await backend.resolveReport(reportId);
      showToast('Report marked as resolved', 'success');
      await loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Action failed', 'error');
    }
  };

  if (authLoading) {
    return <div className="h-64 animate-pulse rounded-[24px] border border-blush/60 bg-white" />;
  }

  return (
    <div className="w-full flex flex-col gap-7 md:gap-9">
      <section className="relative overflow-hidden rounded-[28px] bg-plum px-6 py-7 text-white shadow-vuna md:px-8 md:py-8">
        <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-rose/30 blur-3xl" aria-hidden="true" />
        <div className="absolute bottom-0 left-1/3 h-24 w-56 rounded-full bg-wine/70 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">
              <ShieldAlert className="h-3.5 w-3.5 text-blush" />
              Secure administration
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">Community command center</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">A focused view of member safety, moderation work, and the health of VunaChemistry.</p>
          </div>
          <button
            type="button"
            onClick={loadAdminData}
            disabled={loading}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </section>

      {/* Summary Grid (4 cards: 2 columns on mobile, 4 from 800px) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white rounded-[22px] border border-blush/60 p-5 shadow-vuna-card flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Profiles
            </span>
            <Users className="w-4 h-4 text-wine" />
          </div>
          <span className="font-serif text-3xl sm:text-4xl font-bold text-wine">
            {stats.totalProfiles}
          </span>
        </div>

        <div className="bg-white rounded-[22px] border border-blush/60 p-5 shadow-vuna-card flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Matches
            </span>
            <Heart className="w-4 h-4 text-rose" />
          </div>
          <span className="font-serif text-3xl sm:text-4xl font-bold text-wine">
            {stats.activeMatches}
          </span>
        </div>

        <div className="bg-white rounded-[22px] border border-blush/60 p-5 shadow-vuna-card flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Open reports
            </span>
            <Flag className="w-4 h-4 text-rose" />
          </div>
          <span className="font-serif text-3xl sm:text-4xl font-bold text-rose">
            {stats.openReports}
          </span>
        </div>

        <div className="bg-white rounded-[22px] border border-blush/60 p-5 shadow-vuna-card flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Suspended
            </span>
            <ShieldAlert className="w-4 h-4 text-stone-500" />
          </div>
          <span className="font-serif text-3xl sm:text-4xl font-bold text-stone-700">
            {stats.suspendedCount}
          </span>
        </div>
      </div>

      {/* Community Accounts Section */}
      <div className="bg-white rounded-[24px] border border-blush/60 p-6 sm:p-8 shadow-vuna-card flex flex-col gap-5">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-wine">
            Community accounts
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Review student accounts and manage community status.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[550px] text-left border-collapse">
            <thead>
              <tr className="border-b border-wine/10 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wine/5 text-sm">
              {accounts.map((acc) => (
                <tr key={acc.id} className="hover:bg-cream/30 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-plum">
                    {acc.displayName}
                  </td>
                  <td className="py-3.5 px-4 text-stone-600">
                    {acc.department}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        acc.status === 'suspended'
                          ? 'bg-rose/15 text-rose'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {acc.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {acc.role !== 'admin' && (
                      <button
                        onClick={() => handleToggleSuspend(acc)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
                          acc.status === 'suspended'
                            ? 'bg-cream text-wine hover:bg-blush/50'
                            : 'border border-rose/30 text-rose hover:bg-rose/10'
                        }`}
                      >
                        {acc.status === 'suspended' ? 'Restore' : 'Suspend'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reports & Moderation Section */}
      <div className="bg-white rounded-[24px] border border-blush/60 p-6 sm:p-8 shadow-vuna-card flex flex-col gap-5">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-wine">
            Reports & moderation
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Review user-submitted reports and take timely action.
          </p>
        </div>

        {reports.length > 0 ? (
          <div className="flex flex-col gap-3">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="bg-vuna-bg border border-blush/60 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle className="w-4 h-4 text-rose" />
                    <span className="text-sm font-bold text-wine">
                      Report against {rep.reportedUserName}
                    </span>
                    <span className="text-xs text-stone-400">·</span>
                    <span className="text-xs text-stone-500 font-medium">
                      {rep.reason}
                    </span>
                  </div>
                  {rep.details && (
                    <p className="text-xs text-stone-600 italic mt-1">
                      “{rep.details}”
                    </p>
                  )}
                  <span className="text-[10px] text-stone-400 block mt-1">
                    Submitted: {new Date(rep.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {rep.status === 'resolved' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Resolved
                    </span>
                  ) : (
                    <SecondaryButton
                      size="sm"
                      onClick={() => handleResolveReport(rep.id)}
                    >
                      Resolve report
                    </SecondaryButton>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-cream/30 rounded-2xl border border-blush/40 flex flex-col items-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mb-2" />
            <span className="text-sm font-serif font-bold text-wine">
              No open reports
            </span>
            <p className="text-xs text-stone-500 mt-1">
              Campus conversations are peaceful and respectful.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
