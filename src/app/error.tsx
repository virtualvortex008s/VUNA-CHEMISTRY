'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { PrimaryButton } from '@/components/ui/Buttons';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled runtime error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-vuna-bg flex flex-col items-center justify-center p-6 text-center">
      <div className="mb-8">
        <BrandLogo href="/" />
      </div>

      <div className="bg-white rounded-[24px] border border-blush/60 p-8 sm:p-12 max-w-md w-full shadow-vuna-card flex flex-col items-center">
        <div className="w-14 h-14 rounded-full bg-rose/10 flex items-center justify-center mb-4 text-rose">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <span className="text-xs font-semibold uppercase tracking-[2px] text-rose mb-1">
          Something went wrong
        </span>

        <h1 className="font-serif text-3xl font-bold text-wine mb-3">
          A momentary pause
        </h1>

        <p className="text-stone-600 text-sm leading-relaxed mb-6">
          We encountered an unexpected error while loading this page. Let’s try that again.
        </p>

        <PrimaryButton onClick={reset} icon={<RotateCcw className="w-4 h-4" />}>
          Try again
        </PrimaryButton>
      </div>
    </div>
  );
}
