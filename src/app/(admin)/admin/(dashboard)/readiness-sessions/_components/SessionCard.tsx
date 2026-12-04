'use client'

import React from 'react'
import {
  Clock,
  MapPin,
  Users,
  ToggleLeft,
  ToggleRight,
  Filter,
  Ban,
  RotateCcw,
  Pencil,
} from 'lucide-react'
import { SessionStatus } from '@/app/(admin)/admin/_actions/sessionActions'

export interface SessionWithCount {
  id: number
  date: Date | string
  timeSlot: string
  label: string
  maxCapacity: number
  status: SessionStatus
  notes: string | null
  bookingsCount: number
  attendedCount: number
}

interface SessionCardProps {
  session: SessionWithCount
  isSelected: boolean
  onSelect: (sessionId: number | null) => void
  onRequestSkip: (session: SessionWithCount) => void
  onRequestToggle: (session: SessionWithCount) => void
  onRequestRestore: (session: SessionWithCount) => void
  onRequestEdit: (session: SessionWithCount) => void
}

export default function SessionCard({
  session,
  isSelected,
  onSelect,
  onRequestSkip,
  onRequestToggle,
  onRequestRestore,
  onRequestEdit,
}: SessionCardProps) {
  const capacity = session.maxCapacity || 16
  const booked = session.bookingsCount || 0
  const occupancyPercent = capacity > 0 ? Math.round((booked / capacity) * 100) : 0
  const isFull = booked >= capacity || session.status === 'full'

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation()
    onRequestToggle(session)
  }

  const handleSkip = (e: React.MouseEvent) => {
    e.stopPropagation()
    onRequestSkip(session)
  }

  const handleRestore = (e: React.MouseEvent) => {
    e.stopPropagation()
    onRequestRestore(session)
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    onRequestEdit(session)
  }

  const getStatusBadge = () => {
    switch (session.status) {
      case 'open':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Open</span>
          </span>
        )
      case 'full':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>Full</span>
          </span>
        )
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            <span>Completed</span>
          </span>
        )
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>Skipped</span>
          </span>
        )
      default:
        return null
    }
  }

  return (
    <div
      onClick={() => onSelect(isSelected ? null : session.id)}
      className={`group relative cursor-pointer bg-white rounded-xl border transition-colors p-4 shadow-2xs flex flex-col justify-between font-sans ${
        isSelected
          ? 'border-[var(--ink)] bg-slate-50/50 ring-1 ring-[var(--ink)]/10'
          : 'border-[var(--line-2)] hover:border-[var(--ink)]/30'
      }`}
    >
      <div>
        {/* Top Header: Date Label & Status */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <h3 className="text-base font-semibold text-[var(--ink)] tracking-tight">
              {session.label}
            </h3>
            <button
              type="button"
              onClick={handleEdit}
              className="w-6 h-6 rounded-lg flex items-center justify-center text-[var(--dim)] hover:text-[var(--ink)] hover:bg-slate-100 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
              title="Edit session details"
            >
              <Pencil className="w-3 h-3" />
            </button>
          </div>
          <div>{getStatusBadge()}</div>
        </div>

        {/* Time Slot & Campus Details */}
        <div className="p-3 rounded-lg bg-slate-50 border border-[var(--line-2)] space-y-1.5 mb-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[var(--fg-3)] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[var(--dim)]" />
              Time Slot
            </span>
            <span className="font-medium text-[var(--ink)]">
              {session.timeSlot}
            </span>
          </div>

          <div className="flex items-center justify-between pt-1.5 border-t border-[var(--line-2)]">
            <span className="text-[var(--fg-3)] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[var(--dim)]" />
              Campus
            </span>
            <span className="text-[11px] text-[var(--fg-2)] truncate max-w-[150px]">
              Shivajinagar (FC Rd)
            </span>
          </div>
        </div>

        {/* Capacity Occupancy Bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1 text-xs">
            <span className="text-[var(--fg-2)] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[var(--dim)]" />
              Bookings
            </span>
            <div className="flex items-center gap-1 text-[11px]">
              <span className="font-medium text-[var(--ink)]">
                {booked} / {capacity}
              </span>
              <span className="text-[var(--dim)]">
                ({occupancyPercent}%)
              </span>
            </div>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
            <div
              className={`h-1 rounded-full transition-all duration-300 ${
                isFull ? 'bg-amber-500' : 'bg-[var(--yellow)]'
              }`}
              style={{ width: `${Math.min(occupancyPercent, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Card Actions Footer */}
      <div className="pt-2.5 border-t border-[var(--line-2)] flex items-center justify-between gap-1 text-xs">
        <div className="flex items-center gap-1.5">
          {session.status !== 'cancelled' ? (
            <>
              {/* Toggle Status Button (Requires confirmation to avoid false clicks) */}
              <button
                type="button"
                onClick={handleToggle}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                  session.status === 'open'
                    ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                }`}
                title={session.status === 'open' ? 'Mark session full' : 'Re-open session'}
              >
                {session.status === 'open' ? (
                  <>
                    <ToggleLeft className="w-3.5 h-3.5" />
                    <span>Mark Full</span>
                  </>
                ) : (
                  <>
                    <ToggleRight className="w-3.5 h-3.5" />
                    <span>Mark Open</span>
                  </>
                )}
              </button>

              {/* Skip Date Button (Requires confirmation to avoid false clicks) */}
              <button
                type="button"
                onClick={handleSkip}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors cursor-pointer"
                title="Skip this Saturday date"
              >
                <Ban className="w-3 h-3 text-rose-500" />
                <span>Skip</span>
              </button>

              {/* Edit Session Button */}
              <button
                type="button"
                onClick={handleEdit}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[var(--fg-2)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                title="Edit session details"
              >
                <Pencil className="w-3 h-3 text-[var(--dim)]" />
                <span>Edit</span>
              </button>
            </>
          ) : (
            <>
              {/* Redo / Restore Date Button (Requires confirmation to avoid false clicks) */}
              <button
                type="button"
                onClick={handleRestore}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors cursor-pointer"
                title="Redo / restore this skipped session to Open"
              >
                <RotateCcw className="w-3 h-3 text-blue-600" />
                <span>Redo Date</span>
              </button>

              {/* Edit Session Button */}
              <button
                type="button"
                onClick={handleEdit}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[var(--fg-2)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                title="Edit session details"
              >
                <Pencil className="w-3 h-3 text-[var(--dim)]" />
                <span>Edit</span>
              </button>
            </>
          )}
        </div>

        {/* Filter Roster Indicator */}
        <div className="flex items-center gap-1 text-[11px] text-[var(--fg-3)]">
          <Filter className="w-3 h-3 text-[var(--dim)]" />
          <span>{isSelected ? 'Filtering' : 'Filter'}</span>
        </div>
      </div>
    </div>
  )
}
