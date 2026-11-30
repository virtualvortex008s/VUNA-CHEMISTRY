import React from 'react';

interface InterestChipProps {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
}

export function InterestChip({
  label,
  selected = false,
  onClick,
  disabled = false,
  size = 'md',
}: InterestChipProps) {
  const sizeClasses = {
    sm: 'px-3 py-1 text-xs',
    md: 'px-4 py-1.5 text-sm',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-full font-medium transition-all duration-200 select-none border ${
        sizeClasses[size]
      } ${
        selected
          ? 'bg-cream border-blush text-wine shadow-sm font-semibold'
          : 'bg-white border-wine/15 text-plum/80 hover:bg-cream/50 hover:border-blush'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-95'}`}
      aria-pressed={selected}
    >
      {label}
    </button>
  );
}
