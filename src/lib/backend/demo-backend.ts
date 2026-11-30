import {
  ChemistryBackend,
  SignUpParams,
  SignInParams,
  AuthSession,
  DecisionResult,
} from './contracts';
import {
  Profile,
  UserSettings,
  Match,
  Message,
  ModerationReport,
  CommunityAccount,
  AdminMetrics,
  ReportReason,
} from '@/types/domain';
import { calculateAge } from '@/lib/dob';
import { normalizeInterestedIn } from '@/lib/preferences';

const STORAGE_KEY = 'vuna-demo-v1';

export const INITIAL_DEMO_PROFILES: Profile[] = [
  {
    id: 'demo-amara',
    displayName: 'Amara',
    age: 21,
    gender: 'Woman',
    universityName: 'Veritas University Abuja',
    departmentName: 'Mass Communication',
    bio: 'A little poetry, a lot of playlists. Looking for someone to try every food spot in Abuja with.',
    photoUrl: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=800&q=85',
    interests: ['Music', 'Reading', 'Food adventures'],
    onboardingCompleted: true,
    isDemo: true,
  },
  {
    id: 'demo-david',
    displayName: 'David',
    age: 23,
    gender: 'Man',
    universityName: 'Veritas University Abuja',
    departmentName: 'Computer Science',
    bio: 'Building things, chasing sunsets, and probably talking about my next football match.',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=85',
    interests: ['Football', 'Travel', 'Music'],
    onboardingCompleted: true,
    isDemo: true,
  },
  {
    id: 'demo-zara',
    displayName: 'Zara',
    age: 22,
    gender: 'Woman',
    universityName: 'Veritas University Abuja',
    departmentName: 'Law',
    bio: 'Future lawyer. Current book collector. Tell me a story I haven’t heard before.',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    interests: ['Reading', 'Art & design', 'Faith'],
    onboardingCompleted: true,
    isDemo: true,
  },
  {
    id: 'demo-tobi',
    displayName: 'Tobi',
    age: 24,
    gender: 'Man',
    universityName: 'Veritas University Abuja',
    departmentName: 'Economics',
    bio: 'Good coffee, honest conversations, and weekend adventures. That’s my kind of chemistry.',
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=85',
    interests: ['Travel', 'Movies', 'Food adventures'],
    onboardingCompleted: true,
    isDemo: true,
  },
];

interface DemoStorageState {
  currentUser: {
    id: string;
    email: string;
    name: string;
    role: string;
  } | null;
  currentProfile: Profile | null;
  accountPrivate?: {
    dateOfBirth: string;
    ageConfirmedAt: string;
    conductAcceptedAt: string;
  };
  profiles: Profile[];
  decisions: Record<string, 'like' | 'pass'>;
  incomingLikes: string[]; // profile IDs that liked current user
  matches: Match[];
  messages: Record<string, Message[]>; // matchId -> Message[]
  settings: UserSettings;
  blockedUserIds: string[];
  reports: ModerationReport[];
  suspendedUserIds: string[];
}

function getInitialState(): DemoStorageState {
  return {
    currentUser: {
      id: 'demo-user-me',
      email: 'demo@veritas.edu.ng',
      name: 'Chioma',
      role: 'user',
    },
    currentProfile: {
      id: 'demo-user-me',
      displayName: 'Chioma',
      age: 21,
      gender: 'Woman',
      universityName: 'Veritas University Abuja',
      departmentName: 'Mass Communication',
      bio: 'Lover of sunsets, late-night playlists, and candid campus conversations. Looking for real chemistry.',
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
      interests: ['Music', 'Food adventures', 'Reading'],
      onboardingCompleted: true,
      isDemo: true,
    },
    profiles: [...INITIAL_DEMO_PROFILES],
    decisions: {},
    incomingLikes: ['demo-amara', 'demo-david', 'demo-tobi'],
    matches: [],
    messages: {},
    settings: {
      userId: 'demo-user-me',
      discoverable: true,
      matchNotifications: true,
      interestedIn: 'Man',
    },
    blockedUserIds: [],
    reports: [],
    suspendedUserIds: [],
  };
}

export class DemoBackend implements ChemistryBackend {
  private listeners: Map<string, Set<(msg: Message) => void>> = new Map();
  private inMemoryState: DemoStorageState | null = null;

  private getState(): DemoStorageState {
    if (typeof window === 'undefined') {
      if (!this.inMemoryState) {
        this.inMemoryState = getInitialState();
      }
      return this.inMemoryState;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = getInitialState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      return JSON.parse(raw);
    } catch {
      return getInitialState();
    }
  }

  private saveState(state: DemoStorageState) {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (err) {
        console.error('Failed to save demo state', err);
      }
    } else {
      this.inMemoryState = state;
    }
  }

  async getCurrentSession(): Promise<AuthSession> {
    const state = this.getState();
    return {
      user: state.currentUser,
      profile: state.currentProfile,
    };
  }

  async signUp(params: SignUpParams): Promise<{ user: any; session: any; error?: string }> {
    const computedAge = calculateAge(params.dateOfBirth);
    if (computedAge === null || computedAge < 18) {
      return {
        user: null,
        session: null,
        error: 'You must be at least 18 years old to join VunaChemistry.',
      };
    }

    const state = this.getState();
    const newId = `demo-user-${Date.now()}`;
    const user = {
      id: newId,
      email: params.email,
      name: params.name,
      role: 'user',
    };
    const university = params.universityId || 'Veritas University';
    const profile: Profile = {
      id: newId,
      displayName: params.name,
      age: computedAge,
      gender: params.gender,
      universityId: university,
      universityName: university,
      departmentId: params.departmentId,
      departmentName: params.departmentId || 'Mass Communication',
      bio: '',
      photoUrl: '',
      interests: [],
      onboardingCompleted: false,
      isDemo: true,
    };
    const nowIso = new Date().toISOString();
    state.currentUser = user;
    state.currentProfile = profile;
    state.settings = {
      ...state.settings,
      userId: newId,
      interestedIn: normalizeInterestedIn(params.interestedIn, params.gender),
    };
    state.accountPrivate = {
      dateOfBirth: params.dateOfBirth,
      ageConfirmedAt: nowIso,
      conductAcceptedAt: nowIso,
    };
    this.saveState(state);
    return { user, session: { access_token: 'demo-token' } };
  }

  async signIn(params: SignInParams): Promise<{ user: any; session: any; error?: string }> {
    const state = this.getState();
    if (!state.currentUser) {
      const initial = getInitialState();
      this.saveState(initial);
      return { user: initial.currentUser, session: { access_token: 'demo-token' } };
    }
    return { user: state.currentUser, session: { access_token: 'demo-token' } };
  }

  async signOut(): Promise<void> {
    const state = this.getState();
    state.currentUser = null;
    this.saveState(state);
  }

  async sendPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
    // Neutral success response that does not reveal whether email is registered
    return { success: true };
  }

  async updatePassword(newPassword: string): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  }

  async deleteAccount(): Promise<{ success: boolean; error?: string }> {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
    return { success: true };
  }

  async getProfile(userId: string): Promise<Profile | null> {
    const state = this.getState();
    if (state.currentProfile && state.currentProfile.id === userId) {
      return state.currentProfile;
    }
    return state.profiles.find((p) => p.id === userId) || null;
  }

  async updateProfile(profileUpdate: Partial<Profile>): Promise<Profile> {
    const state = this.getState();
    if (!state.currentProfile) {
      throw new Error('No active profile');
    }
    state.currentProfile = {
      ...state.currentProfile,
      ...profileUpdate,
      updatedAt: new Date().toISOString(),
    };
    this.saveState(state);
    return state.currentProfile;
  }

  async uploadPhoto(file: File): Promise<{ url: string; path: string }> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          url: reader.result as string,
          path: `demo/${file.name}`,
        });
      };
      reader.readAsDataURL(file);
    });
  }

  async completeOnboarding(profileUpdate: Partial<Profile>): Promise<Profile> {
    const state = this.getState();
    if (!state.currentProfile) throw new Error('No profile');
    state.currentProfile = {
      ...state.currentProfile,
      ...profileUpdate,
      onboardingCompleted: true,
      updatedAt: new Date().toISOString(),
    };
    this.saveState(state);
    return state.currentProfile;
  }

  async getDiscoveryQueue(filters?: {
    interestedIn?: string;
    departmentId?: string;
  }): Promise<Profile[]> {
    const state = this.getState();
    const decidedIds = new Set(Object.keys(state.decisions));
    const blockedIds = new Set(state.blockedUserIds);
    const suspendedIds = new Set(state.suspendedUserIds);

    return state.profiles.filter((p) => {
      if (decidedIds.has(p.id)) return false;
      if (blockedIds.has(p.id)) return false;
      if (suspendedIds.has(p.id)) return false;

      // Apply gender filters if requested
      if (filters?.interestedIn) {
        if (p.gender !== filters.interestedIn) return false;
      }
      // Apply department filters if requested
      if (filters?.departmentId && filters.departmentId !== 'all') {
        if (p.departmentName !== filters.departmentId) return false;
      }
      return true;
    });
  }

  async recordDecision(targetId: string, decision: 'like' | 'pass'): Promise<DecisionResult> {
    const state = this.getState();
    state.decisions[targetId] = decision;

    let matchCreated = false;
    let matchId: string | undefined;
    let matchedProfile: Profile | undefined;

    if (decision === 'like') {
      const hasReciprocalLike = state.incomingLikes.includes(targetId);
      if (hasReciprocalLike) {
        matchCreated = true;
        matchId = `demo-match-${targetId}`;
        matchedProfile = state.profiles.find((p) => p.id === targetId);

        // Add to matches if not already present
        const existingMatch = state.matches.find((m) => m.id === matchId);
        if (!existingMatch && matchedProfile) {
          const newMatch: Match = {
            id: matchId,
            userLowId: state.currentUser?.id || 'me',
            userHighId: targetId,
            counterpart: matchedProfile,
            status: 'active',
            createdAt: new Date().toISOString(),
          };
          state.matches.unshift(newMatch);

          // Initialize conversation greeting
          state.messages[matchId] = [
            {
              id: `msg-welcome-${Date.now()}`,
              matchId,
              senderId: 'system',
              body: `You matched with ${matchedProfile.displayName}! Say hello and start your chemistry.`,
              createdAt: new Date().toISOString(),
              status: 'sent',
            },
          ];
        }
      }
    }

    this.saveState(state);
    return { matchCreated, matchId, matchedProfile };
  }

  async resetDiscovery(): Promise<void> {
    const state = this.getState();
    state.decisions = {};
    this.saveState(state);
  }

  async getIncomingLikes(): Promise<Profile[]> {
    const state = this.getState();
    const blockedIds = new Set(state.blockedUserIds);
    const matchedTargetIds = new Set(state.matches.map((m) => m.counterpart.id));
    const passedIds = new Set(
      Object.entries(state.decisions)
        .filter(([, dec]) => dec === 'pass')
        .map(([id]) => id)
    );

    return state.profiles.filter(
      (p) =>
        state.incomingLikes.includes(p.id) &&
        !blockedIds.has(p.id) &&
        !matchedTargetIds.has(p.id) &&
        !passedIds.has(p.id)
    );
  }

  async passIncomingLike(targetId: string): Promise<void> {
    const state = this.getState();
    state.decisions[targetId] = 'pass';
    state.incomingLikes = state.incomingLikes.filter((id) => id !== targetId);
    this.saveState(state);
  }

  async getMatches(): Promise<Match[]> {
    const state = this.getState();
    const blockedIds = new Set(state.blockedUserIds);
    return state.matches.filter(
      (m) => m.status === 'active' && !blockedIds.has(m.counterpart.id)
    );
  }

  async getMatchDetails(matchId: string): Promise<Match | null> {
    const state = this.getState();
    return state.matches.find((m) => m.id === matchId) || null;
  }

  async getMessages(matchId: string): Promise<Message[]> {
    const state = this.getState();
    return state.messages[matchId] || [];
  }

  async sendMessage(matchId: string, body: string): Promise<Message> {
    const state = this.getState();
    const match = state.matches.find((m) => m.id === matchId);
    if (!match) throw new Error('Match not found');

    const msg: Message = {
      id: `msg-${Date.now()}`,
      matchId,
      senderId: state.currentUser?.id || 'me',
      body,
      createdAt: new Date().toISOString(),
      status: 'sent',
    };

    if (!state.messages[matchId]) {
      state.messages[matchId] = [];
    }
    state.messages[matchId].push(msg);
    match.lastMessage = msg;
    this.saveState(state);

    // Notify listeners
    const listeners = this.listeners.get(matchId);
    if (listeners) {
      listeners.forEach((fn) => fn(msg));
    }

    return msg;
  }

  subscribeToMessages(matchId: string, onMessage: (msg: Message) => void): () => void {
    if (!this.listeners.has(matchId)) {
      this.listeners.set(matchId, new Set());
    }
    this.listeners.get(matchId)!.add(onMessage);

    return () => {
      const set = this.listeners.get(matchId);
      if (set) {
        set.delete(onMessage);
      }
    };
  }

  async getSettings(): Promise<UserSettings> {
    const state = this.getState();
    const normalized = normalizeInterestedIn(
      state.settings?.interestedIn,
      state.currentProfile?.gender
    );
    if (state.settings.interestedIn !== normalized) {
      state.settings = { ...state.settings, interestedIn: normalized };
      this.saveState(state);
    }
    return state.settings;
  }

  async updateSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    const state = this.getState();
    const nextInterestedIn =
      settings.interestedIn !== undefined
        ? normalizeInterestedIn(settings.interestedIn, state.currentProfile?.gender)
        : normalizeInterestedIn(state.settings.interestedIn, state.currentProfile?.gender);
    state.settings = {
      ...state.settings,
      ...settings,
      interestedIn: nextInterestedIn,
    };
    this.saveState(state);
    return state.settings;
  }

  async reportProfile(
    targetId: string,
    reason: ReportReason,
    details?: string,
    matchId?: string
  ): Promise<{ success: boolean }> {
    const state = this.getState();
    const target = state.profiles.find((p) => p.id === targetId);

    const report: ModerationReport = {
      id: `report-${Date.now()}`,
      reporterId: state.currentUser?.id || 'me',
      reportedUserId: targetId,
      reportedUserName: target?.displayName || 'Unknown',
      matchId,
      reason,
      details,
      status: 'open',
      createdAt: new Date().toISOString(),
    };

    state.reports.unshift(report);
    if (!state.blockedUserIds.includes(targetId)) {
      state.blockedUserIds.push(targetId);
    }
    // Deactivate match if exists
    state.matches = state.matches.filter((m) => m.counterpart.id !== targetId);

    this.saveState(state);
    return { success: true };
  }

  async blockProfile(targetId: string): Promise<{ success: boolean }> {
    const state = this.getState();
    if (!state.blockedUserIds.includes(targetId)) {
      state.blockedUserIds.push(targetId);
    }
    state.matches = state.matches.filter((m) => m.counterpart.id !== targetId);
    this.saveState(state);
    return { success: true };
  }

  async getBlockedCount(): Promise<number> {
    const state = this.getState();
    return state.blockedUserIds.length;
  }

  async unblockAll(): Promise<{ success: boolean }> {
    const state = this.getState();
    state.blockedUserIds = [];
    this.saveState(state);
    return { success: true };
  }

  async getAdminStats(): Promise<AdminMetrics> {
    const state = this.getState();
    return {
      totalProfiles: state.profiles.length + (state.currentProfile ? 1 : 0),
      activeMatches: state.matches.length,
      openReports: state.reports.filter((r) => r.status === 'open').length,
      suspendedCount: state.suspendedUserIds.length,
    };
  }

  async getAccounts(): Promise<CommunityAccount[]> {
    const state = this.getState();
    const accounts: CommunityAccount[] = state.profiles.map((p) => ({
      id: p.id,
      displayName: p.displayName,
      department: p.departmentName || 'General',
      status: state.suspendedUserIds.includes(p.id) ? 'suspended' : 'active',
      role: 'user',
      createdAt: p.createdAt || '2026-01-01',
    }));

    if (state.currentProfile) {
      accounts.unshift({
        id: state.currentProfile.id,
        displayName: `${state.currentProfile.displayName} (You)`,
        department: state.currentProfile.departmentName || 'General',
        status: 'active',
        role: 'admin',
        createdAt: '2026-01-01',
      });
    }

    return accounts;
  }

  async suspendAccount(userId: string): Promise<void> {
    const state = this.getState();
    if (!state.suspendedUserIds.includes(userId)) {
      state.suspendedUserIds.push(userId);
    }
    this.saveState(state);
  }

  async restoreAccount(userId: string): Promise<void> {
    const state = this.getState();
    state.suspendedUserIds = state.suspendedUserIds.filter((id) => id !== userId);
    this.saveState(state);
  }

  async getReports(): Promise<ModerationReport[]> {
    const state = this.getState();
    return state.reports;
  }

  async resolveReport(reportId: string): Promise<void> {
    const state = this.getState();
    const report = state.reports.find((r) => r.id === reportId);
    if (report) {
      report.status = 'resolved';
      report.resolvedAt = new Date().toISOString();
      report.resolvedBy = state.currentUser?.id || 'admin';
    }
    this.saveState(state);
  }
}
