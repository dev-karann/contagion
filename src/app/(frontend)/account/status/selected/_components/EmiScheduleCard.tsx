'use client'

import React, { useState, useTransition } from 'react'
import { Calendar, CheckCircle2, ShieldCheck, AlertTriangle, Lock, MessageCircle, Mail } from 'lucide-react'
import Label from '@/components/ui/Label'
import { formatINR } from '@/app/(admin)/admin/_utils/formatters'
import { updateStudentPaymentPlanAction } from '@/app/(frontend)/_actions/studentAuth'
import { computeInstalmentBreakdown } from '@/lib/cohortFinance'

export interface EmiScheduleCardProps {
  initialOption: 'one_time' | 'instalments_4x' | string
  finalFee: number
  launchOfferFee?: number
  depositAmount?: number
  depositPaid?: boolean
  cohortStartDate?: string
  cohortName?: string
  studentName?: string
  studentEmail?: string
  applyCreditsToEmi?: boolean
  applyScholarshipToEmi?: boolean
  credits?: number
  scholarship?: number
  hasUiuxAddon?: boolean
  uiuxAddonFee?: number
  whatsappPhone?: string
  supportEmail?: string
  onPlanConfirmed?: (plan: 'one_time' | 'instalments_4x') => void
}

export const EmiScheduleCard: React.FC<EmiScheduleCardProps> = ({
  initialOption,
  finalFee,
  launchOfferFee = 130000,
  depositAmount = 10000,
  depositPaid = false,
  cohortStartDate = '18 Jan 2027',
  cohortName = 'Cohort 1',
  studentName,
  studentEmail,
  applyCreditsToEmi = false,
  applyScholarshipToEmi = false,
  credits = 0,
  scholarship = 0,
  hasUiuxAddon = false,
  uiuxAddonFee = 20000,
  whatsappPhone = '+91 70305 08822',
  supportEmail = 'hello@studioincubator.com',
  onPlanConfirmed,
}) => {
  const isInitiallyLocked = initialOption === 'one_time' || initialOption === 'instalments_4x'
  const [selectedPlan, setSelectedPlan] = useState<'one_time' | 'instalments_4x'>(
    initialOption === 'instalments_4x' ? 'instalments_4x' : 'one_time'
  )
  const [isLocked, setIsLocked] = useState<boolean>(isInitiallyLocked)
  const [isPending, startTransition] = useTransition()
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // One-time balance calculation
  const balanceAfterDeposit = Math.max(0, finalFee - depositAmount)

  // 4x EMI calculation using authoritative single source of truth
  const emiBreakdown = computeInstalmentBreakdown({
    launchOfferFee,
    depositAmount,
    instalmentCount: 4,
    hasUiuxAddon,
    uiuxAddonFee,
    applyCreditsToEmi,
    applyScholarshipToEmi,
    credits,
    scholarshipAmount: scholarship,
  })

  // Dynamic deduction status for EMI
  const isCreditsApplied = Boolean(applyCreditsToEmi && credits > 0)
  const isScholarshipApplied = Boolean(applyScholarshipToEmi && scholarship > 0)
  const hasAnyEmiDeduction = isCreditsApplied || isScholarshipApplied

  let emiSubtext = 'Credits and scholarship not applicable on standard EMI'
  let emiSubtextColor = 'text-amber-700'
  if (isCreditsApplied && isScholarshipApplied) {
    emiSubtext = `Milestone credits (-${formatINR(credits)}) & scholarship (-${formatINR(scholarship)}) applied`
    emiSubtextColor = 'text-emerald-700'
  } else if (isCreditsApplied) {
    emiSubtext = `Milestone credits applied (-${formatINR(credits)}) • Scholarship not applicable on EMI`
    emiSubtextColor = 'text-emerald-700'
  } else if (isScholarshipApplied) {
    emiSubtext = `Merit scholarship applied (-${formatINR(scholarship)}) • Milestone credits not applicable on EMI`
    emiSubtextColor = 'text-emerald-700'
  }

  const handleConfirmPlan = () => {
    if (isLocked || isPending) return

    setErrorMessage(null)
    startTransition(async () => {
      const res = await updateStudentPaymentPlanAction(selectedPlan)
      if (res.success) {
        setIsLocked(true)
        setSaveSuccess(true)
        onPlanConfirmed?.(selectedPlan)
      } else {
        setErrorMessage(res.error || 'Failed to lock payment plan.')
      }
    })
  }

  const currentPlanLabel =
    selectedPlan === 'one_time' ? 'One-Time Settlement' : '4× Monthly Instalments'
  const targetPlanLabel =
    selectedPlan === 'one_time' ? '4× Equal Monthly Instalments' : 'One-Time Full Settlement'

  const candidateLine = studentName ? `Candidate: ${studentName}\n` : ''
  const emailLine = studentEmail ? `Email: ${studentEmail}\n` : ''

  const planChangeMessage = `Hi Juily & JB,\n\nI would like to request a change to my payment plan for ${cohortName}.\n\n${candidateLine}${emailLine}Currently selected: ${currentPlanLabel}\nRequested new plan: [Please change this to: ${targetPlanLabel}]\n\nNotes / Reason: [Optional notes here]\n\nThank you!`

  const cleanWhatsappNumber = (whatsappPhone || '+91 70305 08822').replace(/[^0-9]/g, '')
  const whatsappChangeUrl = `https://wa.me/${cleanWhatsappNumber}?text=${encodeURIComponent(planChangeMessage)}`

  const emailChangeSubject = `Payment Plan Change Request — ${studentName || 'Candidate'} — ${cohortName}`
  const emailChangeUrl = `mailto:${supportEmail}?subject=${encodeURIComponent(emailChangeSubject)}&body=${encodeURIComponent(planChangeMessage)}`

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] p-6 sm:p-7 shadow-2xs space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)] flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Label variant="ink">Payment Schedule & EMI Options</Label>
          {isLocked && (
            <span className="inline-flex items-center gap-1 font-mono text-2xs text-amber-900 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-300 font-semibold">
              <Lock className="w-2.5 h-2.5 text-amber-700" />
              Locked Plan
            </span>
          )}
        </div>
        {saveSuccess && (
          <span className="font-mono text-2xs text-emerald-700 font-semibold animate-in fade-in">
            ✓ Preference Locked
          </span>
        )}
      </div>

      <p className="text-xs text-[var(--fg-2)] leading-relaxed">
        {isLocked ? (
          <span>
            Your tuition payment plan is confirmed below. As per institute admissions policy, locked payment options cannot be changed online without admissions authorization.
          </span>
        ) : (
          <span>
            Choose your preferred payment method. You can either complete tuition in one go (with all credits & scholarships applied) or spread the tuition into four monthly cheques with <strong>0% interest</strong>.
          </span>
        )}
      </p>

      {/* Plan Switcher Tabs */}
      <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)]">
        <button
          type="button"
          disabled={isLocked || isPending}
          onClick={() => setSelectedPlan('one_time')}
          className={`py-2 px-3 text-center rounded-lg transition-all ${
            isLocked ? 'cursor-default' : 'cursor-pointer'
          } ${
            selectedPlan === 'one_time'
              ? 'bg-white text-[var(--ink)] shadow-2xs border border-[var(--line-2)] font-bold'
              : 'text-[var(--dim)] hover:text-[var(--ink)]'
          }`}
        >
          <div className="text-xs font-bold">One-Time Settlement</div>
          <div
            className={`text-2xs font-mono mt-0.5 ${
              selectedPlan === 'one_time' ? 'text-emerald-700 font-bold' : 'text-[var(--dim)]'
            }`}
          >
            Final Fee: {formatINR(finalFee)}
          </div>
        </button>

        <button
          type="button"
          disabled={isLocked || isPending}
          onClick={() => setSelectedPlan('instalments_4x')}
          className={`py-2 px-3 text-center rounded-lg transition-all ${
            isLocked ? 'cursor-default' : 'cursor-pointer'
          } ${
            selectedPlan === 'instalments_4x'
              ? 'bg-white text-[var(--ink)] shadow-2xs border border-[var(--line-2)] font-bold'
              : 'text-[var(--dim)] hover:text-[var(--ink)]'
          }`}
        >
          <div className="text-xs font-bold">Pay in 4x Instalments</div>
          <div
            className={`text-2xs font-mono mt-0.5 ${
              selectedPlan === 'instalments_4x' ? 'text-[var(--ink)] font-bold' : 'text-[var(--dim)]'
            }`}
          >
            Final Fee: {formatINR(emiBreakdown.totalFee)}
          </div>
        </button>
      </div>

      {/* Selected Plan Details Card */}
      {selectedPlan === 'one_time' ? (
        <div className="p-4 rounded-xl border border-[var(--line-2)] bg-slate-50/70 space-y-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
            <div className="space-y-1">
              <span className="text-xs font-bold text-[var(--ink)]">
                Option 1: Single Full Payment
              </span>
              <p className="text-2xs text-[var(--fg-2)] leading-relaxed">
                Pay the {formatINR(depositAmount)} seat booking deposit now to confirm your admission. The remaining balance of {formatINR(balanceAfterDeposit)} is payable prior to cohort commencement on {cohortStartDate}.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-[var(--line-2)] space-y-3 shadow-2xs">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <span className="block text-2xs font-mono uppercase tracking-wider text-[var(--ink)] font-bold">
                  Final Fee
                </span>
                <span className="text-2xs text-emerald-700 font-medium">
                  Includes all earned milestone credits &amp; scholarships
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-2xl sm:text-3xl font-bold font-mono text-emerald-700 block">
                  {formatINR(finalFee)}
                </span>
              </div>
            </div>

            <div className="pt-2.5 border-t border-[var(--line-2)]/60 flex items-center justify-between text-xs font-mono text-[var(--fg-2)]">
              <span className="font-semibold text-[var(--ink)]">Remaining to Pay:</span>
              <span className="font-bold text-[var(--ink)] text-sm">
                {formatINR(balanceAfterDeposit)}
                <span className="font-normal text-2xs text-[var(--dim)] ml-1.5">
                  ({formatINR(depositAmount)} booking deposit {depositPaid ? 'paid ✓' : ''})
                </span>
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-emerald-50/80 border border-emerald-200 text-2xs text-emerald-900 flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>All milestone credits ({formatINR(credits)}) & merit scholarships ({formatINR(scholarship)}) apply fully to this option.</span>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="p-4 rounded-xl border border-[var(--line-2)] bg-blue-50/40 space-y-3">
            <div className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-xs font-bold text-blue-950">
                  Option 2: 4-Part Monthly Schedule (0% Interest)
                </span>
                <p className="text-2xs text-blue-900 mt-0.5">
                  Direct institute post-dated cheque schedule without bank loans or third-party NBFC approvals.
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-blue-200/50">
              <div className="flex items-center justify-between text-xs py-1 border-b border-blue-100">
                <span className="text-blue-950 font-medium">
                  Seat Booking Deposit (Due Now)
                </span>
                <span className="font-mono font-bold text-blue-950">
                  {formatINR(depositAmount)} {depositPaid && <span className="text-emerald-700 text-2xs">(Paid ✓)</span>}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs py-1 border-b border-blue-100">
                <span className="text-[var(--fg-2)]">Instalment 1 (Month 1 Cheque)</span>
                <span className="font-mono font-semibold text-[var(--ink)]">
                  {formatINR(emiBreakdown.instalmentAmount)}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs py-1 border-b border-blue-100">
                <span className="text-[var(--fg-2)]">Instalment 2 (Month 2 Cheque)</span>
                <span className="font-mono font-semibold text-[var(--ink)]">
                  {formatINR(emiBreakdown.instalmentAmount)}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs py-1 border-b border-blue-100">
                <span className="text-[var(--fg-2)]">Instalment 3 (Month 3 Cheque)</span>
                <span className="font-mono font-semibold text-[var(--ink)]">
                  {formatINR(emiBreakdown.instalmentAmount)}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-[var(--fg-2)]">Instalment 4 (Month 4 Cheque)</span>
                <span className="font-mono font-semibold text-[var(--ink)]">
                  {formatINR(emiBreakdown.instalmentAmount)}
                </span>
              </div>
            </div>

            {/* Final Fee & Remaining Amount Summary for 4x EMI */}
            <div className="p-4 rounded-xl bg-white/95 border border-blue-200 space-y-3 mt-2 shadow-2xs">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="block text-2xs font-mono uppercase tracking-wider text-blue-950 font-bold">
                    Final Fee
                  </span>
                  <span className={`text-2xs font-medium ${emiSubtextColor}`}>
                    {emiSubtext}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-2xl sm:text-3xl font-bold font-mono text-blue-950 block">
                    {formatINR(emiBreakdown.totalFee)}
                  </span>
                </div>
              </div>

              <div className="pt-2.5 border-t border-blue-100 flex items-center justify-between text-xs font-mono text-blue-900">
                <span className="font-semibold text-blue-950">Remaining to Pay:</span>
                <span className="font-bold text-blue-950 text-sm">
                  {formatINR(emiBreakdown.balanceToSplit)}
                  <span className="font-normal text-2xs text-blue-800/80 ml-1.5">
                    (4 cheques of {formatINR(emiBreakdown.instalmentAmount)})
                  </span>
                </span>
              </div>
            </div>
          </div>

          {hasAnyEmiDeduction ? (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-2xs text-emerald-900 shadow-2xs">
              <div className="flex items-center gap-2 font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {isCreditsApplied && isScholarshipApplied
                    ? `Milestone credits (${formatINR(credits)}) and merit scholarship (${formatINR(scholarship)}) applied across your 4× EMI cheques.`
                    : isCreditsApplied
                    ? `Milestone credits (${formatINR(credits)}) applied across your 4× EMI cheques. Standard scholarships apply only to one-time payment.`
                    : `Merit scholarship (${formatINR(scholarship)}) applied across your 4× EMI cheques. Milestone credits apply only to one-time payment.`}
                </span>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-amber-50/90 border border-amber-300 text-2xs text-amber-900 shadow-2xs">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  <strong className="font-bold text-amber-950">Admissions Policy Note:</strong> Milestone credits and scholarships apply strictly to One-Time Full Settlement. Standard 4× instalments are based on the {formatINR(emiBreakdown.totalFee)} standard schedule ({formatINR(depositAmount)} booking deposit + 4 cheques of {formatINR(emiBreakdown.instalmentAmount)} = {formatINR(emiBreakdown.totalFee)} total).
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Lock Confirmation Action or Locked Helpdesk Banner */}
      {!isLocked ? (
        <div className="pt-2">
          {errorMessage && (
            <p className="text-2xs text-red-600 font-semibold mb-2">{errorMessage}</p>
          )}
          <button
            type="button"
            disabled={isPending}
            onClick={handleConfirmPlan}
            className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-[var(--yellow)] text-[var(--ink)] hover:bg-[#fff952] border border-[var(--ink)]/15 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
          >
            {isPending
              ? 'Locking Plan...'
              : `Confirm & Lock ${selectedPlan === 'one_time' ? 'One-Time Settlement' : '4x Monthly EMI'} →`}
          </button>
          <span className="block text-[10.5px] text-[var(--dim)] text-center mt-1.5">
            Once confirmed, this payment method locks and can only be changed by admissions.
          </span>
        </div>
      ) : (
        <div className="pt-2 border-t border-[var(--line-2)]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 text-2xs text-[var(--dim)]">
            <Lock className="w-3 h-3 text-[var(--dim)] shrink-0" />
            <span>Need to change payment plans?</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={whatsappChangeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-2xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
            >
              <MessageCircle className="w-3 h-3 text-emerald-700" />
              <span>WhatsApp Desk</span>
            </a>
            <a
              href={emailChangeUrl}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-2xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] bg-[var(--canvas-subtle)] hover:bg-slate-200 border border-[var(--line-2)] transition-colors"
            >
              <Mail className="w-3 h-3 text-[var(--fg-2)]" />
              <span>Email</span>
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
