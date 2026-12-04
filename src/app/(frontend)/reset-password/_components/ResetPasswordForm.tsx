'use client'

import React, { useState, useTransition, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ArrowRight,
  ShieldCheck,
  Clock,
  Mail,
  UserX,
  Sparkles,
  ArrowLeft,
} from 'lucide-react'
import {
  requestPasswordResetAction,
  executePasswordResetAction,
  validatePasswordResetTokenAction,
  type PasswordResetAccountState,
} from '@/app/(frontend)/_actions/passwordResetActions'
import { validateEmail } from '@/components/ui/form/formValidation'
import {
  pushFormSubmitAttempt,
  pushFormValidationError,
  pushFormSubmitError,
  pushFormSubmissionSuccess,
} from '@/lib/gtmEvents'

interface ResetPasswordFormProps {
  initialToken?: string
  initialEmail?: string
}

export const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({
  initialToken = '',
  initialEmail = '',
}) => {
  const router = useRouter()
  const [token, setToken] = useState(initialToken)
  const [email, setEmail] = useState(initialEmail)

  // Token Validation State (when landing from email link)
  const [isValidatingToken, setIsValidatingToken] = useState(false)
  const [tokenError, setTokenError] = useState<string | null>(null)

  // Email Lookup / Request State (when no token in URL)
  const [accountState, setAccountState] = useState<PasswordResetAccountState | null>(null)
  const [candidateName, setCandidateName] = useState<string>('')
  const [devToken, setDevToken] = useState<string | null>(null)

  // Password Update Form State (when token is valid)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Feedback State
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState('')
  const [success, setSuccess] = useState(false)

  // Validate token on mount if present
  useEffect(() => {
    if (initialToken) {
      setIsValidatingToken(true)
      validatePasswordResetTokenAction(initialToken)
        .then((res) => {
          if (!res.valid) {
            setTokenError(res.error || 'This reset link has expired or is invalid.')
          }
          if (res.email && !email) {
            setEmail(res.email)
          }
        })
        .finally(() => setIsValidatingToken(false))
    }
  }, [initialToken, email])

  // Step 1: Handle Email Submission (Request Link)
  const handleRequestLink = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')

    if (!email || !validateEmail(email)) {
      const err = 'Please enter a valid registered email address.'
      setErrorMessage(err)
      pushFormValidationError({
        formId: 'password-reset-lookup',
        formName: 'Password Reset Lookup',
        errors: { email: err },
        errorSource: 'client',
      })
      return
    }

    startTransition(async () => {
      pushFormSubmitAttempt('password-reset-lookup', 'Password Reset Lookup')

      const res = await requestPasswordResetAction(email)
      setAccountState(res.accountState)
      if (res.candidateName) setCandidateName(res.candidateName)

      if (res.accountState === 'verified') {
        pushFormSubmissionSuccess({
          formId: 'password-reset-lookup',
          formName: 'Password Reset Lookup',
          payload: { email },
        })
        if (res.resetToken) setDevToken(res.resetToken)
      } else if (res.accountState === 'not_found' || res.accountState === 'suspended') {
        setErrorMessage(res.message)
        pushFormSubmitError({
          formId: 'password-reset-lookup',
          formName: 'Password Reset Lookup',
          errorMessage: res.message,
          errorSource: 'server',
        })
      }
    })
  }

  // Step 2: Handle New Password Submission (Execute Reset)
  const handleExecuteReset = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')

    if (!token.trim()) {
      const err = 'Verification token is missing.'
      setErrorMessage(err)
      pushFormValidationError({
        formId: 'password-reset-execution',
        formName: 'Password Reset Execution',
        errors: { token: err },
        errorSource: 'client',
      })
      return
    }

    if (password.length < 6) {
      const err = 'Password must be at least 6 characters long.'
      setErrorMessage(err)
      pushFormValidationError({
        formId: 'password-reset-execution',
        formName: 'Password Reset Execution',
        errors: { password: err },
        errorSource: 'client',
      })
      return
    }

    if (password !== confirmPassword) {
      const err = 'Passwords do not match. Please re-enter.'
      setErrorMessage(err)
      pushFormValidationError({
        formId: 'password-reset-execution',
        formName: 'Password Reset Execution',
        errors: { confirmPassword: err },
        errorSource: 'client',
      })
      return
    }

    startTransition(async () => {
      pushFormSubmitAttempt('password-reset-execution', 'Password Reset Execution')

      const res = await executePasswordResetAction(token, password)
      if (res.success) {
        pushFormSubmissionSuccess({
          formId: 'password-reset-execution',
          formName: 'Password Reset Execution',
        })
        setSuccess(true)
      } else {
        const errorMsg = res.message || res.error || 'Failed to update password.'
        setErrorMessage(errorMsg)
        pushFormSubmitError({
          formId: 'password-reset-execution',
          formName: 'Password Reset Execution',
          errorMessage: errorMsg,
          errorSource: 'server',
        })
      }
    })
  }

  // Password criteria indicators
  const hasMinLength = password.length >= 6
  const passwordsMatch = password.length > 0 && password === confirmPassword

  return (
    <div className="card rounded-[28px] border border-[var(--line)] bg-white p-7 sm:p-9 shadow-sm">
      {/* Header Badge */}
      <div className="flex items-center justify-between pb-5 mb-5 border-b border-[var(--line-2)]">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--yellow)] shadow-[0_0_8px_var(--yellow)]" />
          <span className="font-mono text-2xs uppercase tracking-wider text-[var(--ink)] font-bold">
            Portal Access & Security
          </span>
        </div>
        <Link
          href="/log-in"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--fg-2)] hover:text-blue-link transition-colors font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Log in</span>
        </Link>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* VIEW A: TOKEN VALIDATION IN PROGRESS                          */}
      {/* ------------------------------------------------------------- */}
      {isValidatingToken ? (
        <div className="py-12 text-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-[var(--yellow)] border-t-[var(--ink)] animate-spin mx-auto" />
          <p className="text-xs text-[var(--fg-2)]">Validating security token...</p>
        </div>
      ) : tokenError ? (
        /* ------------------------------------------------------------- */
        /* VIEW B: TOKEN EXPIRED / INVALID                               */
        /* ------------------------------------------------------------- */
        <div className="space-y-5 animate-in fade-in duration-200">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 mb-2">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[var(--ink)] mb-2">
              Reset Link Expired or Invalid
            </h2>
            <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
              {tokenError}
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setToken('')
                setTokenError(null)
                setAccountState(null)
                setEmail('')
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--yellow)] text-[var(--ink)] font-bold text-xs tracking-tight hover:bg-[#fff952] transition-colors cursor-pointer"
            >
              <span>Request a New Reset Link</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : token && !success ? (
        /* ------------------------------------------------------------- */
        /* VIEW C: TOKEN PRESENT & VALID -> SET NEW PASSWORD FORM        */
        /* ------------------------------------------------------------- */
        <form id="reset-password-execution-form" onSubmit={handleExecuteReset} className="space-y-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)] mb-1.5">
              Set your new password
            </h2>
            <p className="text-xs text-[var(--fg-2)] leading-relaxed">
              {email ? (
                <>Resetting credentials for <strong className="text-[var(--ink)]">{email}</strong></>
              ) : (
                'Choose a secure new password for your candidate account.'
              )}
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* New Password */}
          <div className="space-y-1">
            <label
              htmlFor="reset-new-password"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
            >
              New Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="reset-new-password"
                name="newPassword"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters..."
                className="w-full px-4 py-2.5 rounded-xl border border-[var(--line-2)] text-sm text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none transition-colors pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-[var(--dim)] hover:text-[var(--ink)] p-0.5 cursor-pointer"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm New Password */}
          <div className="space-y-1">
            <label
              htmlFor="reset-confirm-password"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
            >
              Confirm New Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="reset-confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password..."
                className="w-full px-4 py-2.5 rounded-xl border border-[var(--line-2)] text-sm text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none transition-colors pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-2.5 text-[var(--dim)] hover:text-[var(--ink)] p-0.5 cursor-pointer"
                title={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Password Validation Hints */}
          <div className="py-2 space-y-1.5 text-2xs text-[var(--fg-3)]">
            <div className="flex items-center gap-1.5">
              <span
                className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold ${
                  hasMinLength
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {hasMinLength ? '✓' : '•'}
              </span>
              <span>Minimum 6 characters</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold ${
                  passwordsMatch
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {passwordsMatch ? '✓' : '•'}
              </span>
              <span>Passwords match</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending || !password || !passwordsMatch}
            className="w-full py-3.5 px-5 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-bold text-sm tracking-tight transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.99] mt-2"
          >
            {isPending ? (
              <span>Saving New Password...</span>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Save New Password & Continue</span>
              </>
            )}
          </button>
        </form>
      ) : success ? (
        /* ------------------------------------------------------------- */
        /* VIEW D: PASSWORD RESET SUCCESSFUL                             */
        /* ------------------------------------------------------------- */
        <div className="space-y-5 animate-in fade-in duration-200">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-2">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)] mb-2">
              Password Reset Successful!
            </h2>
            <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
              Your password has been securely updated. You can now log in with your new credentials.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/log-in"
              className="w-full py-3.5 px-5 rounded-xl bg-[var(--ink)] text-[var(--yellow)] font-bold text-sm tracking-tight hover:bg-[#0c1b3b] transition-colors flex items-center justify-center gap-2"
            >
              <span>Log in to Candidate Portal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : accountState === 'in_review' ? (
        /* ------------------------------------------------------------- */
        /* VIEW E: CANDIDATE ACCOUNT IS UNDER REVIEW (NOT VERIFIED YET)  */
        /* ------------------------------------------------------------- */
        <div className="space-y-5 animate-in fade-in duration-200">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 mb-2">
            <Clock className="w-6 h-6" />
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-mono text-2xs font-bold mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span>Admissions Verification Pending</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)] mb-2">
              Your account is currently in review
            </h2>
            <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
              {candidateName ? `Hello ${candidateName}, ` : ''}we have received your application. Passwords are sent <strong>only after our admissions team verifies your profile</strong>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-2 text-xs text-[var(--fg-2)]">
            <p className="font-semibold text-[var(--ink)]">How verification works:</p>
            <ul className="list-disc pl-4 space-y-1 text-xs">
              <li>Our admissions faculty reviews your background and profile details.</li>
              <li>Approval usually completes within <strong>1 working hour</strong> (Mon–Fri, 9 am–4 pm).</li>
              <li>Once approved, your initial login credentials will be emailed directly to <strong className="text-[var(--ink)]">{email}</strong>.</li>
            </ul>
            <p className="pt-1 text-[11px] text-[var(--dim)]">
              You do not need to reset your password. Please check your inbox and spam folder shortly.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setAccountState(null)
                setEmail('')
              }}
              className="flex-1 py-2.5 px-4 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 transition-colors cursor-pointer text-center"
            >
              Try another email
            </button>
            <Link
              href="/log-in"
              className="flex-1 py-2.5 px-4 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] text-xs font-semibold transition-colors cursor-pointer text-center flex items-center justify-center gap-1"
            >
              <span>Back to Log in</span>
            </Link>
          </div>
        </div>
      ) : accountState === 'verified' ? (
        /* ------------------------------------------------------------- */
        /* VIEW F: VERIFIED ACCOUNT -> LINK SENT                         */
        /* ------------------------------------------------------------- */
        <div className="space-y-5 animate-in fade-in duration-200">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-2">
            <Mail className="w-6 h-6" />
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)] mb-2">
              Check your inbox
            </h2>
            <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
              We have dispatched a password reset link to <strong className="text-[var(--ink)]">{email}</strong>. This secure link is valid for 1 hour.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-2 text-xs text-[var(--fg-2)]">
            <p className="font-semibold text-[var(--ink)]">Next Steps:</p>
            <ol className="list-decimal pl-4 space-y-1">
              <li>Open the verification email from Studio Incubator.</li>
              <li>Click the secure link inside.</li>
              <li>Set a new password to log in.</li>
            </ol>
          </div>

          {/* Dev Quick Action Helper */}
          {devToken && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-2">
              <div className="flex items-center gap-1.5 text-amber-800 font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Development Quick Link</span>
              </div>
              <p className="text-[11px] text-amber-700">
                In local testing, you can proceed directly with the generated token:
              </p>
              <button
                type="button"
                onClick={() => {
                  setToken(devToken)
                  setAccountState(null)
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--ink)] text-white text-xs font-medium hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <span>Proceed to Set New Password</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setAccountState(null)
                setEmail('')
              }}
              className="flex-1 py-2.5 px-4 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 transition-colors cursor-pointer text-center"
            >
              Try another email
            </button>
            <Link
              href="/log-in"
              className="flex-1 py-2.5 px-4 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] text-xs font-semibold transition-colors cursor-pointer text-center flex items-center justify-center gap-1"
            >
              <span>Back to Log in</span>
            </Link>
          </div>
        </div>
      ) : (
        /* ------------------------------------------------------------- */
        /* VIEW G: DEFAULT -> ENTER EMAIL TO RESET                       */
        /* ------------------------------------------------------------- */
        <form id="password-reset-lookup-form" onSubmit={handleRequestLink} className="space-y-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)] mb-1.5">
              Reset your password
            </h2>
            <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
              Enter your registered email address. Password reset is available for verified candidates and staff members.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span>{errorMessage}</span>
                {accountState === 'not_found' && (
                  <p className="pt-1">
                    Haven&apos;t registered yet?{' '}
                    <Link href="/create-account" className="font-bold underline hover:text-red-900">
                      Request access here
                    </Link>
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="reset-lookup-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
            >
              Registered Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="reset-lookup-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl border border-[var(--line-2)] text-sm text-[var(--ink)] placeholder:text-[var(--dim)] placeholder:opacity-80 focus:border-[var(--yellow)] focus:outline-none transition-colors"
              />
              <Mail className="w-4 h-4 text-[var(--dim)] absolute right-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending || !email}
            className="w-full py-3.5 px-5 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-bold text-sm tracking-tight transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.99]"
          >
            {isPending ? (
              <span>Checking account status...</span>
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="pt-4 border-t border-[var(--line-2)] text-center text-xs text-[var(--fg-3)]">
            <span>Remembered your password? </span>
            <Link
              href="/log-in"
              className="font-medium text-[var(--ink)] underline underline-offset-2 hover:text-blue-link transition-colors"
            >
              Log in to your account
            </Link>
          </div>
        </form>
      )}
    </div>
  )
}

export default ResetPasswordForm
