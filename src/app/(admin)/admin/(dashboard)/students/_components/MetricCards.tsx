import React from 'react'
import { Users, Clock, CheckCircle2, Award } from 'lucide-react'

export interface MetricData {
  totalApplicants: number
  pendingVerification: number
  selectedOrEnrolled: number
  totalCreditsAwarded: number
}

export const MetricCards: React.FC<{ metrics: MetricData }> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* 1. Total Applicants */}
      <div className="bg-white border border-[var(--line-2)] rounded-xl p-4 shadow-2xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-[var(--fg-3)] font-medium">Total Applicants</span>
          <Users className="w-3.5 h-3.5 text-[var(--dim)]" />
        </div>
        <div>
          <div className="text-2xl font-semibold text-[var(--ink)] tracking-tight">
            {metrics.totalApplicants}
          </div>
          <div className="mt-2 text-xs text-emerald-700 font-medium flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Cohort 1 candidates</span>
          </div>
        </div>
      </div>

      {/* 2. Pending Verification */}
      <div className="bg-white border border-[var(--line-2)] rounded-xl p-4 shadow-2xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-[var(--fg-3)] font-medium">Pending Review</span>
          <Clock className="w-3.5 h-3.5 text-[var(--dim)]" />
        </div>
        <div>
          <div className="text-2xl font-semibold text-[var(--ink)] tracking-tight">
            {metrics.pendingVerification}
          </div>
          <div className="mt-2 text-xs font-medium">
            {metrics.pendingVerification > 0 ? (
              <span className="text-amber-700 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>Awaiting credential approval</span>
              </span>
            ) : (
              <span className="text-emerald-700 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>All reviewed</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 3. Selected / Enrolled */}
      <div className="bg-white border border-[var(--line-2)] rounded-xl p-4 shadow-2xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-[var(--fg-3)] font-medium">Selected & Enrolled</span>
          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--dim)]" />
        </div>
        <div>
          <div className="text-2xl font-semibold text-[var(--ink)] tracking-tight">
            {metrics.selectedOrEnrolled}
          </div>
          <div className="mt-2 text-xs text-[var(--fg-2)] flex items-center gap-1.5">
            <span>Target: 12 seats</span>
          </div>
        </div>
      </div>

      {/* 4. Total Credits Awarded */}
      <div className="bg-white border border-[var(--line-2)] rounded-xl p-4 shadow-2xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-[var(--fg-3)] font-medium">Total Credits Awarded</span>
          <Award className="w-3.5 h-3.5 text-[var(--dim)]" />
        </div>
        <div>
          <div className="text-2xl font-semibold text-[var(--ink)] tracking-tight">
            ₹{metrics.totalCreditsAwarded.toLocaleString('en-IN')}
          </div>
          <div className="mt-2 text-xs text-[var(--fg-2)]">
            Milestone deductions applied
          </div>
        </div>
      </div>
    </div>
  )
}
