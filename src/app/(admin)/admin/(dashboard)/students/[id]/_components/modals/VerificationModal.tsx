'use client'

import React, { useState, useTransition } from 'react'
import {
  Sparkles,
  X,
  KeyRound,
  Check,
  Copy,
  CheckCircle2,
} from 'lucide-react'
import { approveStudentVerificationAction } from '../../../_actions/studentAdminActions'

interface VerificationModalProps {
  isOpen: boolean
  onClose: () => void
  studentId: number
  studentName: string
  studentEmail: string
  onSuccess: (message: string) => void
  onError: (error: string) => void
}

export const VerificationModal: React.FC<VerificationModalProps> = ({
  isOpen,
  onClose,
  studentId,
  studentName,
  studentEmail,
  onSuccess,
  onError,
}) => {
  const generateVerificationPassword = () => {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz'
    let pass = ''
    for (let i = 0; i < 8; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return pass
  }

  const [verificationPassword, setVerificationPassword] = useState(() => generateVerificationPassword())
  const [sendCredentialsEmail, setSendCredentialsEmail] = useState(true)
  const [copiedPassword, setCopiedPassword] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [isPending, startTransition] = useTransition()

  if (!isOpen) return null

  const handleApprove = () => {
    if (sendCredentialsEmail && (!verificationPassword || verificationPassword.length < 6)) {
      onError('Please provide a password of at least 6 characters.')
      return
    }

    startTransition(async () => {
      const res = await approveStudentVerificationAction(studentId, {
        password: verificationPassword,
        sendCredentialsEmail,
      })
      if (res.success) {
        onSuccess(res.message || 'Verification approved! Candidate granted portal access.')
        onClose()
      } else {
        onError(res.error || 'Failed to approve verification')
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-md rounded-2xl bg-white border border-[var(--line-2)] shadow-2xl p-6 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Sparkles className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)]">
                Approve Candidate Verification
              </h3>
              <p className="text-[11px] text-[var(--dim)]">
                Grant portal access &amp; assign login credentials
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[var(--fg-2)] leading-relaxed">
          Verify <span className="font-semibold text-[var(--ink)]">{studentName}</span>. This will approve their account, unlock the candidate portal, and dispatch their login credentials via email.
        </p>

        {/* Candidate Details Card */}
        <div className="rounded-xl border border-[var(--line-2)] bg-slate-50/70 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--dim)] font-medium">Candidate:</span>
            <span className="font-semibold text-[var(--ink)]">{studentName}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--dim)] font-medium">Registered Email:</span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[11px] text-[var(--ink)]">{studentEmail}</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(studentEmail)
                  setCopiedEmail(true)
                  setTimeout(() => setCopiedEmail(false), 2000)
                }}
                title="Copy Email"
                className="p-1 rounded text-[var(--dim)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Password Configuration */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[var(--ink)] flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[var(--dim)]" />
              Assigned Login Password
            </label>
            <button
              type="button"
              onClick={() => setVerificationPassword(generateVerificationPassword())}
              className="text-[11px] font-semibold text-[var(--ink)] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-amber-500" />
              Regenerate
            </button>
          </div>
          <div className="relative flex items-center">
            <input
              type="text"
              value={verificationPassword}
              onChange={(e) => setVerificationPassword(e.target.value)}
              placeholder="8-character password"
              className="w-full px-3.5 py-2 pr-20 rounded-xl border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(verificationPassword)
                setCopiedPassword(true)
                setTimeout(() => setCopiedPassword(false), 2000)
              }}
              className="absolute right-2 px-2 py-1 rounded-lg text-[11px] font-medium text-[var(--fg-2)] hover:text-[var(--ink)] bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
            >
              {copiedPassword ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <p className="text-[11px] text-[var(--dim)]">
            This password never expires and works permanently for signing in at <span className="font-mono text-[var(--ink)]">/log-in</span>.
          </p>
        </div>

        {/* Checkbox for Email Dispatch */}
        <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-3">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={sendCredentialsEmail}
              onChange={(e) => setSendCredentialsEmail(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:outline-none cursor-pointer"
            />
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-[var(--ink)]">
                Send login credentials email to candidate
              </span>
              <p className="text-[11px] text-[var(--fg-2)] leading-normal">
                Dispatches the branded &ldquo;Account Verification &amp; Access Unlocked&rdquo; email containing login URL, email, and this temporary password.
              </p>
            </div>
          </label>
        </div>

        {/* Footer Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--line-2)]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApprove}
            disabled={isPending || (sendCredentialsEmail && verificationPassword.length < 6)}
            className="px-4 py-2 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-bold text-xs transition-colors disabled:opacity-50 cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            {isPending ? (
              'Processing...'
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{sendCredentialsEmail ? 'Approve & Send Credentials' : 'Approve Verification'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
