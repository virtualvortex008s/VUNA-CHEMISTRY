'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { PrimaryButton } from '@/components/ui/Buttons';

interface MarketingHeaderProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

export function MarketingHeader({ onOpenLogin, onOpenRegister }: MarketingHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-vuna-bg/95 backdrop-blur-md border-b border-wine/10">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 h-24 flex items-center justify-between">
        {/* Brand Logo */}
        <BrandLogo href="/" />

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <a
            href="#how"
            className="text-sm font-medium text-plum/80 hover:text-wine transition-colors"
          >
            How it works
          </a>
          <a
            href="#why"
            className="text-sm font-medium text-plum/80 hover:text-wine transition-colors"
          >
            Why VunaChemistry
          </a>
          <a
            href="#safety"
            className="text-sm font-medium text-plum/80 hover:text-wine transition-colors"
          >
            Your safety
          </a>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={onOpenLogin}
            className="text-sm font-semibold text-wine hover:text-plum px-4 py-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose rounded-full"
          >
            Log in
          </button>
          <PrimaryButton
            onClick={onOpenRegister}
            icon={<ArrowUpRight className="w-4 h-4" />}
          >
            Find your chemistry
          </PrimaryButton>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden w-11 h-11 flex items-center justify-center rounded-full text-wine hover:bg-cream transition-colors focus:outline-none focus:ring-2 focus:ring-rose"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile in-flow menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-wine/10 bg-vuna-bg px-6 py-6 flex flex-col gap-4 animate-in slide-in-from-top-2 duration-200 shadow-lg">
          <nav className="flex flex-col gap-3">
            <a
              href="#how"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium text-plum py-2 hover:text-wine"
            >
              How it works
            </a>
            <a
              href="#why"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium text-plum py-2 hover:text-wine"
            >
              Why VunaChemistry
            </a>
            <a
              href="#safety"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium text-plum py-2 hover:text-wine"
            >
              Your safety
            </a>
          </nav>
          <div className="pt-3 border-t border-wine/10 flex flex-col gap-3">
            <PrimaryButton
              fullWidth
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenRegister();
              }}
              icon={<ArrowUpRight className="w-4 h-4" />}
            >
              Find your chemistry
            </PrimaryButton>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLogin();
              }}
              className="w-full min-h-[44px] rounded-full border border-wine/20 text-wine font-semibold text-sm hover:bg-cream transition-colors"
            >
              Log in
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
