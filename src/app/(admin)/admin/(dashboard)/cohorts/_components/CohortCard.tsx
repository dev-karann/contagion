'use client'

import React from 'react'
import Link from 'next/link'
import {
  Calendar,
  Clock,
  Users,
  Edit3,
  ArrowRight,
  Trash2,
} from 'lucide-react'
import { formatINR, formatDate, getDaysRemaining } from '@/app/(admin)/admin/_utils/formatters'
import { CohortStatus } from '@/app/(admin)/admin/_actions/cohortActions'
import { CohortFormData } from './CohortModal'

interface CohortCardProps {
  cohort: {
    id: number
    slug: string
    name: string
    status: CohortStatus
    startDate: Date | string
    endDate: Date | string
    applicationDeadline: Date | string
    balanceDueDate?: Date | string | null
    seatCapacity: number
    standardFee: number
    launchOfferFee: number
    depositAmount: number
    maxCredits: number
    hasUiuxAddon?: boolean
    uiuxAddonFee?: number
    scholarshipHigher?: number
    scholarshipModerate?: number
    scholarshipBasic?: number
    accountCreatedCredit?: number
    applicationSubmittedCredit?: number
    readinessSessionCredit?: number
    socialSharePlatformCredit?: number
    maxSocialShareCredit?: number
    confirmedSeats?: number
    totalCandidates?: number
    canDelete?: boolean
  }
  onEdit: (cohort: CohortFormData) => void
  onDelete?: (cohort: any) => void
  onRequestStatusChange?: (cohortId: number, cohortName: string, newStatus: CohortStatus, currentStatus: CohortStatus) => void
}

export default function CohortCard({ cohort, onEdit, onDelete, onRequestStatusChange }: CohortCardProps) {
  const confirmed = cohort.confirmedSeats ?? 0
  const capacity = cohort.seatCapacity || 12
  const available = Math.max(0, capacity - confirmed)
  const occupancyPercent = capacity > 0 ? Math.round((confirmed / capacity) * 100) : 0
  const deadlineInfo = getDaysRemaining(cohort.applicationDeadline)
  const savings = cohort.standardFee - cohort.launchOfferFee

  // Calculate term length in weeks
  const start = new Date(cohort.startDate).getTime()
  const end = new Date(cohort.endDate).getTime()
  const weeks = Math.round((end - start) / (7 * 24 * 60 * 60 * 1000))

  const getStatusBadge = (status: CohortStatus) => {
    switch (status) {
      case 'open':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Open</span>
          </span>
        )
      case 'waitlist':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>Waitlist</span>
          </span>
        )
      case 'in_session':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            <span>In Session</span>
          </span>
        )
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            <span>Completed</span>
          </span>
        )
      case 'draft':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
            <span>Draft</span>
          </span>
        )
    }
  }

  const handleStatusClick = (newStatus: CohortStatus) => {
    if (cohort.status === newStatus) return
    if (onRequestStatusChange) {
      onRequestStatusChange(cohort.id, cohort.name, newStatus, cohort.status)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 shadow-2xs hover:shadow-sm transition-all duration-150 flex flex-col justify-between font-sans">
      <div className="space-y-4">
        {/* Top Header: Slug, Badge & Edit */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-3xs font-mono text-[var(--fg-3)] bg-[var(--canvas-subtle)] px-2 py-0.5 rounded-md border border-[var(--line-2)] font-medium">
                {cohort.slug}
              </span>
              {getStatusBadge(cohort.status)}
            </div>
            <h3 className="text-lg font-bold text-[var(--ink)] tracking-tight">
              {cohort.name}
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            {cohort.canDelete && (
              <button
                type="button"
                onClick={() => onDelete?.(cohort)}
                title="Delete mistakenly added cohort"
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 transition-colors cursor-pointer shadow-2xs"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                <span className="hidden sm:inline text-3xs">Delete</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onEdit(cohort)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--ink)] hover:bg-[var(--canvas-subtle)] border border-[var(--line-2)] transition-colors cursor-pointer shadow-2xs"
            >
              <Edit3 className="w-3.5 h-3.5 text-[var(--fg-2)]" />
              <span>Edit</span>
            </button>
          </div>
        </div>

        {/* Schedule & Deadline */}
        <div className="rounded-xl bg-[var(--canvas-subtle)]/70 p-3 space-y-2.5 border border-[var(--line-2)]">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--fg-3)] flex items-center gap-1.5 font-normal">
              <Calendar className="w-3.5 h-3.5 text-[var(--dim)]" />
              Cohort Term
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[var(--ink)]">
                {formatDate(cohort.startDate)} &rarr; {formatDate(cohort.endDate)}
              </span>
              {weeks > 0 && (
                <span className="text-3xs px-1.5 py-0.5 rounded bg-white text-[var(--fg-2)] border border-[var(--line-2)] font-medium">
                  {weeks}w
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-[var(--line-2)]">
            <span className="text-[var(--fg-3)] flex items-center gap-1.5 font-normal">
              <Clock className="w-3.5 h-3.5 text-[var(--dim)]" />
              Deadline
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[var(--ink)]">
                {formatDate(cohort.applicationDeadline)}
              </span>
              <span
                className={`text-3xs px-1.5 py-0.5 rounded font-semibold ${
                  deadlineInfo.isPast
                    ? 'bg-gray-100 text-gray-600'
                    : deadlineInfo.isUrgent
                      ? 'bg-red-50 text-red-700'
                      : 'bg-[var(--yellow)] text-[var(--ink)]'
                }`}
              >
                {deadlineInfo.label}
              </span>
            </div>
          </div>

          {cohort.balanceDueDate && (
            <div className="flex items-center justify-between text-xs pt-2 border-t border-[var(--line-2)]">
              <span className="text-[var(--fg-3)] flex items-center gap-1.5 font-normal">
                <Clock className="w-3.5 h-3.5 text-[var(--dim)]" />
                Balance Due
              </span>
              <span className="font-semibold text-[var(--ink)]">
                {formatDate(cohort.balanceDueDate)}
              </span>
            </div>
          )}
        </div>

        {/* Capacity Progress */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--fg-3)] flex items-center gap-1.5 font-medium">
              <Users className="w-3.5 h-3.5 text-[var(--dim)]" />
              Seat Capacity
            </span>
            <span className="font-semibold text-[var(--ink)]">
              {confirmed} / {capacity} seats <span className="text-3xs font-normal text-[var(--dim)]">({available} left)</span>
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-[var(--ink)] h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(occupancyPercent, 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between pt-0.5 text-3xs">
            <span className="text-[var(--fg-3)] font-mono">{occupancyPercent}% filled</span>
            <Link
              href={`/admin/students?cohort=${cohort.slug}`}
              className="font-semibold text-[var(--ink)] hover:text-blue-600 inline-flex items-center gap-1 transition-colors group cursor-pointer"
            >
              <span>View {confirmed} Candidate{confirmed === 1 ? '' : 's'}</span>
              <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Pricing Summary */}
        <div className="pt-2.5 border-t border-[var(--line-2)] flex items-center justify-between">
          <div>
            <span className="text-3xs uppercase tracking-wider text-[var(--fg-3)] block font-medium">Launch Tuition</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-[var(--ink)]">
                {formatINR(cohort.launchOfferFee)}
              </span>
              <span className="text-xs text-[var(--dim)] line-through">
                {formatINR(cohort.standardFee)}
              </span>
            </div>
          </div>

          <div className="text-right">
            <span className="inline-block px-2 py-0.5 rounded-full text-2xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
              Save {formatINR(savings)}
            </span>
            <span className="text-3xs text-[var(--fg-3)] block mt-0.5 font-mono">
              Deposit: {formatINR(cohort.depositAmount)}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Status Quick Switch with Confirmation */}
      <div className="mt-4 pt-3 border-t border-[var(--line-2)] flex items-center justify-between text-xs">
        <span className="text-[var(--fg-3)] text-2xs font-medium">Status:</span>
        <div className="flex items-center gap-1">
          {(['open', 'waitlist', 'in_session', 'completed'] as CohortStatus[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => handleStatusClick(st)}
              className={`px-2 py-1 rounded-md text-3xs font-semibold capitalize transition-colors cursor-pointer ${
                cohort.status === st
                  ? 'bg-[var(--ink)] text-white shadow-2xs'
                  : 'text-[var(--fg-2)] hover:bg-[var(--canvas-subtle)]'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
