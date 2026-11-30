import React from 'react';
import Link from 'next/link';

interface BrandMonogramProps {
  variant?: 'default' | 'light';
  className?: string;
}

export function BrandMonogram({
  variant = 'default',
  className = '',
}: BrandMonogramProps) {
  const isLight = variant === 'light';
  const primaryColor = isLight ? '#FFFFFF' : '#76153D';
  const ribbonColor = isLight ? '#F5C9D8' : '#C52D64';
  const foldShadowColor = isLight ? '#C52D64' : '#351326';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Shadowed back-left ribbon fold behind the serif V stem */}
      <path
        d="M25.5 33.8C17.2 34.5 13.8 37.2 14.3 40.4C15.2 41.2 19.5 41.6 27 42.8L27.8 39.6C21.8 38.8 19.3 37.8 20.1 36.4C20.8 35.3 23 34.9 25.5 33.8Z"
        fill={foldShadowColor}
      />
      {/* Upper serif V stem */}
      <path
        d="M12 17.5H39V19.8C34.4 20.3 32.6 22.8 33.8 28.5L37.33 42.66C33.8 41.5 30.1 40.7 26.4 40.2L21.5 28.5C19.7 22.8 17.7 20.3 12 19.8V17.5Z"
        fill={primaryColor}
      />
      {/* Lower V stem sweeping into right heart arch & spiral terminal */}
      <path
        d="M32.16 53.95C35 54.4 37.8 55 40.62 55.84L46.2 78.2C53 69.5 71.5 53.5 74 37C75.6 26.8 70.8 20.8 63.4 21.2C56.4 21.6 51.2 26.8 51.5 34.4C51.8 40 55.6 40.3 56.4 38.2C55 38.4 53.8 37.2 54.2 35.5C54.8 33.7 57.8 33.8 59.4 36C61 38.4 59.8 42.6 56.2 43.8C51.2 45.4 46.2 41.5 46.2 34.2C46.2 24.8 52.8 16.5 63.2 15.4C74.8 14.2 84 22.8 82 37C79.2 57.5 54.5 76.5 46 87L32.16 53.95Z"
        fill={primaryColor}
      />
      {/* Flowing swash ribbon across the front of the V stem */}
      <path
        d="M14.3 39.2C16.8 41 25.5 41.8 38.5 45.6C49 48.7 57.5 51.9 63.6 54.8C62 57.1 60.2 59.3 58.4 61.3C52 58.1 43.5 54.3 32.5 50.6C21.2 46.8 13.8 43.8 14.3 39.2Z"
        fill={ribbonColor}
      />
      {/* Tapered ribbon tail emerging behind the right heart stroke */}
      <path
        d="M73.8 59.4C79.6 62.4 84.8 65.5 89.5 68.8C82.4 67.9 75.3 66.5 68.4 64.7C70.4 63 72.2 61.2 73.8 59.4Z"
        fill={ribbonColor}
      />
    </svg>
  );
}

interface BrandLogoProps {
  variant?: 'default' | 'light';
  size?: 'sm' | 'md' | 'lg';
  iconOnly?: boolean;
  href?: string;
  className?: string;
}

export function BrandLogo({
  variant = 'default',
  size = 'md',
  iconOnly = false,
  href = '/',
  className = '',
}: BrandLogoProps) {
  const isLight = variant === 'light';
  const textColor = isLight ? 'text-white' : 'text-wine';
  const dotColor = isLight ? 'text-blush' : 'text-rose';

  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const textSizes = {
    sm: 'text-xl',
    md: 'text-[27px]',
    lg: 'text-3xl',
  };

  const content = (
    <div className={`inline-flex items-center gap-2 select-none group ${className}`}>
      <BrandMonogram
        variant={variant}
        className={`${iconSizes[size]} flex-shrink-0 transition-transform duration-300 group-hover:scale-105`}
      />

      {!iconOnly && (
        <span
          className={`font-serif font-bold ${textSizes[size]} tracking-tight ${textColor} leading-none transition-opacity group-hover:opacity-95`}
        >
          VunaChemistry
          <span className={`${dotColor} font-sans`}>.</span>
        </span>
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-label={iconOnly ? 'VunaChemistry' : undefined}
        className="inline-block focus:outline-none focus-visible:ring-2 focus-visible:ring-rose rounded-lg"
      >
        {content}
      </Link>
    );
  }

  return content;
}
