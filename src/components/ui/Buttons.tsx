import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  icon?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'cream';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export function PrimaryButton({
  children,
  icon,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const sizeClasses = {
    sm: 'min-h-[40px] px-5 text-xs',
    md: 'min-h-[48px] px-7 text-sm',
    lg: 'min-h-[52px] px-8 text-base',
  };

  const variantClasses = {
    primary:
      'bg-wine text-white hover:bg-plum active:scale-[0.98] shadow-sm focus-visible:ring-2 focus-visible:ring-rose focus-visible:ring-offset-2',
    secondary:
      'bg-transparent border border-wine/25 text-wine hover:bg-cream hover:border-blush active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-rose',
    ghost:
      'bg-transparent text-wine hover:bg-cream/60 focus-visible:ring-2 focus-visible:ring-rose',
    cream:
      'bg-cream text-wine hover:bg-white hover:shadow-sm active:scale-[0.98] border border-blush/40 focus-visible:ring-2 focus-visible:ring-rose',
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 select-none disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed ${
        sizeClasses[size]
      } ${variantClasses[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
      {icon && <span className="flex-shrink-0">{icon}</span>}
    </button>
  );
}

export function SecondaryButton({
  children,
  icon,
  size = 'md',
  fullWidth = false,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const sizeClasses = {
    sm: 'min-h-[38px] px-4 text-xs',
    md: 'min-h-[44px] px-6 text-sm',
    lg: 'min-h-[48px] px-7 text-base',
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 select-none border border-wine/25 text-wine hover:bg-cream hover:border-blush active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-rose focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ${
        sizeClasses[size]
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
      {icon && <span className="flex-shrink-0">{icon}</span>}
    </button>
  );
}
