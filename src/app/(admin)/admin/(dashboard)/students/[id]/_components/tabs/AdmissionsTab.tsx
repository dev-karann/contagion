'use client'

import React from 'react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

export interface AdmissionsTabProps {
  isEditMode: boolean
  status: string
  setStatus: (val: string) => void
  decisionDate: string
  setDecisionDate: (val: string) => void
  rejectionReason: string
  setRejectionReason: (val: string) => void
  facultyNotes: string
  setFacultyNotes: (val: string) => void
  feedbackToCandidate: string
  setFeedbackToCandidate: (val: string) => void
}

export const AdmissionsTab: React.FC<AdmissionsTabProps> = ({
  isEditMode,
  status,
  setStatus,
  decisionDate,
  setDecisionDate,
  rejectionReason,
  setRejectionReason,
  facultyNotes,
  setFacultyNotes,
  feedbackToCandidate,
  setFeedbackToCandidate,
}) => {
  return (
    <div className="bg-white rounded-xl border border-[var(--line-2)] p-6 shadow-2xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink)] tracking-tight">
            Admissions Status &amp; Review Notes
          </h2>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">
            Record faculty decisions, set announcement dates, and document internal feedback.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Admissions Status
          </label>
          <CustomSelect
            disabled={!isEditMode}
            value={status}
            onChange={(val) => setStatus(val)}
            options={[
              { value: 'pending_verification', label: 'Pending Verification (New Request)', dotColor: 'bg-amber-500' },
              { value: 'draft', label: 'Draft (Incomplete)', dotColor: 'bg-slate-400' },
              { value: 'submitted', label: 'Submitted (Awaiting Review)', dotColor: 'bg-blue-500' },
              { value: 'under_review', label: 'Under Faculty Review', dotColor: 'bg-indigo-500' },
              { value: 'selected', label: 'Selected (Seat Offered)', dotColor: 'bg-emerald-500' },
              { value: 'on_hold', label: 'On Hold (Waitlisted)', dotColor: 'bg-orange-500' },
              { value: 'not_selected', label: 'Not Selected (Feedback Given)', dotColor: 'bg-red-400' },
              { value: 'enrolled', label: 'Enrolled (Deposit Confirmed)', dotColor: 'bg-teal-500' },
              { value: 'alumni', label: 'Alumni (Graduated)', dotColor: 'bg-purple-500' },
            ]}
            sizeVariant="sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Decision Announced Date
          </label>
          <input
            type="date"
            disabled={!isEditMode}
            value={decisionDate}
            onChange={(e) => setDecisionDate(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed"
          />
        </div>

        {status === 'not_selected' && (
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[var(--ink)] mb-1">
              Non-Selection Category
            </label>
            <CustomSelect
              disabled={!isEditMode}
              value={rejectionReason}
              onChange={(val) => setRejectionReason(val)}
              options={[
                { value: 'portfolio_gap', label: 'Portfolio Foundation Gap' },
                { value: 'experience_mismatch', label: 'Experience / Readiness Mismatch' },
                { value: 'cohort_capacity_full', label: 'Cohort 1 Capacity Full (12 seats)' },
                { value: 'scheduling_conflict', label: 'Time Commitment / Scheduling' },
                { value: 'other', label: 'Other' },
              ]}
              sizeVariant="sm"
            />
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--ink)] mb-1">
          Internal Faculty Review Notes (Juily &amp; JB)
        </label>
        <textarea
          rows={3}
          disabled={!isEditMode}
          value={facultyNotes}
          onChange={(e) => setFacultyNotes(e.target.value)}
          placeholder="Private assessment notes on curiosity, portfolio strength, and pod fit."
          className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)] disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed"
        />
      </div>

      {status === 'not_selected' && (
        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Constructive Feedback for Candidate
          </label>
          <textarea
            rows={3}
            disabled={!isEditMode}
            value={feedbackToCandidate}
            onChange={(e) => setFeedbackToCandidate(e.target.value)}
            placeholder="Rendered on candidate portal to provide actionable next steps."
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)] disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed"
          />
        </div>
      )}
    </div>
  )
}
