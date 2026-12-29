'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, X, AlertCircle, Loader2, LogIn, Info } from 'lucide-react';
import ModalWrapper from '../common/ModalWrapper';
import Logo from '../common/Logo';
import { loginUser } from '@/lib/api/auth';
import { isApiConfigured } from '@/lib/config/env';

export default function LoginModal({ onClose, onSwitchToSignup, onAuthSuccess }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);

  const validate = () => {
    const errs = {};
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email address';
    if (!form.password) errs.password = 'Password is required';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (statusMessage) setStatusMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    if (!isApiConfigured()) {
      setStatusMessage({
        type: 'info',
        text: 'Sign-in is unavailable because the DubFlow AI backend API is not connected yet.',
      });
      return;
    }

    setLoading(true);
    setStatusMessage(null);
    try {
      const response = await loginUser({
        email: form.email.trim(),
        password: form.password,
        rememberMe: remember,
      });
      if (onAuthSuccess) {
        onAuthSuccess(response);
      }
      setStatusMessage({
        type: 'success',
        text: 'Signed in successfully.',
      });
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text: error?.message || 'Unable to sign in right now. Please try again later.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUnavailableAction = (label) => {
    setStatusMessage({
      type: 'info',
      text: `${label} is coming soon once the backend authentication service is connected.`,
    });
  };

  return (
    <ModalWrapper onClose={onClose} titleId="login-modal-title">
      <div className="theme-card rounded-2xl border theme-border theme-shadow-float overflow-hidden">
        {/* Header */}
        <div className="relative px-6 pt-6 pb-4 border-b theme-border">
          <div className="flex items-center justify-between">
            <Logo size="sm" />
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center theme-text-muted theme-accent-hover theme-hover transition-colors"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
          <div className="mt-4">
            <h2 id="login-modal-title" className="text-xl font-bold theme-text-primary">Welcome back</h2>
            <p className="text-sm theme-text-secondary mt-0.5">Sign in to your DubFlow AI account</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          {/* Google Button (unavailable until backend supports OAuth) */}
          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Google sign-in will be available when the backend is connected"
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl border theme-border text-sm font-medium theme-text-muted opacity-65 cursor-not-allowed"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
              <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
              <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
              <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
            </svg>
            <span>Continue with Google</span>
            <span className="ml-auto rounded-full border theme-border px-2 py-0.5 text-[10px] uppercase tracking-wider theme-text-muted">
              Soon
            </span>
          </button>

          <div className="relative flex items-center gap-3">
            <div className="flex-1 h-px theme-bg-secondary" />
            <span className="text-xs theme-text-muted">or</span>
            <div className="flex-1 h-px theme-bg-secondary" />
          </div>

          {statusMessage && (
            <div
              role="alert"
              className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-relaxed ${
                statusMessage.type === 'error'
                  ? 'theme-input-error theme-danger-text theme-bg-secondary'
                  : statusMessage.type === 'success'
                    ? 'theme-border theme-success theme-success-text'
                    : 'theme-border theme-accent-soft theme-text-primary'
              }`}
            >
              {statusMessage.type === 'error' ? (
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
              ) : (
                <Info size={14} className="mt-0.5 shrink-0 theme-text-accent" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Email field */}
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold theme-text-primary mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-muted">
                <Mail size={16} />
              </div>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                className={`w-full pl-9 pr-4 py-2.5 rounded-xl text-sm border transition-colors
                            theme-input
                            theme-text-primary
                            theme-focus
                            ${errors.email ? 'theme-input-error' : 'theme-border'}`}
              />
            </div>
            {errors.email && (
              <p className="flex items-center gap-1 mt-1 text-xs theme-danger-text">
                <AlertCircle size={11} /> {errors.email}
              </p>
            )}
          </div>

          {/* Password field */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="text-xs font-semibold theme-text-primary">
                Password
              </label>
              <button
                type="button"
                onClick={() => handleUnavailableAction('Password reset')}
                className="text-xs theme-text-accent theme-accent-hover transition-colors"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-muted">
                <Lock size={16} />
              </div>
              <input
                id="login-password"
                name="password"
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                aria-invalid={Boolean(errors.password)}
                className={`w-full pl-9 pr-10 py-2.5 rounded-xl text-sm border transition-colors
                            theme-input
                            theme-text-primary
                            theme-focus
                            ${errors.password ? 'theme-input-error' : 'theme-border'}`}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 theme-text-muted theme-accent-hover transition-colors"
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <p className="flex items-center gap-1 mt-1 text-xs theme-danger-text">
                <AlertCircle size={11} /> {errors.password}
              </p>
            )}
          </div>

          {/* Remember me */}
          <div className="flex items-center gap-2">
            <input
              id="remember-me"
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="w-4 h-4 rounded theme-border accent-[var(--primary-accent)] focus:ring-[var(--primary-accent)]/30"
            />
            <label htmlFor="remember-me" className="text-xs theme-text-secondary cursor-pointer">
              Remember me for 30 days
            </label>
          </div>

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all theme-button ${
              loading ? 'opacity-60 cursor-not-allowed' : 'theme-shadow'
            }`}
            whileHover={!loading ? { scale: 1.01 } : {}}
            whileTap={!loading ? { scale: 0.99 } : {}}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn size={16} />
                Sign In
              </>
            )}
          </motion.button>

          {/* Switch to signup */}
          <p className="text-center text-xs theme-text-secondary">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToSignup}
              className="theme-text-accent theme-accent-hover font-semibold transition-colors"
            >
              Create Account
            </button>
          </p>
        </form>
      </div>
    </ModalWrapper>
  );
}
