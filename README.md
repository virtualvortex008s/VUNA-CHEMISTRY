# VunaChemistry — Where Connection Becomes Chemistry

> A romantic, premium, youthful dating application exclusively designed for Veritas University Abuja students aged 18 and older.

VunaChemistry is built with **Next.js 14 App Router**, **TypeScript**, **Tailwind CSS**, and a pluggable backend architecture supporting both an isolated **Fictional Demo Mode** (`vuna-demo-v1`) and a secure, production-grade **Supabase Backend** (Auth, PostgreSQL with Row-Level Security, Storage, and Realtime messaging).

---

## 1. Visual & Interaction Identity

- **Tagline:** *Where Connection Becomes Chemistry.*
- **Target Audience:** Veritas University Abuja students (18+).
- **Custom Breakpoint:** Customized Tailwind `md` breakpoint at `50rem` (`800px`), desktop sidebar at `1024px`, expanded card grids at `1280px`.
- **Exact Color Tokens:**
  - Wine / Burgundy: `#76153D` (Primary buttons, headings, brand accents)
  - Rose: `#C52D64` (Accent text, hearts, subtle glows)
  - Blush: `#F5C9D8` (Card borders, selected chips, delicate accents)
  - Cream: `#FFF4F3` (Modal backgrounds, cards, selected navigation surfaces)
  - Deep Plum: `#351326` (Headings, primary body typography, dark button hover)
  - Main Page Background: `#FFFAF7`
  - Hero Backing Shape: `#F6E5E3`
  - Hero Handwritten Note: `#FFF8EF`
  - Trust Strip: `#F9EFEB`
  - Why Section: `#F4E5E5`
  - Decorative Step Numerals: `#DEC1C9`
- **Typography:**
  - **Cormorant Garamond:** Serif headlines and wordmark.
  - **DM Sans:** Interface body copy, navigation, forms, buttons.
  - **La Belle Aurore:** Handwritten romantic accents (*"Maybe they're one hello away ♡"*).
- **Brand Logo (`BrandLogo`):**
  - Classic serif "V" + intertwined heart arch & flowing swash ribbon monogram (`#76153D` Wine, `#C52D64` Rose, `#351326` Deep Plum).
  - Serif wordmark "VunaChemistry" with a rose terminal dot.

---

## 2. Architecture & Dual Backend Adapter

VunaChemistry implements an explicit backend adapter interface (`ChemistryBackend` in `src/lib/backend/contracts.ts`):

```ts
export interface ChemistryBackend {
  // Authentication & Session
  getCurrentSession(): Promise<AuthSession>;
  signUp(params: SignUpParams): Promise<{ user: any; session: any; error?: string }>;
  signIn(params: SignInParams): Promise<{ user: any; session: any; error?: string }>;
  signOut(): Promise<void>;
  sendPasswordReset(email: string): Promise<{ success: boolean; error?: string }>;
  updatePassword(newPassword: string): Promise<{ success: boolean; error?: string }>;
  deleteAccount(): Promise<{ success: boolean; error?: string }>;

  // Profiles & Onboarding
  getProfile(userId: string): Promise<Profile | null>;
  updateProfile(profile: Partial<Profile>): Promise<Profile>;
  uploadPhoto(file: File): Promise<{ url: string; path: string }>;
  completeOnboarding(profile: Partial<Profile>): Promise<Profile>;

  // Discovery & Decisions
  getDiscoveryQueue(filters?: { interestedIn?: InterestedIn; departmentId?: string }): Promise<Profile[]>;
  recordDecision(targetId: string, decision: 'like' | 'pass'): Promise<DecisionResult>;
  resetDiscovery(): Promise<void>;

  // Likes & Matches
  getIncomingLikes(): Promise<Profile[]>;
  passIncomingLike(targetId: string): Promise<void>;
  getMatches(): Promise<Match[]>;
  getMatchDetails(matchId: string): Promise<Match | null>;

  // Realtime Messaging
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

  // Administration & Moderation
  getAdminStats(): Promise<AdminMetrics>;
  getAccounts(): Promise<CommunityAccount[]>;
  suspendAccount(userId: string): Promise<void>;
  restoreAccount(userId: string): Promise<void>;
  getReports(): Promise<ModerationReport[]>;
  resolveReport(reportId: string): Promise<void>;
}
```

### Modes of Operation:
1. **Demo Mode (`NEXT_PUBLIC_APP_MODE=demo`):**
   - Out of the box, runs with fictional demo profiles (Amara, David, Zara, Tobi).
   - Preserves state in namespaced browser `localStorage` (`vuna-demo-v1`).
   - Simulates preconfigured incoming likes (Amara, David, Tobi like you back!).
   - Demonstrates instant match celebration dialogs, message threads, block/report workflows, and demo administration.
2. **Production Mode (`NEXT_PUBLIC_APP_MODE=production`):**
   - Connects to Supabase Auth, PostgreSQL tables, RLS policies, Storage buckets, and Realtime channels.
   - Enforces atomic mutual match creation using the PostgreSQL stored procedure `record_profile_decision`.

---

## 3. Database & Migrations

The complete PostgreSQL schema, constraints, stored procedures, and Row Level Security (RLS) policies are provided in:
- `supabase/migrations/20260101000000_vunachemistry_schema.sql`
- `supabase/seed.sql`

### Atomic Mutual Matching Function
When a user likes a profile, `record_profile_decision(p_target_id, p_decision)` executes in PostgreSQL:
1. Validates actor is authenticated and not suspended.
2. Verifies neither user has blocked the other.
3. Upserts the decision into `profile_decisions`.
4. Checks for a reciprocal like from `p_target_id`.
5. Canonical pair ordering (`user_low_id < user_high_id`) prevents concurrency race conditions.
6. Atomically inserts into `matches` and creates notification records.

---

## 4. Setup & Local Development

### 1. Clone & Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

### 3. Run Development Server
```bash
npm run dev
```
Visit `http://localhost:3000` to preview the application in Demo mode.

### 4. Run Automated Tests
```bash
npm test
```

---

## 5. Production Deployment (Vercel)

1. Push code to GitHub/GitLab.
2. Import project into Vercel.
3. Configure environment variables in the Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_APP_MODE=production`
4. Apply the SQL migration from `supabase/migrations/` to your Supabase project SQL editor.
5. In Supabase Authentication settings:
   - Set Redirect URLs to include `https://your-domain.vercel.app/auth/callback` and `https://your-domain.vercel.app/reset-password`.
