'use client';

import React, { useState } from 'react';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { HeroSection } from '@/components/marketing/HeroSection';
import { TrustStrip } from '@/components/marketing/TrustStrip';
import { HowItWorksSection } from '@/components/marketing/HowItWorksSection';
import { WhySection } from '@/components/marketing/WhySection';
import { SafetySection } from '@/components/marketing/SafetySection';
import { FinalCTASection } from '@/components/marketing/FinalCTASection';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { AuthDialog, AuthMode } from '@/features/auth/AuthDialog';

export default function LandingPage() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('register');

  const handleOpenLogin = () => {
    setAuthMode('login');
    setAuthOpen(true);
  };

  const handleOpenRegister = () => {
    setAuthMode('register');
    setAuthOpen(true);
  };

  return (
    <div className="min-h-screen bg-vuna-bg flex flex-col font-sans">
      <MarketingHeader
        onOpenLogin={handleOpenLogin}
        onOpenRegister={handleOpenRegister}
      />

      <main className="flex-1">
        <HeroSection onGetStarted={handleOpenRegister} />
        <TrustStrip />
        <HowItWorksSection />
        <WhySection />
        <SafetySection />
        <FinalCTASection onGetStarted={handleOpenRegister} />
      </main>

      <MarketingFooter />

      {/* Authentication Dialog */}
      <AuthDialog
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        initialMode={authMode}
      />
    </div>
  );
}
