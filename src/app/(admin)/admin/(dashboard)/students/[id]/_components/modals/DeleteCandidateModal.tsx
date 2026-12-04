'use client'

import React, { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  Trash2,
  X,
  ShieldCheck,
  Check,
  AlertCircle,
} from 'lucide-react'
import {
  deleteStudentAction,
  permanentlyDeleteStudentAction,
} from '../../../_actions/studentAdminActions'

interface DeleteCandidateModalProps {
  isOpen: boolean
  onClose: () => void
  studentId: number
  studentName: string
  studentEmail: string
  isPermanent?: boolean
  onError: (error: string) => void
}

export const DeleteCandidateModal: React.FC<DeleteCandidateModalProps> = ({
  isOpen,
  onClose,
  studentId,
  studentName,
  studentEmail,
  isPermanent = false,
  onError,
}) => {
  const router = useRouter()
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [, startTransition] = useTransition()

  if (!isOpen) return null

  const targetEmail = (studentEmail || '').trim().toLowerCase()
  const isMatch = isPermanent
    ? deleteConfirmText.trim().toUpperCase() === 'DELETE' || deleteConfirmText.trim().toLowerCase() === targetEmail
    : deleteConfirmText.trim().toLowerCase() === targetEmail

  const handleExecuteDelete = () => {
    if (!isMatch) {
      onError(isPermanent ? "Type 'DELETE' or candidate email to confirm." : 'Confirmation email does not match candidate email.')
      return
    }

    setIsDeleting(true)
    startTransition(async () => {
      const res = isPermanent
        ? await permanentlyDeleteStudentAction(studentId, deleteConfirmText)
        : await deleteStudentAction(studentId, deleteConfirmText)
      setIsDeleting(false)
      if (res.success) {
        onClose()
        router.push('/admin/students')
      } else {
        onError(res.error || 'Failed to delete candidate.')
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150 font-sans">
      <div className="relative w-full max-w-md rounded-2xl bg-white border border-[var(--line-2)] shadow-2xl p-6 space-y-4 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isPermanent ? 'bg-red-600 text-white' : 'bg-red-50 border border-red-200 text-red-600'}`}>
              <Trash2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)]">
                {isPermanent ? 'Permanently Delete Candidate Dossier' : 'Delete Candidate Dossier'}
              </h3>
              <p className="text-[11px] text-[var(--dim)]">
                {isPermanent ? 'Permanent database erasure (cannot be undone)' : 'Safe soft-deletion with audit preservation'}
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

        {/* Notice Banner */}
        {isPermanent ? (
          <div className="rounded-xl border border-red-200 bg-red-50/80 p-3 space-y-1">
            <div className="text-xs font-semibold text-red-900 flex items-center gap-1.5">
              <span>Permanent Deletion (Irreversible)</span>
            </div>
            <p className="text-[11px] text-red-800 leading-relaxed">
              All submitted assessments, video links, scoring rubrics, and activity history will be permanently erased from PostgreSQL. This candidate cannot be recovered.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 space-y-1">
            <div className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>Important Data Preserved (Soft Delete)</span>
            </div>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              All submitted assessments, video links, scoring rubrics, milestone credits, and admissions logs are safely retained in system archives. The candidate will be removed from active pipeline views and blocked from candidate portal access.
            </p>
          </div>
        )}

        {/* Candidate Summary */}
        <div className="rounded-xl border border-[var(--line-2)] bg-slate-50/70 p-3 space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[var(--dim)]">Candidate:</span>
            <span className="font-semibold text-[var(--ink)]">{studentName}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--dim)]">Registered Email:</span>
            <code className="font-mono text-xs font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200 select-all">
              {studentEmail}
            </code>
          </div>
        </div>

        {/* Confirmation Input */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[var(--ink)] leading-snug">
            {isPermanent
              ? "To confirm permanent deletion, please type candidate's email (or DELETE) below:"
              : "To confirm deletion and avoid accidental clicks, please type candidate's email:"}
          </label>
          <input
            type="text"
            value={deleteConfirmText}
            onChange={(e) => setDeleteConfirmText(e.target.value)}
            placeholder={isPermanent ? 'Type DELETE to confirm' : studentEmail}
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
            autoComplete="off"
          />

          {deleteConfirmText.length > 0 && (
            <div className="text-[11px] flex items-center gap-1 pt-0.5">
              {isMatch ? (
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  {isPermanent ? 'Confirmation matches. Ready to permanently purge.' : 'Email matches. Ready to soft-delete.'}
                </span>
              ) : (
                <span className="text-amber-700 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  {isPermanent ? "Type DELETE or exact candidate email." : 'Email must match exactly.'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--line-2)]">
          <button
            type="button"
            onClick={() => {
              setDeleteConfirmText('')
              onClose()
            }}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleExecuteDelete}
            disabled={isDeleting || !isMatch}
            className={`px-4 py-2 rounded-xl font-bold text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-sm flex items-center gap-1.5 text-white ${
              isPermanent ? 'bg-red-700 hover:bg-red-800' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {isDeleting ? (
              <span>Deleting...</span>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isPermanent ? 'Permanently Delete' : 'Archive Candidate'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
