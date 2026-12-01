import React from 'react';
import { BrandLogo } from '@/components/brand/BrandLogo';

export function MarketingFooter() {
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
        </div>
      </div>
    </footer>
  );
}
