'use client';

import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export function Dialog({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-[512px]',
}: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
      requestAnimationFrame(() => {
        dialogRef.current?.focus({ preventScroll: true });
      });
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      if (!isOpen && previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus({ preventScroll: true });
        previousFocusRef.current = null;
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'dialog-title' : undefined}
    >
      {/* Plum overlay at ~60% with backdrop blur */}
      <div
        className="fixed inset-0 bg-plum/60 backdrop-blur-sm vuna-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Dialog card: max-w-512px, cream background, 24px corner radius, ~28px padding */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`relative w-full ${maxWidth} max-h-[90dvh] overflow-y-auto overscroll-contain bg-cream rounded-[24px] p-6 sm:p-7 md:p-8 shadow-2xl border border-blush/60 z-10 vuna-modal-in focus:outline-none`}
      >
        {/* 44px close icon button target at upper right */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-11 h-11 flex items-center justify-center rounded-full text-wine/70 hover:text-wine hover:bg-wine/10 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {title && (
          <div className="mb-6 pr-8">
            <h2 id="dialog-title" className="font-serif text-2xl md:text-3xl font-bold text-wine leading-tight">
              {title}
            </h2>
            {description && (
              <p className="text-stone-600 text-sm mt-1.5 leading-relaxed">
                {description}
              </p>
            )}
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
