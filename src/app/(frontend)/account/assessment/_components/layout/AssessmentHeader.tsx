'use client'

import React from 'react'
import type { AssessmentPhaseId } from '../types'

export interface AssessmentHeaderProps {
  currentStep: number
  totalSteps: number
  clockSeconds: number
  saveStatus: 'saved' | 'saving' | 'error'
  currentPhaseTitle: string
}

export const AssessmentHeader: React.FC<AssessmentHeaderProps> = ({
  currentStep,
  totalSteps,
  clockSeconds,
  saveStatus,
  currentPhaseTitle,
}) => {
  const clockMinutes = Math.floor(clockSeconds / 60)
  const clockSecsFormatted = ('0' + (clockSeconds % 60)).slice(-2)
  const progressPercent = Math.min(100, Math.round(((currentStep + 1) / totalSteps) * 100))

  return (
    <div className="w-full flex flex-col gap-3 mb-6">
      {/* Top Meta Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="font-mono text-2xs uppercase tracking-widest text-fg-2">
            Application assessment
          </span>
          <span className="text-dim">·</span>
          <span className="font-mono text-xs font-semibold text-ink bg-canvas-subtle border border-[var(--line-2)] rounded-full px-2.5 py-0.5">
            Step {currentStep + 1} of {totalSteps}
          </span>
          <span className="hidden sm:inline-block text-xs font-medium text-fg-3">
            ({currentPhaseTitle})
          </span>
        </div>

        <div className="flex items-center gap-2">
          {saveStatus === 'saving' && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fg-3 bg-canvas-subtle border border-[var(--line-2)] rounded-full px-2.5 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-yellow animate-pulse" />
              Saving...
            </span>
          )}
          {saveStatus === 'saved' && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#15803d] bg-[#f0fdf4] border border-[#bbf7d0] rounded-full px-2.5 py-0.5 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
              Saved to cloud
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#c2410c] bg-[#fff7ed] border border-[#fed7aa] rounded-full px-2.5 py-0.5 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f97316]" />
              Saved locally
            </span>
          )}
          <span className="font-mono text-xs text-ink bg-white border border-[var(--line-2)] rounded-full px-3 py-1 font-semibold shadow-2xs">
            ⏱ {clockMinutes}:{clockSecsFormatted}
          </span>
        </div>
      </div>

      {/* Progress Line */}
      <div className="h-2 w-full rounded-full bg-slate-200/70 overflow-hidden">
        <div
          className="h-full bg-ink transition-all duration-300 ease-out rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  )
}
export default AssessmentHeader
