'use client'

import React, { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import {
  Search,
  X,
  ChevronRight,
  ArrowUpDown,
  Trash2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import {
  deleteStudentAction,
  deleteStudentsBatchAction,
  permanentlyDeleteStudentAction,
  permanentlyDeleteStudentsBatchAction,
  restoreStudentAction,
} from '../_actions/studentAdminActions'
import { DeleteCandidateModal } from './modals/DeleteCandidateModal'

export interface StudentRow {
  id: number
  uuid?: string | null
  email: string
  name: string
  phone: string | null
  linkedin: string | null
  background: string | null
  status: string
  isVerified: boolean
  isSuspended: boolean
  cohortSlug: string
  gatesProgress: {
    gate1_aptitude?: boolean
    gate2_creative?: boolean
    gate3_speaking?: boolean
    gate4_literacy?: boolean
    gate5_readiness?: boolean
    gate6_interview?: boolean
    gate7_technical?: boolean
    gate8_board?: boolean
  } | null
  creditsEarned: number
  scholarshipBand: string | null
  scholarshipAmount: number
  netPayableFee: number
  paymentOption: string | null
  seatConfirmed: boolean
  depositPaid: boolean
  hasUiuxAddon?: boolean
  createdAt: Date | string
  updatedAt: Date | string
  deletedAt?: Date | string | null
}

export interface CohortOption {
  slug: string
  name: string
  status?: string
}

interface StudentPipelineTableProps {
  initialStudents: StudentRow[]
  availableCohorts?: CohortOption[]
}

export const StudentPipelineTable: React.FC<StudentPipelineTableProps> = ({
  initialStudents,
  availableCohorts = [],
}) => {
  const [studentsList, setStudentsList] = useState<StudentRow[]>(initialStudents)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [cohortFilter, setCohortFilter] = useState('all')
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'credits' | 'fee' | 'progress'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  // Keep studentsList in sync if initialStudents updates from server
  useEffect(() => {
    setStudentsList(initialStudents)
  }, [initialStudents])

  // Multi-select state
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())

  // Delete modal state
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('')
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean
    mode: 'single' | 'batch'
    isPermanent?: boolean
    student?: StudentRow
    count?: number
  } | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [restoringId, setRestoringId] = useState<number | null>(null)

  // Notification toast state
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message })
    setTimeout(() => {
      setToast(null)
    }, 4500)
  }

  // Restore Soft-Deleted Candidate Action
  const handleRestore = async (studentId: number) => {
    setRestoringId(studentId)
    try {
      const res = await restoreStudentAction(studentId)
      if (res.success) {
        setStudentsList((prev) =>
          prev.map((s) =>
            s.id === studentId ? { ...s, deletedAt: null, isSuspended: false } : s
          )
        )
        showToast('success', res.message || 'Candidate restored to active pipeline.')
      } else {
        showToast('error', res.error || 'Failed to restore candidate.')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error restoring candidate'
      showToast('error', msg)
    } finally {
      setRestoringId(null)
    }
  }

  // Cohort options with counts
  const cohortOptions = useMemo(() => {
    const counts: Record<string, number> = {}
    studentsList.forEach((s) => {
      if (s.deletedAt) return
      const c = s.cohortSlug || 'cohort-1'
      counts[c] = (counts[c] || 0) + 1
    })

    const activeTotal = studentsList.filter((s) => !s.deletedAt).length;
    const options = [
      { value: 'all', label: `All Cohorts (${activeTotal})` },
    ]

    // Add existing cohorts
    const knownSlugs = new Set<string>()
    availableCohorts.forEach((c) => {
      knownSlugs.add(c.slug)
      const count = counts[c.slug] || 0
      const statusLabel = c.status === 'open' ? 'Active' : c.status === 'completed' ? 'Archived' : c.status || ''
      options.push({
        value: c.slug,
        label: `${c.name}${statusLabel ? ` (${statusLabel})` : ''} (${count})`,
      })
    })

    // If there are students in cohorts not in availableCohorts list
    Object.keys(counts).forEach((slug) => {
      if (!knownSlugs.has(slug)) {
        options.push({
          value: slug,
          label: `${slug.replace('-', ' ').toUpperCase()} (${counts[slug]})`,
        })
      }
    })

    return options
  }, [studentsList, availableCohorts])

  // Status Filter options with counts
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: 0,
      pending_verification: 0,
      under_review: 0,
      interview_scheduled: 0,
      selected: 0,
      enrolled: 0,
      on_hold: 0,
      not_selected: 0,
      deleted: 0,
    }

    studentsList.forEach((s) => {
      if (s.deletedAt) {
        counts.deleted = (counts.deleted || 0) + 1
        return
      }
      counts.all = (counts.all || 0) + 1
      if (counts[s.status] !== undefined) {
        counts[s.status]++
      }
    })

    return counts
  }, [studentsList])

  // Filter & Sort
  const filteredStudents = useMemo(() => {
    let result = [...studentsList]

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          (s.phone && s.phone.toLowerCase().includes(q)) ||
          (s.background && s.background.toLowerCase().includes(q))
      )
    }

    // Status filter
    if (statusFilter === 'deleted') {
      result = result.filter((s) => Boolean(s.deletedAt))
    } else {
      result = result.filter((s) => !s.deletedAt)
      if (statusFilter !== 'all') {
        result = result.filter((s) => s.status === statusFilter)
      }
    }

    // Cohort filter
    if (cohortFilter !== 'all') {
      result = result.filter((s) => (s.cohortSlug || 'cohort-1') === cohortFilter)
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'name') {
        return sortOrder === 'asc'
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name)
      }
      if (sortBy === 'credits') {
        return sortOrder === 'asc'
          ? a.creditsEarned - b.creditsEarned
          : b.creditsEarned - a.creditsEarned
      }
      if (sortBy === 'fee') {
        return sortOrder === 'asc'
          ? a.netPayableFee - b.netPayableFee
          : b.netPayableFee - a.netPayableFee
      }
      if (sortBy === 'progress') {
        const countA = a.gatesProgress
          ? Object.values(a.gatesProgress).filter(Boolean).length
          : 0
        const countB = b.gatesProgress
          ? Object.values(b.gatesProgress).filter(Boolean).length
          : 0
        return sortOrder === 'asc' ? countA - countB : countB - countA
      }
      // default: date
      const dateA = new Date(a.createdAt).getTime()
      const dateB = new Date(b.createdAt).getTime()
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA
    })

    return result
  }, [studentsList, searchQuery, statusFilter, cohortFilter, sortBy, sortOrder])

  // Multi-selection helpers
  const allFilteredSelected =
    filteredStudents.length > 0 &&
    filteredStudents.every((s) => selectedIds.has(s.id))

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        filteredStudents.forEach((s) => next.delete(s.id))
        return next
      })
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        filteredStudents.forEach((s) => next.add(s.id))
        return next
      })
    }
  }

  const toggleSelectOne = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal) return
    setIsDeleting(true)

    try {
      if (deleteModal.isPermanent) {
        // Permanent Delete (Hard Delete from Database)
        if (deleteModal.mode === 'single' && deleteModal.student) {
          const targetId = deleteModal.student.id
          const candidateName = deleteModal.student.name
          const res = await permanentlyDeleteStudentAction(targetId, deleteConfirmationText)
          if (res.success) {
            setStudentsList((prev) => prev.filter((s) => s.id !== targetId))
            setSelectedIds((prev) => {
              const next = new Set(prev)
              next.delete(targetId)
              return next
            })
            showToast('success', res.message || `Candidate ${candidateName} permanently erased from database.`)
            setDeleteModal(null)
          } else {
            showToast('error', res.error || 'Failed to permanently delete candidate.')
          }
        } else if (deleteModal.mode === 'batch') {
          const ids = Array.from(selectedIds)
          const res = await permanentlyDeleteStudentsBatchAction(ids)
          if (res.success) {
            setStudentsList((prev) => prev.filter((s) => !selectedIds.has(s.id)))
            setSelectedIds(new Set())
            showToast('success', res.message || `${ids.length} candidates permanently erased from database.`)
            setDeleteModal(null)
          } else {
            showToast('error', res.error || 'Failed to permanently delete selected candidates.')
          }
        }
      } else {
        // Soft Delete (Archive to system audit archives)
        if (deleteModal.mode === 'single' && deleteModal.student) {
          const targetId = deleteModal.student.id
          const candidateName = deleteModal.student.name
          const res = await deleteStudentAction(targetId, deleteConfirmationText)
          if (res.success) {
            setStudentsList((prev) =>
              prev.map((s) =>
                s.id === targetId ? { ...s, deletedAt: new Date().toISOString(), isSuspended: true } : s
              )
            )
            setSelectedIds((prev) => {
              const next = new Set(prev)
              next.delete(targetId)
              return next
            })
            showToast('success', res.message || `Candidate ${candidateName} archived.`)
            setDeleteModal(null)
          } else {
            showToast('error', res.error || 'Failed to archive candidate.')
          }
        } else if (deleteModal.mode === 'batch') {
          const ids = Array.from(selectedIds)
          const res = await deleteStudentsBatchAction(ids)
          if (res.success) {
            setStudentsList((prev) =>
              prev.map((s) =>
                selectedIds.has(s.id) ? { ...s, deletedAt: new Date().toISOString(), isSuspended: true } : s
              )
            )
            setSelectedIds(new Set())
            showToast('success', res.message || `${ids.length} candidates safely archived.`)
            setDeleteModal(null)
          } else {
            showToast('error', res.error || 'Failed to archive selected candidates.')
          }
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error during deletion'
      showToast('error', msg)
    } finally {
      setIsDeleting(false)
    }
  }

  // Helper for progress counts
  const getGateProgressInfo = (progress: StudentRow['gatesProgress']) => {
    if (!progress) return { completed: 0, total: 8, list: Array(8).fill(false) }
    const list = [
      Boolean(progress.gate1_aptitude),
      Boolean(progress.gate2_creative),
      Boolean(progress.gate3_speaking),
      Boolean(progress.gate4_literacy),
      Boolean(progress.gate5_readiness),
      Boolean(progress.gate6_interview),
      Boolean(progress.gate7_technical),
      Boolean(progress.gate8_board),
    ]
    const completed = list.filter(Boolean).length
    return { completed, total: 8, list }
  }

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="space-y-4 font-sans">
      {/* Controls: Search, Status, Sort */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--dim)]">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              id="student-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by candidate name, email, phone..."
              className="w-full rounded-xl border border-[var(--line-2)] bg-white pl-9 pr-8 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:border-[var(--yellow)] focus:outline-none focus:ring-0"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-[var(--dim)] hover:text-[var(--ink)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Dropdown */}
          <div className="w-52">
            <CustomSelect
              id="status-filter-select"
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              options={[
                { value: 'all', label: `All Statuses (${statusCounts.all})` },
                { value: 'pending_verification', label: `Pending Verification (${statusCounts.pending_verification})`, dotColor: 'bg-amber-500' },
                { value: 'under_review', label: `Under Review (${statusCounts.under_review})`, dotColor: 'bg-blue-500' },
                { value: 'interview_scheduled', label: `Interview Scheduled (${statusCounts.interview_scheduled})`, dotColor: 'bg-indigo-500' },
                { value: 'selected', label: `Selected (${statusCounts.selected})`, dotColor: 'bg-amber-500' },
                { value: 'enrolled', label: `Enrolled (${statusCounts.enrolled})`, dotColor: 'bg-teal-500' },
                { value: 'on_hold', label: `On Hold (${statusCounts.on_hold})`, dotColor: 'bg-orange-500' },
                { value: 'not_selected', label: `Not Selected (${statusCounts.not_selected})`, dotColor: 'bg-red-400' },
                { value: 'deleted', label: `Deleted / Archived (${statusCounts.deleted})`, dotColor: 'bg-red-600' },
              ]}
              sizeVariant="sm"
            />
          </div>

          {/* Cohort Selector Dropdown */}
          <div className="w-44">
            <CustomSelect
              id="cohort-filter-select"
              value={cohortFilter}
              onChange={(val) => setCohortFilter(val)}
              options={cohortOptions}
              sizeVariant="sm"
            />
          </div>
        </div>

        {/* Sorting options */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <span className="text-xs text-[var(--dim)] font-medium">
            Sort:
          </span>
          <div className="w-44">
            <CustomSelect
              value={sortBy}
              onChange={(val) => setSortBy(val as any)}
              options={[
                { value: 'date', label: 'Applied Date' },
                { value: 'name', label: 'Candidate Name' },
                { value: 'credits', label: 'Credits Earned' },
                { value: 'fee', label: 'Net Payable Fee' },
                { value: 'progress', label: 'Gates Progress (1–8)' },
              ]}
              sizeVariant="sm"
            />
          </div>

          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            title={`Toggle sort order (Current: ${sortOrder === 'asc' ? 'Ascending' : 'Descending'})`}
            className="p-1.5 rounded-xl border border-[var(--line-2)] bg-white text-[var(--ink)] hover:bg-slate-50 cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filter Quick Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {[
          { key: 'all', label: 'All Candidates' },
          { key: 'pending_verification', label: 'Pending Verification' },
          { key: 'under_review', label: 'Under Review' },
          { key: 'interview_scheduled', label: 'Interview Scheduled' },
          { key: 'selected', label: 'Selected' },
          { key: 'enrolled', label: 'Enrolled' },
          { key: 'on_hold', label: 'On Hold' },
          { key: 'not_selected', label: 'Not Selected' },
          { key: 'deleted', label: 'Deleted / Archived' },
        ].map((tab) => {
          const isActive = statusFilter === tab.key
          return (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[var(--ink)] text-white shadow-2xs'
                  : 'bg-white text-[var(--fg-2)] hover:text-[var(--ink)] border border-[var(--line-2)] hover:border-[var(--ink)]/20'
              }`}
            >
              {tab.label} ({statusCounts[tab.key] ?? 0})
            </button>
          )
        })}
      </div>

      {/* Bulk Action Bar (when rows are selected) */}
      {selectedIds.size > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[var(--ink)] text-white rounded-xl shadow-md border border-slate-800 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[var(--yellow)] animate-pulse" />
            <span className="text-xs font-semibold text-slate-100">
              {selectedIds.size} {selectedIds.size === 1 ? 'candidate' : 'candidates'} selected
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              Deselect All
            </button>
            <button
              type="button"
              onClick={() => {
                setDeleteConfirmationText('')
                setDeleteModal({
                  isOpen: true,
                  mode: 'batch',
                  isPermanent: statusFilter === 'deleted',
                  count: selectedIds.size,
                })
              }}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>
                {statusFilter === 'deleted'
                  ? `Permanently Delete Selected (${selectedIds.size})`
                  : `Archive Selected (${selectedIds.size})`}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Data Table Container */}
      <div className="overflow-hidden rounded-xl border border-[var(--line-2)] bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--line-2)] bg-slate-50/80 text-[var(--fg-3)] font-medium">
                <th scope="col" className="w-10 px-3 py-3 text-center">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] accent-[var(--ink)] cursor-pointer"
                    title={allFilteredSelected ? 'Deselect all' : 'Select all filtered candidates'}
                  />
                </th>
                <th scope="col" className="px-4 py-3 text-left">
                  Applicant &amp; Contact
                </th>
                <th scope="col" className="px-4 py-3 text-left">
                  Pipeline Status
                </th>
                <th scope="col" className="px-4 py-3 text-left">
                  Gates 1–8 Progress
                </th>
                <th scope="col" className="px-4 py-3 text-left">
                  Tuition &amp; Credits
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-2)]">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[var(--dim)]">
                    <div className="mx-auto flex flex-col items-center justify-center max-w-sm">
                      <p className="font-medium text-sm text-[var(--ink)]">No applicants match your criteria</p>
                      <p className="text-xs text-[var(--dim)] mt-1">Try resetting the search terms or selecting &quot;All Candidates&quot; from the filter.</p>
                      <button
                        onClick={() => {
                          setSearchQuery('')
                          setStatusFilter('all')
                        }}
                        className="mt-3 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--yellow)] text-[var(--ink)] cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const gates = getGateProgressInfo(student.gatesProgress)
                  const initials = student.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2)

                  const creditsPercent = Math.min(100, Math.round((student.creditsEarned / 8000) * 100))

                  return (
                    <tr
                      key={student.id}
                      className={`group hover:bg-slate-50/50 transition-colors ${
                        selectedIds.has(student.id) ? 'bg-amber-50/40' : ''
                      }`}
                    >
                      {/* 0. Selection Checkbox */}
                      <td className="w-10 px-3 py-3.5 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(student.id)}
                          onChange={() => toggleSelectOne(student.id)}
                          className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] accent-[var(--ink)] cursor-pointer"
                        />
                      </td>

                      {/* 1. Merged Applicant, Contact & Background Column */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-start gap-3">
                          <div className="h-9 w-9 rounded-xl bg-[var(--ink)] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs mt-0.5">
                            {initials}
                          </div>
                          <div className="min-w-0 flex-1">
                            {/* Candidate Name & Background Track */}
                            <div className="flex items-center gap-2 flex-wrap">
                              <Link
                                href={`/admin/students/${student.uuid || student.id}`}
                                className="font-semibold text-xs text-[var(--ink)] hover:underline"
                              >
                                {student.name}
                              </Link>
                              {student.background && (
                                <span
                                  className="inline-block px-2 py-0.5 rounded-md text-3xs font-medium bg-[var(--canvas-subtle)] text-[var(--fg-2)] border border-[var(--line-2)] truncate max-w-[170px]"
                                  title={student.background}
                                >
                                  {student.background}
                                </span>
                              )}
                              {student.hasUiuxAddon && (
                                <span
                                  className="inline-block px-1.5 py-0.5 rounded text-3xs font-medium bg-amber-50 text-amber-800 border border-amber-200"
                                  title="Candidate enrolled in optional AI-first UI/UX Crash Course add-on (+₹20,000)"
                                >
                                  +UI/UX Add-on
                                </span>
                              )}
                            </div>

                            {/* Contact Details (Email & Phone) */}
                            <div className="flex items-center gap-2 text-2xs text-[var(--fg-2)] mt-0.5 flex-wrap">
                              <a
                                href={`mailto:${student.email}`}
                                className="hover:text-[var(--ink)] hover:underline truncate max-w-[210px]"
                                title={student.email}
                              >
                                {student.email}
                              </a>
                              {student.phone ? (
                                <>
                                  <span className="text-slate-300">•</span>
                                  <a
                                    href={`tel:${student.phone}`}
                                    className="hover:text-[var(--ink)] hover:underline"
                                  >
                                    {student.phone}
                                  </a>
                                </>
                              ) : (
                                <span className="text-[var(--dim)] italic">• No phone</span>
                              )}
                            </div>

                            {/* Metadata: Cohort & Applied Date */}
                            <div className="flex items-center gap-2 text-3xs text-[var(--dim)] mt-0.5">
                              <span className="font-mono bg-slate-100 text-[var(--fg-3)] px-1.5 py-0.2 rounded font-medium border border-[var(--line-2)]">
                                {student.cohortSlug || 'cohort-1'}
                              </span>
                              <span>Applied {formatDate(student.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 2. Pipeline Status Column */}
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1 items-start">
                          {student.deletedAt ? (
                            <div className="flex flex-col gap-1 items-start">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-3xs font-semibold bg-red-100 text-red-700 border border-red-200">
                                <span>✕</span> Deleted / Archived
                              </span>
                              <span className="text-3xs text-[var(--dim)]">
                                {formatDate(student.deletedAt)}
                              </span>
                            </div>
                          ) : (
                            <>
                              <StatusBadge
                                status={student.status}
                                seatConfirmed={student.seatConfirmed}
                              />
                              {!student.isVerified && (
                                <span className="inline-flex items-center gap-1 text-3xs text-amber-700 font-medium bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                                  <span>⚠</span> Needs Verification
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </td>

                      {/* 3. Gates 1–8 Progress Column */}
                      <td className="px-4 py-3.5">
                        <div className="space-y-1.5 min-w-[115px] max-w-[140px]">
                          <div className="flex items-center justify-between text-2xs">
                            <span className="font-semibold text-[var(--ink)] font-mono">
                              {gates.completed} / {gates.total} Gates
                            </span>
                            <span className="text-[var(--fg-3)] font-mono text-3xs font-medium">
                              {Math.round((gates.completed / gates.total) * 100)}%
                            </span>
                          </div>

                          {/* 8 mini segment indicators */}
                          <div className="grid grid-cols-8 gap-0.5 h-1.5 w-full">
                            {gates.list.map((passed, idx) => (
                              <div
                                key={idx}
                                title={`Gate ${idx + 1}: ${passed ? 'Completed' : 'Pending'}`}
                                className={`rounded-xs transition-colors ${
                                  passed ? 'bg-emerald-500' : 'bg-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </td>

                      {/* 4. Merged Tuition, Credits & Deposit Column */}
                      <td className="px-4 py-3.5">
                        <div className="space-y-1 min-w-[130px] max-w-[170px]">
                          {/* Net Payable Fee & Milestone Credits */}
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xs font-bold text-[var(--ink)]">
                              ₹{student.netPayableFee.toLocaleString('en-IN')}
                            </span>
                            <span className="text-3xs text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded font-mono shrink-0">
                              ₹{student.creditsEarned.toLocaleString('en-IN')} cr
                            </span>
                          </div>

                          {/* Visual progress bar of credits */}
                          <div
                            className="h-1 w-full rounded-full bg-slate-100 overflow-hidden"
                            title={`₹${student.creditsEarned.toLocaleString('en-IN')} of ₹8,000 max credits earned`}
                          >
                            <div
                              className="h-full rounded-full bg-[var(--yellow)] transition-all"
                              style={{ width: `${creditsPercent}%` }}
                            />
                          </div>

                          {/* Deposit Status & Scholarship Band */}
                          <div className="flex items-center justify-between text-3xs gap-1.5 pt-0.5">
                            {student.depositPaid || student.seatConfirmed ? (
                              <span className="inline-flex items-center gap-1 font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 shrink-0">
                                <span>✓</span> Deposit Paid
                              </span>
                            ) : (
                              <span className="text-[var(--dim)]">Deposit Pending</span>
                            )}

                            {student.scholarshipBand && student.scholarshipBand !== 'none' && (
                              <span
                                className={`inline-block font-medium px-1.5 py-0.2 rounded border text-3xs truncate ${
                                  student.scholarshipBand === 'higher_100'
                                    ? 'bg-[#BFD3EE] text-[var(--ink)] border-[#a8c4e6]'
                                    : 'text-purple-700 bg-purple-50 border-purple-200'
                                }`}
                                title={`${student.scholarshipBand.replace(/_/g, ' ')} (-₹${student.scholarshipAmount.toLocaleString('en-IN')})`}
                              >
                                {student.scholarshipBand.replace(/_/g, ' ')}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* 8. Actions Column */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/students/${student.uuid || student.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] transition-colors shadow-2xs"
                          >
                            <span>Manage</span>
                            <ChevronRight className="w-3 h-3" />
                          </Link>
                          {student.deletedAt ? (
                            <>
                              <button
                                type="button"
                                disabled={restoringId === student.id}
                                onClick={() => handleRestore(student.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
                                title={`Restore candidate ${student.name} to active pipeline`}
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>{restoringId === student.id ? 'Restoring...' : 'Restore'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDeleteConfirmationText('')
                                  setDeleteModal({
                                    isOpen: true,
                                    mode: 'single',
                                    isPermanent: true,
                                    student,
                                  })
                                }}
                                className="p-1.5 rounded-lg border border-red-200 hover:border-red-400 hover:bg-red-50 text-red-500 hover:text-red-700 transition-colors cursor-pointer shadow-2xs"
                                title={`Permanently erase candidate ${student.name} from database`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteConfirmationText('')
                                setDeleteModal({
                                  isOpen: true,
                                  mode: 'single',
                                  isPermanent: false,
                                  student,
                                })
                              }}
                              className="p-1.5 rounded-lg border border-[var(--line-2)] hover:border-red-300 hover:bg-red-50 text-[var(--dim)] hover:text-red-600 transition-colors cursor-pointer shadow-2xs"
                              title={`Archive candidate ${student.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info bar */}
        <div className="flex items-center justify-between border-t border-[var(--line-2)] bg-slate-50/80 px-4 py-2.5 text-xs text-[var(--dim)]">
          <div>
            Showing <strong className="text-[var(--ink)] font-medium">{filteredStudents.length}</strong> of{' '}
            <strong className="text-[var(--ink)] font-medium">{studentsList.length}</strong> applicants
          </div>
          <div className="text-[11px] text-[var(--dim)]">
            Studio Incubator Admissions
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteCandidateModal
        isOpen={Boolean(deleteModal?.isOpen)}
        mode={deleteModal?.mode || 'single'}
        isPermanent={Boolean(deleteModal?.isPermanent)}
        student={deleteModal?.student}
        count={deleteModal?.count}
        deleteConfirmationText={deleteConfirmationText}
        setDeleteConfirmationText={setDeleteConfirmationText}
        isDeleting={isDeleting}
        onClose={() => {
          setDeleteModal(null)
          setDeleteConfirmationText('')
        }}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Feedback */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-xl border text-xs font-medium flex items-center gap-2 animate-in slide-in-from-bottom-2 ${
            toast.type === 'success'
              ? 'bg-emerald-900 text-emerald-100 border-emerald-700'
              : 'bg-red-900 text-red-100 border-red-700'
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
