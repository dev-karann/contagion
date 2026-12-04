'use client'

import React from 'react'

export interface AccessTabProps {
  isEditMode: boolean
  canAccessSyllabus: boolean
  setCanAccessSyllabus: (val: boolean) => void
  canSubmitTasks: boolean
  setCanSubmitTasks: (val: boolean) => void
  canViewPodRoster: boolean
  setCanViewPodRoster: (val: boolean) => void
  customNotice: string
  setCustomNotice: (val: string) => void
}

export const AccessTab: React.FC<AccessTabProps> = ({
  isEditMode,
  canAccessSyllabus,
  setCanAccessSyllabus,
  canSubmitTasks,
  setCanSubmitTasks,
  canViewPodRoster,
  setCanViewPodRoster,
  customNotice,
  setCustomNotice,
}) => {
  return (
    <div className="bg-white rounded-xl border border-[var(--line-2)] p-6 shadow-2xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink)] tracking-tight">
            Portal Access &amp; Gating
          </h2>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">
            Configure feature gates, task submission unlocks, and custom announcements.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <label className={`flex items-center gap-2.5 p-3 rounded-xl border border-[var(--line-2)] bg-slate-50/50 transition-colors select-none ${!isEditMode ? 'cursor-not-allowed opacity-80' : 'cursor-pointer hover:bg-slate-50'}`}>
          <input
            type="checkbox"
            disabled={!isEditMode}
            checked={canAccessSyllabus}
            onChange={(e) => setCanAccessSyllabus(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed"
          />
          <span className="text-xs font-medium text-[var(--ink)]">
            Unlock Full 33 Modules &amp; Deliverables (otherwise preview mode)
          </span>
        </label>

        <label className={`flex items-center gap-2.5 p-3 rounded-xl border border-[var(--line-2)] bg-slate-50/50 transition-colors select-none ${!isEditMode ? 'cursor-not-allowed opacity-80' : 'cursor-pointer hover:bg-slate-50'}`}>
          <input
            type="checkbox"
            disabled={!isEditMode}
            checked={canSubmitTasks}
            onChange={(e) => setCanSubmitTasks(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed"
          />
          <span className="text-xs font-medium text-[var(--ink)]">
            Allow Assessment Task Submissions
          </span>
        </label>

        <label className={`flex items-center gap-2.5 p-3 rounded-xl border border-[var(--line-2)] bg-slate-50/50 transition-colors select-none ${!isEditMode ? 'cursor-not-allowed opacity-80' : 'cursor-pointer hover:bg-slate-50'}`}>
          <input
            type="checkbox"
            disabled={!isEditMode}
            checked={canViewPodRoster}
            onChange={(e) => setCanViewPodRoster(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed"
          />
          <span className="text-xs font-medium text-[var(--ink)]">
            Unlock Studio Pod Roster &amp; Cohort Members
          </span>
        </label>
      </div>

      <div className="pt-3 border-t border-[var(--line-2)]">
        <label className="block text-xs font-medium text-[var(--ink)] mb-1">
          Custom Candidate Announcement Banner
        </label>
        <input
          type="text"
          disabled={!isEditMode}
          value={customNotice}
          onChange={(e) => setCustomNotice(e.target.value)}
          placeholder="e.g. Your speaking interview is scheduled for Saturday 11:00 AM."
          className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)] disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed"
        />
      </div>
    </div>
  )
}
