'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, User, CheckCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

function getPasswordStrength(password: string): { label: string; percent: number; color: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { label: 'Weak', percent: 20, color: 'var(--color-danger)' };
  if (score <= 2) return { label: 'Fair', percent: 40, color: 'var(--color-warning)' };
  if (score <= 3) return { label: 'Good', percent: 60, color: 'var(--color-info)' };
  if (score <= 4) return { label: 'Strong', percent: 80, color: 'var(--color-success)' };
  return { label: 'Excellent', percent: 100, color: 'var(--color-success)' };
}

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register: registerUser } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const passwordValue = watch('password', '');
  const strength = useMemo(() => getPasswordStrength(passwordValue), [passwordValue]);

  const onSubmit = async (data: RegisterForm) => {
    setIsSubmitting(true);
    const result = await registerUser(data.name, data.email, data.password);
    if (result.success) {
      toast.success('Account created!', { description: 'Welcome to AyuraMind.' });
      router.push('/dashboard/chat');
    } else {
      toast.error('Registration failed', { description: result.error });
    }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-secondary)' }}>
      {/* Left — Branding panel */}
      <div
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center"
        style={{ background: 'var(--gradient-accent)' }}
      >
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-16 right-20 w-72 h-72 rounded-full opacity-10 bg-white animate-float" />
          <div
            className="absolute bottom-24 left-16 w-56 h-56 rounded-full opacity-10 bg-white animate-float"
            style={{ animationDelay: '3s' }}
          />
        </div>

        <div className="relative z-10 max-w-md text-center px-8">
          <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-10 shadow-lg">
            <Sparkles className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-6">Join AyuraMind</h1>
          <p className="text-white/80 text-xl mb-16 px-4 leading-relaxed">
            Start your personalized health journey with AI-powered insights and Ayurvedic wisdom.
          </p>
          <div className="space-y-6 text-left">
            {[
              'Personalized health recommendations',
              'Track your vital signs & wellness',
              'Secure, encrypted health data',
              'Available 24/7, anywhere',
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-5 text-white/95">
                <CheckCircle className="w-6 h-6 flex-shrink-0 text-white/70" />
                <span className="text-lg font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Register form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 lg:p-24">
        <div className="w-full max-w-lg">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--gradient-accent)' }}
            >
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl" style={{ color: 'var(--text-primary)' }}>
              AyuraMind
            </span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              Create your account
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Start your journey to better health with AyuraMind
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Name */}
            <div>
              <label
                htmlFor="register-name"
                className="block text-sm font-medium mb-1.5"
                style={{ color: 'var(--text-primary)' }}
              >
                Full name
              </label>
              <div className="relative mt-2">
                <User
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: 'var(--text-tertiary)' }}
                />
                <input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  className={`input w-full pl-12 pr-4 py-3.5 text-base rounded-xl ${errors.name ? 'input-error' : ''}`}
                  placeholder="John Doe"
                  {...register('name')}
                />
              </div>
              {errors.name && (
                <p className="text-sm mt-1" style={{ color: 'var(--color-danger)' }}>
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="register-email"
                className="block text-sm font-medium mb-1.5"
                style={{ color: 'var(--text-primary)' }}
              >
                Email address
              </label>
              <div className="relative mt-2">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: 'var(--text-tertiary)' }}
                />
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  className={`input w-full pl-12 pr-4 py-3.5 text-base rounded-xl ${errors.email ? 'input-error' : ''}`}
                  placeholder="you@example.com"
                  {...register('email')}
                />
              </div>
              {errors.email && (
                <p className="text-sm mt-1" style={{ color: 'var(--color-danger)' }}>
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="register-password"
                className="block text-sm font-medium mb-1.5"
                style={{ color: 'var(--text-primary)' }}
              >
                Password
              </label>
              <div className="relative mt-2">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: 'var(--text-tertiary)' }}
                />
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`input w-full pl-12 pr-12 py-3.5 text-base rounded-xl ${errors.password ? 'input-error' : ''}`}
                  placeholder="••••••••••••"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-0 border-none bg-transparent cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {passwordValue && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      Password strength
                    </span>
                    <span className="text-xs font-medium" style={{ color: strength.color }}>
                      {strength.label}
                    </span>
                  </div>
                  <div
                    className="h-1.5 rounded-full overflow-hidden"
                    style={{ background: 'var(--bg-tertiary)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${strength.percent}%`,
                        background: strength.color,
                      }}
                    />
                  </div>
                </div>
              )}
              {errors.password && (
                <p className="text-sm mt-1" style={{ color: 'var(--color-danger)' }}>
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label
                htmlFor="register-confirm"
                className="block text-sm font-medium mb-1.5"
                style={{ color: 'var(--text-primary)' }}
              >
                Confirm password
              </label>
              <div className="relative mt-2">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: 'var(--text-tertiary)' }}
                />
                <input
                  id="register-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`input w-full pl-12 pr-12 py-3.5 text-base rounded-xl ${errors.confirmPassword ? 'input-error' : ''}`}
                  placeholder="••••••••••••"
                  {...register('confirmPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-0 border-none bg-transparent cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-sm mt-1" style={{ color: 'var(--color-danger)' }}>
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Terms */}
            <div className="flex items-start gap-2">
              <input
                id="register-terms"
                type="checkbox"
                className="mt-1 w-4 h-4 accent-[var(--border-focus)] cursor-pointer"
                required
              />
              <label
                htmlFor="register-terms"
                className="text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                I agree to the{' '}
                <span className="font-medium hover:underline cursor-pointer" style={{ color: 'var(--text-link)' }}>
                  Terms of Service
                </span>{' '}
                and{' '}
                <span className="font-medium hover:underline cursor-pointer" style={{ color: 'var(--text-link)' }}>
                  Privacy Policy
                </span>
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary w-full btn-lg py-4 text-base rounded-xl mt-4"
            >
              {isSubmitting ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-5 h-5 ml-1" />
                </>
              )}
            </button>
          </form>

          {/* Login link */}
          <p className="mt-10 text-center text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link
              href="/auth/login"
              className="font-semibold hover:underline"
              style={{ color: 'var(--text-link)' }}
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
