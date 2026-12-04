'use client'

import React from 'react'

export interface SaveTemplateModalProps {
  isOpen: boolean
  templateName: string
  onTemplateNameChange: (val: string) => void
  onClose: () => void
  onSave: () => void
}

export function SaveTemplateModal({
  isOpen,
  templateName,
  onTemplateNameChange,
  onClose,
  onSave,
}: SaveTemplateModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 border border-[var(--line-2)] shadow-2xl space-y-4">
        <h3 className="text-sm font-bold text-[var(--ink)]">
          Save as Reusable Template
        </h3>
        <p className="text-xs text-[var(--fg-2)]">
          This layout will become immediately available in the template dropdown across all Journey Triggers and broadcasts.
        </p>
        <input
          type="text"
          placeholder="e.g. Important Cohort Announcement"
          value={templateName}
          onChange={(e) => onTemplateNameChange(e.target.value)}
          className="w-full text-xs bg-white border border-[var(--line-2)] rounded-xl px-3 py-2 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
        />
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--fg-2)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[#1b3570] cursor-pointer shadow-2xs"
          >
            Save Template
          </button>
        </div>
      </div>
    </div>
  )
}
