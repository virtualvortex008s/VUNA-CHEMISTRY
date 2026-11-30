export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      universities: {
        Row: {
          id: string
          name: string
          slug: string
          enabled: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          enabled?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          enabled?: boolean
          created_at?: string
        }
      }
      departments: {
        Row: {
          id: string
          university_id: string
          name: string
          created_at: string
        }
        Insert: {
          id?: string
          university_id: string
          name: string
          created_at?: string
        }
        Update: {
          id?: string
          university_id?: string
          name?: string
          created_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          display_name: string
          university_id: string | null
          department_id: string | null
          gender: 'Woman' | 'Man' | 'Non-binary' | 'Prefer not to say' | null
          bio: string | null
          onboarding_completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          display_name: string
          university_id?: string | null
          department_id?: string | null
          gender?: 'Woman' | 'Man' | 'Non-binary' | 'Prefer not to say' | null
          bio?: string | null
          onboarding_completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          display_name?: string
          university_id?: string | null
          department_id?: string | null
          gender?: 'Woman' | 'Man' | 'Non-binary' | 'Prefer not to say' | null
          bio?: string | null
          onboarding_completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      account_private: {
        Row: {
          user_id: string
          date_of_birth: string
          age_confirmed_at: string
          conduct_accepted_at: string
          created_at: string
        }
        Insert: {
          user_id: string
          date_of_birth: string
          age_confirmed_at?: string
          conduct_accepted_at?: string
          created_at?: string
        }
        Update: {
          user_id?: string
          date_of_birth?: string
          age_confirmed_at?: string
          conduct_accepted_at?: string
          created_at?: string
        }
      }
      user_settings: {
        Row: {
          user_id: string
          discoverable: boolean
          match_notifications: boolean
          interested_in: 'Woman' | 'Man'
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          discoverable?: boolean
          match_notifications?: boolean
          interested_in?: 'Woman' | 'Man'
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          discoverable?: boolean
          match_notifications?: boolean
          interested_in?: 'Woman' | 'Man'
          created_at?: string
          updated_at?: string
        }
      }
      account_status: {
        Row: {
          user_id: string
          status: 'active' | 'suspended' | 'deletion_pending' | 'deleted'
          reason: string | null
          updated_at: string
        }
        Insert: {
          user_id: string
          status?: 'active' | 'suspended' | 'deletion_pending' | 'deleted'
          reason?: string | null
          updated_at?: string
        }
        Update: {
          user_id?: string
          status?: 'active' | 'suspended' | 'deletion_pending' | 'deleted'
          reason?: string | null
          updated_at?: string
        }
      }
      user_roles: {
        Row: {
          user_id: string
          role: 'user' | 'moderator' | 'admin'
        }
        Insert: {
          user_id: string
          role?: 'user' | 'moderator' | 'admin'
        }
        Update: {
          user_id?: string
          role?: 'user' | 'moderator' | 'admin'
        }
      }
      profile_photos: {
        Row: {
          id: string
          user_id: string
          storage_path: string
          position: number
          is_primary: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          storage_path: string
          position?: number
          is_primary?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          storage_path?: string
          position?: number
          is_primary?: boolean
          created_at?: string
        }
      }
      interests: {
        Row: {
          id: string
          name: string
        }
        Insert: {
          id?: string
          name: string
        }
        Update: {
          id?: string
          name?: string
        }
      }
      profile_interests: {
        Row: {
          profile_id: string
          interest_id: string
        }
        Insert: {
          profile_id: string
          interest_id: string
        }
        Update: {
          profile_id?: string
          interest_id?: string
        }
      }
      profile_decisions: {
        Row: {
          actor_id: string
          target_id: string
          decision: 'like' | 'pass'
          created_at: string
          updated_at: string
        }
        Insert: {
          actor_id: string
          target_id: string
          decision: 'like' | 'pass'
          created_at?: string
          updated_at?: string
        }
        Update: {
          actor_id?: string
          target_id?: string
          decision?: 'like' | 'pass'
          created_at?: string
          updated_at?: string
        }
      }
      matches: {
        Row: {
          id: string
          user_low_id: string
          user_high_id: string
          status: 'active' | 'blocked' | 'ended'
          created_at: string
          ended_at: string | null
        }
        Insert: {
          id?: string
          user_low_id: string
          user_high_id: string
          status?: 'active' | 'blocked' | 'ended'
          created_at?: string
          ended_at?: string | null
        }
        Update: {
          id?: string
          user_low_id?: string
          user_high_id?: string
          status?: 'active' | 'blocked' | 'ended'
          created_at?: string
          ended_at?: string | null
        }
      }
      messages: {
        Row: {
          id: string
          match_id: string
          sender_id: string
          body: string
          client_message_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          match_id: string
          sender_id: string
          body: string
          client_message_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          match_id?: string
          sender_id?: string
          body?: string
          client_message_id?: string | null
          created_at?: string
        }
      }
      blocks: {
        Row: {
          blocker_id: string
          blocked_id: string
          created_at: string
        }
        Insert: {
          blocker_id: string
          blocked_id: string
          created_at?: string
        }
        Update: {
          blocker_id?: string
          blocked_id?: string
          created_at?: string
        }
      }
      reports: {
        Row: {
          id: string
          reporter_id: string
          reported_user_id: string
          match_id: string | null
          reason: 'Inappropriate behavior' | 'Fake profile or impersonation' | 'Harassment' | 'Safety concern'
          details: string | null
          status: 'open' | 'investigating' | 'resolved' | 'dismissed'
          created_at: string
          resolved_at: string | null
          resolved_by: string | null
        }
        Insert: {
          id?: string
          reporter_id: string
          reported_user_id: string
          match_id?: string | null
          reason: 'Inappropriate behavior' | 'Fake profile or impersonation' | 'Harassment' | 'Safety concern'
          details?: string | null
          status?: 'open' | 'investigating' | 'resolved' | 'dismissed'
          created_at?: string
          resolved_at?: string | null
          resolved_by?: string | null
        }
        Update: {
          id?: string
          reporter_id?: string
          reported_user_id?: string
          match_id?: string | null
          reason?: 'Inappropriate behavior' | 'Fake profile or impersonation' | 'Harassment' | 'Safety concern'
          details?: string | null
          status?: 'open' | 'investigating' | 'resolved' | 'dismissed'
          created_at?: string
          resolved_at?: string | null
          resolved_by?: string | null
        }
      }
      notifications: {
        Row: {
          id: string
          recipient_id: string
          type: 'match' | 'message' | 'system'
          match_id: string | null
          read_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          recipient_id: string
          type: 'match' | 'message' | 'system'
          match_id?: string | null
          read_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          recipient_id?: string
          type?: 'match' | 'message' | 'system'
          match_id?: string | null
          read_at?: string | null
          created_at?: string
        }
      }
    }
    Functions: {
      record_profile_decision: {
        Args: {
          p_target_id: string
          p_decision: 'like' | 'pass'
        }
        Returns: Json
      }
      submit_report_and_block: {
        Args: {
          p_reported_user_id: string
          p_reason: string
          p_details?: string
          p_match_id?: string
        }
        Returns: string
      }
    }
  }
}
