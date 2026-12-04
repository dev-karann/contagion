'use client'

import React, { useState } from 'react'
import { AlertTriangle, Trash2, X, Check, AlertCircle, ShieldCheck } from 'lucide-react'
import { deleteFormConfigAction } from '@/app/(admin)/admin/_actions/leadActions'

export interface DeleteFormModalProps {
  isOpen: boolean
  formName: string
  formSlug: string
  formRoute: string
  submissionsCount: number
  onClose: () => void
  onSuccess: () => void
}

export function DeleteFormModal({
  isOpen,
  formName,
  formSlug,
  formRoute,
  submissionsCount,
  onClose,
  onSuccess,
}: DeleteFormModalProps) {
  const [confirmationText, setConfirmationText] = useState('')
  const [deleteSubmissions, setDeleteSubmissions] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  const isSlugMatch =
    confirmationText.trim().toLowerCase() === formSlug.trim().toLowerCase()
  const isDeleteKeywordMatch =
    confirmationText.trim().toUpperCase() === 'DELETE'
  const canConfirm = !isDeleting && (isSlugMatch || isDeleteKeywordMatch)

  const handleClose = () => {
    setConfirmationText('')
    setError(null)
    onClose()
  }

  const handleConfirm = async () => {
    if (!canConfirm) return
    setIsDeleting(true)
    setError(null)
    try {
      const res = await deleteFormConfigAction(formSlug, { deleteSubmissions })
      if (!res.success) {
        setError(res.error || 'Failed to delete form.')
        setIsDeleting(false)
        return
      }
      setConfirmationText('')
      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete form.')
      setIsDeleting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-form-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-[var(--line-2)] overflow-hidden animate-in zoom-in-95 duration-150">
        <div className="p-6 space-y-4">
          {/* Header Icon & Title */}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="delete-form-modal-title"
                className="text-base font-semibold text-[var(--ink)]"
              >
                Delete &amp; Archive Website Form?
              </h3>
              <p className="text-xs text-[var(--fg-2)] mt-0.5 leading-relaxed">
                Form will be safely removed from website routes. Core system forms will be archived.
              </p>
            </div>
          </div>

          {/* Warning / Preserved Data Notice */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 space-y-1">
            <div className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>Safe Deletion Guard</span>
            </div>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              Custom forms are permanently erased. Core system forms are archived so existing links gracefully fallback.
            </p>
          </div>

          {/* Form Summary Card */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
            <div className="font-semibold text-[var(--ink)] flex items-center justify-between">
              <span>{formName}</span>
              <span className="text-[10px] text-[var(--dim)] uppercase font-mono">
                {formRoute}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--dim)]">Form Slug:</span>
              <code className="font-mono text-xs font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200 select-all">
                {formSlug}
              </code>
            </div>
          </div>

          {/* Optional Checkbox for Deleting Associated Submissions */}
          <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 hover:bg-slate-50/60 cursor-pointer">
            <input
              type="checkbox"
              checked={deleteSubmissions}
              onChange={(e) => setDeleteSubmissions(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-red-600 focus:ring-0 cursor-pointer"
            />
            <div className="space-y-0.5">
              <span className="font-semibold text-[var(--ink)] text-xs block">
                Also purge all associated submissions
              </span>
              <span className="text-[11px] text-[var(--fg-2)] block">
                Removes {submissionsCount} stored {submissionsCount === 1 ? 'lead submission' : 'lead submissions'} from PostgreSQL.
              </span>
            </div>
          </label>

          {/* Wrong-Click Proof Confirmation Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--ink)] leading-snug">
              To avoid accidental deletion, please type the form&apos;s slug to confirm:
            </label>
            <input
              type="text"
              value={confirmationText}
              onChange={(e) => setConfirmationText(e.target.value)}
              placeholder={formSlug}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] focus:border-[var(--yellow)] bg-white text-xs font-mono text-[var(--ink)] focus:outline-none"
              autoComplete="off"
            />

            {confirmationText.length > 0 && (
              <div className="text-[11px] pt-0.5">
                {canConfirm ? (
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Confirmation verified. Ready to delete.
                  </span>
                ) : (
                  <span className="text-amber-700 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    Slug must match exactly (<code className="font-mono font-bold">{formSlug}</code> or <code className="font-mono font-bold">DELETE</code>).
                  </span>
                )}
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--line-2)]">
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleClose}
              className="px-4 py-2 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-medium text-[var(--fg-2)] hover:text-[var(--ink)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canConfirm}
              onClick={handleConfirm}
              className="px-4 py-2 rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed text-white bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? (
                <span>Deleting...</span>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Form</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
