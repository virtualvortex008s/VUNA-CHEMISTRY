import React from 'react';
import Link from 'next/link';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-vuna-bg flex flex-col items-center justify-center p-6 text-center">
      <div className="mb-8">
        <BrandLogo href="/" />
      </div>

      <div className="bg-white rounded-[24px] border border-blush/60 p-8 sm:p-12 max-w-md w-full shadow-vuna-card flex flex-col items-center">
        <div className="w-14 h-14 rounded-full bg-cream flex items-center justify-center mb-4 text-rose">
          <Sparkles className="w-7 h-7" />
        </div>

        <span className="text-xs font-semibold uppercase tracking-[2px] text-rose mb-1">
          404 Error
        </span>

        <h1 className="font-serif text-3xl font-bold text-wine mb-3">
          Page not found
        </h1>

        <p className="text-stone-600 text-sm leading-relaxed mb-6">
          The page or connection you’re looking for might have moved, or never existed on campus.
        </p>

        <Link
          href="/discover"
          className="inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 select-none min-h-[48px] px-7 text-sm bg-wine text-white hover:bg-plum active:scale-[0.98] shadow-sm focus-visible:ring-2 focus-visible:ring-rose focus-visible:ring-offset-2"
        >
          <ArrowLeft className="w-4 h-4 flex-shrink-0" />
          Back to Chemistry
        </Link>
      </div>
    </div>
  );
}
