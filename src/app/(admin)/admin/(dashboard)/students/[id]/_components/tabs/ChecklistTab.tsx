'use client'

import React from 'react'

export interface ChecklistTabProps {
  isEditMode: boolean
  checklistHardware: boolean
  setChecklistHardware: (val: boolean) => void
  checklistTools: boolean
  setChecklistTools: (val: boolean) => void
  checklistAttendance: boolean
  setChecklistAttendance: (val: boolean) => void
  checklistIntegrity: boolean
  setChecklistIntegrity: (val: boolean) => void
  checklistDiscoveryBooked: boolean
  setChecklistDiscoveryBooked: (val: boolean) => void
}

export const ChecklistTab: React.FC<ChecklistTabProps> = ({
  isEditMode,
  checklistHardware,
  setChecklistHardware,
  checklistTools,
  setChecklistTools,
  checklistAttendance,
  setChecklistAttendance,
  checklistIntegrity,
  setChecklistIntegrity,
  checklistDiscoveryBooked,
  setChecklistDiscoveryBooked,
}) => {
  return (
    <div className="bg-white rounded-xl border border-[var(--line-2)] p-6 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink)] tracking-tight">
            Pre-flight Checklist
          </h2>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">
            Checklist completed by candidate before studio orientation.
          </p>
        </div>
      </div>

      <div className="space-y-2.5 pt-2">
        {[
          {
            checked: checklistHardware,
            toggle: () => setChecklistHardware(!checklistHardware),
            label: '1. Hardware Confirmed (M1/M2/M3 Mac or RTX Windows with 16GB+ RAM)',
          },
          {
            checked: checklistTools,
            toggle: () => setChecklistTools(!checklistTools),
            label: '2. Tools Pre-Installed (Cursor / VS Code, Figma, GitHub account, n8n)',
          },
          {
            checked: checklistAttendance,
            toggle: () => setChecklistAttendance(!checklistAttendance),
            label: '3. Schedule Committed (Mon–Fri, 9am–5pm offline in Pune for 12 weeks)',
          },
          {
            checked: checklistIntegrity,
            toggle: () => setChecklistIntegrity(!checklistIntegrity),
            label: '4. Studio Code of Conduct & Strict No-Copy Rule Acknowledged',
          },
          {
            checked: checklistDiscoveryBooked,
            toggle: () => setChecklistDiscoveryBooked(!checklistDiscoveryBooked),
            label: '5. Saturday Discovery / Readiness Session Booked (+₹2,000)',
          },
        ].map((item, idx) => (
          <label
            key={idx}
            className={`flex items-center gap-2.5 p-3 rounded-xl border border-[var(--line-2)] bg-slate-50/50 transition-colors select-none ${!isEditMode ? 'cursor-not-allowed opacity-80' : 'cursor-pointer hover:bg-slate-50'}`}
          >
            <input
              type="checkbox"
              disabled={!isEditMode}
              checked={item.checked}
              onChange={item.toggle}
              className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed"
            />
            <span className="text-xs font-medium text-[var(--ink)]">{item.label}</span>
          </label>
        ))}
      </div>
    </div>
  )
}
