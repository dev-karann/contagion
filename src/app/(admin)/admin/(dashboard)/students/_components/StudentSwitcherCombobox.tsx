'use client'

import React, { useState, useRef, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Search, ChevronDown, Check, User, Users, Sparkles } from 'lucide-react'

export interface CandidateCompact {
  id: number
  uuid: string | null
  name: string
  email: string
  status: string
  cohort: string
  avatar: string | null
}

interface StudentSwitcherComboboxProps {
  currentStudentId: number
  currentStudentUuid?: string | null
  currentStudentName: string
  currentStudentStatus: string
  currentStudentCohort: string
  candidates: CandidateCompact[]
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending_verification: { label: 'Pending Verification', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  under_review: { label: 'Under Review', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  interview_scheduled: { label: 'Interview Scheduled', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  selected: { label: 'Selected (Offer)', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  enrolled: { label: 'Enrolled', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  on_hold: { label: 'On Hold', color: 'bg-slate-100 text-slate-800 border-slate-200' },
  not_selected: { label: 'Not Selected', color: 'bg-red-100 text-red-800 border-red-200' },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-800 border-red-200' },
}

export function StudentSwitcherCombobox({
  currentStudentId,
  currentStudentUuid,
  currentStudentName,
  currentStudentStatus,
  currentStudentCohort,
  candidates,
}: StudentSwitcherComboboxProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Close on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50)
    } else {
      setSearchQuery('')
    }
  }, [isOpen])

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return candidates
    return candidates.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.status.toLowerCase().includes(q) ||
        c.cohort.toLowerCase().includes(q)
    )
  }, [candidates, searchQuery])

  const handleSelect = (c: CandidateCompact) => {
    setIsOpen(false)
    const targetKey = c.uuid || c.id
    router.push(`/admin/students/${targetKey}`)
  }

  const currentStatusInfo = STATUS_LABELS[currentStudentStatus] || {
    label: currentStudentStatus.replace(/_/g, ' '),
    color: 'bg-slate-100 text-slate-800 border-slate-200',
  }

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      {/* Combobox Trigger Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] shadow-2xs transition-all cursor-pointer focus:outline-none focus:border-[var(--yellow)]"
      >
        <span className="w-5 h-5 rounded-full bg-[var(--ink)] text-[var(--yellow)] flex items-center justify-center font-bold text-[10px] uppercase">
          {currentStudentName.slice(0, 2)}
        </span>
        <span className="font-bold truncate max-w-[140px] sm:max-w-[200px]">
          {currentStudentName}
        </span>
        <span
          className={`px-1.5 py-0.5 rounded text-[10px] font-mono border hidden sm:inline-block ${currentStatusInfo.color}`}
        >
          {currentStatusInfo.label}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-[var(--dim)] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div className="absolute left-0 mt-1.5 w-80 sm:w-96 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          {/* Header & Search */}
          <div className="p-3 border-b border-[var(--line-2)] bg-slate-50">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--dim)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by candidate name, email, status..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[var(--line-2)] rounded-xl text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] placeholder:text-[var(--dim)]"
              />
            </div>
            <div className="flex items-center justify-between text-2xs font-mono text-[var(--dim)] mt-2 px-1">
              <span>{filteredCandidates.length} candidate(s) found</span>
              <span>Switch Dossier</span>
            </div>
          </div>

          {/* Candidates List */}
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
            {filteredCandidates.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--dim)]">
                No matching applicants found.
              </div>
            ) : (
              filteredCandidates.map((c) => {
                const isCurrent = c.id === currentStudentId || (c.uuid && c.uuid === currentStudentUuid)
                const statusInfo = STATUS_LABELS[c.status] || {
                  label: c.status.replace(/_/g, ' '),
                  color: 'bg-slate-100 text-slate-800 border-slate-200',
                }
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelect(c)}
                    className={`w-full p-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isCurrent ? 'bg-amber-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-[var(--ink)] text-[var(--yellow)] flex items-center justify-center font-bold text-xs uppercase flex-none">
                        {c.name.slice(0, 2)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[var(--ink)] truncate">
                            {c.name}
                          </span>
                          <span className="text-2xs font-mono text-[var(--dim)]">
                            {c.cohort}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--fg-2)] truncate mt-0.5">
                          {c.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-none">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${statusInfo.color}`}>
                        {statusInfo.label}
                      </span>
                      {isCurrent && <Check className="w-4 h-4 text-emerald-600 flex-none" />}
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
