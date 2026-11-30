import React from 'react';

interface PageHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

export function PageHeading({
  eyebrow,
  title,
  subtitle,
  action,
  className = '',
}: PageHeadingProps) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 ${className}`}>
      <div>
        {eyebrow && (
          <span className="text-xs font-semibold uppercase tracking-[2px] text-rose block mb-1.5">
            {eyebrow}
          </span>
        )}
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-wine tracking-tight leading-[1.1]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-stone-600 text-sm sm:text-base mt-2 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}
