'use client'

import React, { useState, useTransition } from 'react'
import { X } from 'lucide-react'
import { changeStudentPasswordAction } from '../../../_actions/studentAdminActions'

interface PasswordModalProps {
  isOpen: boolean
  onClose: () => void
  studentId: number
  studentName: string
  onSuccess: (message: string) => void
  onError: (error: string) => void
}

export const PasswordModal: React.FC<PasswordModalProps> = ({
  isOpen,
  onClose,
  studentId,
  studentName,
  onSuccess,
  onError,
}) => {
  const [newPassword, setNewPassword] = useState('')
  const [sendPasswordUpdateEmail, setSendPasswordUpdateEmail] = useState(true)
  const [isPending, startTransition] = useTransition()

  if (!isOpen) return null

  const generateRandomPassword = () => {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz'
    let pass = ''
    for (let i = 0; i < 8; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setNewPassword(pass)
  }

  const handleChangePassword = () => {
    if (!newPassword || newPassword.length < 6) {
      onError('Password must be at least 6 characters.')
      return
    }

    startTransition(async () => {
      const res = await changeStudentPasswordAction(studentId, newPassword, sendPasswordUpdateEmail)
      if (res.success) {
        onSuccess(res.message || 'Student password updated successfully.')
        setNewPassword('')
        onClose()
      } else {
        onError(res.error || 'Failed to update password')
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-sm rounded-xl bg-white border border-[var(--line-2)] shadow-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-2.5 border-b border-[var(--line-2)]">
          <h3 className="text-sm font-semibold text-[var(--ink)]">
            Change Student Password
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-[var(--fg-2)]">
          Set a new login password for <span className="font-semibold text-[var(--ink)]">{studentName}</span>.
        </p>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-[var(--ink)]">
              New Password
            </label>
            <button
              type="button"
              onClick={generateRandomPassword}
              className="text-[11px] text-[var(--ink)] hover:underline cursor-pointer"
            >
              Generate
            </button>
          </div>
          <input
            type="text"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 6 characters..."
            className="w-full px-3 py-1.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
          />
        </div>

        <label className="flex items-center gap-2 text-xs text-[var(--fg-2)] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={sendPasswordUpdateEmail}
            onChange={(e) => setSendPasswordUpdateEmail(e.target.checked)}
            className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-0 focus:outline-none"
          />
          <span>Send new password to candidate via email</span>
        </label>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--line-2)]">
          <button
            type="button"
            onClick={() => {
              setNewPassword('')
              onClose()
            }}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-[var(--fg-2)] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleChangePassword}
            disabled={isPending || newPassword.length < 6}
            className="px-4 py-1.5 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-semibold text-xs transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
          >
            {isPending ? 'Updating...' : 'Set Password'}
          </button>
        </div>
      </div>
    </div>
  )
}
