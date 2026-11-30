import React from 'react';
import { Shield, Users, Lock, HeartHandshake } from 'lucide-react';

export function SafetySection() {
  const safetyFeatures = [
    {
      title: '18+ community',
      description:
        'Every member confirms they are 18 or older, maintaining an adult, mature, and respectful campus environment.',
      icon: <Users className="w-5 h-5 text-wine" />,
    },
    {
      title: 'Mutual connections',
      description:
        'Conversations only open when both students like each other. No unsolicited messages, ever.',
      icon: <HeartHandshake className="w-5 h-5 text-wine" />,
    },
    {
      title: 'You’re in control',
      description:
        'Block or report any profile with a single tap. Your boundaries are always respected and protected.',
      icon: <Lock className="w-5 h-5 text-wine" />,
    },
    {
      title: 'Date thoughtfully',
      description:
        'Meet on campus in familiar, public spaces. Take your time, trust your instincts, and enjoy getting to know someone.',
      icon: <Shield className="w-5 h-5 text-wine" />,
    },
  ];

  return (
    <section id="safety" className="py-20 md:py-28 bg-vuna-bg">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column */}
          <div className="md:col-span-5 flex flex-col items-start">
            <div className="w-12 h-12 rounded-2xl bg-cream border border-blush/60 flex items-center justify-center text-rose mb-6 shadow-sm">
              <Shield className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-wine tracking-tight leading-[1.1] mb-5">
              Butterflies,
              <br />
              not worries.
            </h2>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed max-w-md">
              Meeting someone new should feel thrilling, not stressful. We’ve built
              VunaChemistry with safety, privacy, and respectful conduct at the very
              center of every connection.
            </p>
          </div>

          {/* Right Column: 2x2 Grid */}
          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {safetyFeatures.map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-card-md p-6 border border-blush/60 shadow-vuna-card flex flex-col justify-between"
              >
                <div className="w-10 h-10 rounded-xl bg-cream flex items-center justify-center mb-4">
                  {item.icon}
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-wine mb-2">
                    {item.title}
                  </h3>
                  <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
