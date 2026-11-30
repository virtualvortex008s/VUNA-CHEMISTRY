'use client';

import React from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { RegistrationForm, LoginForm, PasswordRecoveryForm } from './AuthForms';

export type AuthMode = 'login' | 'register' | 'recovery';

interface AuthDialogProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
}

export function AuthDialog({
  isOpen,
  onClose,
  initialMode = 'login',
}: AuthDialogProps) {
  const [mode, setMode] = React.useState<AuthMode>(initialMode);

  React.useEffect(() => {
    setMode(initialMode);
  }, [initialMode, isOpen]);

  const titles = {
    login: 'Welcome back, you.',
    register: 'A new chapter starts here.',
    recovery: 'Let’s find your way back.',
  };

  const descriptions = {
    login: 'Continue your campus connections and conversations.',
    register: 'Meet like-minded students and let your story unfold.',
    recovery: 'Enter your email to regain access to your profile.',
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={titles[mode]}
      description={descriptions[mode]}
    >
      {mode === 'login' && (
        <LoginForm
          onSuccess={onClose}
          onSwitchToRegister={() => setMode('register')}
          onSwitchToRecovery={() => setMode('recovery')}
        />
      )}
      {mode === 'register' && (
        <RegistrationForm
          onSuccess={onClose}
          onSwitchToLogin={() => setMode('login')}
        />
      )}
      {mode === 'recovery' && (
        <PasswordRecoveryForm
          onSwitchToLogin={() => setMode('login')}
        />
      )}
    </Dialog>
  );
}
