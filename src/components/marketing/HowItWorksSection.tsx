import React from 'react';
import { User, Heart, MessageCircle } from 'lucide-react';

export function HowItWorksSection() {
  const steps = [
    {
      number: '01',
      title: 'Show up as you',
      description:
        'A few photos, your interests, and the little things that make you, you.',
      icon: <User className="w-6 h-6 text-wine" />,
    },
    {
      number: '02',
      title: 'Find your kind of person',
      description:
        'Discover students who share your vibe. Like a profile that catches your eye.',
      icon: <Heart className="w-6 h-6 text-wine" />,
    },
    {
      number: '03',
      title: 'Let the conversation begin',
      description:
        'When the feeling is mutual, it’s a match. Say hello and see where it goes.',
      icon: <MessageCircle className="w-6 h-6 text-wine" />,
    },
  ];

  return (
    <section id="how" className="py-20 md:py-28 bg-vuna-bg">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-semibold uppercase tracking-[2.5px] text-rose block mb-3">
            A little courage. A little chemistry.
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-wine tracking-tight mb-4">
            Good things start with <span className="italic font-serif text-rose">a hello.</span>
          </h2>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            No pressure. No complicated rules. Just you, being you.
          </p>
        </div>

        {/* 3 Numbered Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step) => (
            <div
              key={step.number}
              className="relative bg-white rounded-card-lg border border-blush/60 p-8 shadow-vuna-card hover:shadow-vuna-hover transition-all duration-300 flex flex-col justify-between overflow-hidden group"
            >
              {/* Large pale step numeral at the upper right (#DEC1C9) */}
              <span className="absolute -top-3 -right-1 font-serif text-6xl md:text-7xl font-bold text-step-numeral/40 select-none pointer-events-none group-hover:text-step-numeral/70 transition-colors">
                {step.number}
              </span>

              <div>
                <div className="w-12 h-12 rounded-2xl bg-cream border border-blush/60 flex items-center justify-center mb-6 shadow-sm">
                  {step.icon}
                </div>
                <h3 className="font-serif text-xl md:text-2xl font-bold text-wine mb-3">
                  {step.title}
                </h3>
                <p className="text-stone-600 text-sm md:text-base leading-relaxed">
                  {step.description}
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-blush/30 flex items-center text-xs font-semibold uppercase tracking-wider text-rose">
                Step {step.number}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
