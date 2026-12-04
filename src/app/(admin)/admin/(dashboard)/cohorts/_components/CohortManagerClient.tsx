'use client'

import React, { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Layers,
  CheckCircle2,
  AlertCircle,
  X,
  CalendarPlus,
  Trash2,
} from 'lucide-react'
import CohortCard from './CohortCard'
import CohortModal, { CohortFormData, CohortFinancialDefaults } from './CohortModal'
import CohortConfirmModal, { CohortConfirmConfig } from './CohortConfirmModal'
import CohortDeleteModal from './CohortDeleteModal'
import {
  CohortStatus,
  updateCohortStatusAction,
  deleteCohortAction,
} from '@/app/(admin)/admin/_actions/cohortActions'
import { formatINR, formatDate } from '@/app/(admin)/admin/_utils/formatters'

export interface CohortWithConfirmed {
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
  confirmedSeats: number
  totalCandidates?: number
  canDelete?: boolean
}

interface CohortManagerClientProps {
  initialCohorts: CohortWithConfirmed[]
  financialDefaults?: CohortFinancialDefaults
}

export default function CohortManagerClient({
  initialCohorts,
  financialDefaults,
}: CohortManagerClientProps) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | CohortStatus>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  // Modal & Confirmation State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCohort, setEditingCohort] = useState<CohortFormData | null>(null)
  const [confirmConfig, setConfirmConfig] = useState<CohortConfirmConfig | null>(null)
  const [deletingCohort, setDeletingCohort] = useState<CohortWithConfirmed | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null)
  const [isPending, startTransition] = useTransition()

  // Filter cohorts
  const filteredCohorts = initialCohorts.filter((cohort) => {
    const matchesSearch =
      cohort.name.toLowerCase().includes(search.toLowerCase()) ||
      cohort.slug.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'all' ? true : cohort.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleOpenCreate = () => {
    setEditingCohort(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (cohort: CohortFormData) => {
    setEditingCohort(cohort)
    setIsModalOpen(true)
  }

  // Request status change from card or list (triggers confirmation modal)
  const handleRequestStatusChange = (
    cohortId: number,
    cohortName: string,
    newStatus: CohortStatus,
    currentStatus: CohortStatus
  ) => {
    setConfirmConfig({
      cohortId,
      cohortName,
      newStatus,
      currentStatus,
    })
  }

  const handleConfirmStatusChange = async () => {
    if (!confirmConfig) return

    startTransition(async () => {
      try {
        const res = await updateCohortStatusAction(confirmConfig.cohortId, confirmConfig.newStatus)
        if (res.success) {
          setFeedback({
            type: 'success',
            text: `Status for "${confirmConfig.cohortName}" updated to ${confirmConfig.newStatus.replace('_', ' ')}.`,
          })
          setConfirmConfig(null)
          setTimeout(() => setFeedback(null), 5000)
        } else {
          setFeedback({
            type: 'error',
            text: res.error || 'Failed to update cohort status.',
          })
        }
      } catch (err: unknown) {
        setFeedback({
          type: 'error',
          text: err instanceof Error ? err.message : 'An error occurred while updating status.',
        })
      }
    })
  }

  const handleRequestDelete = (cohort: CohortWithConfirmed) => {
    setDeletingCohort(cohort)
  }

  const handleConfirmDelete = async (cohortId: number) => {
    setIsDeleting(true)
    try {
      const res = await deleteCohortAction(cohortId)
      if (res.success) {
        setFeedback({
          type: 'success',
          text: `Cohort "${deletingCohort?.name || 'Cohort'}" deleted successfully.`,
        })
        setDeletingCohort(null)
        setTimeout(() => setFeedback(null), 5000)
        router.refresh()
      } else {
        setFeedback({
          type: 'error',
          text: res.error || 'Failed to delete cohort.',
        })
      }
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'An error occurred while deleting cohort.',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const statusCounts = {
    all: initialCohorts.length,
    open: initialCohorts.filter((c) => c.status === 'open').length,
    waitlist: initialCohorts.filter((c) => c.status === 'waitlist').length,
    in_session: initialCohorts.filter((c) => c.status === 'in_session').length,
    completed: initialCohorts.filter((c) => c.status === 'completed').length,
  }

  const showPlanPlaceholder = !search && (statusFilter === 'all' || statusFilter === 'open')
  const totalGridItems = filteredCohorts.length + (showPlanPlaceholder ? 1 : 0)

  return (
    <div className="font-sans">
      {/* Toast Notification Banner */}
      {feedback && (
        <div
          className={`mb-4 px-4 py-3 rounded-2xl flex items-center justify-between text-xs font-medium border shadow-xs animate-in slide-in-from-top duration-200 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
              : feedback.type === 'error'
              ? 'bg-red-50 text-red-900 border-red-200'
              : 'bg-blue-50 text-blue-900 border-blue-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded-md text-[var(--fg-3)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Unified Filter Tabs & Controls Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5 border-b border-[var(--line-2)] pb-3">
        {/* Left: Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'all', label: 'All', count: statusCounts.all, dot: null },
              { id: 'open', label: 'Open', count: statusCounts.open, dot: 'bg-emerald-500' },
              { id: 'waitlist', label: 'Waitlist', count: statusCounts.waitlist, dot: 'bg-amber-500' },
              { id: 'in_session', label: 'In Session', count: statusCounts.in_session, dot: 'bg-blue-500' },
              { id: 'completed', label: 'Completed', count: statusCounts.completed, dot: 'bg-slate-400' },
            ] as const
          ).map((tab) => {
            const isActive = statusFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id as 'all' | CohortStatus)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-[var(--ink)] text-white shadow-2xs'
                    : 'text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)]'
                }`}
              >
                {tab.dot && (
                  <span className={`w-1.5 h-1.5 rounded-full ${tab.dot}`} />
                )}
                <span>{tab.label}</span>
                <span className={`text-[11px] font-mono ${isActive ? 'opacity-80' : 'text-[var(--dim)]'}`}>
                  ({tab.count})
                </span>
              </button>
            )
          })}
        </div>

        {/* Right: Search, View Toggle, and Primary Create Action */}
        <div className="flex items-center gap-2.5">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-60">
            <Search className="w-3.5 h-3.5 text-[var(--dim)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search cohort or slug..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none transition-colors bg-white shadow-2xs"
            />
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center border border-[var(--line-2)] rounded-xl p-0.5 bg-[var(--canvas-subtle)] shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-[var(--ink)] transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-white shadow-2xs' : 'text-[var(--dim)] hover:text-[var(--ink)]'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg text-[var(--ink)] transition-colors cursor-pointer ${
                viewMode === 'list' ? 'bg-white shadow-2xs' : 'text-[var(--dim)] hover:text-[var(--ink)]'
              }`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Primary Create Button */}
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff73b] border border-[var(--ink)]/15 shadow-2xs transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Cohort</span>
          </button>
        </div>
      </div>

      {/* Cohorts Display */}
      {filteredCohorts.length === 0 ? (
        <div className="bg-white border border-[var(--line-2)] rounded-3xl p-10 text-center my-6 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-[var(--canvas-subtle)] text-[var(--dim)] flex items-center justify-center mx-auto mb-3">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-[var(--ink)] mb-1">
            No cohorts found
          </h3>
          <p className="text-xs text-[var(--fg-3)] max-w-sm mx-auto mb-4">
            Try adjusting your search query or create a new cohort for the upcoming admission term.
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff73b] border border-[var(--ink)]/15 shadow-2xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Cohort</span>
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div
          className={`grid gap-5 ${
            totalGridItems === 2
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
          }`}
        >
          {filteredCohorts.map((cohort) => (
            <CohortCard
              key={cohort.id}
              cohort={cohort}
              onEdit={handleOpenEdit}
              onDelete={handleRequestDelete}
              onRequestStatusChange={handleRequestStatusChange}
            />
          ))}

          {/* Persistent Planning Card always available for next admissions term */}
          {showPlanPlaceholder && (
            <div
              onClick={handleOpenCreate}
              className="border-2 border-dashed border-[var(--line-2)] hover:border-[var(--ink)]/35 hover:bg-white/80 transition-all cursor-pointer group bg-[var(--canvas-subtle)]/35 rounded-2xl p-6 flex flex-col justify-between items-center text-center font-sans h-full min-h-[380px]"
            >
              <div className="w-full flex justify-between items-center text-xs">
                <span className="text-3xs font-mono uppercase tracking-wider text-[var(--fg-3)] bg-white px-2 py-0.5 rounded-md border border-[var(--line-2)] font-medium">
                  Pipeline Planning
                </span>
                <span className="text-3xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  Next Term
                </span>
              </div>

              <div className="my-auto py-4">
                <div className="w-12 h-12 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs group-hover:bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center mx-auto mb-3 transition-colors">
                  <CalendarPlus className="w-5 h-5 text-[var(--ink)] transition-transform group-hover:scale-110" />
                </div>
                <h4 className="text-base font-bold text-[var(--ink)] tracking-tight mb-1">
                  Plan Upcoming Cohort
                </h4>
                <p className="text-xs text-[var(--fg-2)] max-w-xs mx-auto mb-4 leading-relaxed">
                  Schedule start dates, term length, seat capacities, and custom tuition tiers for the next admissions cycle.
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleOpenCreate()
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff73b] border border-[var(--ink)]/15 shadow-2xs transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Schedule Cohort</span>
                </button>
              </div>

              <div className="w-full pt-3 border-t border-[var(--line-2)] text-center">
                <span className="text-3xs text-[var(--fg-3)]">
                  Admissions tip: Opening applications 60–90 days in advance maximizes candidate reach.
                </span>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* List View Table */
        <div className="bg-white border border-[var(--line-2)] rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[var(--canvas-subtle)] border-b border-[var(--line-2)] text-[var(--fg-3)] text-2xs uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Cohort</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Term Dates</th>
                  <th className="px-5 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5">Capacity</th>
                  <th className="px-5 py-3.5">Tuition</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-2)]">
                {filteredCohorts.map((cohort) => (
                  <tr key={cohort.id} className="hover:bg-[var(--canvas-subtle)]/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-[var(--ink)]">{cohort.name}</div>
                      <div className="text-3xs text-[var(--dim)] font-mono">{cohort.slug}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-xs text-[var(--fg-2)] capitalize font-medium">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            cohort.status === 'open'
                              ? 'bg-emerald-500'
                              : cohort.status === 'waitlist'
                              ? 'bg-amber-500'
                              : cohort.status === 'in_session'
                              ? 'bg-blue-500'
                              : 'bg-slate-400'
                          }`}
                        />
                        {cohort.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[var(--fg-2)]">
                      {formatDate(cohort.startDate)} &rarr; {formatDate(cohort.endDate)}
                    </td>
                    <td className="px-5 py-3.5 text-[var(--fg-2)]">
                      <div>{formatDate(cohort.applicationDeadline)}</div>
                      {cohort.balanceDueDate && (
                        <div className="text-3xs text-[var(--fg-3)]">
                          Bal: {formatDate(cohort.balanceDueDate)}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-[var(--fg-2)]">
                      {cohort.confirmedSeats} / {cohort.seatCapacity} seats
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-[var(--ink)]">
                        {formatINR(cohort.launchOfferFee)}
                      </span>
                      <span className="text-3xs text-[var(--dim)] line-through ml-1.5">
                        {formatINR(cohort.standardFee)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {cohort.canDelete && (
                          <button
                            type="button"
                            onClick={() => handleRequestDelete(cohort)}
                            title="Delete mistakenly added cohort"
                            className="px-2 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 transition-colors cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(cohort)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--ink)] bg-[var(--canvas-subtle)] hover:bg-[var(--line-2)] transition-colors cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Cohort Create / Edit Modal */}
      <CohortModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingCohort}
        financialDefaults={financialDefaults}
        onDelete={(c) => {
          const full = initialCohorts.find((x) => x.id === c.id)
          if (full) handleRequestDelete(full)
        }}
      />

      {/* Status Change Confirmation Modal */}
      <CohortConfirmModal
        config={confirmConfig}
        isPending={isPending}
        onClose={() => setConfirmConfig(null)}
        onConfirm={handleConfirmStatusChange}
      />

      {/* Cohort Delete Confirmation Modal */}
      <CohortDeleteModal
        cohort={deletingCohort}
        isOpen={Boolean(deletingCohort)}
        onClose={() => setDeletingCohort(null)}
        onConfirmDelete={handleConfirmDelete}
        isPending={isDeleting}
      />
    </div>
  )
}
