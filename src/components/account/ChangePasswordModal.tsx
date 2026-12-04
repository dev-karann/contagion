'use client'

import React, { useState, useEffect } from 'react'
import {
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  Check,
  CheckCircle2,
  AlertCircle,
  X,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { changeStudentPasswordAction } from '@/app/(frontend)/_actions/studentAuth'
import { validateNewPassword } from '@/lib/passwordUtils'

export interface ChangePasswordModalProps {
  isOpen: boolean
  onClose: () => void
  userEmail?: string
}

export function ChangePasswordModal({ isOpen, onClose, userEmail }: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setErrorMsg(null)
      setIsSuccess(false)
      setShowCurrent(false)
      setShowNew(false)
      setShowConfirm(false)
    }
  }, [isOpen])

  // ESC to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isLoading) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isLoading, onClose])

  if (!isOpen) return null

  // Password criteria checks
  const hasLength = newPassword.length >= 8
  const hasMixedCase = /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword)
  const hasNumberOrSymbol =
    /[0-9]/.test(newPassword) || /[!@#$%^&*(),.?":{}|<>]/.test(newPassword)
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword

  const isFormValid =
    currentPassword.trim().length > 0 &&
    hasLength &&
    hasMixedCase &&
    hasNumberOrSymbol &&
    passwordsMatch

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!currentPassword.trim()) {
      setErrorMsg('Please enter your current temporary password.')
      return
    }

    if (!isFormValid) {
      if (!passwordsMatch) {
        setErrorMsg('New password and confirmation do not match.')
      } else {
        const val = validateNewPassword(newPassword)
        setErrorMsg(val.reason || 'Please ensure your new password meets all security criteria.')
      }
      return
    }

    setIsLoading(true)
    try {
      const res = await changeStudentPasswordAction({
        currentPassword: currentPassword.trim(),
        newPassword: newPassword.trim(),
        confirmPassword: confirmPassword.trim(),
      })

      if (res.success) {
        setIsSuccess(true)
      } else {
        setErrorMsg(res.error || 'Failed to update password. Please check your current password.')
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-midnight/70 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-password-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-[28px] border border-[var(--line-2)] bg-white p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shadow-2xs">
              <KeyRound className="w-5 h-5 text-[var(--ink)]" />
            </div>
            <div>
              <h3
                id="change-password-modal-title"
                className="text-lg sm:text-xl font-extrabold text-[var(--ink)] tracking-tight"
              >
                Change Your Password
              </h3>
              <p className="text-xs sm:text-xs-plus text-[var(--fg-2)] mt-0.5">
                {userEmail ? `Candidate account: ${userEmail}` : 'Secure your candidate portal with a new password'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="w-8 h-8 rounded-full border border-[var(--line-2)] bg-white hover:bg-slate-50 flex items-center justify-center text-[var(--dim)] hover:text-[var(--ink)] transition-colors cursor-pointer shadow-3xs"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Success View */}
        {isSuccess ? (
          <div className="space-y-5 py-4 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 mx-auto flex items-center justify-center text-emerald-600 shadow-2xs animate-scale-up">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-base font-bold text-[var(--ink)]">
                Password Updated Successfully
              </h4>
              <p className="text-xs-plus text-[var(--fg-2)] max-w-sm mx-auto leading-relaxed">
                Your portal password has been updated. You can use your new password the next time you log in to your candidate dashboard.
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 px-5 rounded-full bg-[var(--yellow)] text-[var(--ink)] font-bold text-sm hover:opacity-95 shadow-2xs transition-all cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2 shadow-2xs animate-shake">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span className="leading-snug">{errorMsg}</span>
              </div>
            )}

            {/* Current Password Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="current-password-input"
                className="block text-2xs font-mono font-bold uppercase tracking-wider text-[var(--fg-3)]"
              >
                Current Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="current-password-input"
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current or temporary password"
                  required
                  autoComplete="current-password"
                  className="w-full h-11 px-3.5 pr-10 rounded-xl border border-[var(--line-2)] bg-white text-sm text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--ink)] transition-colors cursor-pointer"
                  tabIndex={-1}
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[var(--dim)] leading-tight">
                Enter the temporary password received in your verification email.
              </p>
            </div>

            {/* New Password Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="new-password-input"
                className="block text-2xs font-mono font-bold uppercase tracking-wider text-[var(--fg-3)]"
              >
                New Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="new-password-input"
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Create a new secure password"
                  required
                  autoComplete="new-password"
                  className="w-full h-11 px-3.5 pr-10 rounded-xl border border-[var(--line-2)] bg-white text-sm text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--ink)] transition-colors cursor-pointer"
                  tabIndex={-1}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="confirm-password-input"
                className="block text-2xs font-mono font-bold uppercase tracking-wider text-[var(--fg-3)]"
              >
                Confirm New Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="confirm-password-input"
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-type new password"
                  required
                  autoComplete="new-password"
                  className="w-full h-11 px-3.5 pr-10 rounded-xl border border-[var(--line-2)] bg-white text-sm text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--ink)] transition-colors cursor-pointer"
                  tabIndex={-1}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Realtime Password Quality Checklist */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-2xs font-mono">
              <div className="flex items-center gap-2">
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                    hasLength
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {hasLength ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : '•'}
                </span>
                <span className={hasLength ? 'text-slate-800 font-semibold' : 'text-slate-500'}>
                  At least 8 characters
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                    hasMixedCase
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {hasMixedCase ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : '•'}
                </span>
                <span className={hasMixedCase ? 'text-slate-800 font-semibold' : 'text-slate-500'}>
                  Uppercase and lowercase letters
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                    hasNumberOrSymbol
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {hasNumberOrSymbol ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : '•'}
                </span>
                <span className={hasNumberOrSymbol ? 'text-slate-800 font-semibold' : 'text-slate-500'}>
                  At least one number or symbol (!@#$%&*)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                    passwordsMatch
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {passwordsMatch ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : '•'}
                </span>
                <span className={passwordsMatch ? 'text-slate-800 font-semibold' : 'text-slate-500'}>
                  Passwords match
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="px-5 py-2.5 rounded-full border border-[var(--line-2)] bg-white text-xs font-bold text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-slate-50 transition-colors cursor-pointer shadow-3xs"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading || !isFormValid}
                className="px-6 py-2.5 rounded-full bg-[var(--yellow)] text-[var(--ink)] font-bold text-xs hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs transition-all cursor-pointer flex items-center gap-2"
              >
                {isLoading ? (
                  <span>Updating password...</span>
                ) : (
                  <>
                    <span>Update Password</span>
                    <svg
                      width="9"
                      height="8"
                      viewBox="0 0 9 8"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        d="M0 3.91211H8.16667M4.66667 7.41211L8.16667 3.91211L4.66667 0.412109"
                        strokeWidth="1.16667"
                        stroke="#132855"
                      />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
