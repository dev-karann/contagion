'use client'

import React from 'react'
import { Trash2, ShieldCheck, Check, AlertCircle, AlertTriangle } from 'lucide-react'
import { StudentRow } from '../StudentPipelineTable'

export interface DeleteCandidateModalProps {
  isOpen: boolean
  mode: 'single' | 'batch'
  isPermanent?: boolean
  student?: StudentRow
  count?: number
  deleteConfirmationText: string
  setDeleteConfirmationText: (text: string) => void
  isDeleting: boolean
  onClose: () => void
  onConfirm: () => void
}

export const DeleteCandidateModal: React.FC<DeleteCandidateModalProps> = ({
  isOpen,
  mode,
  isPermanent = false,
  student,
  count,
  deleteConfirmationText,
  setDeleteConfirmationText,
  isDeleting,
  onClose,
  onConfirm,
}) => {
  if (!isOpen) return null

  const isEmailMatch =
    (student?.email && deleteConfirmationText.trim().toLowerCase() === student.email.trim().toLowerCase()) ||
    false
  const isDeleteKeywordMatch = deleteConfirmationText.trim().toUpperCase() === 'DELETE'
  const isArchiveKeywordMatch = deleteConfirmationText.trim().toUpperCase() === 'ARCHIVE'

  const canConfirm =
    !isDeleting &&
    (isPermanent
      ? mode === 'single'
        ? isEmailMatch || isDeleteKeywordMatch
        : isDeleteKeywordMatch
      : mode === 'single'
      ? isEmailMatch
      : isArchiveKeywordMatch || isDeleteKeywordMatch)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 font-sans">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-[var(--line-2)] overflow-hidden animate-in zoom-in-95 duration-150">
        <div className="p-6 space-y-4">
          {/* Header Icon & Title */}
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isPermanent ? 'bg-red-600 text-white shadow-sm' : 'bg-red-100 text-red-600'
              }`}
            >
              {isPermanent ? <AlertTriangle className="w-5 h-5" /> : <Trash2 className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-semibold text-[var(--ink)]">
                {isPermanent
                  ? mode === 'single'
                    ? 'Permanently Delete Candidate Record?'
                    : `Permanently Delete ${count} Candidate Records?`
                  : mode === 'single'
                  ? 'Delete & Archive Candidate Record?'
                  : `Delete & Archive ${count} Candidate Records?`}
              </h3>
              <p className="text-xs text-[var(--fg-2)] mt-0.5 leading-relaxed">
                {isPermanent
                  ? 'This action will permanently erase all candidate data, submissions, and history from the database. It CANNOT be undone.'
                  : 'Candidate will be safely soft-deleted from active pipeline lists. Historical data is retained in archives.'}
              </p>
            </div>
          </div>

          {/* Notice Banner */}
          {isPermanent ? (
            <div className="rounded-xl border border-red-200 bg-red-50/80 p-3 space-y-1">
              <div className="text-xs font-semibold text-red-900 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                <span>Permanent Deletion (Irreversible)</span>
              </div>
              <p className="text-[11px] text-red-800 leading-relaxed">
                {mode === 'single'
                  ? 'All assessment answers, video submissions, scores, and activity logs will be permanently erased from PostgreSQL. This candidate cannot be restored.'
                  : `All data for ${count} candidate records will be permanently erased from PostgreSQL. Historical submissions and logs will NOT be retained.`}
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 space-y-1">
              <div className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Important Data Preserved (Soft Delete)</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                All assessment answers, video submissions, scores, and activity logs remain preserved in audit archives. Candidate will be removed from active pipeline listings and blocked from portal login.
              </p>
            </div>
          )}

          {/* Candidate Summary Card for Single Delete */}
          {mode === 'single' && student && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
              <div className="font-semibold text-[var(--ink)] flex items-center justify-between">
                <span>{student.name}</span>
                <span className="text-[10px] text-[var(--dim)] uppercase font-mono">
                  {student.cohortSlug || 'cohort-1'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--dim)]">Registered Email:</span>
                <code className="font-mono text-xs font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200 select-all">
                  {student.email}
                </code>
              </div>
            </div>
          )}

          {/* Candidate Count Summary for Batch Delete */}
          {mode === 'batch' && (
            <div
              className={`p-3 rounded-xl text-xs leading-relaxed ${
                isPermanent
                  ? 'bg-red-50 border border-red-200 text-red-900'
                  : 'bg-amber-50 border border-amber-200 text-amber-900'
              }`}
            >
              {isPermanent ? (
                <>
                  You are about to <strong>permanently destroy {count} candidate records</strong>. All associated data will be purged.
                </>
              ) : (
                <>
                  You are about to archive <strong>{count} candidate records</strong> simultaneously. Records can be accessed in system audit archives.
                </>
              )}
            </div>
          )}

          {/* Confirmation Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--ink)] leading-snug">
              {isPermanent
                ? mode === 'single'
                  ? "To confirm permanent deletion, type candidate's email (or DELETE) below:"
                  : `To confirm permanent deletion of ${count} candidates, type DELETE below:`
                : mode === 'single'
                ? "To avoid accidental deletion, please type the candidate's email to confirm:"
                : `To confirm batch archiving of ${count} candidates, type ARCHIVE below:`}
            </label>
            <input
              type="text"
              value={deleteConfirmationText}
              onChange={(e) => setDeleteConfirmationText(e.target.value)}
              placeholder={
                isPermanent
                  ? 'Type DELETE to confirm'
                  : mode === 'single'
                  ? student?.email
                  : 'Type ARCHIVE to confirm'
              }
              className={`w-full px-3.5 py-2 rounded-xl border bg-white text-xs font-mono text-[var(--ink)] focus:outline-none ${
                isPermanent
                  ? 'border-red-300 focus:border-red-600'
                  : 'border-[var(--line-2)] focus:border-[var(--yellow)]'
              }`}
              autoComplete="off"
            />

            {deleteConfirmationText.length > 0 && (
              <div className="text-[11px] pt-0.5">
                {canConfirm ? (
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    {isPermanent ? 'Confirmation verified. Ready to permanently erase.' : 'Ready to soft-delete.'}
                  </span>
                ) : (
                  <span className="text-amber-700 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    {isPermanent
                      ? mode === 'single'
                        ? 'Type DELETE or exact candidate email to confirm.'
                        : 'Type DELETE to confirm.'
                      : mode === 'single'
                      ? 'Email must match exactly.'
                      : 'Type ARCHIVE to confirm.'}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--line-2)]">
            <button
              type="button"
              disabled={isDeleting}
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-medium text-[var(--fg-2)] hover:text-[var(--ink)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canConfirm}
              onClick={onConfirm}
              className={`px-4 py-2 rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed text-white ${
                isPermanent ? 'bg-red-700 hover:bg-red-800' : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {isDeleting ? (
                <span>Deleting...</span>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>
                    {isPermanent
                      ? mode === 'single'
                        ? 'Permanently Delete'
                        : `Permanently Delete (${count})`
                      : mode === 'single'
                      ? 'Archive Candidate'
                      : `Archive Selected (${count})`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
