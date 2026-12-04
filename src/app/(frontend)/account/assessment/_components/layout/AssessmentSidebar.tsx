'use client'

import React from 'react'
import Label from '@/components/ui/Label'
import Chip from '@/components/ui/Chip'
import type { AssessmentPhaseId, AssessmentPhaseInfo } from '../types'

export interface AssessmentSidebarProps {
  currentStep: number // 0 to 15
  totalSteps: number // 16
  clockSeconds: number
  saveStatus: 'saved' | 'saving' | 'error'
  candidateName?: string
  currentPhase: AssessmentPhaseId
}

export const PHASES: { id: AssessmentPhaseId; title: string; subtitle: string; startStep: number; endStep: number }[] = [
  {
    id: 'background',
    title: '1. Background & Fit',
    subtitle: 'Steps 1–3 · Profile & commitments',
    startStep: 0,
    endStep: 2,
  },
  {
    id: 'scenarios',
    title: '2. Real-World Scenarios',
    subtitle: 'Steps 4–11 · 8 Judgement cases',
    startStep: 3,
    endStep: 10,
  },
  {
    id: 'tasks',
    title: '3. Tasks & Video',
    subtitle: 'Steps 12–15 · AI critique & speaking',
    startStep: 11,
    endStep: 14,
  },
  {
    id: 'review',
    title: '4. Check & Submit',
    subtitle: 'Step 16 · Unlock ₹4,000 credit',
    startStep: 15,
    endStep: 15,
  },
]

export const AssessmentSidebar: React.FC<AssessmentSidebarProps> = ({
  currentStep,
  totalSteps,
  clockSeconds,
  saveStatus,
  currentPhase,
}) => {
  const clockMinutes = Math.floor(clockSeconds / 60)
  const clockSecsFormatted = ('0' + (clockSeconds % 60)).slice(-2)
  const progressPercent = Math.min(100, Math.round(((currentStep + 1) / totalSteps) * 100))

  return (
    <aside className="w-full flex flex-col gap-5 sticky top-24">
      {/* Primary Card: Progress & Phases */}
      <div className="rounded-[24px] border border-[var(--line-2)] bg-white p-6 shadow-sm flex flex-col gap-5">
        {/* Header & Status Badge */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <Label dot dotVariant="yellow">
            Assessment Progress
          </Label>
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
        </div>

        {/* Big Counter & Progress Bar */}
        <div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-2xl font-bold tracking-tight text-ink">
              Step {currentStep + 1}{' '}
              <span className="text-base font-normal text-dim">of {totalSteps}</span>
            </span>
            <span className="font-mono text-xs font-semibold text-fg-2">
              {progressPercent}%
            </span>
          </div>

          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-ink rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Phase Timeline Rail */}
        <div className="flex flex-col gap-2 pt-2 border-t border-[var(--line-2)]">
          {PHASES.map((ph) => {
            const isDone = currentStep > ph.endStep
            const isCurrent = currentStep >= ph.startStep && currentStep <= ph.endStep
            const isUpcoming = currentStep < ph.startStep

            return (
              <div
                key={ph.id}
                className={`p-3 rounded-xl transition-all duration-150 flex items-start gap-3 select-none ${
                  isCurrent
                    ? 'bg-canvas-subtle border border-ink/20 shadow-2xs'
                    : isDone
                    ? 'opacity-85'
                    : 'opacity-50'
                }`}
              >
                <div className="flex-none pt-0.5">
                  {isDone ? (
                    <span className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center border border-emerald-300">
                      ✓
                    </span>
                  ) : isCurrent ? (
                    <span className="h-5 w-5 rounded-full bg-yellow text-ink text-xs font-bold flex items-center justify-center border border-amber-400">
                      ●
                    </span>
                  ) : (
                    <span className="h-5 w-5 rounded-full bg-slate-100 text-slate-400 text-xs font-bold flex items-center justify-center border border-slate-200">
                      ○
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-xs font-semibold truncate ${
                        isCurrent ? 'text-ink font-bold' : isDone ? 'text-fg-2' : 'text-dim'
                      }`}
                    >
                      {ph.title}
                    </span>
                    {isCurrent && (
                      <span className="font-mono text-[10px] uppercase font-bold text-ink bg-yellow px-1.5 py-0.2 rounded">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-[11.5px] text-fg-3 leading-tight mt-0.5 truncate">
                    {ph.subtitle}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Focus Timer */}
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-canvas border border-[var(--line-2)]">
          <div className="flex items-center gap-2">
            <span className="text-base">⏱</span>
            <div>
              <span className="font-mono text-sm font-bold text-ink block">
                {clockMinutes}:{clockSecsFormatted}
              </span>
              <span className="text-[11px] text-fg-3">Target: 20–25 min</span>
            </div>
          </div>
          <span className="font-mono text-[10.5px] uppercase font-bold tracking-wider text-fg-3 bg-white px-2 py-1 rounded-md border border-[var(--line-2)]">
            Auto-timed
          </span>
        </div>
      </div>

      {/* Credit Bonus Milestone Card */}
      <div className="rounded-[24px] border border-amber-200 bg-amber-50/70 p-5 shadow-2xs flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Chip variant="yellow">₹4,000 Milestone Credit</Chip>
          <span className="font-mono text-xs font-bold text-amber-900">Gate 3 Reward</span>
        </div>
        <p className="text-xs text-amber-950 leading-relaxed mt-1">
          Submitting this assessment unlocks an additional <strong>₹4,000</strong> towards your tuition ledger upon evaluation.
        </p>
      </div>

      {/* Faculty Reassurance Tip */}
      <div className="rounded-[20px] border border-[var(--line-2)] bg-white p-4 shadow-2xs flex items-start gap-3">
        <span className="text-lg">💡</span>
        <div className="text-xs text-fg-2 leading-relaxed">
          <strong className="text-ink block font-semibold mb-0.5">Faculty Tip</strong>
          Juily &amp; JB review how you think and evaluate trade-offs. There are no trick questions.
        </div>
      </div>
    </aside>
  )
}
export default AssessmentSidebar
