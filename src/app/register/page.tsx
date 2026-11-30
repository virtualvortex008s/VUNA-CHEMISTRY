'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { RegistrationForm } from '@/features/auth/AuthForms';

export default function RegisterPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-vuna-bg flex flex-col items-center justify-center p-4 py-12">
      <div className="mb-8">
        <BrandLogo href="/" />
      </div>

      <div className="w-full max-w-[512px] bg-cream rounded-[24px] border border-blush/60 p-8 shadow-vuna-card">
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-bold text-wine">
            A new chapter starts here.
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm mt-1">
            Meet like-minded students and let your story unfold.
          </p>
        </div>

        <RegistrationForm
          onSuccess={() => router.push('/onboarding')}
          onSwitchToLogin={() => router.push('/login')}
        />
      </div>
    </div>
  );
}
