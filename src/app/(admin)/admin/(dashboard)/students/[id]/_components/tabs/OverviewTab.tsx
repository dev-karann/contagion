'use client'

import React from 'react'
import {
  Coins,
  ShieldCheck,
  CheckSquare,
  ChevronRight,
  UserCheck,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react'
import {
  StudentDetail,
  StudentAssessmentSubmission,
  StudentJourneyPositionInfo,
  DossierTabKey,
} from '../types'
import { GatesProgress } from '../../../_actions/studentAdminActions'
import { DossierHeader } from '../DossierHeader'
import { CandidateJourneyTimeline } from './CandidateJourneyTimeline'

export interface OverviewTabProps {
  student: StudentDetail
  name: string
  email: string
  phone: string | null
  avatar: string | null
  initials: string
  cohort: string
  assignedPod: string
  status: string
  seatConfirmed: boolean
  isVerified: boolean
  isSuspended: boolean
  scholarshipBand: string | null
  credits: number
  netPayableFee: number
  totalPaid: number
  gates: GatesProgress
  checklistHardware: boolean
  checklistTools: boolean
  checklistAttendance: boolean
  checklistIntegrity: boolean
  checklistDiscoveryBooked: boolean
  background: string
  linkedin: string | null
  speakingTaskStatus: string
  speakingTaskScore: number | ''
  thinkingTaskStatus: string
  thinkingTaskScore: number | ''
  conversationStatus: string
  interviewer: string
  directionPreference: string
  canAccessSyllabus: boolean
  canSubmitTasks: boolean
  canViewPodRoster: boolean
  latestAssessment: StudentAssessmentSubmission | null
  journeyPos: StudentJourneyPositionInfo
  isPending: boolean
  setActiveTab: (tab: DossierTabKey) => void
  onApproveVerification: () => void
  onRevokeVerification: () => void
  onSelectCandidate: () => void
  onRevokeOffer: () => void
  onRevertEnrolment: () => void
  onOpenPasswordModal: () => void
  onOpenResetProgressModal: () => void
  onUnlockAttempt: () => void
  onToggleSuspension: () => void
  onDeleteCandidate: () => void
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  student,
  name,
  email,
  phone,
  avatar,
  initials,
  cohort,
  assignedPod,
  status,
  seatConfirmed,
  isVerified,
  isSuspended,
  scholarshipBand,
  credits,
  netPayableFee,
  totalPaid,
  gates,
  checklistHardware,
  checklistTools,
  checklistAttendance,
  checklistIntegrity,
  checklistDiscoveryBooked,
  background,
  linkedin,
  speakingTaskStatus,
  speakingTaskScore,
  thinkingTaskStatus,
  thinkingTaskScore,
  conversationStatus,
  interviewer,
  directionPreference,
  canAccessSyllabus,
  canSubmitTasks,
  canViewPodRoster,
  latestAssessment,
  journeyPos,
  isPending,
  setActiveTab,
  onApproveVerification,
  onRevokeVerification,
  onSelectCandidate,
  onRevokeOffer,
  onRevertEnrolment,
  onOpenPasswordModal,
  onOpenResetProgressModal,
  onUnlockAttempt,
  onToggleSuspension,
  onDeleteCandidate,
}) => {
  const creditsPercent = Math.min(100, Math.round((credits / 10000) * 100))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT COLUMN: 1. Header + 2. Vitals 2x2 + Candidate Details (col-span-12 lg:col-span-7) */}
      <div className="lg:col-span-7 space-y-4">
        {/* Hero Candidate Profile Card with Quick Actions */}
        <DossierHeader
          name={name}
          email={email}
          phone={phone}
          avatar={avatar}
          initials={initials}
          cohort={cohort}
          assignedPod={assignedPod}
          status={status}
          seatConfirmed={seatConfirmed}
          isVerified={isVerified}
          isSuspended={isSuspended}
          scholarshipBand={scholarshipBand}
          isPending={isPending}
          onApproveVerification={onApproveVerification}
          onRevokeVerification={onRevokeVerification}
          onSelectCandidate={onSelectCandidate}
          onRevokeOffer={onRevokeOffer}
          onRevertEnrolment={onRevertEnrolment}
          onOpenPasswordModal={onOpenPasswordModal}
          onOpenResetProgressModal={onOpenResetProgressModal}
          onUnlockAttempt={onUnlockAttempt}
          onToggleSuspension={onToggleSuspension}
          onDeleteCandidate={onDeleteCandidate}
        />

        {/* 4 Vitals Cards Grid (2x2) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Metric 1: Milestone Credits */}
        <div className="bg-white rounded-xl border border-[var(--line-2)] p-4 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[var(--dim)] mb-1">
            <span>Milestone Credits</span>
            <Coins className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <div className="text-xl font-bold text-[var(--ink)] tracking-tight">
              ₹{credits.toLocaleString('en-IN')}
              <span className="text-xs font-normal text-[var(--dim)] ml-1">/ ₹10,000</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
              <div
                className="bg-[var(--yellow)] h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${creditsPercent}%` }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('credits')}
            className="mt-3 text-[11px] font-medium text-[var(--ink)] hover:underline flex items-center justify-between pt-2 border-t border-[var(--line-2)] cursor-pointer"
          >
            <span>Manage Credits</span>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--dim)]" />
          </button>
        </div>

        {/* Metric 2: Net Payable Tuition */}
        <div className="bg-white rounded-xl border border-[var(--line-2)] p-4 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[var(--dim)] mb-1">
            <span>Net Payable Tuition</span>
            <ShieldCheck className="w-4 h-4 text-blue-500" />
          </div>
          <div>
            <div className="text-xl font-bold text-[var(--ink)] tracking-tight">
              ₹{netPayableFee.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-[var(--fg-2)] mt-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span>Paid:</span>
                <span className={totalPaid >= netPayableFee && netPayableFee > 0 ? 'text-emerald-700 font-bold' : totalPaid > 0 ? 'text-emerald-600 font-semibold' : 'text-amber-600 font-medium'}>
                  ₹{totalPaid.toLocaleString('en-IN')}
                </span>
                {scholarshipBand === 'higher_100' && (
                  <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#BFD3EE] text-[var(--ink)]">
                    Higher Readiness
                  </span>
                )}
              </span>
              <span className={`text-3xs font-semibold px-2 py-0.5 rounded-full ${
                totalPaid >= netPayableFee && netPayableFee > 0
                  ? 'bg-emerald-100 text-emerald-800'
                  : totalPaid > 0
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-slate-100 text-slate-600'
              }`}>
                {totalPaid >= netPayableFee && netPayableFee > 0 ? 'Paid in Full' : totalPaid > 0 ? 'Partial' : 'Unpaid'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('fees')}
            className="mt-3 text-[11px] font-medium text-[var(--ink)] hover:underline flex items-center justify-between pt-2 border-t border-[var(--line-2)] cursor-pointer"
          >
            <span>View Tuition Plan</span>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--dim)]" />
          </button>
        </div>

        {/* Metric 3: Faculty Evaluation */}
        <div className="bg-white rounded-xl border border-[var(--line-2)] p-4 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[var(--dim)] mb-1">
            <span>Faculty Evaluation</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div>
            <div className="text-xl font-bold text-[var(--ink)] tracking-tight capitalize">
              {conversationStatus === 'completed'
                ? 'Completed'
                : conversationStatus === 'scheduled'
                ? 'Scheduled'
                : conversationStatus === 'waived'
                ? 'Waived'
                : 'Pending'}
            </div>
            <div className="text-[11px] text-[var(--fg-2)] mt-1 truncate">
              {interviewer ? `Interviewer: ${interviewer}` : 'Interview not scheduled'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('stages')}
            className="mt-3 text-[11px] font-medium text-[var(--ink)] hover:underline flex items-center justify-between pt-2 border-t border-[var(--line-2)] cursor-pointer"
          >
            <span>Review Evaluation</span>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--dim)]" />
          </button>
        </div>

        {/* Metric 4: Pre-flight Readiness */}
        <div className="bg-white rounded-xl border border-[var(--line-2)] p-4 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[var(--dim)] mb-1">
            <span>Pre-flight Checklist</span>
            <CheckSquare className="w-4 h-4 text-purple-500" />
          </div>
          <div>
            <div className="text-xl font-bold text-[var(--ink)] tracking-tight">
              {[checklistHardware, checklistTools, checklistAttendance, checklistIntegrity].filter(Boolean).length} / 4 Ready
            </div>
            <div className="text-[11px] text-[var(--fg-2)] mt-1">
              {checklistDiscoveryBooked ? 'Discovery call booked' : 'Call pending'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('checklist')}
            className="mt-3 text-[11px] font-medium text-[var(--ink)] hover:underline flex items-center justify-between pt-2 border-t border-[var(--line-2)] cursor-pointer"
          >
            <span>Checklist Details</span>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--dim)]" />
          </button>
        </div>
      </div>

        {/* Profile & Candidate Background Card */}
        <div className="bg-white rounded-xl border border-[var(--line-2)] p-4 sm:p-5 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-2.5">
            <h3 className="text-sm font-bold text-[var(--ink)] tracking-tight">
              Profile &amp; Candidate Background
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="text-xs font-semibold text-[var(--ink)] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Edit Profile</span>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--dim)]" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-slate-100 sm:border-b-0">
              <span className="text-[var(--dim)]">Full Name</span>
              <span className="font-semibold text-[var(--ink)]">{name}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-100 sm:border-b-0">
              <span className="text-[var(--dim)]">Background / Track</span>
              <span className="font-semibold text-[var(--ink)]">{background}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-100 sm:border-b-0">
              <span className="text-[var(--dim)]">Email</span>
              <span className="font-mono text-[11.5px] font-medium text-[var(--ink)]">{email}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-100 sm:border-b-0">
              <span className="text-[var(--dim)]">Direction Preference</span>
              <span className="font-semibold text-[var(--ink)]">{directionPreference || 'Not specified'}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-100 sm:border-b-0">
              <span className="text-[var(--dim)]">Phone Number</span>
              <span className="font-medium text-[var(--ink)]">{phone || '—'}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-100 sm:border-b-0">
              <span className="text-[var(--dim)]">Target Cohort</span>
              <span className="font-semibold text-[var(--ink)] capitalize">{cohort.replace(/-/g, ' ')}</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-[var(--dim)]">Assigned Studio Pod</span>
              <span className="font-semibold text-[var(--ink)] capitalize">Pod {assignedPod}</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-[var(--dim)]">LinkedIn / Portfolio</span>
              {linkedin ? (
                <a
                  href={linkedin.startsWith('http') ? linkedin : `https://${linkedin}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[var(--ink)] hover:underline flex items-center gap-1 truncate max-w-[170px]"
                >
                  <span className="truncate">{linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, '').replace(/\/$/, '')}</span>
                  <ExternalLink className="w-3 h-3 text-[var(--dim)] shrink-0" />
                </a>
              ) : (
                <span className="text-[var(--dim)]">Not linked</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Merged Live Admissions Journey & Telemetry Rail (col-span-12 lg:col-span-5) */}
      <div className="lg:col-span-5 space-y-4">
        <CandidateJourneyTimeline
          student={student}
          latestAssessment={latestAssessment}
          journeyPos={journeyPos}
        />
      </div>
    </div>
  )
}
