import React from 'react';
import { Sparkles, ArrowUpRight } from 'lucide-react';
import { PrimaryButton } from '@/components/ui/Buttons';

interface FinalCTASectionProps {
  onGetStarted: () => void;
}

export function FinalCTASection({ onGetStarted }: FinalCTASectionProps) {
  return (
    <section className="py-16 md:py-20 bg-vuna-bg">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <div className="relative bg-wine rounded-[32px] px-8 py-16 md:py-20 text-center text-white overflow-hidden shadow-vuna-hover">
          {/* Subtle background glow */}
          <div
            className="absolute top-0 right-0 w-96 h-96 bg-rose/20 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute bottom-0 left-0 w-96 h-96 bg-plum/40 rounded-full blur-3xl -ml-32 -mb-32 pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-rose mb-6">
              <Sparkles className="w-6 h-6 text-blush" />
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4">
              Your next chapter could start here.
            </h2>

            <p className="font-serif italic text-blush text-lg sm:text-xl mb-8">
              Where Connection Becomes Chemistry.
            </p>

            <PrimaryButton
              variant="cream"
              size="lg"
              onClick={onGetStarted}
              icon={<ArrowUpRight className="w-4 h-4 text-wine" />}
              className="text-wine font-bold shadow-lg hover:scale-105 transition-transform"
            >
              Find your chemistry
            </PrimaryButton>
          </div>
        </div>
      </div>
    </section>
  );
}
