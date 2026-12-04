'use client'

import React, { useState, useEffect } from 'react'
import { AlertTriangle, Trash2, X, Loader2 } from 'lucide-react'
import { CohortWithConfirmed } from './CohortManagerClient'

interface CohortDeleteModalProps {
  cohort: CohortWithConfirmed | null
  isOpen: boolean
  onClose: () => void
  onConfirmDelete: (cohortId: number) => Promise<void>
  isPending?: boolean
}

export default function CohortDeleteModal({
  cohort,
  isOpen,
  onClose,
  onConfirmDelete,
  isPending = false,
}: CohortDeleteModalProps) {
  const [typedName, setTypedName] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      setTypedName('')
      setError(null)
    }
  }, [isOpen])

  if (!isOpen || !cohort) return null

  const isConfirmed =
    typedName.trim().toLowerCase() === cohort.name.trim().toLowerCase() ||
    typedName.trim().toLowerCase() === cohort.slug.trim().toLowerCase()

  const handleDelete = async () => {
    if (!isConfirmed) return
    try {
      setError(null)
      await onConfirmDelete(cohort.id)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete cohort')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081330]/40 backdrop-blur-sm font-sans animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xl max-w-md w-full p-6 animate-in zoom-in-95 duration-150 flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          {/* Header Icon & Title */}
          <div className="flex items-start justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="p-1 rounded-lg text-[var(--dim)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h3 className="text-base font-bold text-[var(--ink)] tracking-tight mb-1.5">
            Delete Future Cohort?
          </h3>
          <p className="text-xs text-[var(--fg-2)] leading-relaxed mb-4">
            You are about to permanently delete{' '}
            <strong className="text-[var(--ink)] font-semibold">{cohort.name}</strong>{' '}
            (<span className="font-mono text-3xs text-[var(--fg-3)]">{cohort.slug}</span>).
            This will remove this term schedule, capacity settings, and custom tuition configurations.
          </p>

          {/* Safety Notice */}
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl mb-4 text-xs text-amber-900 leading-normal flex items-start gap-2">
            <Trash2 className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block mb-0.5">Accidental Add Protection</span>
              <span>
                This cohort has <strong>0 enrolled candidates</strong> and can be safely deleted.
                Active cohorts with candidate dossiers cannot be removed.
              </span>
            </div>
          </div>

          {error && (
            <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 mb-3">
              {error}
            </div>
          )}

          {/* Typing confirmation input */}
          <div className="space-y-1.5 mb-5">
            <label className="block text-2xs font-medium text-[var(--ink)]">
              To confirm, type <span className="font-mono text-[var(--ink)] font-bold select-all bg-slate-100 px-1 py-0.5 rounded">{cohort.name}</span> below:
            </label>
            <input
              type="text"
              autoFocus
              value={typedName}
              onChange={(e) => setTypedName(e.target.value)}
              placeholder={cohort.name}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[var(--line-2)] text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--line-2)]">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="px-3.5 py-1.5 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={!isConfirmed || isPending}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-2xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Cohort</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
