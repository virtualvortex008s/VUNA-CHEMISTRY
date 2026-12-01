import { createClient } from '@/lib/supabase/browser';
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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class SupabaseBackend implements ChemistryBackend {
  private getSupabase(): any {
    const supabase = createClient();
    if (!supabase) {
      throw new Error('Supabase client not initialized. Check environment variables.');
    }
    return supabase;
  }

  private async resolveUniversityId(supabase: any, universityInput?: string): Promise<string | null> {
    if (!universityInput) return null;
    if (UUID_REGEX.test(universityInput)) return universityInput;

    const { data: byName } = await supabase
      .from('universities')
      .select('id')
      .ilike('name', `${universityInput}%`)
      .limit(1)
      .maybeSingle();

    if (byName?.id) return byName.id;

    const { data: bySlug } = await supabase
      .from('universities')
      .select('id')
      .eq('slug', universityInput)
      .limit(1)
      .maybeSingle();

    return bySlug?.id || null;
  }

  private async resolveDepartmentId(
    supabase: any,
    departmentInput?: string,
    universityId?: string | null
  ): Promise<string | null> {
    if (!departmentInput) return null;
    if (UUID_REGEX.test(departmentInput)) return departmentInput;

    let query = supabase
      .from('departments')
      .select('id')
      .eq('name', departmentInput)
      .limit(1);

    if (universityId) {
      query = query.eq('university_id', universityId);
    }

    const { data } = await query.maybeSingle();
    return data?.id || null;
  }

  async getCurrentSession(): Promise<AuthSession> {
    const supabase = this.getSupabase();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return { user: null, profile: null };
    }

    const profile = await this.getProfile(user.id);

    // Check privileged roles explicitly because a user can have multiple roles.
    const { data: adminRole } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    let accountRole = 'user';

    if (adminRole) {
      accountRole = 'admin';
    } else {
      const { data: moderatorRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'moderator')
        .maybeSingle();

      if (moderatorRole) accountRole = 'moderator';
    }

    return {
      user: {
        id: user.id,
        email: user.email || '',
        name: profile?.displayName || user.user_metadata?.name || 'Student',
        role: accountRole,
      },
      profile,
    };
  }

  async signUp(params: SignUpParams): Promise<{ user: any; session: any; error?: string }> {
    const supabase = this.getSupabase();

    // Verify age (must be at least 18)
    const age = calculateAge(params.dateOfBirth);
    if (age === null || age < 18) {
      return { user: null, session: null, error: 'You must be at least 18 years old to join VunaChemistry.' };
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        data: {
          name: params.name,
          university: params.universityId,
          university_id: params.universityId,
          department: params.departmentId,
          gender: params.gender,
          interested_in: normalizeInterestedIn(params.interestedIn, params.gender),
          date_of_birth: params.dateOfBirth,
          age_confirmed: params.ageConfirmed,
          conduct_accepted: params.conductAccepted,
        },
      },
    });

    if (authError || !authData.user) {
      return { user: null, session: null, error: authError?.message || 'Registration failed' };
    }

    // The database trigger creates the profile and account records atomically.
    // Do not insert these records from the browser.
    return { user: authData.user, session: authData.session };
  }

  async signIn(params: SignInParams): Promise<{ user: any; session: any; error?: string }> {
    const supabase = this.getSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: params.email,
      password: params.password,
    });

    if (error) {
      return { user: null, session: null, error: error.message };
    }
    return { user: data.user, session: data.session };
  }

  async signOut(): Promise<void> {
    const supabase = this.getSupabase();
    await supabase.auth.signOut();
  }

  async sendPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
    const supabase = this.getSupabase();
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/reset-password`,
    });
    // Return neutral success regardless of whether email exists to prevent enumeration
    if (error && error.status !== 400) {
      return { success: false, error: error.message };
    }
    return { success: true };
  }

  async updatePassword(newPassword: string): Promise<{ success: boolean; error?: string }> {
    const supabase = this.getSupabase();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  }

  async deleteAccount(): Promise<{ success: boolean; error?: string }> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { success: false, error: 'Not authenticated' };

    // Update status to deletion_pending or delete records
    await supabase.from('account_status').update({ status: 'deleted' }).eq('user_id', user.id);
    await supabase.auth.signOut();
    return { success: true };
  }

  async getProfile(userId: string): Promise<Profile | null> {
    const supabase = this.getSupabase();
    const { data: profile, error } = await supabase
      .from('profiles')
      .select(`
        id,
        display_name,
        gender,
        bio,
        university_id,
        department_id,
        department_name,
        onboarding_completed_at,
        created_at,
        updated_at,
        department:departments(name),
        university:universities(name)
      `)
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('[VunaChemistry] Profile query failed:', {
        userId,
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
      return null;
    }

    if (!profile) {
      console.warn('[VunaChemistry] No profile row found for authenticated user:', userId);
      return null;
    }

    // Get primary photo
    const { data: photoData } = await supabase
      .from('profile_photos')
      .select('storage_path')
      .eq('user_id', userId)
      .eq('is_primary', true)
      .maybeSingle();

    let photoUrl = '';
    if (photoData?.storage_path) {
      const { data: signed } = await supabase.storage
        .from('profile-photos')
        .createSignedUrl(photoData.storage_path, 3600);
      photoUrl = signed?.signedUrl || '';
    }

    // Get interests
    const { data: interestData } = await supabase
      .from('profile_interests')
      .select('interest:interests(name)')
      .eq('profile_id', userId);

    const interests = interestData
      ? (interestData as any[]).map((i) => i.interest?.name).filter(Boolean)
      : [];

    return {
      id: profile.id,
      displayName: profile.display_name,
      gender: profile.gender as any,
      universityId: profile.university_id,
      departmentId: profile.department_id || undefined,
      departmentName: profile.department_name || (profile.department as any)?.name || 'General',
      universityName: (profile.university as any)?.name || 'Veritas University Abuja',
      bio: profile.bio || '',
      photoUrl,
      interests,
      onboardingCompleted: !!profile.onboarding_completed_at,
      createdAt: profile.created_at,
      updatedAt: profile.updated_at,
    };
  }

  async updateProfile(profileUpdate: Partial<Profile>): Promise<Profile> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data: existingProfile, error: existingProfileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();

    if (existingProfileError) {
      throw new Error(`Could not check your profile: ${existingProfileError.message}`);
    }

    if (!existingProfile) {
      throw new Error(
        'Your profile record is missing. Please contact support so it can be restored securely.'
      );
    }

    const updatePayload: any = {
      updated_at: new Date().toISOString(),
    };
    if (profileUpdate.displayName) updatePayload.display_name = profileUpdate.displayName;
    if (profileUpdate.gender) updatePayload.gender = profileUpdate.gender;
    if (profileUpdate.bio !== undefined) updatePayload.bio = profileUpdate.bio;

    if (profileUpdate.departmentName !== undefined) {
      const departmentName = profileUpdate.departmentName.trim();

      if (!departmentName) {
        throw new Error('Department name cannot be empty');
      }

      const { data: currentProfile, error: currentProfileError } = await supabase
        .from('profiles')
        .select('university_id')
        .eq('id', user.id)
        .single();

      if (currentProfileError || !currentProfile?.university_id) {
        throw new Error('Could not determine your university for department selection');
      }

      const { data: departments, error: departmentsError } = await supabase
        .from('departments')
        .select('id, name')
        .eq('university_id', currentProfile.university_id);

      if (departmentsError) {
        throw new Error(`Could not verify department: ${departmentsError.message}`);
      }

      const matchingDepartment = departments?.find(
        (department: { id: string; name: string }) =>
          department.name.trim().toLowerCase() === departmentName.toLowerCase()
      );

      if (matchingDepartment) {
        updatePayload.department_id = matchingDepartment.id;
        updatePayload.department_name = null;
      } else {
        updatePayload.department_id = null;
        updatePayload.department_name = departmentName;
      }
    }

    const { error: profileUpdateError } = await supabase
      .from('profiles')
      .update(updatePayload)
      .eq('id', user.id);

    if (profileUpdateError) {
      throw new Error(`Profile update failed: ${profileUpdateError.message}`);
    }

    // Update interests if provided
    if (profileUpdate.interests) {
      await supabase.from('profile_interests').delete().eq('profile_id', user.id);
      for (const name of profileUpdate.interests) {
        const { data: intRow } = await supabase
          .from('interests')
          .select('id')
          .eq('name', name)
          .maybeSingle();
        if (intRow) {
          await supabase.from('profile_interests').insert({
            profile_id: user.id,
            interest_id: intRow.id,
          });
        }
      }
    }

    const updated = await this.getProfile(user.id);
    if (!updated) throw new Error('Profile update failed');
    return updated;
  }

  async uploadPhoto(file: File): Promise<{ url: string; path: string }> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const ext = file.name.split('.').pop() || 'jpg';
    const filename = `${crypto.randomUUID()}.${ext}`;
    const storagePath = `${user.id}/${filename}`;

    const { error: uploadError } = await supabase.storage
      .from('profile-photos')
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

    // Update photo record
    await supabase.from('profile_photos').upsert({
      user_id: user.id,
      storage_path: storagePath,
      is_primary: true,
      position: 0,
    });

    const { data: signed } = await supabase.storage
      .from('profile-photos')
      .createSignedUrl(storagePath, 3600);

    return {
      url: signed?.signedUrl || '',
      path: storagePath,
    };
  }

  async completeOnboarding(profileUpdate: Partial<Profile>): Promise<Profile> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    await this.updateProfile(profileUpdate);
    const { error: onboardingError } = await supabase
      .from('profiles')
      .update({ onboarding_completed_at: new Date().toISOString() })
      .eq('id', user.id);

    if (onboardingError) {
      throw new Error(`Could not complete onboarding: ${onboardingError.message}`);
    }

    const updated = await this.getProfile(user.id);
    if (!updated) throw new Error('Onboarding failed');
    return updated;
  }

  async getDiscoveryQueue(filters?: {
    interestedIn?: string;
    departmentId?: string;
  }): Promise<Profile[]> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];

    // Query decisions already made by this user
    const { data: decisions } = await supabase
      .from('profile_decisions')
      .select('target_id')
      .eq('actor_id', user.id);

    const decidedIds = new Set((decisions || []).map((d: any) => d.target_id));
    decidedIds.add(user.id);

    // Query candidate profiles
    let query = supabase
      .from('profiles')
      .select(`
        id,
        display_name,
        gender,
        bio,
        onboarding_completed_at,
        created_at,
        department:departments(name),
        university:universities(name)
      `)
      .not('onboarding_completed_at', 'is', null);

    if (filters?.interestedIn) {
      query = query.eq('gender', filters.interestedIn as any);
    }

    const { data: rawProfiles, error } = await query;
    if (error) {
      console.error('[VunaChemistry] Discovery query failed:', {
        userId: user.id,
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
      return [];
    }

    if (!rawProfiles) return [];

    const candidates = rawProfiles.filter((p: any) => !decidedIds.has(p.id));

    // Hydrate candidates with photos and interests
    const profiles: Profile[] = [];
    for (const p of candidates) {
      const full = await this.getProfile(p.id);
      if (full) profiles.push(full);
    }

    return profiles;
  }

  async recordDecision(targetId: string, decision: 'like' | 'pass'): Promise<DecisionResult> {
    const supabase = this.getSupabase();
    const { data, error } = await (supabase.rpc as any)('record_profile_decision', {
      p_target_id: targetId,
      p_decision: decision,
    });

    if (error) {
      throw new Error(error.message);
    }

    const matchCreated = !!data?.match_created;
    const matchId = data?.match_id;
    let matchedProfile: Profile | undefined;

    if (matchCreated && targetId) {
      matchedProfile = (await this.getProfile(targetId)) || undefined;
    }

    return {
      matchCreated,
      matchId,
      matchedProfile,
    };
  }

  async getIncomingLikes(): Promise<Profile[]> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];

    // Query actors who liked current user
    const { data: likes } = await supabase
      .from('profile_decisions')
      .select('actor_id')
      .eq('target_id', user.id)
      .eq('decision', 'like');

    if (!likes || likes.length === 0) return [];

    // Exclude ones current user already liked or passed
    const { data: myDecisions } = await supabase
      .from('profile_decisions')
      .select('target_id')
      .eq('actor_id', user.id);

    const alreadyDecided = new Set((myDecisions || []).map((d: any) => d.target_id));

    const pendingActorIds = likes
      .map((l: any) => l.actor_id)
      .filter((id: any) => !alreadyDecided.has(id));

    const profiles: Profile[] = [];
    for (const id of pendingActorIds) {
      const p = await this.getProfile(id);
      if (p) profiles.push(p);
    }

    return profiles;
  }

  async passIncomingLike(targetId: string): Promise<void> {
    await this.recordDecision(targetId, 'pass');
  }

  async getMatches(): Promise<Match[]> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];

    const { data: matches, error } = await supabase
      .from('matches')
      .select('*')
      .or(`user_low_id.eq.${user.id},user_high_id.eq.${user.id}`)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error || !matches) return [];

    const result: Match[] = [];
    for (const m of matches) {
      const counterpartId = m.user_low_id === user.id ? m.user_high_id : m.user_low_id;
      const counterpart = await this.getProfile(counterpartId);
      if (counterpart) {
        // Get last message
        const { data: msgs } = await supabase
          .from('messages')
          .select('*')
          .eq('match_id', m.id)
          .order('created_at', { ascending: false })
          .limit(1);

        result.push({
          id: m.id,
          userLowId: m.user_low_id,
          userHighId: m.user_high_id,
          counterpart,
          status: m.status as any,
          createdAt: m.created_at,
          lastMessage: msgs?.[0]
            ? {
                id: msgs[0].id,
                matchId: msgs[0].match_id,
                senderId: msgs[0].sender_id,
                body: msgs[0].body,
                createdAt: msgs[0].created_at,
              }
            : undefined,
        });
      }
    }

    return result;
  }

  async getMatchDetails(matchId: string): Promise<Match | null> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: m, error } = await supabase
      .from('matches')
      .select('*')
      .eq('id', matchId)
      .maybeSingle();

    if (error || !m) return null;

    const counterpartId = m.user_low_id === user.id ? m.user_high_id : m.user_low_id;
    const counterpart = await this.getProfile(counterpartId);
    if (!counterpart) return null;

    return {
      id: m.id,
      userLowId: m.user_low_id,
      userHighId: m.user_high_id,
      counterpart,
      status: m.status as any,
      createdAt: m.created_at,
    };
  }

  async getMessages(matchId: string): Promise<Message[]> {
    const supabase = this.getSupabase();
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('match_id', matchId)
      .order('created_at', { ascending: true });

    if (error || !data) return [];

    return data.map((m: any) => ({
      id: m.id,
      matchId: m.match_id,
      senderId: m.sender_id,
      body: m.body,
      createdAt: m.created_at,
      status: 'sent',
    }));
  }

  async sendMessage(matchId: string, body: string): Promise<Message> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const clientMessageId = crypto.randomUUID();

    const { data, error } = await supabase
      .from('messages')
      .insert({
        match_id: matchId,
        sender_id: user.id,
        body,
        client_message_id: clientMessageId,
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new Error(error?.message || 'Failed to send message');
    }

    return {
      id: data.id,
      matchId: data.match_id,
      senderId: data.sender_id,
      body: data.body,
      clientMessageId,
      createdAt: data.created_at,
      status: 'sent',
    };
  }

  subscribeToMessages(matchId: string, onMessage: (msg: Message) => void): () => void {
    const supabase = this.getSupabase();
    const channel = supabase
      .channel(`chat:${matchId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `match_id=eq.${matchId}`,
        },
        (payload: any) => {
          const row = payload.new as any;
          onMessage({
            id: row.id,
            matchId: row.match_id,
            senderId: row.sender_id,
            body: row.body,
            createdAt: row.created_at,
            status: 'sent',
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  async getSettings(): Promise<UserSettings> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    return {
      userId: user.id,
      discoverable: data?.discoverable ?? true,
      matchNotifications: data?.match_notifications ?? true,
      interestedIn: normalizeInterestedIn(data?.interested_in),
    };
  }

  async updateSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const updatePayload: any = {
      updated_at: new Date().toISOString(),
    };
    if (settings.discoverable !== undefined) updatePayload.discoverable = settings.discoverable;
    if (settings.matchNotifications !== undefined) updatePayload.match_notifications = settings.matchNotifications;
    if (settings.interestedIn) updatePayload.interested_in = normalizeInterestedIn(settings.interestedIn);

    const { error } = await supabase
      .from('user_settings')
      .update(updatePayload)
      .eq('user_id', user.id);

    if (error) {
      throw new Error(`Settings update failed: ${error.message}`);
    }

    return this.getSettings();
  }

  async reportProfile(
    targetId: string,
    reason: ReportReason,
    details?: string,
    matchId?: string
  ): Promise<{ success: boolean }> {
    const supabase = this.getSupabase();
    const { error } = await (supabase.rpc as any)('submit_report_and_block', {
      p_reported_user_id: targetId,
      p_reason: reason,
      p_details: details || null,
      p_match_id: matchId || null,
    });

    if (error) {
      throw new Error(error.message);
    }
    return { success: true };
  }

  async blockProfile(targetId: string): Promise<{ success: boolean }> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    await supabase.from('blocks').insert({
      blocker_id: user.id,
      blocked_id: targetId,
    });

    return { success: true };
  }

  async getBlockedCount(): Promise<number> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return 0;

    const { count } = await supabase
      .from('blocks')
      .select('*', { count: 'exact', head: true })
      .eq('blocker_id', user.id);

    return count || 0;
  }

  async unblockAll(): Promise<{ success: boolean }> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { success: false };

    await supabase.from('blocks').delete().eq('blocker_id', user.id);
    return { success: true };
  }

  async getAdminStats(): Promise<AdminMetrics> {
    const supabase = this.getSupabase();
    const { count: totalProfiles } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });
    const { count: activeMatches } = await supabase
      .from('matches')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active');
    const { count: openReports } = await supabase
      .from('reports')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'open');
    const { count: suspendedCount } = await supabase
      .from('account_status')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'suspended');

    return {
      totalProfiles: totalProfiles || 0,
      activeMatches: activeMatches || 0,
      openReports: openReports || 0,
      suspendedCount: suspendedCount || 0,
    };
  }

  async getAccounts(): Promise<CommunityAccount[]> {
    const supabase = this.getSupabase();
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        id,
        display_name,
        created_at,
        department:departments(name),
        status:account_status(status),
        role:user_roles(role)
      `)
      .order('created_at', { ascending: false });

    if (error || !data) return [];

    return data.map((item: any) => ({
      id: item.id,
      displayName: item.display_name,
      department: item.department?.name || 'General',
      status: item.status?.status || 'active',
      role: Array.isArray(item.role)
        ? (item.role.some((entry: any) => entry.role === 'admin')
            ? 'admin'
            : item.role.some((entry: any) => entry.role === 'moderator')
              ? 'moderator'
              : 'user')
        : item.role?.role || 'user',
      createdAt: item.created_at,
    }));
  }

  async suspendAccount(userId: string): Promise<void> {
    const supabase = this.getSupabase();
    await supabase.from('account_status').update({ status: 'suspended' }).eq('user_id', userId);
  }

  async restoreAccount(userId: string): Promise<void> {
    const supabase = this.getSupabase();
    await supabase.from('account_status').update({ status: 'active' }).eq('user_id', userId);
  }

  async getReports(): Promise<ModerationReport[]> {
    const supabase = this.getSupabase();
    const { data, error } = await supabase
      .from('reports')
      .select(`
        id,
        reporter_id,
        reported_user_id,
        match_id,
        reason,
        details,
        status,
        created_at,
        resolved_at,
        resolved_by,
        reported:profiles!reported_user_id(display_name)
      `)
      .order('created_at', { ascending: false });

    if (error || !data) return [];

    return data.map((r: any) => ({
      id: r.id,
      reporterId: r.reporter_id,
      reportedUserId: r.reported_user_id,
      reportedUserName: r.reported?.display_name || 'Anonymous',
      matchId: r.match_id || undefined,
      reason: r.reason,
      details: r.details || undefined,
      status: r.status,
      createdAt: r.created_at,
      resolvedAt: r.resolved_at || undefined,
      resolvedBy: r.resolved_by || undefined,
    }));
  }

  async resolveReport(reportId: string): Promise<void> {
    const supabase = this.getSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase
      .from('reports')
      .update({
        status: 'resolved',
        resolved_at: new Date().toISOString(),
        resolved_by: user?.id || null,
      })
      .eq('id', reportId);
  }
}
