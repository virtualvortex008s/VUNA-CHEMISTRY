'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { FormField, Input } from '@/components/ui/FormField';
import { PrimaryButton } from '@/components/ui/Buttons';
import { useToast } from '@/components/feedback/StatusToast';
import { getBackend } from '@/lib/backend';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      showToast('Password must be at least 8 characters', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const backend = getBackend();
      const res = await backend.updatePassword(password);
      if (res.error) {
        showToast(res.error, 'error');
        setSubmitting(false);
        return;
      }
      showToast('Password updated! You can now log in.', 'success');
      router.push('/login');
    } catch (err: any) {
      showToast(err.message || 'Failed to update password', 'error');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-vuna-bg flex flex-col items-center justify-center p-4">
      <div className="mb-8">
        <BrandLogo href="/" />
      </div>

      <div className="w-full max-w-[460px] bg-cream rounded-[24px] border border-blush/60 p-8 shadow-vuna-card">
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-bold text-wine">
            Set your new password
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm mt-1">
            Choose a strong password to protect your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
          <FormField label="New Password" required>
            <Input
              type="password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </FormField>

          <FormField label="Confirm Password" required>
            <Input
              type="password"
              placeholder="Repeat password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </FormField>

          <PrimaryButton fullWidth type="submit" disabled={submitting} className="mt-4">
            {submitting ? 'Updating...' : 'Update password'}
          </PrimaryButton>
        </form>
      </div>
    </div>
  );
}
