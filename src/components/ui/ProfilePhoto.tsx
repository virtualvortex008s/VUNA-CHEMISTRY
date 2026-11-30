'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { UserRound } from 'lucide-react';

interface ProfilePhotoProps {
  src?: string | null;
  alt: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'custom';
  className?: string;
  fill?: boolean;
}

export function ProfilePhoto({
  src,
  alt,
  size = 'md',
  className = '',
  fill = false,
}: ProfilePhotoProps) {
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setError(false);
    setLoaded(false);
  }, [src]);

  const dimensionClasses = {
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-24 h-24',
    xl: 'w-44 h-44',
    custom: '',
  };

  const iconSizes = {
    sm: 20,
    md: 24,
    lg: 44,
    xl: 64,
    custom: 32,
  };

  const hasValidImage = Boolean(src && !error && src.trim().length > 0);

  return (
    <div
      className={`relative overflow-hidden bg-hero-backing flex items-center justify-center rounded-full flex-shrink-0 ${
        dimensionClasses[size]
      } ${className}`}
    >
      {hasValidImage && !loaded && (
        <div
          className="absolute inset-0 bg-hero-backing animate-pulse"
          aria-hidden="true"
        />
      )}

      {hasValidImage && src ? (
        fill ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className={`object-cover transition-opacity duration-200 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setLoaded(true)}
            onError={() => setError(true)}
          />
        ) : (
          <img
            src={src}
            alt={alt}
            className={`w-full h-full object-cover transition-opacity duration-200 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setLoaded(true)}
            onError={() => setError(true)}
          />
        )
      ) : (
        <UserRound
          size={iconSizes[size]}
          className="text-wine/60"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
