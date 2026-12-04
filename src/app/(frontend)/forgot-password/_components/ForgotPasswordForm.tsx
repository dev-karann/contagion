'use client'

import React, { useState, useTransition } from 'react'
import Link from 'next/link'
import { ArrowLeft, CheckCircle2, Mail, Sparkles, AlertCircle, ArrowRight } from 'lucide-react'
import { requestPasswordResetAction } from '@/app/(frontend)/_actions/passwordResetActions'
import { validateEmail } from '@/components/ui/form/formValidation'
import {
  pushFormSubmitAttempt,
  pushFormValidationError,
  pushFormSubmitError,
  pushFormSubmissionSuccess,
} from '@/lib/gtmEvents'

export const ForgotPasswordForm: React.FC = () => {
  const [email, setEmail] = useState('')
  const [isPending, startTransition] = useTransition()
  const [submitted, setSubmitted] = useState(false)
  const [resultMessage, setResultMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [devToken, setDevToken] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')

    if (!email || !validateEmail(email)) {
      const err = 'Please enter a valid registered email address.'
      setErrorMessage(err)
      pushFormValidationError({
        formId: 'forgot-password-form',
        formName: 'Forgot Password Request',
        errors: { email: err },
        errorSource: 'client',
      })
      return
    }

    startTransition(async () => {
      pushFormSubmitAttempt('forgot-password-form', 'Forgot Password Request')

      const res = await requestPasswordResetAction(email)
      if (res.success) {
        pushFormSubmissionSuccess({
          formId: 'forgot-password-form',
          formName: 'Forgot Password Request',
          payload: { email },
        })
        setSubmitted(true)
        setResultMessage(res.message)
        if (res.resetToken) {
          setDevToken(res.resetToken)
        }
      } else {
        const errorMsg = res.error || res.message || 'Unable to request password reset.'
        setErrorMessage(errorMsg)
        pushFormSubmitError({
          formId: 'forgot-password-form',
          formName: 'Forgot Password Request',
          errorMessage: errorMsg,
          errorSource: 'server',
        })
      }
    })
  }

  return (
    <div className="card rounded-[28px] border border-[var(--line)] bg-white p-7 sm:p-9 shadow-sm">
      {/* Header Badge */}
      <div className="flex items-center justify-between pb-5 mb-5 border-b border-[var(--line-2)]">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--yellow)] shadow-[0_0_8px_var(--yellow)]" />
          <span className="font-mono text-2xs uppercase tracking-wider text-[var(--ink)] font-bold">
            Password Recovery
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

      {!submitted ? (
        <form id="forgot-password-form" onSubmit={handleSubmit} className="space-y-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)] mb-1.5">
              Forgot your password?
            </h2>
            <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
              Enter the email associated with your candidate or staff account, and we will dispatch a secure reset link.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="forgot-password-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
            >
              Registered Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="forgot-password-email"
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
              <span>Sending Reset Link...</span>
            ) : (
              <>
                <span>Send Password Reset Link</span>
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
      ) : (
        <div className="space-y-5 animate-in fade-in duration-200">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-2">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)] mb-2">
              Check your inbox
            </h2>
            <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
              We have dispatched a password reset link to <strong className="text-[var(--ink)]">{email}</strong>. Please check your inbox and spam folder.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-2 text-xs text-[var(--fg-2)]">
            <p className="font-semibold text-[var(--ink)]">Next Steps:</p>
            <ol className="list-decimal pl-4 space-y-1.5">
              <li>Open the verification email from Studio Incubator.</li>
              <li>Click the secure link inside (valid for 60 minutes).</li>
              <li>Set a new password and log in immediately.</li>
            </ol>
          </div>

          {/* Dev Quick Action Pill */}
          {devToken && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-2">
              <div className="flex items-center gap-1.5 text-amber-800 font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Development Quick Link</span>
              </div>
              <p className="text-[11px] text-amber-700">
                In local testing, you can proceed directly using the generated token:
              </p>
              <Link
                href={`/reset-password?token=${devToken}&email=${encodeURIComponent(email)}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--ink)] text-white text-xs font-medium hover:bg-slate-800 transition-colors"
              >
                <span>Proceed to Reset Password</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5 pt-3">
            <button
              type="button"
              onClick={() => {
                setSubmitted(false)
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
      )}
    </div>
  )
}

export default ForgotPasswordForm
