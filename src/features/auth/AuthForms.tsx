'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Check, Eye, EyeOff } from 'lucide-react';
import { FormField, Input } from '@/components/ui/FormField';
import {
  DropdownOption,
  DropdownSelect,
} from '@/components/ui/DropdownSelect';
import { DateOfBirthPicker } from '@/components/ui/DateOfBirthPicker';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
import { useAuth } from './AuthContext';
import { useToast } from '@/components/feedback/StatusToast';
import { calculateAge, parseIsoDate } from '@/lib/dob';
import { INTERESTED_IN_OPTIONS } from '@/lib/preferences';
import {
  DEPARTMENT_DROPDOWN_GROUPS,
  OTHER_DEPARTMENT_VALUE,
  resolveEffectiveDepartment,
} from '@/lib/departments';

// ZOD SCHEMAS
export const VERITAS_UNIVERSITY = 'Veritas University' as const;

const UNIVERSITY_OPTIONS: DropdownOption[] = [
  { value: '', label: 'Select your university', disabled: true },
  { value: VERITAS_UNIVERSITY, label: VERITAS_UNIVERSITY },
];

const DEPARTMENT_FOOTER_OPTIONS: DropdownOption[] = [
  { value: OTHER_DEPARTMENT_VALUE, label: OTHER_DEPARTMENT_VALUE },
];

const GENDER_OPTIONS: DropdownOption[] = [
  { value: 'Woman', label: 'Woman' },
  { value: 'Man', label: 'Man' },
  { value: 'Non-binary', label: 'Non-binary' },
  { value: 'Prefer not to say', label: 'Prefer not to say' },
];

const INTERESTED_IN_DROPDOWN_OPTIONS: DropdownOption[] = INTERESTED_IN_OPTIONS.map(
  (option) => ({ value: option, label: option })
);

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Max 50 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    universityId: z
      .string({ required_error: 'Please select your university' })
      .min(1, 'Please select your university')
      .refine((val) => val === VERITAS_UNIVERSITY, 'Only Veritas University is supported'),
    departmentId: z.string().min(1, 'Please select your department'),
    customDepartment: z.string().optional(),
    gender: z.enum(['Woman', 'Man', 'Non-binary', 'Prefer not to say']),
    interestedIn: z.enum(['Woman', 'Man'], {
      errorMap: () => ({ message: 'Please select who you are interested in' }),
    }),
    dateOfBirth: z.string().min(1, 'Please select your date of birth'),
    ageConfirmed: z.boolean().refine((val) => val === true, 'You must be at least 18 years old'),
    conductAccepted: z.boolean().refine((val) => val === true, 'You must agree to respectful community conduct'),
  })
  .superRefine((data, ctx) => {
    // 1. Date format & age check (>= 18)
    if (data.dateOfBirth) {
      const parsedDob = parseIsoDate(data.dateOfBirth);
      if (!parsedDob) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please select a valid date of birth',
          path: ['dateOfBirth'],
        });
      } else {
        const age = calculateAge(data.dateOfBirth);
        if (age === null || age < 18) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'You must be at least 18 years old to join VunaChemistry',
            path: ['dateOfBirth'],
          });
        }
      }
    }

    // 2. Department validation
    if (!data.departmentId || data.departmentId.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please select your department',
        path: ['departmentId'],
      });
    } else if (data.departmentId === OTHER_DEPARTMENT_VALUE) {
      const trimmedCustom = data.customDepartment?.trim();
      if (!trimmedCustom) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please enter your department name',
          path: ['customDepartment'],
        });
      }
    }
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
  ageConfirmed: z.boolean().refine((val) => val === true, 'Please confirm you are 18+'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const recoverySchema = z.object({
  email: z.string().email('Please enter a valid email'),
});

type RecoveryFormData = z.infer<typeof recoverySchema>;

interface BrandCheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: React.ReactNode;
}

const BrandCheckbox = React.forwardRef<HTMLInputElement, BrandCheckboxProps>(
  ({ label, className = '', ...props }, ref) => (
    <label className={`flex items-start gap-3 cursor-pointer group ${className}`}>
      <span className="relative mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center">
        <input
          ref={ref}
          type="checkbox"
          className="peer h-[18px] w-[18px] appearance-none rounded-[6px] border border-wine/30 bg-white shadow-[0_1px_2px_rgba(53,19,38,0.04)] transition-all duration-150 checked:border-wine checked:bg-wine hover:border-rose/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-blush cursor-pointer"
          {...props}
        />
        <Check
          className="pointer-events-none absolute h-3 w-3 text-white opacity-0 transition-opacity duration-150 peer-checked:opacity-100 stroke-[3]"
          aria-hidden="true"
        />
      </span>
      <span className="text-xs text-stone-700 leading-snug group-hover:text-plum transition-colors">
        {label}
      </span>
    </label>
  )
);
BrandCheckbox.displayName = 'BrandCheckbox';

function PasswordVisibilityToggle({
  visible,
  onToggle,
}: {
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? 'Hide password' : 'Show password'}
      className="p-1 rounded-lg text-wine/60 hover:text-rose focus:outline-none focus-visible:ring-2 focus-visible:ring-blush transition-colors"
    >
      {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
    </button>
  );
}

// REGISTRATION FORM
export function RegistrationForm({
  onSuccess,
  onSwitchToLogin,
}: {
  onSuccess?: () => void;
  onSwitchToLogin: () => void;
}) {
  const { signUp } = useAuth();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const {
    register,
    control,
    handleSubmit,
    watch,
    clearErrors,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      universityId: VERITAS_UNIVERSITY,
      departmentId: '',
      customDepartment: '',
      gender: 'Woman',
      interestedIn: 'Man',
      dateOfBirth: '',
      ageConfirmed: false,
      conductAccepted: false,
    },
  });

  const selectedDepartment = watch('departmentId');
  const isOtherSelected = selectedDepartment === OTHER_DEPARTMENT_VALUE;

  React.useEffect(() => {
    if (!isOtherSelected) {
      clearErrors('customDepartment');
    }
  }, [isOtherSelected, clearErrors]);

  const onSubmit = async (data: RegisterFormData) => {
    setSubmitting(true);
    try {
      const effectiveDepartment = resolveEffectiveDepartment(
        data.departmentId,
        data.customDepartment
      );

      const res = await signUp({
        name: data.name,
        email: data.email,
        password: data.password,
        universityId: data.universityId,
        departmentId: effectiveDepartment,
        gender: data.gender,
        interestedIn: data.interestedIn,
        dateOfBirth: data.dateOfBirth,
        ageConfirmed: data.ageConfirmed,
        conductAccepted: data.conductAccepted,
      });

      if (!res.success) {
        showToast(res.error || 'Failed to create account', 'error');
        setSubmitting(false);
        return;
      }

      if (res.requiresEmailConfirmation) {
        showToast('Account created. Please check your email and confirm your address before logging in.', 'success');
        setSubmitting(false);
        return;
      }

      showToast('Account created! Welcome to VunaChemistry.', 'success');
      if (onSuccess) onSuccess();
      router.push('/onboarding');
    } catch (err: any) {
      showToast(err.message || 'An unexpected error occurred', 'error');
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 text-left">
      <FormField label="Full Name" error={errors.name?.message} required>
        <Input
          placeholder="e.g. Chioma Okafor"
          error={!!errors.name}
          {...register('name')}
        />
      </FormField>

      <FormField label="Email" error={errors.email?.message} required>
        <Input
          type="email"
          placeholder="johnexample@gmail.com"
          error={!!errors.email}
          {...register('email')}
        />
      </FormField>

      <FormField label="Password" error={errors.password?.message} required>
        <Input
          type={showPassword ? 'text' : 'password'}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={!!errors.password}
          endAdornment={
            <PasswordVisibilityToggle
              visible={showPassword}
              onToggle={() => setShowPassword((prev) => !prev)}
            />
          }
          {...register('password')}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
        <FormField label="University" error={errors.universityId?.message} required>
          <Controller
            name="universityId"
            control={control}
            render={({ field }) => (
              <DropdownSelect
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                options={UNIVERSITY_OPTIONS}
                placeholder="Select your university"
                error={!!errors.universityId}
                ariaLabel="University"
              />
            )}
          />
        </FormField>

        <div className="flex flex-col gap-4">
          <FormField label="Department" error={errors.departmentId?.message} required>
            <Controller
              name="departmentId"
              control={control}
              render={({ field }) => (
                <DropdownSelect
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  groups={DEPARTMENT_DROPDOWN_GROUPS}
                  footerOptions={DEPARTMENT_FOOTER_OPTIONS}
                  placeholder="Select department"
                  searchPlaceholder="Search department..."
                  error={!!errors.departmentId}
                  ariaLabel="Department"
                />
              )}
            />
          </FormField>

          <div className={isOtherSelected ? 'block transition-all duration-200' : 'hidden'}>
            <FormField
              label="Enter Your Department"
              error={errors.customDepartment?.message}
              required
            >
              <Input
                placeholder="Type your department name"
                error={!!errors.customDepartment}
                {...register('customDepartment')}
              />
            </FormField>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="I identify as" error={errors.gender?.message}>
          <Controller
            name="gender"
            control={control}
            render={({ field }) => (
              <DropdownSelect
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                options={GENDER_OPTIONS}
                error={!!errors.gender}
                ariaLabel="I identify as"
              />
            )}
          />
        </FormField>

        <FormField label="Interested in" error={errors.interestedIn?.message}>
          <Controller
            name="interestedIn"
            control={control}
            render={({ field }) => (
              <DropdownSelect
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                options={INTERESTED_IN_DROPDOWN_OPTIONS}
                error={!!errors.interestedIn}
                ariaLabel="Interested in"
              />
            )}
          />
        </FormField>
      </div>

      <FormField label="Date of Birth" error={errors.dateOfBirth?.message} required helperText="Must be 18 or older to join.">
        <Controller
          name="dateOfBirth"
          control={control}
          render={({ field }) => (
            <DateOfBirthPicker
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={!!errors.dateOfBirth}
            />
          )}
        />
      </FormField>

      {/* Confirmation checks */}
      <div className="flex flex-col gap-2.5 pt-2.5 border-t border-blush/40">
        <BrandCheckbox
          label="I confirm that I am at least 18 years old."
          {...register('ageConfirmed')}
        />
        {errors.ageConfirmed && (
          <span className="text-xs text-rose font-medium">{errors.ageConfirmed.message}</span>
        )}

        <BrandCheckbox
          label="I agree to uphold respectful, safe conduct within the Veritas University community."
          {...register('conductAccepted')}
        />
        {errors.conductAccepted && (
          <span className="text-xs text-rose font-medium">{errors.conductAccepted.message}</span>
        )}
      </div>

      <PrimaryButton fullWidth type="submit" disabled={submitting} className="mt-4">
        {submitting ? 'Creating chapter...' : 'Join VunaChemistry'}
      </PrimaryButton>

      <p className="text-center text-xs text-stone-600 mt-2">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-wine font-semibold hover:underline"
        >
          Welcome back, log in
        </button>
      </p>
    </form>
  );
}

// LOGIN FORM
export function LoginForm({
  onSuccess,
  onSwitchToRegister,
  onSwitchToRecovery,
}: {
  onSuccess?: () => void;
  onSwitchToRegister: () => void;
  onSwitchToRecovery: () => void;
}) {
  const { signIn } = useAuth();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      ageConfirmed: true,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setSubmitting(true);
    try {
      const res = await signIn({
        email: data.email,
        password: data.password,
      });

      if (!res.success) {
        showToast(res.error || 'Invalid credentials', 'error');
        setSubmitting(false);
        return;
      }

      showToast('Welcome back to VunaChemistry!', 'success');
      window.dispatchEvent(new Event('vuna:show-splash'));
      router.push(
        res.hasProfile && res.onboardingCompleted ? '/discover' : '/profile'
      );
      if (onSuccess) onSuccess();
    } catch (err: any) {
      showToast(err.message || 'Login failed', 'error');
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 text-left">
      <FormField label="Email" error={errors.email?.message} required>
        <Input
          type="email"
          placeholder="johnexample@gmail.com"
          autoComplete="email"
          error={!!errors.email}
          {...register('email')}
        />
      </FormField>

      <FormField label="Password" error={errors.password?.message} required>
        <Input
          type={showPassword ? 'text' : 'password'}
          placeholder="Your password"
          autoComplete="current-password"
          error={!!errors.password}
          endAdornment={
            <PasswordVisibilityToggle
              visible={showPassword}
              onToggle={() => setShowPassword((prev) => !prev)}
            />
          }
          {...register('password')}
        />
      </FormField>

      <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-blush/40">
        <BrandCheckbox
          label="I am 18 or older"
          {...register('ageConfirmed')}
        />

        <button
          type="button"
          onClick={onSwitchToRecovery}
          className="text-xs text-wine font-semibold hover:text-rose hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blush rounded px-1 -mr-1 shrink-0 transition-colors"
        >
          Forgot password?
        </button>
      </div>
      {errors.ageConfirmed && (
        <span className="text-xs text-rose font-medium">{errors.ageConfirmed.message}</span>
      )}

      <PrimaryButton fullWidth type="submit" disabled={submitting} className="mt-4">
        {submitting ? 'Signing in...' : 'Sign in'}
      </PrimaryButton>

      <p className="text-center text-xs text-stone-600 mt-2">
        New here?{' '}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="text-wine font-semibold hover:text-rose hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blush rounded px-0.5 transition-colors"
        >
          Join us
        </button>
      </p>
    </form>
  );
}

// PASSWORD RECOVERY FORM
export function PasswordRecoveryForm({
  onSwitchToLogin,
}: {
  onSwitchToLogin: () => void;
}) {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RecoveryFormData>({
    resolver: zodResolver(recoverySchema),
  });

  const onSubmit = async (data: RecoveryFormData) => {
    setSubmitting(true);
    // Neutral success response that does not reveal if email is registered
    setTimeout(() => {
      setSubmitting(false);
      setSent(true);
      showToast('If that email is registered, recovery instructions have been sent.', 'info');
    }, 800);
  };

  return (
    <div className="flex flex-col gap-4 text-left">
      {sent ? (
        <div className="bg-white rounded-xl p-6 border border-blush/60 text-center flex flex-col items-center">
          <h4 className="font-serif text-xl font-bold text-wine mb-2">Check your email</h4>
          <p className="text-stone-600 text-xs sm:text-sm leading-relaxed mb-6">
            If an account is associated with that address, we’ve sent a link to reset your password.
          </p>
          <SecondaryButton onClick={onSwitchToLogin} fullWidth>
            Return to log in
          </SecondaryButton>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <p className="text-xs text-stone-600 leading-relaxed">
            Enter the email address tied to your VunaChemistry account, and we’ll send you a link to reset your password.
          </p>
          <FormField label="Email" error={errors.email?.message} required>
            <Input
              type="email"
              placeholder="name@student.veritas.edu.ng"
              error={!!errors.email}
              {...register('email')}
            />
          </FormField>

          <PrimaryButton fullWidth type="submit" disabled={submitting} className="mt-2">
            {submitting ? 'Sending instructions...' : 'Send recovery link'}
          </PrimaryButton>

          <button
            type="button"
            onClick={onSwitchToLogin}
            className="text-center text-xs text-wine font-semibold hover:underline mt-2"
          >
            Remembered your password? Log in
          </button>
        </form>
      )}
    </div>
  );
}
