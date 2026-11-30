import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { getAppMode } from '@/lib/backend';

export function MarketingFooter() {
  const isDemo = getAppMode() === 'demo';
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-vuna-bg border-t border-wine/10 py-12 md:py-16">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Logo and concept disclaimer */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left gap-2">
          <BrandLogo size="sm" />
          <p className="text-xs text-stone-500 max-w-sm">
            An independent student concept. Not affiliated with Veritas University.
          </p>
        </div>

        {/* Links and disclosures */}
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8 text-xs text-stone-500">
          <span>&copy; {currentYear} VunaChemistry. All rights reserved.</span>

          {isDemo && (
            <div className="flex items-center gap-4">
              <span className="bg-cream border border-blush/60 text-rose px-2.5 py-0.5 rounded-full font-medium">
                18+ · Demo mode (fictional records)
              </span>
              <Link
                href="/admin"
                className="text-wine font-semibold hover:underline"
              >
                Demo Admin
              </Link>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
