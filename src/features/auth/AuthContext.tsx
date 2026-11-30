'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AuthSession, SignInParams, SignUpParams } from '@/lib/backend/contracts';
import { getBackend, getAppMode } from '@/lib/backend';
import { Profile } from '@/types/domain';

interface AuthContextType {
  session: AuthSession;
  loading: boolean;
  isDemo: boolean;
  signIn: (params: SignInParams) => Promise<{ success: boolean; error?: string }>;
  signUp: (params: SignUpParams) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
  updateProfileState: (profile: Partial<Profile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession>({ user: null, profile: null });
  const [loading, setLoading] = useState(true);
  const isDemo = getAppMode() === 'demo';

  const refreshSession = useCallback(async () => {
    try {
      const backend = getBackend();
      const current = await backend.getCurrentSession();
      setSession(current);
    } catch (err) {
      console.error('Session load error', err);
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
      await refreshSession();
      return { success: true };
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
      await refreshSession();
      return { success: true };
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
    setSession((prev) => ({
      ...prev,
      profile: prev.profile ? { ...prev.profile, ...updated } : null,
    }));
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
        isDemo,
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
