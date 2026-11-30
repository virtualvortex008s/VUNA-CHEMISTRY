export type Gender = 'Woman' | 'Man' | 'Non-binary' | 'Prefer not to say';
export type InterestedIn = 'Woman' | 'Man';
export type AccountStatusType = 'active' | 'suspended' | 'deletion_pending' | 'deleted';
export type UserRole = 'user' | 'moderator' | 'admin';

export type ReportReason =
  | 'Inappropriate behavior'
  | 'Fake profile or impersonation'
  | 'Harassment'
  | 'Safety concern';

export interface University {
  id: string;
  name: string;
  slug: string;
  enabled: boolean;
}

export interface Department {
  id: string;
  universityId: string;
  name: string;
}

export interface Profile {
  id: string;
  displayName: string;
  age?: number;
  gender?: Gender;
  universityId?: string;
  universityName?: string;
  departmentId?: string;
  departmentName?: string;
  bio?: string;
  photoUrl?: string;
  interests: string[];
  onboardingCompleted: boolean;
  createdAt?: string;
  updatedAt?: string;
  isDemo?: boolean;
}

export interface UserSettings {
  userId: string;
  discoverable: boolean;
  matchNotifications: boolean;
  interestedIn: InterestedIn;
}

export interface Match {
  id: string;
  userLowId: string;
  userHighId: string;
  counterpart: Profile;
  status: 'active' | 'blocked' | 'ended';
  createdAt: string;
  lastMessage?: Message;
}

export interface Message {
  id: string;
  matchId: string;
  senderId: string;
  body: string;
  clientMessageId?: string;
  createdAt: string;
  status?: 'pending' | 'sent' | 'failed';
}

export interface ModerationReport {
  id: string;
  reporterId: string;
  reportedUserId: string;
  reportedUserName: string;
  matchId?: string;
  reason: ReportReason;
  details?: string;
  status: 'open' | 'investigating' | 'resolved' | 'dismissed';
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface AdminMetrics {
  totalProfiles: number;
  activeMatches: number;
  openReports: number;
  suspendedCount: number;
}

export interface CommunityAccount {
  id: string;
  displayName: string;
  department: string;
  status: AccountStatusType;
  role: UserRole;
  createdAt: string;
}
