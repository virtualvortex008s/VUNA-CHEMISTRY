import React from 'react';
import { Sparkles } from 'lucide-react';
import { PrimaryButton } from '@/components/ui/Buttons';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`bg-white rounded-card-lg border border-blush/40 p-8 md:p-12 text-center flex flex-col items-center justify-center max-w-lg mx-auto shadow-vuna-card ${className}`}
    >
      <div className="w-14 h-14 rounded-full bg-cream flex items-center justify-center mb-4 text-rose">
        {icon || <Sparkles className="w-7 h-7" />}
      </div>
      <h3 className="font-serif text-2xl md:text-3xl font-bold text-wine mb-2">
        {title}
      </h3>
      <p className="text-stone-600 text-sm md:text-base leading-relaxed mb-6 max-w-md">
        {description}
      </p>
      {actionLabel && onAction && (
        <PrimaryButton onClick={onAction}>
          {actionLabel}
        </PrimaryButton>
      )}
    </div>
  );
}
