'use client'

import React, { useState, useTransition } from 'react'
import {
  RotateCcw,
  X,
  Check,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  Layers,
  BookOpen,
  FileCheck2,
  Award,
} from 'lucide-react'
import {
  resetCandidateJourneyProgressAction,
  JourneyResetStage,
} from '../../../_actions/studentAdminActions'

interface ResetProgressModalProps {
  isOpen: boolean
  onClose: () => void
  studentId: number
  studentName: string
  currentStage: number
  currentCardsCount: number
  onSuccess: (updatedStudent: any) => void
}

interface StagePresetOption {
  stage: JourneyResetStage
  badge: string
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  badgeColor: string
}

const PRESETS: StagePresetOption[] = [
  {
    stage: 'stage_1_fresh',
    badge: 'Stage 1 · Fresh',
    title: 'Fresh Signup (Unverified · 0%)',
    description: 'Status: registered, isVerified: false, 0 cards read, ₹2,000 credits, any assessment drafts cleared.',
    icon: RotateCcw,
    badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  {
    stage: 'stage_2_cards_0',
    badge: 'Stage 2 · Step 2.1',
    title: 'Verified · 0 / 5 Cards Read',
    description: 'Account verified, unlocked portal access. Ready to read foundational cards. Assessment locked.',
    icon: BookOpen,
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  {
    stage: 'stage_2_cards_3',
    badge: 'Stage 2 · Step 2.2',
    title: 'Verified · 3 / 5 Cards Read',
    description: '3 of 5 foundational cards marked read (Programme, Studio, Selection). 2 cards remaining.',
    icon: Layers,
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-300',
  },
  {
    stage: 'stage_3_cards_5',
    badge: 'Stage 3 · Ready',
    title: '5 / 5 Cards Read (Assessment Unlocked)',
    description: 'All 5 foundational cards completed. Ready to start 20–25m adaptive assessment.',
    icon: Sparkles,
    badgeColor: 'bg-yellow/40 text-[var(--ink)] border-yellow',
  },
  {
    stage: 'stage_4_submitted',
    badge: 'Stage 4 · Review',
    title: 'Assessment Submitted (Faculty Review)',
    description: 'Adaptive assessment submitted. Status: under_review, ₹6,000 credits earned.',
    icon: FileCheck2,
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-300',
  },
  {
    stage: 'stage_5_selected',
    badge: 'Stage 5 · Offer',
    title: 'Selected / Offer Extended',
    description: 'Formal seat offer extended. Status: selected, decision date recorded.',
    icon: Award,
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
]

export const ResetProgressModal: React.FC<ResetProgressModalProps> = ({
  isOpen,
  onClose,
  studentId,
  studentName,
  currentStage,
  currentCardsCount,
  onSuccess,
}) => {
  const [selectedStage, setSelectedStage] = useState<JourneyResetStage>('stage_2_cards_0')
  const [customCards, setCustomCards] = useState<number>(0)
  const [isPending, startTransition] = useTransition()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  if (!isOpen) return null

  const handleApplyReset = (targetStage: JourneyResetStage) => {
    setErrorMsg(null)
    startTransition(async () => {
      const res = await resetCandidateJourneyProgressAction(
        studentId,
        targetStage,
        targetStage === 'stage_2_cards_0' ? customCards : undefined
      )
      if (res.success && res.student) {
        onSuccess(res.student)
        onClose()
      } else {
        setErrorMsg(res.error || 'Failed to update candidate journey progress.')
      }
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
    >
      <div className="relative w-full max-w-xl rounded-2xl bg-white border border-[var(--line-2)] shadow-2xl p-6 space-y-4 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <RotateCcw className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)]">
                Reset Candidate Journey Progress
              </h3>
              <p className="text-[11px] text-[var(--dim)]">
                Fast-forward or reset {studentName}&apos;s stage and card counts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current State Info Banner */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 flex items-center justify-between text-xs">
          <div>
            <span className="text-[var(--dim)]">Current Stage: </span>
            <span className="font-semibold text-[var(--ink)]">
              Stage {currentStage}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[var(--dim)]">Cards Read: </span>
            <span className="font-mono font-bold text-[var(--ink)] px-2 py-0.5 rounded bg-white border border-slate-200 text-3xs">
              {currentCardsCount} / 5
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Presets List */}
        <div className="overflow-y-auto flex-1 space-y-2 pr-1">
          <p className="text-[11px] font-semibold text-[var(--fg-3)] uppercase tracking-wider">
            Select Target Stage Preset:
          </p>

          <div className="space-y-2">
            {PRESETS.map((preset) => {
              const Icon = preset.icon
              const isSelected = selectedStage === preset.stage
              return (
                <div
                  key={preset.stage}
                  onClick={() => setSelectedStage(preset.stage)}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'border-[var(--ink)] bg-slate-50/80 shadow-xs ring-1 ring-[var(--ink)]'
                      : 'border-[var(--line-2)] hover:border-slate-300 hover:bg-slate-50/40 bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${preset.badgeColor} border`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-[var(--ink)]">
                          {preset.title}
                        </span>
                        <span
                          className={`text-3xs font-mono font-semibold px-1.5 py-0.2 rounded border ${preset.badgeColor}`}
                        >
                          {preset.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--fg-2)] mt-0.5 leading-relaxed">
                        {preset.description}
                      </p>

                      {/* Custom Cards Selector inside Stage 2 */}
                      {preset.stage === 'stage_2_cards_0' && isSelected && (
                        <div
                          className="mt-2 pt-2 border-t border-slate-200/80 flex items-center gap-2 text-xs"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="text-[11px] font-medium text-[var(--fg-3)]">
                            Custom cards read count:
                          </span>
                          <div className="flex items-center gap-1">
                            {[0, 1, 2, 3, 4, 5].map((cnt) => (
                              <button
                                key={cnt}
                                type="button"
                                onClick={() => setCustomCards(cnt)}
                                className={`w-6 h-6 rounded-md text-xs font-mono font-bold transition-colors cursor-pointer ${
                                  customCards === cnt
                                    ? 'bg-[var(--ink)] text-[var(--yellow)] shadow-xs'
                                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                {cnt}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 pt-0.5">
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        isSelected
                          ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--yellow)]'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-[var(--line-2)]">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() => handleApplyReset(selectedStage)}
            className="px-5 py-2 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-bold text-xs transition-colors disabled:opacity-50 cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            {isPending ? (
              <span>Applying Stage Reset...</span>
            ) : (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Apply Progress Reset</span>
                <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
