'use client'

import React from 'react'
import { AlertCircle } from 'lucide-react'

export interface CancelConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirmDiscard: () => void
}

export const CancelConfirmModal: React.FC<CancelConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirmDiscard,
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-2xl border border-[var(--line-2)] bg-white p-5 shadow-2xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-amber-100 text-amber-700 shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-ink">Discard unsaved changes?</h4>
            <p className="text-xs text-fg-3 mt-0.5 leading-relaxed">
              You have unsaved edits in this article. Closing now will discard any changes made since your last save.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--line-2)]">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-fg-2 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Keep Editing
          </button>
          <button
            type="button"
            onClick={onConfirmDiscard}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors cursor-pointer shadow-2xs"
          >
            Discard &amp; Close
          </button>
        </div>
      </div>
    </div>
  )
}
