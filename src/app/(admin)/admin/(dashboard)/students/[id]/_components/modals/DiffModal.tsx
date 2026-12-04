'use client'

import React from 'react'
import { X, Check } from 'lucide-react'

export interface FieldDiff {
  field: string
  before: string
  after: string
}

interface DiffModalProps {
  isOpen: boolean
  onClose: () => void
  studentName: string
  diffs: FieldDiff[]
  isPending: boolean
  onConfirmSave: () => void
}

export const DiffModal: React.FC<DiffModalProps> = ({
  isOpen,
  onClose,
  studentName,
  diffs,
  isPending,
  onConfirmSave,
}) => {
  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081330]/60 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
    >
      <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xl max-w-2xl w-full p-5 sm:p-6 space-y-4 max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--line-2)]">
          <div>
            <span className="text-3xs font-mono font-bold uppercase tracking-wider text-[var(--dim)]">
              Save Confirmation
            </span>
            <h3 className="text-base font-bold text-[var(--ink)] tracking-tight mt-0.5">
              Review Changes for {studentName}
            </h3>
            <p className="text-xs text-[var(--fg-2)] mt-0.5">
              You are saving <strong>{diffs.length}</strong> modified field{diffs.length > 1 ? 's' : ''}. Please review before saving.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-[var(--ink)] hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Diff Table */}
        <div className="overflow-y-auto flex-1 border border-[var(--line-2)] rounded-xl divide-y divide-[var(--line-2)] text-xs">
          <div className="grid grid-cols-12 bg-slate-50 px-3.5 py-2 font-semibold text-[var(--fg-3)] text-3xs uppercase tracking-wider sticky top-0 z-10">
            <span className="col-span-4">Field Name</span>
            <span className="col-span-4">Before (Original)</span>
            <span className="col-span-4">After (New Value)</span>
          </div>
          {diffs.map((diff, i) => (
            <div key={i} className="grid grid-cols-12 px-3.5 py-2.5 items-center gap-2 hover:bg-slate-50/50">
              <span className="col-span-4 font-semibold text-[var(--ink)] text-xs">
                {diff.field}
              </span>
              <div className="col-span-4">
                <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-3xs max-w-full truncate" title={diff.before}>
                  {diff.before}
                </span>
              </div>
              <div className="col-span-4">
                <span className="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-3xs font-bold max-w-full truncate" title={diff.after}>
                  {diff.after}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--line-2)]">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-medium text-[var(--fg-2)] hover:text-[var(--ink)] transition-colors cursor-pointer"
          >
            Back to Editing
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={onConfirmSave}
            className="px-5 py-2 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-bold text-xs tracking-tight transition-colors shadow-2xs border border-transparent flex items-center gap-2 cursor-pointer"
          >
            {isPending ? (
              <span>Saving Changes...</span>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Confirm &amp; Save ({diffs.length})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
