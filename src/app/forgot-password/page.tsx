'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { PasswordRecoveryForm } from '@/features/auth/AuthForms';

export default function ForgotPasswordPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-vuna-bg flex flex-col items-center justify-center p-4">
      <div className="mb-8">
        <BrandLogo href="/" />
      </div>

      <div className="w-full max-w-[460px] bg-cream rounded-[24px] border border-blush/60 p-8 shadow-vuna-card">
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-bold text-wine">
            Let’s find your way back.
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm mt-1">
            Enter your email to regain access to your profile.
          </p>
        </div>

        <PasswordRecoveryForm
          onSwitchToLogin={() => router.push('/login')}
        />
      </div>
    </div>
  );
}
