import React from 'react';
import { ChevronDown } from 'lucide-react';

interface FormFieldProps {
  label: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export function FormField({
  label,
  error,
  helperText,
  required,
  children,
  className = '',
}: FormFieldProps) {
  return (
    <div className={`flex flex-col gap-1.5 text-left w-full ${className}`}>
      <label className="text-sm font-semibold text-plum flex items-center justify-between">
        <span>
          {label}
          {required && <span className="text-rose ml-1">*</span>}
        </span>
      </label>
      {children}
      {error && <span className="text-xs text-rose font-medium mt-0.5">{error}</span>}
      {helperText && !error && (
        <span className="text-xs text-stone-500 mt-0.5">{helperText}</span>
      )}
    </div>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  endAdornment?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', error, endAdornment, ...props }, ref) => {
    const inputClasses = `w-full min-h-[48px] px-4 ${
      endAdornment ? 'pr-11' : ''
    } rounded-xl bg-white border text-plum placeholder:text-stone-400 text-sm shadow-[0_1px_2px_rgba(53,19,38,0.03)] transition-all duration-200 focus:outline-none focus:ring-4 ${
      error
        ? 'border-rose focus:border-rose focus:ring-blush/60'
        : 'border-wine/20 hover:border-wine/40 focus:border-wine focus:ring-blush/50'
    } ${className}`;

    if (endAdornment) {
      return (
        <div className="relative w-full">
          <input ref={ref} className={inputClasses} {...props} />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
            {endAdornment}
          </div>
        </div>
      );
    }

    return <input ref={ref} className={inputClasses} {...props} />;
  }
);
Input.displayName = 'Input';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = '', error, children, ...props }, ref) => {
    return (
      <div className="relative w-full group">
        <select
          ref={ref}
          className={`w-full min-h-[48px] pl-4 pr-10 rounded-xl bg-white border text-plum text-sm shadow-[0_1px_2px_rgba(53,19,38,0.03)] appearance-none cursor-pointer transition-all duration-200 focus:outline-none focus:ring-4 ${
            error
              ? 'border-rose focus:border-rose focus:ring-blush/60'
              : 'border-wine/20 hover:border-wine/40 focus:border-wine focus:ring-blush/50'
          } ${className}`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className={`pointer-events-none shrink-0 absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-200 ease-out ${
            error
              ? 'text-rose'
              : 'text-wine/70 group-hover:text-rose group-focus-within:text-rose'
          }`}
          aria-hidden="true"
        />
      </div>
    );
  }
);
Select.displayName = 'Select';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = '', error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={`w-full p-4 rounded-xl bg-white border text-plum placeholder:text-stone-400 text-sm shadow-[0_1px_2px_rgba(53,19,38,0.03)] transition-all duration-200 focus:outline-none focus:ring-4 resize-y min-h-[96px] ${
          error
            ? 'border-rose focus:border-rose focus:ring-blush/60'
            : 'border-wine/20 hover:border-wine/40 focus:border-wine focus:ring-blush/50'
        } ${className}`}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';
