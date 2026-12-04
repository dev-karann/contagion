'use client'

import React, { useState } from 'react'
import {
  ClipboardCheck,
  CheckCircle2,
  Clock,
  Video,
  ExternalLink,
  FileText,
  RotateCcw,
  Check,
} from 'lucide-react'
import { StudentDetail, StudentAssessmentSubmission } from '../types'
import { ResetVideoModal } from '../modals/ResetVideoModal'
import { LiveAssessmentProgressView } from './LiveAssessmentProgressView'
import { byKey } from '@/app/(frontend)/account/assessment/_components/adaptiveRouting'

export interface AssessmentTabProps {
  latestAssessment: StudentAssessmentSubmission | null
  student: StudentDetail
}

export const AssessmentTab: React.FC<AssessmentTabProps> = ({
  latestAssessment,
  student,
}) => {
  const [isResetModalOpen, setIsResetModalOpen] = useState(false)
  const [resetSuccessBanner, setResetSuccessBanner] = useState<string | null>(null)
  const [videoReset, setVideoReset] = useState(false)

  const effectiveVideoUrl = videoReset
    ? ''
    : latestAssessment?.videoPublicUrl || student.speakingTaskUrl || ''
  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="bg-white rounded-xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--line-2)]">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink)] tracking-tight flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-[var(--ink)]" />
              <span>Adaptive Assessment &amp; Speaking Video</span>
            </h2>
            <p className="text-xs text-[var(--fg-2)] mt-0.5">
              Review candidate responses, recorded speaking video, and automated scoring breakdown.
            </p>
          </div>
          {latestAssessment ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 self-start sm:self-auto">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Assessment Completed</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 self-start sm:self-auto">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Assessment Pending</span>
            </span>
          )}
        </div>

        {!latestAssessment ? (
          <div className="pt-4">
            <LiveAssessmentProgressView student={student} />
          </div>
        ) : (
          <div className="pt-4 space-y-5">
            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/50">
                <span className="block text-3xs font-mono uppercase text-[var(--dim)] font-semibold">Total Auto Score</span>
                <div className="text-2xl font-bold text-[var(--ink)] mt-1">
                  {latestAssessment.totalAutoScore} <span className="text-xs font-normal text-[var(--dim)]">/ 100</span>
                </div>
                <span className="text-3xs text-emerald-700 font-medium">Scenarios + Spot Problem</span>
              </div>

              <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/50">
                <span className="block text-3xs font-mono uppercase text-[var(--dim)] font-semibold">Adaptive Route</span>
                <div className="text-sm font-bold text-[var(--ink)] mt-1 uppercase">
                  {latestAssessment.routeTrack} Track
                </div>
                <span className="text-3xs text-[var(--fg-2)] capitalize font-mono">
                  {latestAssessment.routeLevel} level {latestAssessment.isSenior ? '· Senior' : ''}
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/50">
                <span className="block text-3xs font-mono uppercase text-[var(--dim)] font-semibold">Time Spent</span>
                <div className="text-2xl font-bold text-[var(--ink)] mt-1">
                  {latestAssessment.minutesSpent || 0} <span className="text-xs font-normal text-[var(--dim)]">mins</span>
                </div>
                <span className="text-3xs text-[var(--fg-2)]">
                  Submitted on {new Date(latestAssessment.submittedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/50">
                <span className="block text-3xs font-mono uppercase text-[var(--dim)] font-semibold">Attempt ID</span>
                <div className="text-xs font-mono font-bold text-[var(--ink)] mt-2 truncate" title={latestAssessment.attemptId}>
                  {latestAssessment.attemptId.slice(0, 16)}...
                </div>
                <span className="text-3xs text-slate-500 font-mono">Recorded in Database</span>
              </div>
            </div>

            {/* Speaking Video Section */}
            <div className="p-4 rounded-xl border border-[var(--line-2)] bg-white space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-[var(--ink)]" />
                  <h3 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
                    Speaking Task Video Submission
                  </h3>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {effectiveVideoUrl && (
                    <a
                      href={effectiveVideoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink)] hover:text-blue-600 underline underline-offset-2 mr-1"
                    >
                      <span>Open Video in New Tab</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsResetModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line-2)] hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] transition-colors cursor-pointer shadow-2xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                    <span>{effectiveVideoUrl ? 'Reset & Allow Re-record' : 'Generate & Send Record Link'}</span>
                  </button>
                </div>
              </div>

              {resetSuccessBanner && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{resetSuccessBanner}</span>
                </div>
              )}

              {effectiveVideoUrl ? (
                <div className="space-y-3">
                  <div className="rounded-xl overflow-hidden bg-black max-w-xl shadow-xs">
                    <video
                      controls
                      className="w-full max-h-[340px]"
                      src={effectiveVideoUrl}
                    />
                  </div>
                  <div className="flex items-center gap-4 text-2xs text-[var(--dim)] font-mono">
                    {latestAssessment.videoSeconds && (
                      <span>Duration: {Math.floor(latestAssessment.videoSeconds / 60)}m {latestAssessment.videoSeconds % 60}s</span>
                    )}
                    {latestAssessment.videoFilesize && (
                      <span>Filesize: {(latestAssessment.videoFilesize / (1024 * 1024)).toFixed(1)} MB</span>
                    )}
                    {latestAssessment.videoMimeType && (
                      <span>Format: {latestAssessment.videoMimeType}</span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-slate-50 text-xs text-[var(--dim)] italic flex items-center justify-between flex-wrap gap-2">
                  <span>No active speaking video file recorded with this attempt.</span>
                  <button
                    type="button"
                    onClick={() => setIsResetModalOpen(true)}
                    className="not-italic text-xs font-semibold text-blue-700 hover:text-blue-900 underline cursor-pointer"
                  >
                    Send invitation link to candidate &rarr;
                  </button>
                </div>
              )}
            </div>

            {/* Question Answers & Scoring Details */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[var(--ink)]" />
                  <h3 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
                    Candidate Responses &amp; Auto-Scoring Breakdown
                  </h3>
                </div>
                <span className="text-2xs font-mono text-[var(--dim)]">
                  {Array.isArray(latestAssessment.answers) ? `${latestAssessment.answers.length} answers recorded` : ''}
                </span>
              </div>

              {Array.isArray(latestAssessment.answers) && latestAssessment.answers.length > 0 ? (
                <div className="space-y-2.5">
                  {(latestAssessment.answers as Array<{ key: string; section?: string; answer: unknown }>).map((item, idx) => {
                    const scoring = latestAssessment.scoringDetails?.[item.key]
                    const qDef = byKey[item.key]
                    const promptText = qDef?.text || item.key.replace(/^g_/, '').replace(/_/g, ' ')
                    const sectionTag = item.section || qDef?.sec || (item.key.startsWith('g_') ? 'Commitment Check' : 'Profile Response')
                    const ansText = Array.isArray(item.answer)
                      ? item.answer.join(', ')
                      : typeof item.answer === 'object' && item.answer !== null
                      ? JSON.stringify(item.answer)
                      : String(item.answer ?? '—')

                    return (
                      <div
                        key={item.key || idx}
                        className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/40 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-slate-200 text-[10.5px] font-mono font-semibold text-slate-800">
                                #{idx + 1}
                              </span>
                              <span className="text-3xs uppercase font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                                {sectionTag}
                              </span>
                              <span className="text-3xs font-mono text-[var(--dim)]">
                                key: <code>{item.key}</code>
                              </span>
                            </div>
                            <h5 className="text-xs font-bold text-[var(--ink)]">
                              {promptText}
                            </h5>
                          </div>

                          {scoring && (
                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`text-2xs font-bold px-2 py-0.5 rounded-md ${
                                  scoring.correct
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    : 'bg-rose-100 text-rose-800 border border-rose-200'
                                }`}
                              >
                                {scoring.scoreAwarded} / {scoring.maxScore} pts
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Student Answer */}
                        <div>
                          <span className="block text-3xs font-mono uppercase text-[var(--dim)]">Candidate Answer:</span>
                          <div className="mt-1 p-2.5 rounded-lg bg-white border border-[var(--line-2)] text-xs text-[var(--ink)] font-sans leading-relaxed">
                            {ansText}
                          </div>
                        </div>

                        {/* Correct Answer Comparison if available */}
                        {scoring && scoring.correctAnswer !== undefined && scoring.correctAnswer !== null && (
                          <div className="pt-1 text-2xs text-[var(--dim)]">
                            <span className="font-semibold text-emerald-800">Expected / Rubric: </span>
                            <span className="font-mono text-slate-700">
                              {typeof scoring.correctAnswer === 'object'
                                ? JSON.stringify(scoring.correctAnswer)
                                : String(scoring.correctAnswer)}
                            </span>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="p-4 rounded-xl border border-dashed border-[var(--line-2)] text-center text-xs text-[var(--dim)]">
                  No serialized question responses found for this attempt.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <ResetVideoModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        studentId={student.id}
        studentName={student.name}
        studentEmail={student.email}
        hasExistingVideo={Boolean(effectiveVideoUrl)}
        onSuccess={(res) => {
          setVideoReset(true)
          setResetSuccessBanner(
            res.message || 'Speaking video has been reset and a fresh re-recording link has been generated.'
          )
        }}
      />
    </div>
  )
}
