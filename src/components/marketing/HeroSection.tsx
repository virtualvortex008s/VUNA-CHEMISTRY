'use client';

import React from 'react';
import Image from 'next/image';
import { Heart, Sparkles } from 'lucide-react';
import { PrimaryButton } from '@/components/ui/Buttons';

interface HeroSectionProps {
  onGetStarted: () => void;
}

export function HeroSection({ onGetStarted }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden pt-8 pb-16 md:pt-16 md:pb-24">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Column */}
          <div className="flex flex-col items-start max-w-xl">
            {/* Eyebrow pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cream border border-blush/60 text-xs font-semibold uppercase tracking-[2px] text-rose mb-6">
              <span className="w-2 h-2 rounded-full bg-rose animate-pulse" />
              A little closer. A little more connected.
            </div>

            {/* Headline */}
            <h1 className="font-serif font-bold text-[52px] sm:text-[60px] lg:text-[83px] leading-[1.02] tracking-[-2px] text-plum mb-6">
              Your campus.
              <br />
              Your people.
              <br />
              <span className="text-rose italic font-serif">Your chemistry.</span>
            </h1>

            {/* Supporting paragraph */}
            <p className="text-stone-600 text-base sm:text-lg leading-relaxed mb-8 max-w-lg">
              That spark might be closer than you think. Meet like-minded students, make
              real connections, and let something beautiful begin.
            </p>

            {/* CTA row */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 mb-10 w-full sm:w-auto">
              <PrimaryButton
                size="lg"
                onClick={onGetStarted}
                icon={<Heart className="w-4 h-4 fill-current text-white" />}
                className="w-full sm:w-auto shadow-vuna-hover"
              >
                Find your chemistry
              </PrimaryButton>
              <span className="text-sm font-medium text-stone-500 italic">
                Made for you. Not everyone.
              </span>
            </div>

            {/* Social proof: 3 overlapping circular demo avatars */}
            <div className="flex items-center gap-4 pt-4 border-t border-wine/10 w-full">
              <div className="flex -space-x-2.5 overflow-hidden">
                <img
                  className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover"
                  src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=120&q=80"
                  alt="Student avatar"
                />
                <img
                  className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover"
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80"
                  alt="Student avatar"
                />
                <img
                  className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover"
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                  alt="Student avatar"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-plum">
                  A new kind of campus connection
                </span>
                <span className="text-xs text-stone-500">
                  Exclusively for Veritas University · 18+
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero photograph with arch presentation */}
          <div className="relative flex justify-center md:justify-end">
            <div className="relative w-full max-w-[480px] lg:max-w-[510px]">
              {/* Decorative rose sparkle at upper right */}
              <div className="absolute -top-6 -right-4 z-20 text-rose animate-bounce duration-1000">
                <Sparkles className="w-8 h-8 fill-rose/20" />
              </div>

              {/* Pale rotated backing panel (#F6E5E3) */}
              <div
                className="absolute inset-0 bg-hero-backing rounded-hero-arch transform rotate-[3.5deg] scale-[1.02] shadow-sm -z-10"
                aria-hidden="true"
              />

              {/* Main photograph with arch crop */}
              <div className="relative w-full h-[460px] md:h-[530px] rounded-hero-arch overflow-hidden shadow-vuna border border-white/60 bg-cream">
                <Image
                  src="/campus-couple.png"
                  alt="Two joyful university students laughing together on campus"
                  fill
                  priority
                  sizes="(max-width: 800px) 100vw, 510px"
                  className="object-cover object-center"
                />
              </div>

              {/* Left-overlapping, slightly rotated white card */}
              <div className="absolute -bottom-5 -left-4 sm:-left-8 bg-white/95 backdrop-blur-sm rounded-2xl p-4 sm:p-5 shadow-vuna border border-blush/60 transform -rotate-[4deg] max-w-[210px] sm:max-w-[230px] z-20">
                <div className="flex items-center gap-2 mb-1.5 text-wine">
                  <div className="w-6 h-6 rounded-full bg-cream flex items-center justify-center">
                    <Heart className="w-3.5 h-3.5 fill-rose text-rose" />
                  </div>
                  <span className="text-xs font-bold text-plum font-serif">
                    It starts with a spark.
                  </span>
                </div>
                <p className="text-[11px] text-stone-600 leading-snug">
                  The rest? That’s your story.
                </p>
              </div>

              {/* Lower-right handwritten note (#FFF8EF, font-script) */}
              <div className="absolute -bottom-6 -right-2 sm:-right-4 bg-hero-note border border-blush/40 rounded-xl px-4 py-2.5 shadow-sm transform rotate-[3deg] z-20">
                <span className="font-script text-xl sm:text-[27px] text-wine font-medium leading-none">
                  Maybe they’re one hello away ♡
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
