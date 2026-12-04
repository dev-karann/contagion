'use client'

import React from 'react'
import { Layers, Users, Sparkles, Calendar } from 'lucide-react'
import { formatINR } from '@/app/(admin)/admin/_utils/formatters'

export interface CohortStatsBarProps {
  totalCohorts: number
  openCohorts: number
  totalSeats: number
  confirmedSeats: number
  deadlineDate: string
  deadlineLabel?: string
  deadlineCohortName?: string
  standardFee: number
  launchOfferFee: number
}

export default function CohortStatsBar({
  totalCohorts,
  openCohorts,
  totalSeats,
  confirmedSeats,
  deadlineDate,
  deadlineLabel,
  deadlineCohortName,
  standardFee,
  launchOfferFee,
}: CohortStatsBarProps) {
  const occupancyPercent = totalSeats > 0 ? Math.round((confirmedSeats / totalSeats) * 100) : 0
  const availableSeats = Math.max(0, totalSeats - confirmedSeats)
  const savings = standardFee - launchOfferFee

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-2.5 font-sans">
      {/* 1. Active Cohorts */}
      <div className="bg-white border border-[var(--line-2)] rounded-2xl p-2.5 sm:p-3 shadow-2xs flex flex-col justify-between min-h-[88px]">
        <div className="flex items-center justify-between mb-1 gap-1">
          <span className="text-2xs text-[var(--fg-3)] font-medium truncate">Active Cohorts</span>
          <Layers className="w-3.5 h-3.5 text-[var(--dim)] shrink-0" />
        </div>
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-base sm:text-lg font-bold text-[var(--ink)] tracking-tight">
            {openCohorts}
          </span>
          <span className="text-3xs text-[var(--fg-2)] truncate">of {totalCohorts} total</span>
        </div>
        <div className="mt-1 text-3xs text-[var(--fg-2)] flex items-center gap-1.5 truncate">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
          <span className="truncate">Open for applications</span>
        </div>
      </div>

      {/* 2. Seat Enrolment */}
      <div className="bg-white border border-[var(--line-2)] rounded-2xl p-2.5 sm:p-3 shadow-2xs flex flex-col justify-between min-h-[88px]">
        <div className="flex items-center justify-between mb-1 gap-1">
          <span className="text-2xs text-[var(--fg-3)] font-medium truncate">Seat Enrolment</span>
          <Users className="w-3.5 h-3.5 text-[var(--dim)] shrink-0" />
        </div>
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-base sm:text-lg font-bold text-[var(--ink)] tracking-tight">
            {confirmedSeats} / {totalSeats}
          </span>
          <span className="text-3xs text-[var(--fg-2)] font-medium truncate">({occupancyPercent}%)</span>
        </div>
        <div className="mt-1">
          <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
            <div
              className="bg-[var(--ink)] h-1 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(occupancyPercent, 100)}%` }}
            />
          </div>
          <span className="text-3xs text-[var(--dim)] mt-0.5 block truncate">
            {availableSeats} seats available
          </span>
        </div>
      </div>

      {/* 3. Launch Tuition */}
      <div className="bg-white border border-[var(--line-2)] rounded-2xl p-2.5 sm:p-3 shadow-2xs flex flex-col justify-between min-h-[88px]">
        <div className="flex items-center justify-between mb-1 gap-1">
          <span className="text-2xs text-[var(--fg-3)] font-medium truncate">Launch Tuition</span>
          <Sparkles className="w-3.5 h-3.5 text-[var(--dim)] shrink-0" />
        </div>
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-base sm:text-lg font-bold text-[var(--ink)] tracking-tight truncate">
            {formatINR(launchOfferFee)}
          </span>
          <span className="text-3xs text-[var(--dim)] line-through shrink-0">
            {formatINR(standardFee)}
          </span>
        </div>
        <div className="mt-1 text-3xs text-emerald-700 font-medium truncate">
          Save {formatINR(savings)} advantage
        </div>
      </div>

      {/* 4. Application Deadline */}
      <div className="bg-white border border-[var(--line-2)] rounded-2xl p-2.5 sm:p-3 shadow-2xs flex flex-col justify-between min-h-[88px]">
        <div className="flex items-center justify-between mb-1 gap-1">
          <span className="text-2xs text-[var(--fg-3)] font-medium truncate">Next Deadline</span>
          <Calendar className="w-3.5 h-3.5 text-[var(--dim)] shrink-0" />
        </div>
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-base sm:text-lg font-bold text-[var(--ink)] tracking-tight truncate">
            {deadlineDate}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-3xs text-[var(--fg-2)] truncate">
          {deadlineLabel && (
            <span className="px-1.5 py-0.5 rounded text-3xs font-semibold bg-[var(--yellow)] text-[var(--ink)] shrink-0">
              {deadlineLabel}
            </span>
          )}
          <span className="truncate">{deadlineCohortName || 'Cohort Admissions'}</span>
        </div>
      </div>
    </div>
  )
}
