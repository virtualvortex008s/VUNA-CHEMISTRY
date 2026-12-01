'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AuthSession, SignInParams, SignUpParams } from '@/lib/backend/contracts';
import { getBackend } from '@/lib/backend';
import { Profile } from '@/types/domain';

interface AuthContextType {
  session: AuthSession;
  loading: boolean;
  signIn: (params: SignInParams) => Promise<{ success: boolean; hasProfile?: boolean; onboardingCompleted?: boolean; error?: string }>;
  signUp: (params: SignUpParams) => Promise<{ success: boolean; requiresEmailConfirmation?: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<AuthSession | null>;
  updateProfileState: (profile: Partial<Profile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession>({ user: null, profile: null });
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const backend = getBackend();
      const current = await backend.getCurrentSession();
      setSession(current);
      return current;
    } catch (err) {
      console.error('Session load error', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const signIn = async (params: SignInParams) => {
    try {
      const backend = getBackend();
      const res = await backend.signIn(params);
      if (res.error) {
        return { success: false, error: res.error };
      }
      const current = await refreshSession();
      if (!current) {
        return { success: false, error: 'Login succeeded, but your session could not be loaded. Please try again.' };
      }
      return {
        success: true,
        hasProfile: !!current.profile,
        onboardingCompleted: !!current.profile?.onboardingCompleted,
      };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed' };
    }
  };

  const signUp = async (params: SignUpParams) => {
    try {
      const backend = getBackend();
      const res = await backend.signUp(params);

      if (res.error) {
        return { success: false, error: res.error };
      }

      if (!res.session) {
        return { success: true, requiresEmailConfirmation: true };
      }

      await refreshSession();
      return { success: true, requiresEmailConfirmation: false };
    } catch (err: any) {
      return { success: false, error: err.message || 'Sign up failed' };
    }
  };

  const signOut = async () => {
    const backend = getBackend();
    await backend.signOut();
    setSession({ user: null, profile: null });
  };

  const updateProfileState = (updated: Partial<Profile>) => {
    setSession((prev) => {
      if (!prev.user) return prev;

      const profileId = updated.id || prev.profile?.id || prev.user.id;

      return {
        ...prev,
        profile: {
          ...(prev.profile || {
            id: profileId,
            displayName: prev.user.name,
            interests: [],
            onboardingCompleted: false,
          }),
          ...updated,
          id: profileId,
        },
      };
    });
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
        signIn,
        signUp,
        signOut,
        refreshSession,
        updateProfileState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
