'use client'

import React from 'react'
import { Calendar, Users, CheckCircle2, Ticket } from 'lucide-react'

interface SessionStatsBarProps {
  totalSessions: number
  totalBookings: number
  totalAttended: number
  totalPassesSent: number
  totalCapacity: number
  availableSeats?: number
}

export default function SessionStatsBar({
  totalSessions,
  totalBookings,
  totalAttended,
  totalPassesSent,
  totalCapacity,
  availableSeats,
}: SessionStatsBarProps) {
  const overallOccupancy = totalCapacity > 0 ? Math.round((totalBookings / totalCapacity) * 100) : 0
  const attendanceRate = totalBookings > 0 ? Math.round((totalAttended / totalBookings) * 100) : 0
  const remainingSeats =
    availableSeats !== undefined ? availableSeats : Math.max(0, totalCapacity - totalBookings)

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 font-sans">
      {/* 1. Saturday Sessions */}
      <div className="bg-white border border-[var(--line-2)] rounded-xl p-4 shadow-2xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-[var(--fg-3)] font-medium">Saturday Sessions</span>
          <Calendar className="w-3.5 h-3.5 text-[var(--dim)]" />
        </div>
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold text-[var(--ink)] tracking-tight">
              {totalSessions}
            </span>
            <span className="text-xs text-[var(--dim)]">
              active runs
            </span>
          </div>
          <div className="mt-2 text-xs text-[var(--fg-2)] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Shivajinagar (10:30 AM)</span>
          </div>
        </div>
      </div>

      {/* 2. Total Registrations */}
      <div className="bg-white border border-[var(--line-2)] rounded-xl p-4 shadow-2xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-[var(--fg-3)] font-medium">Registrations</span>
          <Users className="w-3.5 h-3.5 text-[var(--dim)]" />
        </div>
        <div className="space-y-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold text-[var(--ink)] tracking-tight">
              {totalBookings}
            </span>
            <span className="text-xs text-[var(--dim)]">
              / {totalCapacity} ({overallOccupancy}%)
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
            <div
              className="bg-[var(--yellow)] h-1 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(overallOccupancy, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3. Verified Attendance */}
      <div className="bg-white border border-[var(--line-2)] rounded-xl p-4 shadow-2xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-[var(--fg-3)] font-medium">Attendance Rate</span>
          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--dim)]" />
        </div>
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold text-[var(--ink)] tracking-tight">
              {totalAttended}
            </span>
            <span className="text-xs text-[var(--dim)]">
              ({attendanceRate}% verified)
            </span>
          </div>
          <div className="mt-2 text-xs text-emerald-700 font-medium">
            Gate 5 readiness cleared
          </div>
        </div>
      </div>

      {/* 4. Available Capacity & Auto-Lock Status */}
      <div className="bg-white border border-[var(--line-2)] rounded-xl p-4 shadow-2xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-[var(--fg-3)] font-medium">Available Seats</span>
          <Ticket className="w-3.5 h-3.5 text-[var(--dim)]" />
        </div>
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold text-[var(--ink)] tracking-tight">
              {remainingSeats}
            </span>
            <span className="text-xs text-[var(--dim)]">
              seats remaining
            </span>
          </div>
          <div className="mt-2 text-xs text-amber-700 font-medium flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>Auto-locks when full</span>
          </div>
        </div>
      </div>
    </div>
  )
}
