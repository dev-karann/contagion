'use client'

import React, { useState, useTransition, useEffect } from 'react'
import { X, AlertCircle, Loader2, Trash2 } from 'lucide-react'
import { createCohortAction, updateCohortAction, CohortStatus } from '@/app/(admin)/admin/_actions/cohortActions'
import { toInputDate } from '@/app/(admin)/admin/_utils/formatters'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { Drawer } from '@/components/ui/Drawer'

export interface CohortFormData {
  id?: number
  name: string
  slug: string
  status: CohortStatus
  startDate: string | Date
  endDate: string | Date
  applicationDeadline: string | Date
  balanceDueDate?: string | Date | null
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
  canDelete?: boolean
}

export interface CohortFinancialDefaults {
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
}

interface CohortModalProps {
  isOpen: boolean
  onClose: () => void
  initialData?: CohortFormData | null
  financialDefaults?: CohortFinancialDefaults
  onSuccess?: () => void
  onDelete?: (cohort: CohortFormData) => void
}

export default function CohortModal({
  isOpen,
  onClose,
  initialData,
  financialDefaults,
  onSuccess,
  onDelete,
}: CohortModalProps) {
  const isEditing = Boolean(initialData?.id)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const defaultStandardFee = financialDefaults?.standardFee ?? 150000
  const defaultLaunchOfferFee = financialDefaults?.launchOfferFee ?? 130000
  const defaultDepositAmount = financialDefaults?.depositAmount ?? 10000
  const defaultMaxCredits = financialDefaults?.maxCredits ?? 10000
  const defaultHasUiuxAddon = financialDefaults?.hasUiuxAddon ?? true
  const defaultUiuxAddonFee = financialDefaults?.uiuxAddonFee ?? 20000
  const defaultScholarshipHigher = financialDefaults?.scholarshipHigher ?? 20000
  const defaultScholarshipModerate = financialDefaults?.scholarshipModerate ?? 10000
  const defaultScholarshipBasic = financialDefaults?.scholarshipBasic ?? 0
  const defaultAccountCreatedCredit = financialDefaults?.accountCreatedCredit ?? 2000
  const defaultApplicationSubmittedCredit = financialDefaults?.applicationSubmittedCredit ?? 4000
  const defaultReadinessSessionCredit = financialDefaults?.readinessSessionCredit ?? 2000
  const defaultSocialSharePlatformCredit = financialDefaults?.socialSharePlatformCredit ?? 500
  const defaultMaxSocialShareCredit = financialDefaults?.maxSocialShareCredit ?? 2000

  // Form State
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [status, setStatus] = useState<CohortStatus>('open')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [applicationDeadline, setApplicationDeadline] = useState('')
  const [balanceDueDate, setBalanceDueDate] = useState('')
  const [seatCapacity, setSeatCapacity] = useState(12)
  const [standardFee, setStandardFee] = useState(defaultStandardFee)
  const [launchOfferFee, setLaunchOfferFee] = useState(defaultLaunchOfferFee)
  const [depositAmount, setDepositAmount] = useState(defaultDepositAmount)
  const [maxCredits, setMaxCredits] = useState(defaultMaxCredits)
  const [hasUiuxAddon, setHasUiuxAddon] = useState(defaultHasUiuxAddon)
  const [uiuxAddonFee, setUiuxAddonFee] = useState(defaultUiuxAddonFee)
  const [scholarshipHigher, setScholarshipHigher] = useState(defaultScholarshipHigher)
  const [scholarshipModerate, setScholarshipModerate] = useState(defaultScholarshipModerate)
  const [scholarshipBasic, setScholarshipBasic] = useState(defaultScholarshipBasic)
  const [accountCreatedCredit, setAccountCreatedCredit] = useState(defaultAccountCreatedCredit)
  const [applicationSubmittedCredit, setApplicationSubmittedCredit] = useState(defaultApplicationSubmittedCredit)
  const [readinessSessionCredit, setReadinessSessionCredit] = useState(defaultReadinessSessionCredit)
  const [socialSharePlatformCredit, setSocialSharePlatformCredit] = useState(defaultSocialSharePlatformCredit)
  const [maxSocialShareCredit, setMaxSocialShareCredit] = useState(defaultMaxSocialShareCredit)

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '')
      setSlug(initialData.slug || '')
      setStatus(initialData.status || 'open')
      setStartDate(toInputDate(initialData.startDate))
      setEndDate(toInputDate(initialData.endDate))
      setApplicationDeadline(toInputDate(initialData.applicationDeadline))
      setBalanceDueDate(toInputDate(initialData.balanceDueDate))
      setSeatCapacity(initialData.seatCapacity ?? 12)
      setStandardFee(initialData.standardFee ?? defaultStandardFee)
      setLaunchOfferFee(initialData.launchOfferFee ?? defaultLaunchOfferFee)
      setDepositAmount(initialData.depositAmount ?? defaultDepositAmount)
      setMaxCredits(initialData.maxCredits ?? defaultMaxCredits)
      setHasUiuxAddon(initialData.hasUiuxAddon ?? defaultHasUiuxAddon)
      setUiuxAddonFee(initialData.uiuxAddonFee ?? defaultUiuxAddonFee)
      setScholarshipHigher(initialData.scholarshipHigher ?? defaultScholarshipHigher)
      setScholarshipModerate(initialData.scholarshipModerate ?? defaultScholarshipModerate)
      setScholarshipBasic(initialData.scholarshipBasic ?? defaultScholarshipBasic)
      setAccountCreatedCredit(initialData.accountCreatedCredit ?? defaultAccountCreatedCredit)
      setApplicationSubmittedCredit(initialData.applicationSubmittedCredit ?? defaultApplicationSubmittedCredit)
      setReadinessSessionCredit(initialData.readinessSessionCredit ?? defaultReadinessSessionCredit)
      setSocialSharePlatformCredit(initialData.socialSharePlatformCredit ?? defaultSocialSharePlatformCredit)
      setMaxSocialShareCredit(initialData.maxSocialShareCredit ?? defaultMaxSocialShareCredit)
    } else {
      setName('')
      setSlug('')
      setStatus('open')
      setStartDate('2027-01-18')
      setEndDate('2027-04-16')
      setApplicationDeadline('2027-01-11')
      setBalanceDueDate('2027-01-10')
      setSeatCapacity(12)
      setStandardFee(defaultStandardFee)
      setLaunchOfferFee(defaultLaunchOfferFee)
      setDepositAmount(defaultDepositAmount)
      setMaxCredits(defaultMaxCredits)
      setHasUiuxAddon(defaultHasUiuxAddon)
      setUiuxAddonFee(defaultUiuxAddonFee)
      setScholarshipHigher(defaultScholarshipHigher)
      setScholarshipModerate(defaultScholarshipModerate)
      setScholarshipBasic(defaultScholarshipBasic)
      setAccountCreatedCredit(defaultAccountCreatedCredit)
      setApplicationSubmittedCredit(defaultApplicationSubmittedCredit)
      setReadinessSessionCredit(defaultReadinessSessionCredit)
      setSocialSharePlatformCredit(defaultSocialSharePlatformCredit)
      setMaxSocialShareCredit(defaultMaxSocialShareCredit)
    }
    setError(null)
  }, [
    initialData,
    isOpen,
    defaultStandardFee,
    defaultLaunchOfferFee,
    defaultDepositAmount,
    defaultMaxCredits,
    defaultHasUiuxAddon,
    defaultUiuxAddonFee,
    defaultScholarshipHigher,
    defaultScholarshipModerate,
    defaultScholarshipBasic,
    defaultAccountCreatedCredit,
    defaultApplicationSubmittedCredit,
    defaultReadinessSessionCredit,
    defaultSocialSharePlatformCredit,
    defaultMaxSocialShareCredit,
  ])

  if (!isOpen) return null

  const handleNameChange = (val: string) => {
    setName(val)
    if (!isEditing && (!slug || slug === name.toLowerCase().replace(/\s+/g, '-'))) {
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
      setSlug(generated)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError('Cohort name is required.')
      return
    }
    if (!slug.trim()) {
      setError('Cohort slug is required.')
      return
    }
    if (!startDate || !endDate || !applicationDeadline) {
      setError('Please provide start date, end date, and application deadline.')
      return
    }

    const formData = new FormData()
    if (initialData?.id) {
      formData.append('id', String(initialData.id))
    }
    formData.append('name', name.trim())
    formData.append('slug', slug.trim())
    formData.append('status', status)
    formData.append('startDate', startDate)
    formData.append('endDate', endDate)
    formData.append('applicationDeadline', applicationDeadline)
    formData.append('balanceDueDate', balanceDueDate)
    formData.append('seatCapacity', String(seatCapacity))
    formData.append('standardFee', String(standardFee))
    formData.append('launchOfferFee', String(launchOfferFee))
    formData.append('depositAmount', String(depositAmount))
    formData.append('maxCredits', String(maxCredits))
    formData.append('hasUiuxAddon', String(hasUiuxAddon))
    formData.append('uiuxAddonFee', String(uiuxAddonFee))
    formData.append('scholarshipHigher', String(scholarshipHigher))
    formData.append('scholarshipModerate', String(scholarshipModerate))
    formData.append('scholarshipBasic', String(scholarshipBasic))
    formData.append('accountCreatedCredit', String(accountCreatedCredit))
    formData.append('applicationSubmittedCredit', String(applicationSubmittedCredit))
    formData.append('readinessSessionCredit', String(readinessSessionCredit))
    formData.append('socialSharePlatformCredit', String(socialSharePlatformCredit))
    formData.append('maxSocialShareCredit', String(maxSocialShareCredit))

    startTransition(async () => {
      const res = isEditing
        ? await updateCohortAction(formData)
        : await createCohortAction(formData)

      if (res.success) {
        onSuccess?.()
        onClose()
      } else {
        setError(res.error || 'Failed to save cohort')
      }
    })
  }

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      badge={
        <span className="font-mono text-2xs uppercase tracking-wider text-[var(--dim)]">
          {isEditing ? 'Cohort Editor' : 'New Intake'}
        </span>
      }
      title={
        <div className="flex items-center gap-2">
          <span>{isEditing ? `Edit ${initialData?.name || 'Cohort'}` : 'New Cohort'}</span>
        </div>
      }
      description="Configure term schedule, capacity, and tuition rates."
      footer={
        <div className="flex items-center justify-between w-full">
          <div>
            {isEditing && initialData?.canDelete && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onDelete(initialData)
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 transition-colors cursor-pointer shadow-2xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Cohort</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-3.5 py-2 rounded-xl text-xs font-medium text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] border border-[var(--line-2)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="cohort-editor-form"
              disabled={isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff73b] border border-[var(--ink)]/15 shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isEditing ? 'Save Changes' : 'Create Cohort'}</span>
            </button>
          </div>
        </div>
      }
    >
      <form id="cohort-editor-form" onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-800 text-xs">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Basic Identification */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--ink)] mb-1">
                Cohort Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Cohort 1 (Winter 2027)"
                className="w-full px-3 py-2 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--ink)] mb-1">
                Slug (URL Identifier)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. cohort-1"
                className="w-full px-3 py-2 rounded-lg border border-[var(--line-2)] font-mono text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--ink)] mb-1">
                Status
              </label>
              <CustomSelect
                value={status}
                onChange={(val) => setStatus(val as CohortStatus)}
                options={[
                  { value: 'draft', label: 'Draft', dotColor: 'bg-slate-400' },
                  { value: 'open', label: 'Open', dotColor: 'bg-emerald-500' },
                  { value: 'waitlist', label: 'Waitlist', dotColor: 'bg-amber-500' },
                  { value: 'in_session', label: 'In Session', dotColor: 'bg-blue-500' },
                  { value: 'completed', label: 'Completed', dotColor: 'bg-purple-500' },
                ]}
              />
            </div>
          </div>

          {/* 2. Schedule Dates */}
          <div className="border-t border-[var(--line-2)] pt-3.5">
            <span className="text-xs font-medium text-[var(--fg-3)] block mb-2.5">
              Dates & Deadlines
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    const newStart = e.target.value
                    setStartDate(newStart)
                    if (newStart) {
                      const d = new Date(newStart)
                      if (!isNaN(d.getTime())) {
                        const bDate = new Date(d.getTime() - 8 * 24 * 60 * 60 * 1000)
                        setBalanceDueDate(bDate.toISOString().split('T')[0])
                      }
                    }
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">
                  Application Deadline
                </label>
                <input
                  type="date"
                  value={applicationDeadline}
                  onChange={(e) => setApplicationDeadline(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">
                  Balance Due Date
                </label>
                <input
                  type="date"
                  value={balanceDueDate}
                  onChange={(e) => setBalanceDueDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 3. Capacity & Core Tuition */}
          <div className="border-t border-[var(--line-2)] pt-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--ink)] block">
                Capacity &amp; Tuition Rates
              </span>
              <span className="text-[10.5px] font-mono text-[var(--fg-3)] bg-[var(--canvas-subtle)] px-2 py-0.5 rounded border border-[var(--line-2)]">
                Deductions apply to Launch Offer
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">
                  Seat Capacity
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={seatCapacity}
                  onChange={(e) => setSeatCapacity(parseInt(e.target.value, 10) || 12)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">
                  Seat Deposit (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(parseInt(e.target.value, 10) || 10000)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">
                  Standard Fee (₹)
                </label>
                <input
                  type="number"
                  min="10000"
                  step="1000"
                  value={standardFee}
                  onChange={(e) => setStandardFee(parseInt(e.target.value, 10) || 150000)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                  required
                />
                <span className="text-[10.5px] text-[var(--dim)] mt-0.5 block">Full reference tuition before launch offer</span>
              </div>

              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1 font-semibold text-[var(--ink)]">
                  Launch Offer Fee (₹)
                </label>
                <input
                  type="number"
                  min="10000"
                  step="1000"
                  value={launchOfferFee}
                  onChange={(e) => setLaunchOfferFee(parseInt(e.target.value, 10) || 130000)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] font-semibold focus:border-[var(--yellow)] focus:outline-none"
                  required
                />
                <span className="text-[10.5px] text-emerald-700 font-medium mt-0.5 block">Baseline fee from which all discounts apply</span>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-[var(--fg-2)] mb-1">
                  Max Deductible Milestone Credits (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  max="50000"
                  step="500"
                  value={maxCredits}
                  onChange={(e) => setMaxCredits(parseInt(e.target.value, 10) || 10000)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                  required
                />
                <span className="text-[10.5px] text-[var(--dim)] mt-0.5 block">Max credits ring ceiling (e.g. ₹10,000 deducted from Launch Offer)</span>
              </div>
            </div>
          </div>

          {/* 4. Admissions Milestone Credits Breakdown */}
          <div className="border-t border-[var(--line-2)] pt-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-[var(--ink)] block">
                  Admissions Milestone Credit Values
                </span>
                <p className="text-[11px] text-[var(--fg-3)] mt-0.5">
                  Configure credit amounts awarded per milestone for candidates in this cohort. Deducted from the Launch Offer.
                </p>
              </div>
              <span className="text-[10.5px] font-mono text-[var(--fg-3)] bg-[var(--canvas-subtle)] px-2 py-0.5 rounded border border-[var(--line-2)]">
                Ceiling: ₹{maxCredits.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">
                  Create Account (+₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={accountCreatedCredit}
                  onChange={(e) => setAccountCreatedCredit(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono focus:border-[var(--yellow)] focus:outline-none"
                  required
                />
                <span className="text-[10.5px] text-[var(--dim)] mt-0.5 block">Default: ₹2,000</span>
              </div>

              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">
                  Application Submitted (+₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={applicationSubmittedCredit}
                  onChange={(e) => setApplicationSubmittedCredit(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono focus:border-[var(--yellow)] focus:outline-none"
                  required
                />
                <span className="text-[10.5px] text-[var(--dim)] mt-0.5 block">Default: ₹4,000</span>
              </div>

              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">
                  Saturday Session (+₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={readinessSessionCredit}
                  onChange={(e) => setReadinessSessionCredit(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono focus:border-[var(--yellow)] focus:outline-none"
                  required
                />
                <span className="text-[10.5px] text-[var(--dim)] mt-0.5 block">Default: ₹2,000</span>
              </div>

              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">
                  Social Share / Platform (+₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={socialSharePlatformCredit}
                  onChange={(e) => setSocialSharePlatformCredit(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono focus:border-[var(--yellow)] focus:outline-none"
                  required
                />
                <span className="text-[10.5px] text-[var(--dim)] mt-0.5 block">Default: ₹500</span>
              </div>

              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">
                  Max Social Share Bonus (+₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={maxSocialShareCredit}
                  onChange={(e) => setMaxSocialShareCredit(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono focus:border-[var(--yellow)] focus:outline-none"
                  required
                />
                <span className="text-[10.5px] text-[var(--dim)] mt-0.5 block">Default: ₹2,000</span>
              </div>
            </div>
          </div>

          {/* 4. Maximum Scholarship Award */}
          <div className="border-t border-[var(--line-2)] pt-3.5 space-y-3">
            <div>
              <span className="text-xs font-semibold text-[var(--ink)] block">
                Maximum Scholarship (-₹)
              </span>
              <p className="text-[11px] text-[var(--fg-3)] mt-0.5">
                Maximum merit scholarship that admissions can grant off the Launch Offer for candidates in this cohort.
              </p>
            </div>

            <div>
              <label className="block text-xs text-[var(--fg-2)] mb-1">
                Max Scholarship Amount (-₹)
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                value={scholarshipHigher}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10) || 0
                  setScholarshipHigher(val)
                  setScholarshipModerate(Math.round(val / 2))
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono focus:border-[var(--yellow)] focus:outline-none"
                required
              />
              <span className="text-[10.5px] text-[var(--dim)] mt-0.5 block">
                Default: ₹20,000 off Launch Offer
              </span>
            </div>
          </div>

          {/* 5. Add-on Module (Separate Section) */}
          <div className="border-t border-[var(--line-2)] pt-3.5 space-y-3">
            <div className="rounded-xl border border-[var(--line-2)] p-3.5 bg-slate-50/60 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-[var(--ink)] cursor-pointer select-none" htmlFor="cohort-has-uiux-addon">
                      UI/UX Crash Course Add-on
                    </label>
                    <span className={`text-3xs font-mono font-medium px-1.5 py-0.5 rounded ${
                      hasUiuxAddon
                        ? 'bg-yellow/40 text-ink border border-yellow/60 font-semibold'
                        : 'bg-slate-200/70 text-slate-500 border border-slate-300'
                    }`}>
                      {hasUiuxAddon ? `+₹${uiuxAddonFee.toLocaleString('en-IN')}` : 'Disabled'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--fg-3)] mt-0.5">
                    4-week foundation course in Pune for learners without a prior UI/UX background.
                  </p>
                </div>

                <label className="relative inline-flex items-center cursor-pointer mt-0.5 shrink-0">
                  <input
                    id="cohort-has-uiux-addon"
                    type="checkbox"
                    checked={hasUiuxAddon}
                    onChange={(e) => setHasUiuxAddon(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--ink)]"></div>
                </label>
              </div>

              {hasUiuxAddon && (
                <div className="pt-2.5 border-t border-[var(--line-2)]/60">
                  <label className="block text-xs text-[var(--fg-2)] mb-1">
                    Add-on Fee (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={uiuxAddonFee}
                    onChange={(e) => setUiuxAddonFee(parseInt(e.target.value, 10) || 20000)}
                    className="w-full sm:w-48 px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono focus:border-[var(--yellow)] focus:outline-none bg-white"
                    required
                  />
                </div>
              )}
            </div>
          </div>

          </form>
    </Drawer>
  )
}
