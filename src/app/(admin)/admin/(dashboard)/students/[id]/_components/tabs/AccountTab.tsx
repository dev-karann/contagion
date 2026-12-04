'use client'

import React from 'react'
import {
  KeyRound,
  ShieldCheck,
  AlertCircle,
  Trash2,
} from 'lucide-react'

export interface AccountTabProps {
  email: string
  newPassword: string
  setNewPassword: (val: string) => void
  generateRandomPassword: () => void
  sendPasswordUpdateEmail: boolean
  setSendPasswordUpdateEmail: (val: boolean) => void
  handleChangePassword: () => void
  isPending: boolean
  isVerified: boolean
  promptApproveVerification: () => void
  promptRevokeVerification: () => void
  isSuspended: boolean
  handleToggleSuspension: () => void
  promptDeleteCandidate: () => void
  notify: (type: 'success' | 'error' | 'info', text: string) => void
}

export const AccountTab: React.FC<AccountTabProps> = ({
  email,
  newPassword,
  setNewPassword,
  generateRandomPassword,
  sendPasswordUpdateEmail,
  setSendPasswordUpdateEmail,
  handleChangePassword,
  isPending,
  isVerified,
  promptApproveVerification,
  promptRevokeVerification,
  isSuspended,
  handleToggleSuspension,
  promptDeleteCandidate,
  notify,
}) => {
  return (
    <div className="bg-white rounded-xl border border-[var(--line-2)] p-6 shadow-2xs space-y-6">
      <div>
        <h2 className="text-base font-semibold text-[var(--ink)] tracking-tight">
          Account Credentials &amp; Access
        </h2>
        <p className="text-xs text-[var(--fg-2)] mt-0.5">
          Set candidate login password, verify portal access, unlock suspended accounts, and copy credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Password Reset Box */}
        <div className="p-4 rounded-xl border border-[var(--line-2)] bg-slate-50/50 space-y-3">
          <h3 className="text-xs font-semibold text-[var(--ink)] flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-[var(--dim)]" />
            <span>Set / Reset Password</span>
          </h3>
          <p className="text-xs text-[var(--fg-2)]">
            Enter a new password or generate a secure one. The student logs in at <code className="text-[11px] bg-white px-1.5 py-0.5 rounded border border-[var(--line-2)]">/log-in</code> with their email.
          </p>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--ink)]">
              New Password
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters..."
                className="flex-1 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
              />
              <button
                type="button"
                onClick={generateRandomPassword}
                className="px-2.5 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-medium text-[var(--ink)] transition-colors shrink-0 shadow-2xs cursor-pointer"
              >
                Generate
              </button>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center gap-2 text-xs text-[var(--fg-2)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={sendPasswordUpdateEmail}
                onChange={(e) => setSendPasswordUpdateEmail(e.target.checked)}
                className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-0 focus:outline-none"
              />
              <span>Send updated password to candidate via email</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleChangePassword}
                disabled={isPending || newPassword.length < 6}
                className="px-3.5 py-1.5 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-semibold text-xs transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
              >
                {isPending ? 'Updating...' : 'Save Password'}
              </button>

              {newPassword && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `Studio Incubator Portal Login:\nEmail: ${email}\nPassword: ${newPassword}\nLogin URL: ${window.location.origin}/log-in`
                    )
                    notify('success', 'Credentials copied to clipboard!')
                  }}
                  className="px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-medium text-[var(--fg-2)] transition-colors cursor-pointer"
                >
                  Copy Credentials
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Portal Gating & Account Status */}
        <div className="p-4 rounded-xl border border-[var(--line-2)] bg-slate-50/50 space-y-3">
          <h3 className="text-xs font-semibold text-[var(--ink)] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--dim)]" />
            <span>Portal Gating &amp; Lock State</span>
          </h3>

          {/* Verification Status */}
          <div className="p-3 rounded-lg bg-white border border-[var(--line-2)] flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-medium text-[var(--ink)] block">
                Admin Verification
              </span>
              <span className="text-[11px] text-[var(--dim)]">
                {isVerified
                  ? 'Approved. Candidate can sign in.'
                  : 'Pending. Login blocked.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!isVerified) {
                  promptApproveVerification()
                } else {
                  promptRevokeVerification()
                }
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isVerified
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                  : 'bg-[var(--yellow)] text-[var(--ink)] hover:bg-[#fff952]'
              }`}
            >
              {isVerified ? '✓ Verified' : 'Verify'}
            </button>
          </div>

          {/* Suspension / Force Unlock */}
          <div className="p-3 rounded-lg bg-white border border-[var(--line-2)] flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-medium text-[var(--ink)] block">
                Account Lock State
              </span>
              <span className="text-[11px] text-[var(--dim)]">
                {isSuspended ? 'Account suspended.' : 'Account active.'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleToggleSuspension}
              disabled={isPending}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isSuspended
                  ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                  : 'border border-[var(--line-2)] bg-white hover:bg-slate-50 text-[var(--fg-2)]'
              }`}
            >
              {isSuspended ? 'Unlock' : 'Suspend'}
            </button>
          </div>

          {/* Danger Zone: Permanent Deletion */}
          <div className="pt-4 border-t border-[var(--line-2)]">
            <div className="p-3.5 rounded-xl bg-red-50/70 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-red-900">
                  <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                  <span>Danger Zone · Archive &amp; Soft-Delete Candidate</span>
                </div>
                <p className="text-[11px] text-red-700 mt-0.5 max-w-md leading-relaxed">
                  Archive and soft-delete this applicant dossier. Removes candidate from active pipeline views while safely retaining all submitted assessments, videos, and rubrics in archives.
                </p>
              </div>
              <button
                type="button"
                onClick={promptDeleteCandidate}
                disabled={isPending}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer shrink-0 shadow-2xs flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Candidate</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
