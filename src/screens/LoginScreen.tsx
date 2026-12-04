import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useSolarPro } from '../context/SolarProContext';
import { AuthServiceError } from '../services/authService';
import {
  SOLAR_EASE,
  buttonTap,
  createStaggerContainer,
  errorShakeAnimation,
  fadeUpItem,
} from '../motion/variants';

const loginStagger = createStaggerContainer(0.05, 0.04);

export const LoginScreen: React.FC = () => {
  const { loginWithEmail, loginWithGoogle } = useSolarPro();

  const [email, setEmail] = useState('usman@solarpro.pk');
  const [password, setPassword] = useState('solarpro2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [authMethodLoading, setAuthMethodLoading] = useState<'google' | 'email' | null>(
    null
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const [shakeTrigger, setShakeTrigger] = useState(0);

  const isBusy = authMethodLoading !== null;

  const triggerErrorFeedback = (
    message: string,
    fields: { email?: string; password?: string } = {}
  ) => {
    setFormError(message);
    setFieldErrors(fields);
    setShakeTrigger((prev) => prev + 1);
  };

  const handleGoogleSignIn = async () => {
    if (isBusy) return;
    setFormError(null);
    setFieldErrors({});
    setAuthMethodLoading('google');
    try {
      await loginWithGoogle(rememberMe);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Google sign-in failed. Please try again.';
      triggerErrorFeedback(msg);
    } finally {
      setAuthMethodLoading(null);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;

    setFormError(null);
    const nextFieldErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextFieldErrors.email = 'Enter a valid email address';
    }
    if (!password || password.length < 6) {
      nextFieldErrors.password = 'Password must be at least 6 characters';
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      triggerErrorFeedback(
        'Please fix the highlighted fields before signing in.',
        nextFieldErrors
      );
      return;
    }

    setFieldErrors({});
    setAuthMethodLoading('email');
    try {
      await loginWithEmail(trimmedEmail, password, rememberMe);
    } catch (err) {
      if (err instanceof AuthServiceError) {
        triggerErrorFeedback(err.message, {
          email: err.code === 'ACCOUNT_DISABLED' ? err.message : undefined,
          password: err.code === 'INVALID_CREDENTIALS' ? 'Invalid credentials' : undefined,
        });
      } else {
        triggerErrorFeedback('Unable to sign in right now. Please try again.');
      }
    } finally {
      setAuthMethodLoading(null);
    }
  };

  return (
    <div className="min-h-screen aurora-header flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
      {/* Subtle architectural solar grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #0F172A 1px, transparent 1px), linear-gradient(to bottom, #0F172A 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <motion.div
        variants={loginStagger}
        initial="hidden"
        animate="show"
        className="w-full max-w-[440px] relative z-10"
      >
        {/* Brand Header */}
        <motion.div
          variants={fadeUpItem}
          className="flex flex-col items-center text-center mb-6"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#0B5FFF] flex items-center justify-center text-white shadow-lg shadow-[#0B5FFF]/25 mb-3.5">
            <Sun className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Solar Pro</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Solar Business Management, Load Sizing & Quotations
          </p>
        </motion.div>

        {/* Main Soft-Modern + Glass Login Card */}
        <motion.div
          variants={fadeUpItem}
          className="bg-white/90 backdrop-blur-xl border border-[#E2E8F0] rounded-2xl shadow-[0_12px_40px_rgba(15,23,42,0.08)] p-6 sm:p-8"
        >
          <div className="mb-5">
            <h2 className="text-lg font-bold text-[#0F172A]">Sign in to your account</h2>
            <p className="text-xs text-[#64748B] mt-1">
              Access client CRM, load calculations, and quotation tracking
            </p>
          </div>

          {/* Error Banner */}
          <AnimatePresence mode="wait">
            {formError && (
              <motion.div
                key={`err-${shakeTrigger}`}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0, ...errorShakeAnimation }}
                exit={{ opacity: 0, y: -4 }}
                role="alert"
                className="mb-4 rounded-xl border border-[#EF4444]/30 bg-[#FEE2E2]/70 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-[#991B1B]"
              >
                <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                <span className="leading-relaxed font-medium">{formError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Continue with Google */}
          <motion.button
            type="button"
            whileTap={isBusy ? undefined : buttonTap}
            disabled={isBusy}
            onClick={handleGoogleSignIn}
            className="w-full h-12 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] text-sm font-semibold text-[#0F172A] flex items-center justify-center gap-3 shadow-xs transition-colors cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed"
          >
            {authMethodLoading === 'google' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#0B5FFF]" />
                <span>Connecting Google Workspace...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </>
            )}
          </motion.button>

          <div className="relative my-5 flex items-center">
            <div className="flex-grow border-t border-[#E2E8F0]" />
            <span className="mx-3 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              Or sign in with email
            </span>
            <div className="flex-grow border-t border-[#E2E8F0]" />
          </div>

          {/* Email + Password Form */}
          <form onSubmit={handleEmailSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  disabled={isBusy}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                  }}
                  placeholder="engineer@company.pk"
                  className={`w-full h-11 pl-10 pr-3.5 rounded-xl bg-white border text-sm text-[#0F172A] transition-colors focus:outline-none focus:ring-2 ${
                    fieldErrors.email
                      ? 'border-[#EF4444] focus:ring-[#EF4444]/30'
                      : 'border-[#E2E8F0] focus:ring-[#0B5FFF] focus:border-[#0B5FFF]'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#0F172A]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('usman@solarpro.pk');
                    setPassword('solarpro2026');
                    setFormError(null);
                    setFieldErrors({});
                  }}
                  className="text-xs font-medium text-[#0B5FFF] hover:text-[#0842C0] cursor-pointer"
                >
                  Fill demo credentials
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  disabled={isBusy}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((p) => ({ ...p, password: undefined }));
                    }
                  }}
                  placeholder="Minimum 6 characters"
                  className={`w-full h-11 pl-10 pr-11 rounded-xl bg-white border text-sm text-[#0F172A] transition-colors focus:outline-none focus:ring-2 ${
                    fieldErrors.password
                      ? 'border-[#EF4444] focus:ring-[#EF4444]/30'
                      : 'border-[#E2E8F0] focus:ring-[#0B5FFF] focus:border-[#0B5FFF]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={showPassword ? 'hide' : 'show'}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.12, ease: SOLAR_EASE }}
                      className="block"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#64748B] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#0B5FFF]"
                />
                <span>Keep me signed in</span>
              </label>
              <span className="text-[11px] text-[#94A3B8]">Demo Auth Mode</span>
            </div>

            <motion.button
              type="submit"
              whileTap={isBusy ? undefined : buttonTap}
              disabled={isBusy}
              className="w-full h-12 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm shadow-[#0B5FFF]/25 transition-colors cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {authMethodLoading === 'email' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>

          {/* Trust & Auth Architecture Footer */}
          <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>Snapshot-safe quotations</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#0B5FFF]" />
              <span>Ready for Firebase / Supabase</span>
            </span>
          </div>
        </motion.div>

        <motion.p
          variants={fadeUpItem}
          className="text-center text-[11px] text-[#64748B] mt-4"
        >
          Tip: Use any valid email & 6+ character password (or test error handling with{' '}
          <code className="px-1.5 py-0.5 rounded bg-white border border-[#E2E8F0] font-mono text-[#0F172A]">
            wrongpass
          </code>
          ).
        </motion.p>
      </motion.div>
    </div>
  );
};
