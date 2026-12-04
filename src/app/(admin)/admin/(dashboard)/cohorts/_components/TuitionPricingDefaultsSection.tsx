'use client'

import React, { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Zap, Check, Edit3, X, Loader2, Sparkles } from 'lucide-react'
import { updateCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { formatINR } from '@/app/(admin)/admin/_utils/formatters'
import { Drawer } from '@/components/ui/Drawer'

interface TuitionPricingDefaultsSectionProps {
  initialStandardFee: number
  initialLaunchOfferFee: number
  initialDepositAmount: number
  initialMaxCredits: number
  initialUiuxAddonFee?: number
}

export default function TuitionPricingDefaultsSection({
  initialStandardFee,
  initialLaunchOfferFee,
  initialDepositAmount,
  initialMaxCredits,
  initialUiuxAddonFee = 20000,
}: TuitionPricingDefaultsSectionProps) {
  const router = useRouter()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const [savedData, setSavedData] = useState({
    standardFee: initialStandardFee,
    launchOfferFee: initialLaunchOfferFee,
    depositAmount: initialDepositAmount,
    maxMilestoneCredits: initialMaxCredits,
    uiuxAddonFee: initialUiuxAddonFee,
  })

  const [formData, setFormData] = useState({ ...savedData })

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text })
    setTimeout(() => {
      setToast(null)
    }, 3500)
  }

  const handleOpenModal = () => {
    setFormData({ ...savedData })
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setFormData({ ...savedData })
    setIsModalOpen(false)
  }

  const handleSave = () => {
    startTransition(async () => {
      try {
        const res = await updateCampusSettingsAction({
          standardFee: Number(formData.standardFee),
          launchOfferFee: Number(formData.launchOfferFee),
          depositAmount: Number(formData.depositAmount),
          maxMilestoneCredits: Number(formData.maxMilestoneCredits),
          uiuxAddonFee: Number(formData.uiuxAddonFee),
        })

        if (res.success && res.settings) {
          setSavedData({
            standardFee: res.settings.standardFee,
            launchOfferFee: res.settings.launchOfferFee,
            depositAmount: res.settings.depositAmount,
            maxMilestoneCredits: res.settings.maxMilestoneCredits,
            uiuxAddonFee: res.settings.uiuxAddonFee,
          })
          setIsModalOpen(false)
          showToast('success', 'Tuition & milestone financial defaults updated!')
          router.refresh()
        } else {
          showToast('error', res.error || 'Failed to update financial defaults.')
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error updating financial defaults.'
        showToast('error', msg)
      }
    })
  }

  const savings = Math.max(0, formData.standardFee - formData.launchOfferFee)
  const floorFee = Math.max(0, formData.launchOfferFee - formData.maxMilestoneCredits)

  return (
    <>
      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-3 duration-200">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold shadow-2xl border ${
              toast.type === 'success'
                ? 'bg-[var(--ink)] text-white border-white/10'
                : 'bg-red-900 text-white border-red-700'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                toast.type === 'success' ? 'bg-[var(--yellow)]' : 'bg-red-400'
              }`}
            />
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      {/* Structured Baseline Summary Card with Generous Breathing Room */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-4 shadow-2xs font-sans transition-all duration-150">
        {/* Top Header of Card */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--line-2)]/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[var(--yellow)]/30 text-[var(--ink)] flex items-center justify-center shrink-0">
              <Zap className="w-3.5 h-3.5 text-[var(--ink)]" />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-[var(--ink)] tracking-tight">
                Tuition &amp; Milestone Baseline
              </span>
              <span className="text-3xs font-mono uppercase tracking-wider text-[var(--fg-3)] bg-[var(--canvas-subtle)] px-2 py-0.5 rounded-md border border-[var(--line-2)] font-medium">
                Institute Defaults
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-[var(--canvas-subtle)] text-xs font-medium text-[var(--ink)] transition-colors cursor-pointer shadow-2xs shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5 text-[var(--fg-2)]" />
            <span>Edit Defaults</span>
          </button>
        </div>

        {/* 5 Structured Metric Cells with Generous Breathing Room */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-3">
          {/* Cell 1: Standard Fee */}
          <div className="bg-[var(--canvas-subtle)]/50 rounded-xl p-2.5 border border-[var(--line-2)]/60 flex flex-col justify-between">
            <span className="text-2xs text-[var(--fg-3)] font-medium block mb-0.5">
              Standard Fee
            </span>
            <span className="text-base font-semibold text-[var(--ink)] tracking-tight">
              {formatINR(savedData.standardFee)}
            </span>
            <span className="text-3xs text-[var(--dim)] mt-1">
              Base full tuition
            </span>
          </div>

          {/* Cell 2: Launch Offer */}
          <div className="bg-emerald-50/40 rounded-xl p-2.5 border border-emerald-200/60 flex flex-col justify-between">
            <span className="text-2xs text-emerald-800 font-medium block mb-0.5">
              Launch Offer
            </span>
            <span className="text-base font-semibold text-emerald-700 tracking-tight">
              {formatINR(savedData.launchOfferFee)}
            </span>
            <span className="text-3xs text-emerald-600 font-medium mt-1">
              Save {formatINR(savedData.standardFee - savedData.launchOfferFee)}
            </span>
          </div>

          {/* Cell 3: Seat Deposit */}
          <div className="bg-[var(--canvas-subtle)]/50 rounded-xl p-2.5 border border-[var(--line-2)]/60 flex flex-col justify-between">
            <span className="text-2xs text-[var(--fg-3)] font-medium block mb-0.5">
              Seat Deposit
            </span>
            <span className="text-base font-semibold text-[var(--ink)] tracking-tight">
              {formatINR(savedData.depositAmount)}
            </span>
            <span className="text-3xs text-[var(--dim)] mt-1">
              Admissions lock
            </span>
          </div>

          {/* Cell 4: Max Milestone */}
          <div className="bg-[var(--canvas-subtle)]/50 rounded-xl p-2.5 border border-[var(--line-2)]/60 flex flex-col justify-between">
            <span className="text-2xs text-[var(--fg-3)] font-medium block mb-0.5">
              Max Milestone
            </span>
            <span className="text-base font-semibold text-[var(--ink)] tracking-tight">
              {formatINR(savedData.maxMilestoneCredits)}
            </span>
            <span className="text-3xs text-[var(--dim)] mt-1">
              Deductible credit
            </span>
          </div>

          {/* Cell 5: UI/UX Add-on */}
          <div className="bg-[var(--canvas-subtle)]/50 rounded-xl p-2.5 border border-[var(--line-2)]/60 flex flex-col justify-between col-span-2 sm:col-span-1">
            <span className="text-2xs text-[var(--fg-3)] font-medium block mb-0.5">
              UI/UX Add-on
            </span>
            <span className="text-base font-semibold text-[var(--ink)] tracking-tight">
              {formatINR(savedData.uiuxAddonFee)}
            </span>
            <span className="text-3xs text-[var(--dim)] mt-1">
              Optional foundation
            </span>
          </div>
        </div>
      </div>

      {/* Edit Defaults Drawer */}
      <Drawer
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        size="lg"
        badge={
          <span className="text-3xs font-mono uppercase bg-slate-100 text-[var(--fg-3)] px-1.5 py-0.5 rounded">
            Baseline Defaults
          </span>
        }
        title={
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-600" />
            <span>Tuition &amp; Milestone Financial Defaults</span>
          </div>
        }
        description="Applied as default baseline when creating cohorts and public tuition displays."
        footer={
          <div className="flex items-center justify-end gap-2.5 w-full">
            <button
              type="button"
              onClick={handleCloseModal}
              disabled={isPending}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isPending}
              className="px-4 py-2 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-bold text-xs transition-colors disabled:opacity-50 cursor-pointer shadow-sm flex items-center gap-1.5"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Financial Defaults</span>
                </>
              )}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          {/* Input Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {/* Standard Fee */}
              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                  Standard Fee (INR)
                </label>
                <input
                  type="number"
                  value={formData.standardFee}
                  onChange={(e) => setFormData({ ...formData, standardFee: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors"
                />
                <div className="flex items-center justify-between mt-1 px-0.5 text-2xs">
                  <span className="font-mono text-[var(--ink)] font-semibold">
                    {formatINR(formData.standardFee)}
                  </span>
                  <span className="text-[11px] text-[var(--dim)]">Base full tuition</span>
                </div>
              </div>

              {/* Launch Offer Fee */}
              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                  Launch Offer Fee (INR)
                </label>
                <input
                  type="number"
                  value={formData.launchOfferFee}
                  onChange={(e) => setFormData({ ...formData, launchOfferFee: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors"
                />
                <div className="flex items-center justify-between mt-1 px-0.5 text-2xs">
                  <span className="font-mono text-emerald-700 font-semibold">
                    {formatINR(formData.launchOfferFee)}
                  </span>
                  <span className="text-[11px] text-emerald-600 font-medium">
                    Save {formatINR(savings)}
                  </span>
                </div>
              </div>

              {/* Seat Deposit */}
              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                  Seat Deposit (INR)
                </label>
                <input
                  type="number"
                  value={formData.depositAmount}
                  onChange={(e) => setFormData({ ...formData, depositAmount: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors"
                />
                <div className="flex items-center justify-between mt-1 px-0.5 text-2xs">
                  <span className="font-mono text-[var(--ink)] font-semibold">
                    {formatINR(formData.depositAmount)}
                  </span>
                  <span className="text-[11px] text-[var(--dim)]">Seat booking fee</span>
                </div>
              </div>

              {/* Max Milestone Credits */}
              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                  Max Milestone Credits
                </label>
                <input
                  type="number"
                  value={formData.maxMilestoneCredits}
                  onChange={(e) => setFormData({ ...formData, maxMilestoneCredits: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors"
                />
                <div className="flex items-center justify-between mt-1 px-0.5 text-2xs">
                  <span className="font-mono text-[var(--ink)] font-semibold">
                    {formatINR(formData.maxMilestoneCredits)}
                  </span>
                  <span className="text-[11px] text-[var(--dim)]">Max credit deductions</span>
                </div>
              </div>

              {/* UI/UX Crash Course Add-on Baseline */}
              <div className="sm:col-span-2">
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                  UI/UX Crash Course Add-on (INR)
                </label>
                <input
                  type="number"
                  value={formData.uiuxAddonFee}
                  onChange={(e) => setFormData({ ...formData, uiuxAddonFee: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors"
                />
                <div className="flex items-center justify-between mt-1 px-0.5 text-2xs">
                  <span className="font-mono text-[var(--ink)] font-semibold">
                    {formatINR(formData.uiuxAddonFee)}
                  </span>
                  <span className="text-[11px] text-[var(--dim)]">4-week crash course add-on baseline fee</span>
                </div>
              </div>
            </div>

            {/* Live Calculation Callout */}
            <div className="rounded-xl border border-[var(--line-2)] bg-slate-50/70 p-3 space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--fg-2)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Launch Advantage:
                </span>
                <span className="font-semibold text-emerald-700">Save {formatINR(savings)} off standard fee</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[var(--dim)] pt-1 border-t border-[var(--line-2)]">
                <span>Net Tuition Floor (after max credits):</span>
                <span className="font-mono font-semibold text-[var(--ink)]">{formatINR(floorFee)}</span>
              </div>
            </div>

            </div>
      </Drawer>
    </>
  )
}
