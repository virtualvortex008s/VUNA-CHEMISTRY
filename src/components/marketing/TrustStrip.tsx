import React from 'react';
import { GraduationCap, ShieldCheck, Sparkles, Lock } from 'lucide-react';

export function TrustStrip() {
  const items = [
    {
      icon: <GraduationCap className="w-5 h-5 text-wine" />,
      label: 'Your campus, your community',
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-wine" />,
      label: 'Thoughtful about your safety',
    },
    {
      icon: <Sparkles className="w-5 h-5 text-wine" />,
      label: 'Real people. Genuine intentions.',
    },
    {
      icon: <Lock className="w-5 h-5 text-wine" />,
      label: 'Private, always on your terms',
    },
  ];

  return (
    <div className="w-full bg-trust-strip border-y border-blush/40 py-6 md:py-8">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/80 border border-blush/60 flex items-center justify-center flex-shrink-0 shadow-sm">
                {item.icon}
              </div>
              <span className="text-xs sm:text-sm font-semibold text-plum leading-snug">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
