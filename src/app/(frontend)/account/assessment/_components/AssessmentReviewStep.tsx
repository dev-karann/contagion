import React from 'react'
import Label from '@/components/ui/Label'
import Chip from '@/components/ui/Chip'
import { Question, OPEN_STEPS } from './adaptiveRouting'
import { VideoRecordedData } from './VideoRecorder'

export interface AssessmentReviewStepProps {
  picked: string[] | null
  byKey: Record<string, Question>
  answers: Record<string, any>
  videoData: VideoRecordedData | null
  onJumpToQuestion: (index: number) => void
  onJumpToOpenStep?: (stepIdx: number) => void
}

export const AssessmentReviewStep: React.FC<AssessmentReviewStepProps> = ({
  picked,
  byKey,
  answers,
  videoData,
  onJumpToQuestion,
  onJumpToOpenStep,
}) => {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-2">
          <Label dot dotVariant="yellow">Step 16 of 16 · Final Verification</Label>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight mb-1.5">
          Review your assessment
        </h2>
        <p className="text-sm sm:text-base text-fg-2 leading-relaxed">
          Verify your answers across all sections before submitting. Once submitted, your dossier is locked for faculty review and ₹4,000 is added to your tuition credits.
        </p>
      </div>

      {/* Credit Bonus Callout */}
      <div className="rounded-2xl border border-amber-300 bg-amber-50/80 p-5 flex items-start gap-4">
        <span className="text-2xl flex-none">🎓</span>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-bold text-amber-950 text-sm">
              ₹4,000 Merit Credit Unlocked Upon Submission
            </span>
            <Chip variant="yellow">Gate 3 Passed</Chip>
          </div>
          <p className="text-xs text-amber-900 leading-relaxed">
            Juily Gite or Jitendra Bhavsar will personally review your answers and speaking video, and your admissions portal will update with evaluation feedback within 24 hours.
          </p>
        </div>
      </div>

      {/* Scored Questions List */}
      <div className="flex flex-col gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-fg-3 font-mono">
          Completed Questions &amp; Scenarios:
        </span>

        <div className="divide-y divide-[var(--line-2)] rounded-2xl border border-[var(--line-2)] bg-white overflow-hidden shadow-2xs">
          {picked?.map((key, idx) => {
            const q = byKey[key]
            if (!q) return null
            const val = answers[key]
            const isAnswered =
              q.typ === 'Video'
                ? Boolean(videoData?.url || val)
                : Array.isArray(val)
                ? val.length > 0
                : Boolean(val && String(val).trim())

            return (
              <div
                key={key}
                className="p-4 sm:p-5 flex items-center justify-between gap-4 text-sm hover:bg-canvas-subtle/50 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <span className="font-mono text-xs text-dim pt-0.5 flex-none">
                    #{idx + 4}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <span className="font-semibold text-ink text-sm sm:text-base block">
                        {q.sec}
                      </span>
                      {q.typ === 'Video' && (
                        <span className="font-mono text-[10px] uppercase font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                          Video Recording
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-fg-3 line-clamp-1 break-words">
                      {q.text}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 flex-none">
                  {isAnswered ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      ✓ Answered
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
                      Missing
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onJumpToQuestion(idx)}
                    className="text-xs text-ink underline font-bold hover:text-blue-600 cursor-pointer px-2 py-1"
                  >
                    Edit
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
export default AssessmentReviewStep
