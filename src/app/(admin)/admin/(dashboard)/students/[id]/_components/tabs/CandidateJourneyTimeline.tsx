'use client'

import React from 'react'
import Link from 'next/link'
import {
  UserCheck,
  Compass,
  CheckSquare,
  FileQuestion,
  Video,
  Award,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
} from 'lucide-react'
import { StudentDetail, StudentAssessmentSubmission, StudentJourneyPositionInfo } from '../types'

export interface CandidateJourneyTimelineProps {
  student: StudentDetail
  latestAssessment: StudentAssessmentSubmission | null
  journeyPos?: StudentJourneyPositionInfo
}

const FOUNDATIONAL_CARDS = [
  { id: 'programme', label: 'Programme' },
  { id: 'studio', label: 'Studio & Methodology' },
  { id: 'selection', label: 'Selection' },
  { id: 'fees', label: 'Fees & Scholarships' },
  { id: 'credits', label: 'Milestone Credits' },
]

export const CandidateJourneyTimeline: React.FC<CandidateJourneyTimelineProps> = ({
  student,
  latestAssessment,
  journeyPos,
}) => {
  const cardsRead = Array.isArray(student.cardsExplored) ? student.cardsExplored : []
  const progress = student.assessmentProgress
  const currentStep = progress?.step !== undefined ? Number(progress.step) + 1 : 0
  const totalQuestions = 16
  const isAssessmentCompleted = Boolean(latestAssessment || student.assessmentSubmitted)
  const hasStartedAssessment = Boolean(progress || student.checklistSubmittedAt)
  const videoRecorded = Boolean(
    progress?.videoData?.url ||
    latestAssessment?.videoPublicUrl ||
    student.speakingTaskUrl
  )
  const videoUrl =
    progress?.videoData?.url ||
    latestAssessment?.videoPublicUrl ||
    student.speakingTaskUrl ||
    ''

  const formatDate = (dateVal?: Date | string | null) => {
    if (!dateVal) return null
    try {
      const d = new Date(dateVal)
      return isNaN(d.getTime())
        ? null
        : d.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })
    } catch {
      return null
    }
  }

  return (
    <div className="bg-white rounded-xl border border-[var(--line-2)] p-4 sm:p-5 shadow-2xs space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-3">
        <div>
          <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
            <Compass className="w-4 h-4 text-blue-600" />
            <span>Admissions Journey &amp; Telemetry</span>
          </h3>
          <p className="text-2xs text-[var(--dim)] mt-0.5">
            Real-time pipeline tracking, active stage trigger, and step telemetry.
          </p>
        </div>
        <span className="text-3xs font-mono uppercase font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-[var(--ink)]">
          Live Telemetry
        </span>
      </div>

      {/* Active Stage & Next Trigger Spotlight Banner */}
      {journeyPos && (
        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/70 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-mono text-3xs uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-[var(--ink)] text-white">
              Stage {journeyPos.stageNumber} of 5 &bull; {journeyPos.stageName}
            </span>
            <span className="font-mono text-3xs text-[var(--dim)] font-semibold">
              {journeyPos.substepNumber}
            </span>
          </div>

          <div>
            <h4 className="text-xs font-bold text-[var(--ink)]">
              {journeyPos.title}
            </h4>
            <p className="text-3xs text-[var(--fg-2)] mt-0.5 leading-relaxed">
              {journeyPos.description}
            </p>
          </div>

          {/* Next Expected Trigger Callout */}
          <div className="p-2.5 rounded-lg bg-white border border-[var(--line-2)] shadow-2xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
                </span>
                <span className="text-3xs font-mono uppercase tracking-wider font-bold text-ink">
                  Next Expected Trigger:
                </span>
              </div>

              <Link
                href="/admin/email-templates?tab=sandbox"
                target="_blank"
                className="text-3xs font-semibold text-blue-link hover:underline flex items-center gap-0.5 shrink-0"
              >
                <span>Simulator</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </Link>
            </div>

            <div className="text-xs font-bold text-ink truncate">
              ⚡ {journeyPos.nextTriggerName}
            </div>

            <div className="text-3xs font-mono text-[var(--dim)] pt-0.5 border-t border-slate-100 flex items-center justify-between">
              <span>key: <code className="text-ink font-semibold">{journeyPos.nextTriggerKey}</code></span>
            </div>
          </div>
        </div>
      )}

      {/* Stepper Timeline */}
      <div className="relative space-y-6">
        {/* Continuous Connecting Vertical Spine Line: exactly centered at 12px behind 24px (w-6) node icons */}
        <div className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-slate-200" aria-hidden="true" />

        {/* Step 1: Account Creation & Verification */}
        <div className="relative pl-9 group">
          <div
            className={`absolute left-0 top-0.5 w-6 h-6 rounded-full flex items-center justify-center shadow-2xs z-10 ${
              student.isVerified
                ? 'bg-emerald-500 text-white border-2 border-white'
                : 'bg-amber-50 border-2 border-amber-400 text-amber-600'
            }`}
          >
            {student.isVerified ? (
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            ) : (
              <Clock className="w-3.5 h-3.5 stroke-[2]" />
            )}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[var(--ink)]">
                1. Account Registered {student.isVerified ? '& Verified' : '(Verification Pending)'}
              </span>
              <span
                className={`text-3xs px-2 py-0.5 rounded-md font-semibold border ${
                  student.isVerified
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {student.isVerified ? 'Verified' : 'Pending Verification'}
              </span>
              {formatDate(student.createdAt) && (
                <span className="text-3xs font-mono text-[var(--dim)]">
                  {formatDate(student.createdAt)}
                </span>
              )}
            </div>
            <p className="text-2xs text-[var(--fg-2)]">
              {student.isVerified
                ? `Candidate created account via ${student.email} and completed password verification. Earned ₹2,000 Milestone Credit.`
                : `Candidate created account via ${student.email}. Waiting for admissions desk verification to unlock portal.`}
            </p>
          </div>
        </div>

        {/* Step 2: Foundational Portal Pages Explored */}
        <div className="relative pl-9 group">
          <div
            className={`absolute left-0 top-0.5 w-6 h-6 rounded-full flex items-center justify-center shadow-2xs z-10 ${
              cardsRead.length >= 5
                ? 'bg-emerald-500 text-white border-2 border-white'
                : cardsRead.length > 0
                ? 'bg-amber-500 text-white border-2 border-white'
                : 'bg-white border-2 border-slate-300 text-slate-400'
            }`}
          >
            {cardsRead.length >= 5 ? (
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            ) : cardsRead.length > 0 ? (
              <Clock className="w-3.5 h-3.5 stroke-[2]" />
            ) : (
              <Compass className="w-3.5 h-3.5 stroke-[2]" />
            )}
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[var(--ink)]">
                2. Foundational Exploration ({cardsRead.length} of 5 Cards Read)
              </span>
              <span
                className={`text-3xs px-2 py-0.5 rounded-md font-semibold border ${
                  cardsRead.length >= 5
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {cardsRead.length >= 5 ? 'All Explored' : `${5 - cardsRead.length} Pending`}
              </span>
            </div>
            <p className="text-2xs text-[var(--fg-2)]">
              Candidate browses programme cards in their portal to unlock assessment entry.
            </p>
            {/* Card Read Chips */}
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {FOUNDATIONAL_CARDS.map((card) => {
                const isRead = cardsRead.includes(card.id)
                return (
                  <span
                    key={card.id}
                    className={`text-3xs px-2 py-0.5 rounded-md border font-mono flex items-center gap-1 ${
                      isRead
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-slate-50 text-[var(--dim)] border-slate-200 opacity-60'
                    }`}
                  >
                    <span>{isRead ? '✓' : '○'}</span>
                    <span>{card.label}</span>
                  </span>
                )
              })}
            </div>
          </div>
        </div>

        {/* Step 3: Pre-Flight Checklist */}
        <div className="relative pl-9 group">
          <div
            className={`absolute left-0 top-0.5 w-6 h-6 rounded-full flex items-center justify-center shadow-2xs z-10 ${
              student.checklistSubmittedAt
                ? 'bg-emerald-500 text-white border-2 border-white'
                : 'bg-white border-2 border-slate-300 text-slate-400'
            }`}
          >
            {student.checklistSubmittedAt ? (
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            ) : (
              <CheckSquare className="w-3.5 h-3.5 stroke-[2]" />
            )}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[var(--ink)]">
                3. Pre-Flight Checklist
              </span>
              <span
                className={`text-3xs px-2 py-0.5 rounded-md font-semibold border ${
                  student.checklistSubmittedAt
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-slate-100 text-[var(--dim)] border-slate-200'
                }`}
              >
                {student.checklistSubmittedAt ? 'Completed' : 'Pending'}
              </span>
              {formatDate(student.checklistSubmittedAt) && (
                <span className="text-3xs font-mono text-[var(--dim)]">
                  {formatDate(student.checklistSubmittedAt)}
                </span>
              )}
            </div>
            <p className="text-2xs text-[var(--fg-2)]">
              Verified hardware (Mac/Windows), studio design tools, integrity agreement, and readiness setup.
            </p>
          </div>
        </div>

        {/* Step 4: Adaptive Assessment Progress */}
        <div className="relative pl-9 group">
          <div
            className={`absolute left-0 top-0.5 w-6 h-6 rounded-full flex items-center justify-center shadow-2xs z-10 ${
              isAssessmentCompleted
                ? 'bg-emerald-500 text-white border-2 border-white'
                : hasStartedAssessment
                ? 'bg-blue-600 text-white border-2 border-white animate-pulse'
                : 'bg-white border-2 border-slate-300 text-slate-400'
            }`}
          >
            {isAssessmentCompleted ? (
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            ) : hasStartedAssessment ? (
              <Clock className="w-3.5 h-3.5 stroke-[2]" />
            ) : (
              <FileQuestion className="w-3.5 h-3.5 stroke-[2]" />
            )}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[var(--ink)]">
                4. Adaptive Assessment ({isAssessmentCompleted ? 'Completed' : hasStartedAssessment ? `Step ${currentStep} of ${totalQuestions}` : 'Not Started'})
              </span>
              <span
                className={`text-3xs px-2 py-0.5 rounded-md font-semibold border ${
                  isAssessmentCompleted
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : hasStartedAssessment
                    ? 'bg-blue-50 text-blue-800 border-blue-200 animate-pulse'
                    : 'bg-slate-100 text-[var(--dim)] border-slate-200'
                }`}
              >
                {isAssessmentCompleted
                  ? 'Submitted'
                  : hasStartedAssessment
                  ? `In Progress (${Math.round((currentStep / totalQuestions) * 100)}%)`
                  : 'Pending'}
              </span>
              {progress?.lastSavedAt && (
                <span className="text-3xs font-mono text-[var(--dim)]">
                  Last active: {formatDate(progress.lastSavedAt)}
                </span>
              )}
            </div>
            <p className="text-2xs text-[var(--fg-2)]">
              {isAssessmentCompleted
                ? `Submitted on ${formatDate(latestAssessment?.submittedAt || student.assessmentSubmittedAt)}. Total Auto Score: ${latestAssessment?.totalAutoScore ?? 'Evaluated'} / 100.`
                : hasStartedAssessment
                ? `Candidate has answered ${currentStep} questions so far in adaptive mode (${progress?.route?.track || 'UI/UX'} track, ${progress?.route?.level || 'Standard'} level).`
                : 'Candidate has not opened the assessment engine yet.'}
            </p>
          </div>
        </div>

        {/* Step 5: Speaking Video Recording */}
        <div className="relative pl-9 group">
          <div
            className={`absolute left-0 top-0.5 w-6 h-6 rounded-full flex items-center justify-center shadow-2xs z-10 ${
              videoRecorded
                ? 'bg-emerald-500 text-white border-2 border-white'
                : 'bg-white border-2 border-slate-300 text-slate-400'
            }`}
          >
            {videoRecorded ? (
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            ) : (
              <Video className="w-3.5 h-3.5 stroke-[2]" />
            )}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[var(--ink)]">
                5. 2-Minute Speaking Task Video
              </span>
              <span
                className={`text-3xs px-2 py-0.5 rounded-md font-semibold border ${
                  videoRecorded
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-slate-100 text-[var(--dim)] border-slate-200'
                }`}
              >
                {videoRecorded ? 'Recorded & Uploaded' : 'Pending Recording'}
              </span>
            </div>
            <p className="text-2xs text-[var(--fg-2)]">
              {videoRecorded ? (
                <span className="flex items-center gap-2">
                  <span>Video response recorded ({progress?.videoData?.secs || 120}s).</span>
                  {videoUrl && (
                    <a
                      href={videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline font-semibold inline-flex items-center gap-1 text-2xs"
                    >
                      <span>Preview Video</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </span>
              ) : (
                'Candidate has not recorded their speaking video in the video studio.'
              )}
            </p>
          </div>
        </div>

        {/* Step 6: Admissions Evaluation & Decision */}
        <div className="relative pl-9 group">
          <div
            className={`absolute left-0 top-0.5 w-6 h-6 rounded-full flex items-center justify-center shadow-2xs z-10 ${
              student.status === 'selected'
                ? 'bg-emerald-500 text-white border-2 border-white'
                : student.status === 'not_selected'
                ? 'bg-rose-500 text-white border-2 border-white'
                : student.status === 'on_hold'
                ? 'bg-amber-500 text-white border-2 border-white'
                : student.status === 'enrolled'
                ? 'bg-emerald-600 text-white border-2 border-white'
                : isAssessmentCompleted
                ? 'bg-blue-600 text-white border-2 border-white'
                : 'bg-white border-2 border-slate-300 text-slate-400'
            }`}
          >
            {student.status === 'selected' || student.status === 'enrolled' ? (
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            ) : (
              <Award className="w-3.5 h-3.5 stroke-[2]" />
            )}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[var(--ink)]">
                6. Admissions Decision
              </span>
              <span className="text-3xs px-2 py-0.5 rounded-md font-semibold bg-slate-100 text-[var(--ink)] border border-slate-200 capitalize">
                Status: {student.status.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-2xs text-[var(--fg-2)]">
              {student.status === 'selected' || student.status === 'enrolled'
                ? `Candidate selected for ${student.cohort || 'Cohort 1'}. Seat reservation and tuition payments active.`
                : student.status === 'not_selected'
                ? 'Candidate application declined.'
                : isAssessmentCompleted
                ? 'Admissions team reviewing candidate portfolio, assessment responses, and speaking video.'
                : 'Admissions review will unlock once adaptive assessment and speaking video are submitted.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
