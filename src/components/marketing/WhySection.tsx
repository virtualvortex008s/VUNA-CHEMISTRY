import React from 'react';
import { Check } from 'lucide-react';

export function WhySection() {
  const features = [
    {
      title: 'A world that feels familiar',
      description:
        'You already share walkways, lecture halls, and exam weeks. Here, you discover the people who make those shared spaces feel special.',
    },
    {
      title: 'More intention. Less noise.',
      description:
        'No endless swiping or superficial matches. Just thoughtful student profiles, genuine common ground, and connections with room to grow.',
    },
    {
      title: 'Your pace. Your story.',
      description:
        'Whether you’re looking for someone to study with, talk with late into the night, or start something meaningful, it unfolds on your terms.',
    },
  ];

  return (
    <section id="why" className="w-full bg-why-section py-20 md:py-28">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column */}
          <div className="md:col-span-5 flex flex-col">
            <span className="font-script text-2xl md:text-3xl text-rose mb-3 block">
              Not just another swipe.
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-wine tracking-tight leading-[1.1]">
              A shared campus.
              <br />
              A meaningful connection.
            </h2>
          </div>

          {/* Right Column: 3 checkmark rows */}
          <div className="md:col-span-7 flex flex-col gap-8">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="bg-white/80 backdrop-blur-sm rounded-card-md p-6 md:p-7 border border-white/80 shadow-sm flex items-start gap-5 transition-transform hover:-translate-y-0.5 duration-200"
              >
                <div className="w-8 h-8 rounded-full bg-cream border border-blush/60 flex items-center justify-center flex-shrink-0 mt-0.5 text-wine">
                  <Check className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="font-serif text-lg md:text-xl font-bold text-wine mb-1.5">
                    {feature.title}
                  </h3>
                  <p className="text-stone-600 text-sm md:text-base leading-relaxed">
                    {feature.description}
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
