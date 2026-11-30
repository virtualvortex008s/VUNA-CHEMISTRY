import {
  Profile,
  UserSettings,
  Match,
  Message,
  ModerationReport,
  CommunityAccount,
  AdminMetrics,
  Gender,
  InterestedIn,
  ReportReason,
} from '@/types/domain';

export interface SignUpParams {
  email: string;
  password: string;
  name: string;
  universityId: string;
  departmentId: string;
  gender: Gender;
  interestedIn: InterestedIn;
  dateOfBirth: string;
  ageConfirmed: boolean;
  conductAccepted: boolean;
}

export interface SignInParams {
  email: string;
  password: string;
}

export interface AuthSession {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  } | null;
  profile: Profile | null;
}

export interface DecisionResult {
  matchCreated: boolean;
  matchId?: string;
  matchedProfile?: Profile;
}

export interface ChemistryBackend {
  // Auth
  getCurrentSession(): Promise<AuthSession>;
  signUp(params: SignUpParams): Promise<{ user: any; session: any; error?: string }>;
  signIn(params: SignInParams): Promise<{ user: any; session: any; error?: string }>;
  signOut(): Promise<void>;
  sendPasswordReset(email: string): Promise<{ success: boolean; error?: string }>;
  updatePassword(newPassword: string): Promise<{ success: boolean; error?: string }>;
  deleteAccount(): Promise<{ success: boolean; error?: string }>;

  // Profile & Onboarding
  getProfile(userId: string): Promise<Profile | null>;
  updateProfile(profile: Partial<Profile>): Promise<Profile>;
  uploadPhoto(file: File): Promise<{ url: string; path: string }>;
  completeOnboarding(profile: Partial<Profile>): Promise<Profile>;

  // Discovery
  getDiscoveryQueue(filters?: {
    interestedIn?: InterestedIn;
    departmentId?: string;
  }): Promise<Profile[]>;
  recordDecision(targetId: string, decision: 'like' | 'pass'): Promise<DecisionResult>;
  resetDiscovery(): Promise<void>;

  // Likes & Matches
  getIncomingLikes(): Promise<Profile[]>;
  passIncomingLike(targetId: string): Promise<void>;
  getMatches(): Promise<Match[]>;
  getMatchDetails(matchId: string): Promise<Match | null>;

  // Messaging
  getMessages(matchId: string): Promise<Message[]>;
  sendMessage(matchId: string, body: string): Promise<Message>;
  subscribeToMessages(matchId: string, onMessage: (msg: Message) => void): () => void;

  // Settings & Safety
  getSettings(): Promise<UserSettings>;
  updateSettings(settings: Partial<UserSettings>): Promise<UserSettings>;
  reportProfile(targetId: string, reason: ReportReason, details?: string, matchId?: string): Promise<{ success: boolean }>;
  blockProfile(targetId: string): Promise<{ success: boolean }>;
  getBlockedCount(): Promise<number>;
  unblockAll(): Promise<{ success: boolean }>;

  // Administration
  getAdminStats(): Promise<AdminMetrics>;
  getAccounts(): Promise<CommunityAccount[]>;
  suspendAccount(userId: string): Promise<void>;
  restoreAccount(userId: string): Promise<void>;
  getReports(): Promise<ModerationReport[]>;
  resolveReport(reportId: string): Promise<void>;
}
