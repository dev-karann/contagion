'use client'

import React from 'react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { ArrowLeft, Sparkles, Receipt, CheckCircle2, CreditCard, Building2 } from 'lucide-react'
import type { PaymentGateway } from '@/db/schema'
import { AssignedGatewayCard } from './AssignedGatewayCard'

export interface FeesTabProps {
  isEditMode: boolean
  credits: number
  scholarshipBand: string
  handleScholarshipBandChange: (band: string) => void
  scholarshipAmount: number
  setScholarshipAmount: (val: number) => void
  additionalDiscount: number
  setAdditionalDiscount: (val: number) => void
  additionalDiscountReason: string
  setAdditionalDiscountReason: (val: string) => void
  hasUiuxAddon: boolean
  setHasUiuxAddon: (val: boolean) => void
  uiuxAddonFee: number
  setUiuxAddonFee: (val: number) => void
  financialDefaults?: {
    standardFee?: number
    launchOfferFee?: number
    depositAmount?: number
    maxMilestoneCredits?: number
    uiuxAddonFee?: number
    scholarshipHigher?: number
    scholarshipModerate?: number
    scholarshipBasic?: number
    hasUiuxAddon?: boolean
  }
  netPayableFee: number
  baseFee: number
  paymentOption: string
  handlePaymentOptionChange: (opt: string) => void
  applyCreditsToEmi?: boolean
  handleToggleApplyCreditsToEmi?: (val: boolean) => void
  applyScholarshipToEmi?: boolean
  handleToggleApplyScholarshipToEmi?: (val: boolean) => void
  seatConfirmedAt: string
  setSeatConfirmedAt: (val: string) => void
  depositPaid: boolean
  setDepositPaid: (val: boolean) => void
  depositPaidAt: string
  setDepositPaidAt: (val: string) => void
  depositAmount: number
  depositTransactionRef: string
  setDepositTransactionRef: (val: string) => void
  depositNotes: string
  setDepositNotes: (val: string) => void
  seatConfirmed: boolean
  setSeatConfirmed: (val: boolean) => void
  totalPaid: number
  balanceDue: number
  remainingFee: number
  remainingPaid: boolean
  setRemainingPaid: (val: boolean) => void
  remainingPaidAt: string
  setRemainingPaidAt: (val: string) => void
  remainingTransactionRef: string
  setRemainingTransactionRef: (val: string) => void
  remainingNotes: string
  setRemainingNotes: (val: string) => void
  installments: Array<{
    number: number
    label: string
    amount: number
    dueDate?: string
    paid: boolean
    paidAt?: string
    transactionRef?: string
    notes?: string
  }>
  handleToggleInstallmentPaid: (idx: number) => void
  handleUpdateInstallment: (idx: number, field: 'transactionRef' | 'notes' | 'dueDate' | 'amount', value: any) => void
  handleRegenerateInstallments: () => void
  generateEqualInstallments: (balanceToSplit: number) => Array<{
    number: number
    label: string
    amount: number
    dueDate?: string
    paid: boolean
    paidAt?: string
    transactionRef?: string
    notes?: string
  }>
  paymentNotes: string
  setPaymentNotes: (val: string) => void
  onSwitchToCredits?: () => void
  paymentGatewayId?: string | null
  setPaymentGatewayId?: (val: string) => void
  paymentGateways?: PaymentGateway[]
}

export const FeesTab: React.FC<FeesTabProps> = ({
  isEditMode,
  credits,
  scholarshipBand,
  handleScholarshipBandChange,
  scholarshipAmount,
  setScholarshipAmount,
  additionalDiscount,
  setAdditionalDiscount,
  additionalDiscountReason,
  setAdditionalDiscountReason,
  hasUiuxAddon,
  setHasUiuxAddon,
  uiuxAddonFee,
  setUiuxAddonFee,
  financialDefaults,
  netPayableFee,
  baseFee,
  paymentOption,
  handlePaymentOptionChange,
  applyCreditsToEmi = false,
  handleToggleApplyCreditsToEmi,
  applyScholarshipToEmi = false,
  handleToggleApplyScholarshipToEmi,
  seatConfirmedAt,
  setSeatConfirmedAt,
  depositPaid,
  setDepositPaid,
  depositPaidAt,
  setDepositPaidAt,
  depositAmount,
  depositTransactionRef,
  setDepositTransactionRef,
  depositNotes,
  setDepositNotes,
  seatConfirmed,
  setSeatConfirmed,
  totalPaid,
  balanceDue,
  remainingFee,
  remainingPaid,
  setRemainingPaid,
  remainingPaidAt,
  setRemainingPaidAt,
  remainingTransactionRef,
  setRemainingTransactionRef,
  remainingNotes,
  setRemainingNotes,
  installments,
  handleToggleInstallmentPaid,
  handleUpdateInstallment,
  handleRegenerateInstallments,
  generateEqualInstallments,
  paymentNotes,
  setPaymentNotes,
  onSwitchToCredits,
  paymentGatewayId,
  setPaymentGatewayId,
  paymentGateways = [],
}) => {
  const standardTuition = financialDefaults?.standardFee ?? 150000
  const launchOffer = financialDefaults?.launchOfferFee ?? baseFee ?? 130000
  const effectiveAddonFee = financialDefaults?.uiuxAddonFee ?? uiuxAddonFee ?? 20000

  // Preset pill click handler
  const handlePresetScholarship = (amt: number) => {
    setScholarshipAmount(amt)
    if (amt >= 20000) handleScholarshipBandChange('higher_100')
    else if (amt >= 10000) handleScholarshipBandChange('moderate_80')
    else if (amt > 0) handleScholarshipBandChange('custom')
    else handleScholarshipBandChange('none')
  }

  return (
    <div className="bg-white rounded-xl border border-[var(--line-2)] p-6 shadow-2xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink)] tracking-tight">
            Tuition, Add-ons &amp; Payments
          </h2>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">
            Configure commercial pricing, merit scholarships, add-ons, and track payment schedules with bank UTR IDs.
          </p>
        </div>

        {onSwitchToCredits && (
          <button
            type="button"
            onClick={onSwitchToCredits}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--ink)] bg-[var(--canvas-subtle)] hover:bg-[var(--line-2)] border border-[var(--line-2)] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[var(--dim)]" />
            <span>Milestone Credits (₹{credits.toLocaleString('en-IN')})</span>
          </button>
        )}
      </div>

      {/* Pricing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Standard Fee (Reference) */}
        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Standard Tuition Fee (₹)
          </label>
          <input
            type="number"
            disabled={true}
            readOnly
            value={standardTuition}
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--dim)] font-mono bg-slate-50 cursor-not-allowed"
          />
          <p className="text-[11px] text-[var(--dim)] mt-1">
            Published full institute tuition.
          </p>
        </div>

        {/* Launch Offer Fee (Baseline) */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-[var(--ink)]">
              Launch Offer Base (₹)
            </label>
            <span className="text-3xs font-semibold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
              Deductions Baseline
            </span>
          </div>
          <input
            type="number"
            disabled={true}
            readOnly
            value={launchOffer}
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono font-bold bg-slate-50 cursor-not-allowed"
          />
          <p className="text-[11px] text-emerald-700 font-medium mt-1">
            Baseline offer rate from which all candidate deductions are subtracted.
          </p>
        </div>

        {/* Milestone Credits Applied */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-[var(--ink)]">
              Milestone Credits Applied (₹)
            </label>
            {onSwitchToCredits && (
              <button
                type="button"
                onClick={onSwitchToCredits}
                className="text-3xs font-semibold text-[var(--blue-link)] hover:underline cursor-pointer"
              >
                View / Edit Milestones →
              </button>
            )}
          </div>
          <input
            type="number"
            disabled={true}
            readOnly
            value={credits}
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono bg-slate-50/80 cursor-not-allowed"
          />
          <p className="text-[11px] text-[var(--dim)] mt-1">
            Deducted from Launch Offer (Account + Application + Saturday + Social Shares).
          </p>
        </div>

        {/* Scholarship Amount (₹) - Active Direct Input */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-[var(--ink)]">
              Scholarship Amount (₹)
            </label>
            {scholarshipAmount > 0 && (
              <span className="text-3xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                -₹{scholarshipAmount.toLocaleString('en-IN')} Merit Award
              </span>
            )}
          </div>
          <input
            type="number"
            min="0"
            max="130000"
            disabled={!isEditMode}
            value={scholarshipAmount === 0 ? '' : scholarshipAmount}
            onChange={(e) => {
              const raw = e.target.value
              if (raw === '') {
                setScholarshipAmount(0)
                handleScholarshipBandChange('none')
                return
              }
              const val = Math.max(0, parseInt(raw, 10) || 0)
              setScholarshipAmount(val)
              if (val >= 20000) handleScholarshipBandChange('higher_100')
              else if (val >= 10000) handleScholarshipBandChange('moderate_80')
              else if (val > 0) handleScholarshipBandChange('custom')
              else handleScholarshipBandChange('none')
            }}
            placeholder="0"
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono font-bold focus:border-[var(--yellow)] focus:outline-none transition-colors disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed"
          />

          {/* Quick preset pills */}
          {isEditMode ? (
            <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
              <span className="text-3xs text-[var(--dim)]">Quick add:</span>
              <button
                type="button"
                onClick={() => handlePresetScholarship(20000)}
                className={`px-2 py-0.5 rounded text-3xs font-mono font-semibold transition-colors cursor-pointer ${
                  scholarshipAmount === 20000
                    ? 'bg-[var(--ink)] text-white'
                    : 'bg-slate-100 text-[var(--ink)] hover:bg-slate-200 border border-slate-200'
                }`}
              >
                ₹20,000 (Max)
              </button>
              <button
                type="button"
                onClick={() => handlePresetScholarship(10000)}
                className={`px-2 py-0.5 rounded text-3xs font-mono font-semibold transition-colors cursor-pointer ${
                  scholarshipAmount === 10000
                    ? 'bg-[var(--ink)] text-white'
                    : 'bg-slate-100 text-[var(--ink)] hover:bg-slate-200 border border-slate-200'
                }`}
              >
                ₹10,000
              </button>
              <button
                type="button"
                onClick={() => handlePresetScholarship(5000)}
                className={`px-2 py-0.5 rounded text-3xs font-mono font-semibold transition-colors cursor-pointer ${
                  scholarshipAmount === 5000
                    ? 'bg-[var(--ink)] text-white'
                    : 'bg-slate-100 text-[var(--ink)] hover:bg-slate-200 border border-slate-200'
                }`}
              >
                ₹5,000
              </button>
              <button
                type="button"
                onClick={() => handlePresetScholarship(0)}
                className={`px-2 py-0.5 rounded text-3xs font-mono font-semibold transition-colors cursor-pointer ${
                  scholarshipAmount === 0
                    ? 'bg-[var(--ink)] text-white'
                    : 'bg-slate-100 text-[var(--ink)] hover:bg-slate-200 border border-slate-200'
                }`}
              >
                ₹0 (None)
              </button>
            </div>
          ) : (
            <p className="text-[11px] text-[var(--dim)] mt-1">
              {scholarshipAmount > 0
                ? `Merit award: ₹${scholarshipAmount.toLocaleString('en-IN')}`
                : 'No scholarship awarded.'}
            </p>
          )}
        </div>

        {/* Additional Discount (₹) */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-[var(--ink)]">
              Additional Discount / Waiver (₹)
            </label>
            {additionalDiscount > 0 && (
              <span className="text-3xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                -₹{additionalDiscount.toLocaleString('en-IN')} off
              </span>
            )}
          </div>
          <input
            type="number"
            disabled={!isEditMode}
            value={additionalDiscount}
            onChange={(e) => setAdditionalDiscount(Math.max(0, Number(e.target.value) || 0))}
            placeholder="e.g. 5000"
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono focus:border-[var(--yellow)] focus:outline-none transition-colors disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed"
          />
          <input
            type="text"
            disabled={!isEditMode}
            value={additionalDiscountReason}
            onChange={(e) => setAdditionalDiscountReason(e.target.value)}
            placeholder="Discount reason (e.g. Director's Special Waiver / Early Bird)"
            className="w-full mt-1.5 px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-[11px] text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none disabled:bg-slate-50/70 disabled:text-slate-600"
          />
        </div>

        {/* UI/UX Crash Course Add-on (Cohort Default Pricing) */}
        <div className="rounded-xl border border-[var(--line-2)] p-3.5 bg-slate-50/60">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-[var(--ink)] cursor-pointer select-none" htmlFor="has-uiux-addon-toggle">
                  UI/UX Crash Course Add-on
                </label>
                <span className={`text-3xs font-mono font-medium px-1.5 py-0.5 rounded ${
                  hasUiuxAddon
                    ? 'bg-yellow/40 text-ink border border-yellow/60 font-semibold'
                    : 'bg-slate-200/70 text-slate-500 border border-slate-300'
                }`}>
                  +₹{effectiveAddonFee.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="text-[11px] text-[var(--fg-3)] mt-0.5">
                4-week foundation course in Pune for learners without a prior UI/UX background.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer mt-0.5 shrink-0">
              <input
                id="has-uiux-addon-toggle"
                type="checkbox"
                disabled={!isEditMode}
                checked={hasUiuxAddon}
                onChange={(e) => {
                  const checked = e.target.checked
                  setHasUiuxAddon(checked)
                  if (checked && setUiuxAddonFee) {
                    setUiuxAddonFee(effectiveAddonFee)
                  }
                }}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--ink)] disabled:opacity-50"></div>
            </label>
          </div>
        </div>

        {/* Net Payable Fee (₹) */}
        <div className="md:col-span-2 rounded-2xl border-2 border-[var(--ink)] bg-slate-50 p-4 space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
              Net Payable Fee (₹)
            </label>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
              Minimum Floor: ₹1,00,000
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[var(--ink)] font-mono">
              ₹{netPayableFee.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-[var(--fg-3)]">
              (Balance due after ₹{depositAmount.toLocaleString('en-IN')} deposit: ₹{remainingFee.toLocaleString('en-IN')})
            </span>
          </div>
          {paymentOption === 'instalments_4x' ? (
            <p className="text-[11px] text-[var(--fg-2)] pt-1">
              Auto-calculated (4× EMI Plan): ₹{launchOffer.toLocaleString('en-IN')} Launch Offer
              {applyScholarshipToEmi && scholarshipAmount > 0
                ? ` − ₹${scholarshipAmount.toLocaleString('en-IN')} scholarship (allowed on EMI)`
                : scholarshipAmount > 0
                ? ` [₹${scholarshipAmount.toLocaleString('en-IN')} scholarship not applied on EMI]`
                : ''}
              {applyCreditsToEmi && credits > 0
                ? ` − ₹${credits.toLocaleString('en-IN')} credits (allowed on EMI)`
                : credits > 0
                ? ` [₹${credits.toLocaleString('en-IN')} credits not applied on EMI]`
                : ''}
              {additionalDiscount > 0 ? ` − ₹${additionalDiscount.toLocaleString('en-IN')} waiver` : ''}
              {hasUiuxAddon ? ` + ₹${effectiveAddonFee.toLocaleString('en-IN')} (UI/UX Add-on)` : ''}.
            </p>
          ) : (
            <p className="text-[11px] text-[var(--fg-2)] pt-1">
              Auto-calculated (One-Time Payment): ₹{launchOffer.toLocaleString('en-IN')} Launch Offer
              {scholarshipAmount > 0 ? ` − ₹${scholarshipAmount.toLocaleString('en-IN')} scholarship` : ''}
              {credits > 0 ? ` − ₹${credits.toLocaleString('en-IN')} credits` : ''}
              {additionalDiscount > 0 ? ` − ₹${additionalDiscount.toLocaleString('en-IN')} waiver` : ''}
              {hasUiuxAddon ? ` + ₹${effectiveAddonFee.toLocaleString('en-IN')} (UI/UX Add-on)` : ''}.
            </p>
          )}
        </div>

        {/* Selected Payment Option */}
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Selected Payment Option
          </label>
          <CustomSelect
            disabled={!isEditMode}
            value={paymentOption}
            onChange={(val) => handlePaymentOptionChange(val)}
            options={[
              { value: 'unpaid', label: 'Unpaid / Pending Choice' },
              { value: 'one_time', label: 'One-time Payment' },
              { value: 'instalments_4x', label: '4 × Equal Monthly Instalments' },
            ]}
            sizeVariant="sm"
          />
        </div>

        {/* Assigned Payment Gateway & Bank Account */}
        <AssignedGatewayCard
          isEditMode={isEditMode}
          paymentGatewayId={paymentGatewayId}
          setPaymentGatewayId={setPaymentGatewayId}
          paymentGateways={paymentGateways}
        />

        {/* EMI Deduction Controls: 2 Separate Checks for Credits & Scholarship */}
        {paymentOption === 'instalments_4x' && (
          <div className="md:col-span-2 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--ink)] block uppercase tracking-wider">
                4× Monthly EMI Deduction Settings
              </span>
              <span className="text-3xs text-[var(--dim)] font-mono">
                Standard full fee baseline: ₹{(baseFee + (hasUiuxAddon ? effectiveAddonFee : 0)).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Check 1: Milestone Credits Deduction on EMI */}
              <div className={`p-3.5 rounded-xl border transition-colors ${
                applyCreditsToEmi ? 'border-amber-300 bg-amber-50/60' : 'border-[var(--line-2)] bg-slate-50/50'
              }`}>
                <div className="flex items-start justify-between gap-2.5">
                  <label className={`flex items-start gap-2.5 flex-1 ${!isEditMode ? 'cursor-not-allowed opacity-80' : 'cursor-pointer select-none'}`}>
                    <input
                      type="checkbox"
                      disabled={!isEditMode}
                      checked={applyCreditsToEmi}
                      onChange={(e) => handleToggleApplyCreditsToEmi?.(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed cursor-pointer"
                    />
                    <div>
                      <span className="text-xs font-bold text-[var(--ink)] block">
                        Allow Milestone Credits on EMI
                      </span>
                      <p className="text-3xs text-[var(--fg-3)] mt-0.5 leading-relaxed">
                        {applyCreditsToEmi
                          ? `Active: ₹${credits.toLocaleString('en-IN')} milestone credits deducted across the 4 instalments.`
                          : `Standard: Milestone credits not deducted from EMI schedule.`}
                      </p>
                    </div>
                  </label>

                  <span className={`px-2 py-0.5 rounded text-3xs font-semibold uppercase tracking-wider shrink-0 ${
                    applyCreditsToEmi ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}>
                    {applyCreditsToEmi ? `-₹${credits.toLocaleString('en-IN')}` : 'No Deduction'}
                  </span>
                </div>
              </div>

              {/* Check 2: Scholarship Deduction on EMI */}
              <div className={`p-3.5 rounded-xl border transition-colors ${
                applyScholarshipToEmi ? 'border-indigo-300 bg-indigo-50/60' : 'border-[var(--line-2)] bg-slate-50/50'
              }`}>
                <div className="flex items-start justify-between gap-2.5">
                  <label className={`flex items-start gap-2.5 flex-1 ${!isEditMode ? 'cursor-not-allowed opacity-80' : 'cursor-pointer select-none'}`}>
                    <input
                      type="checkbox"
                      disabled={!isEditMode}
                      checked={applyScholarshipToEmi}
                      onChange={(e) => handleToggleApplyScholarshipToEmi?.(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed cursor-pointer"
                    />
                    <div>
                      <span className="text-xs font-bold text-[var(--ink)] block">
                        Allow Scholarship on EMI
                      </span>
                      <p className="text-3xs text-[var(--fg-3)] mt-0.5 leading-relaxed">
                        {applyScholarshipToEmi
                          ? `Active: ₹${scholarshipAmount.toLocaleString('en-IN')} scholarship deducted across the 4 instalments.`
                          : `Standard: Scholarship not deducted from EMI schedule.`}
                      </p>
                    </div>
                  </label>

                  <span className={`px-2 py-0.5 rounded text-3xs font-semibold uppercase tracking-wider shrink-0 ${
                    applyScholarshipToEmi ? 'bg-indigo-100 text-indigo-800 border border-indigo-300' : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}>
                    {applyScholarshipToEmi ? `-₹${scholarshipAmount.toLocaleString('en-IN')}` : 'No Deduction'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Seat Booking Deposit & Formal Confirmation */}
      <div className="pt-4 border-t border-[var(--line-2)] space-y-3.5">
        <h3 className="text-xs font-bold text-[var(--ink)] tracking-tight uppercase">
          Seat Reservation Deposit &amp; Confirmation
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Deposit Card */}
          <div className="p-4 rounded-xl border border-[var(--line-2)] bg-slate-50/50 space-y-3">
            <label className={`flex items-center gap-2.5 select-none ${!isEditMode ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`}>
              <input
                type="checkbox"
                disabled={!isEditMode}
                checked={depositPaid}
                onChange={(e) => {
                  const checked = e.target.checked
                  setDepositPaid(checked)
                  if (checked && !depositPaidAt) {
                    setDepositPaidAt(new Date().toISOString().slice(0, 16))
                  }
                }}
                className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed"
              />
              <div className="flex-1">
                <span className="text-xs font-bold text-[var(--ink)] block">
                  ₹{depositAmount.toLocaleString('en-IN')} Seat Booking Deposit Received
                </span>
                <span className="text-3xs text-[var(--fg-3)]">
                  {depositPaid
                    ? `✓ Confirmed ${depositPaidAt ? `on ${new Date(depositPaidAt).toLocaleDateString('en-IN')}` : ''}`
                    : 'Locks seat reservation in cohort'}
                </span>
              </div>
            </label>

            {depositPaid && (
              <div className="space-y-2 pt-2 border-t border-[var(--line-2)]/60">
                <div>
                  <label className="block text-3xs font-medium text-[var(--ink)] mb-0.5">
                    Deposit Paid Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    disabled={!isEditMode}
                    value={depositPaidAt}
                    onChange={(e) => setDepositPaidAt(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-3xs font-medium text-[var(--ink)] mb-0.5">
                    Deposit Bank UTR / Transaction ID
                  </label>
                  <input
                    type="text"
                    disabled={!isEditMode}
                    value={depositTransactionRef}
                    onChange={(e) => setDepositTransactionRef(e.target.value)}
                    placeholder="e.g. ICICI NEFT UTR #982348234 or Razorpay pay_xyz"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono placeholder:text-[var(--dim)] disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-3xs font-medium text-[var(--ink)] mb-0.5">
                    Deposit Payment Notes
                  </label>
                  <input
                    type="text"
                    disabled={!isEditMode}
                    value={depositNotes}
                    onChange={(e) => setDepositNotes(e.target.value)}
                    placeholder="e.g. Received via UPI / Student confirmation phone call"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] disabled:bg-slate-50"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Seat Formal Confirmation Card */}
          <div className="p-4 rounded-xl border border-[var(--line-2)] bg-slate-50/50 space-y-3">
            <label className={`flex items-center gap-2.5 select-none ${!isEditMode ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`}>
              <input
                type="checkbox"
                disabled={!isEditMode}
                checked={seatConfirmed}
                onChange={(e) => {
                  const checked = e.target.checked
                  setSeatConfirmed(checked)
                  if (checked && !seatConfirmedAt) {
                    setSeatConfirmedAt(new Date().toISOString().slice(0, 16))
                  }
                }}
                className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed"
              />
              <div className="flex-1">
                <span className="text-xs font-bold text-[var(--ink)] block">
                  Seat Formally Confirmed
                </span>
                <span className="text-3xs text-[var(--fg-3)]">
                  {seatConfirmed ? 'Promoted to enrolled status' : 'Admissions offer pending student confirmation'}
                </span>
              </div>
            </label>

            <div>
              <label className="block text-3xs font-medium text-[var(--ink)] mb-0.5">
                Seat Confirmation Timestamp
              </label>
              <input
                type="datetime-local"
                disabled={!isEditMode}
                value={seatConfirmedAt}
                onChange={(e) => setSeatConfirmedAt(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] disabled:bg-slate-50"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tuition Payment Tracking & Ledger Section */}
      <div className="pt-4 border-t border-[var(--line-2)] space-y-3.5">
        <div className="bg-slate-50/80 rounded-2xl border border-[var(--line-2)] p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 pb-3 border-b border-[var(--line-2)]">
            <div>
              <h3 className="text-xs font-bold text-[var(--ink)] tracking-tight">
                Tuition Payment Tracking &amp; Ledger
              </h3>
              <p className="text-3xs text-[var(--fg-2)] mt-0.5">
                Track booking deposit and balance receipt via One-time or Monthly instalments
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                totalPaid >= netPayableFee && netPayableFee > 0
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : totalPaid > 0
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-slate-200 text-slate-700'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${
                  totalPaid >= netPayableFee && netPayableFee > 0
                    ? 'bg-emerald-600'
                    : totalPaid > 0
                    ? 'bg-amber-600'
                    : 'bg-slate-400'
                }`} />
                <span>
                  {totalPaid >= netPayableFee && netPayableFee > 0
                    ? 'Paid in Full ✓'
                    : totalPaid > 0
                    ? 'Partially Paid'
                    : 'Payment Pending'}
                </span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-3xs text-[var(--dim)] uppercase font-medium block">Net Tuition</span>
              <span className="text-sm font-bold text-[var(--ink)] font-mono">₹{netPayableFee.toLocaleString('en-IN')}</span>
            </div>
            <div>
              <span className="text-3xs text-[var(--dim)] uppercase font-medium block">Total Received</span>
              <span className="text-sm font-bold text-emerald-700 font-mono">₹{totalPaid.toLocaleString('en-IN')}</span>
            </div>
            <div>
              <span className="text-3xs text-[var(--dim)] uppercase font-medium block">Balance Due</span>
              <span className="text-sm font-bold text-[var(--ink)] font-mono">₹{balanceDue.toLocaleString('en-IN')}</span>
            </div>
            <div>
              <span className="text-3xs text-[var(--dim)] uppercase font-medium block">Payment Plan</span>
              <span className="text-xs font-semibold text-[var(--fg-2)] capitalize">
                {paymentOption === 'one_time' ? 'One-time Payment' : paymentOption === 'instalments_4x' ? '4x Monthly EMI' : 'Pending Selection'}
              </span>
            </div>
          </div>
        </div>

        {/* Case A: One-Time Payment Tracking */}
        {paymentOption === 'one_time' && (
          <div className="rounded-xl border border-[var(--line-2)] p-4 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-[var(--ink)]">
                One-Time Remaining Tuition Payment
              </h4>
              <span className="text-2xs font-mono text-[var(--dim)]">
                Balance after deposit: ₹{remainingFee.toLocaleString('en-IN')}
              </span>
            </div>

            <label className={`flex items-start sm:items-center justify-between gap-3 p-3.5 rounded-xl border transition-colors select-none ${
              remainingPaid
                ? 'border-emerald-300 bg-emerald-50/50'
                : 'border-[var(--line-2)] bg-slate-50/50 hover:bg-slate-50'
            } ${!isEditMode ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`}>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  disabled={!isEditMode}
                  checked={remainingPaid}
                  onChange={(e) => {
                    const checked = e.target.checked
                    setRemainingPaid(checked)
                    if (checked && !remainingPaidAt) {
                      setRemainingPaidAt(new Date().toISOString().slice(0, 16))
                    }
                  }}
                  className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed cursor-pointer"
                />
                <div>
                  <span className="text-xs font-bold text-[var(--ink)] block">
                    ₹{remainingFee.toLocaleString('en-IN')} Remaining Tuition Payment Received
                  </span>
                  <span className="text-3xs text-[var(--fg-2)]">
                    {remainingPaid
                      ? `✓ Confirmed received on ${remainingPaidAt ? new Date(remainingPaidAt).toLocaleString('en-IN') : 'file'}`
                      : 'Mark checked once bank transfer or payment transaction clears'}
                  </span>
                </div>
              </div>

              {remainingPaid && (
                <span className="text-3xs font-semibold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-md">
                  Paid in Full
                </span>
              )}
            </label>

            {remainingPaid && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="block text-3xs font-medium text-[var(--ink)] mb-0.5">Received Date</label>
                  <input
                    type="datetime-local"
                    disabled={!isEditMode}
                    value={remainingPaidAt}
                    onChange={(e) => setRemainingPaidAt(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-3xs font-medium text-[var(--ink)] mb-0.5">Bank UTR / Transaction ID</label>
                  <input
                    type="text"
                    disabled={!isEditMode}
                    value={remainingTransactionRef}
                    onChange={(e) => setRemainingTransactionRef(e.target.value)}
                    placeholder="e.g. HDFC NEFT UTR #4810294"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-3xs font-medium text-[var(--ink)] mb-0.5">Payment Note</label>
                  <input
                    type="text"
                    disabled={!isEditMode}
                    value={remainingNotes}
                    onChange={(e) => setRemainingNotes(e.target.value)}
                    placeholder="e.g. RTGS transfer cleared"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] disabled:bg-slate-50"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Case B: Monthly Installments Tracking with Per-EMI Bank UTR & Notes */}
        {paymentOption === 'instalments_4x' && (
          <div className="rounded-xl border border-[var(--line-2)] p-4 bg-white space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
              <div>
                <h4 className="text-xs font-semibold text-[var(--ink)]">
                  Monthly Instalment Schedule (4 × Monthly EMI)
                </h4>
                <p className="text-3xs text-[var(--fg-3)] mt-0.5">
                  Track payment receipt, Bank UTR IDs, and notes per monthly instalment cycle
                </p>
              </div>

              {isEditMode && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRegenerateInstallments}
                    className="px-2.5 py-1 rounded-lg text-3xs font-semibold text-[var(--ink)] bg-[var(--canvas-subtle)] hover:bg-[var(--line-2)] transition-colors cursor-pointer"
                  >
                    Reset Equal 4x Split
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-3">
              {(installments.length > 0
                ? installments
                : generateEqualInstallments(remainingFee > 0 ? remainingFee : netPayableFee)
              ).map((inst, idx) => (
                <div
                  key={inst.number || idx}
                  className={`p-3.5 rounded-xl border transition-colors space-y-2.5 ${
                    inst.paid
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-[var(--line-2)] bg-slate-50/50'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        disabled={!isEditMode}
                        checked={inst.paid}
                        onChange={() => handleToggleInstallmentPaid(idx)}
                        className="w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] disabled:cursor-not-allowed cursor-pointer"
                      />
                      <div>
                        <span className="text-xs font-bold text-[var(--ink)]">
                          {inst.label || `Instalment ${idx + 1} of 4`}
                        </span>
                        <div className="flex items-center gap-2 text-3xs text-[var(--fg-3)] mt-0.5">
                          <span>Due: {inst.dueDate || `Month ${idx + 1}`}</span>
                          {inst.paid && inst.paidAt && (
                            <span className="text-emerald-700 font-medium">
                              · Paid on {new Date(inst.paidAt).toLocaleDateString('en-IN')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:justify-end">
                      <span className="text-xs font-mono font-bold text-[var(--ink)]">
                        ₹{(inst.amount || 0).toLocaleString('en-IN')}
                      </span>
                      <span className={`text-3xs font-semibold px-2 py-0.5 rounded-md ${
                        inst.paid
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-slate-200 text-slate-700'
                      }`}>
                        {inst.paid ? 'Received ✓' : 'Pending'}
                      </span>
                    </div>
                  </div>

                  {/* Per-Instalment Bank UTR Transaction ID & Payment Notes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[var(--line-2)]/50">
                    <div>
                      <label className="block text-3xs font-medium text-[var(--dim)] mb-0.5">
                        Bank UTR / Transaction ID
                      </label>
                      <input
                        type="text"
                        disabled={!isEditMode}
                        value={inst.transactionRef || ''}
                        onChange={(e) => handleUpdateInstallment(idx, 'transactionRef', e.target.value)}
                        placeholder={`e.g. UTR for EMI ${idx + 1}`}
                        className="w-full px-2.5 py-1 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono placeholder:text-[var(--dim)] disabled:bg-slate-50/70"
                      />
                    </div>
                    <div>
                      <label className="block text-3xs font-medium text-[var(--dim)] mb-0.5">
                        Instalment Notes / Cheque Ref
                      </label>
                      <input
                        type="text"
                        disabled={!isEditMode}
                        value={inst.notes || ''}
                        onChange={(e) => handleUpdateInstallment(idx, 'notes', e.target.value)}
                        placeholder={`e.g. Cheque #01928 cleared / PDC`}
                        className="w-full px-2.5 py-1 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] disabled:bg-slate-50/70"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Case C: Unpaid / Pending Choice */}
        {paymentOption === 'unpaid' && (
          <div className="rounded-xl border border-dashed border-[var(--line-2)] p-4 text-center bg-slate-50/50">
            <p className="text-xs text-[var(--fg-2)]">
              Student has not selected a payment plan yet. Select <strong>One-time Payment</strong> or <strong>4 × Equal Monthly Instalments</strong> above to configure balance payment tracking.
            </p>
          </div>
        )}

        {/* General Ledger Notes */}
        <div>
          <label className="block text-2xs font-medium text-[var(--ink)] mb-1">
            General Payment Notes &amp; Ledger Remarks
          </label>
          <input
            type="text"
            disabled={!isEditMode}
            value={paymentNotes}
            onChange={(e) => setPaymentNotes(e.target.value)}
            placeholder="e.g. Overall commercial terms / Special approval references"
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none disabled:bg-slate-50/70"
          />
        </div>
      </div>
    </div>
  )
}
