'use client'

import React from 'react'
import Label from '@/components/ui/Label'
import { formatINR } from '@/app/(admin)/admin/_utils/formatters'

export interface OfferBreakdownCardProps {
  cohortName: string
  standardFee: number
  launchOfferFee: number
  credits: number
  scholarship: number
  additionalDiscount?: number
  additionalDiscountReason?: string | null
  hasUiuxAddon?: boolean
  uiuxAddonFee?: number
  finalFee: number
  depositAmount: number
  depositPaid: boolean
  remainingPaid: boolean
  deadlineDate: string
}

export const OfferBreakdownCard: React.FC<OfferBreakdownCardProps> = ({
  cohortName,
  standardFee,
  launchOfferFee,
  credits,
  scholarship,
  additionalDiscount = 0,
  additionalDiscountReason,
  hasUiuxAddon = false,
  uiuxAddonFee = 20000,
  finalFee,
  depositAmount = 10000,
  depositPaid,
  remainingPaid,
  deadlineDate,
}) => {
  const launchDiscount = Math.max(0, standardFee - launchOfferFee)

  const amountPaid = remainingPaid
    ? finalFee
    : depositPaid
    ? depositAmount
    : 0

  const remainingBalance = Math.max(0, finalFee - amountPaid)

  const admissionStatusText =
    scholarship > 0
      ? `Selected with ${formatINR(scholarship)} Merit Scholarship`
      : `Selected for ${cohortName}`

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] p-6 sm:p-7 shadow-2xs space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)] flex-wrap gap-2">
        <Label variant="ink">Your Admissions Offer</Label>
        <span className="font-mono text-2xs text-[var(--fg-3)]">
          Offer valid till {deadlineDate}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-[14.5px] border-collapse">
          <tbody>
            <tr className="border-b border-[var(--line-2)]/60">
              <th scope="row" className="py-2.5 pr-4 font-medium text-[var(--fg-2)] text-xs sm:text-sm">
                Admissions offer
              </th>
              <td className="py-2.5 text-right font-semibold text-[var(--ink)] text-xs sm:text-sm">
                {admissionStatusText}
              </td>
            </tr>

            <tr className="border-b border-[var(--line-2)]/60">
              <th scope="row" className="py-2.5 pr-4 font-medium text-[var(--fg-2)] text-xs sm:text-sm">
                Full standard fee
              </th>
              <td className="py-2.5 text-right text-[var(--ink)] text-xs sm:text-sm font-mono">
                {formatINR(standardFee)}
              </td>
            </tr>

            {launchDiscount > 0 && (
              <tr className="border-b border-[var(--line-2)]/60">
                <th scope="row" className="py-2.5 pr-4 font-medium text-[var(--fg-2)] text-xs sm:text-sm">
                  Cohort launch offer baseline
                </th>
                <td className="py-2.5 text-right font-medium text-emerald-700 text-xs sm:text-sm font-mono">
                  {formatINR(launchOfferFee)} <span className="text-[11px] text-[var(--dim)] font-normal">(−{formatINR(launchDiscount)} applied)</span>
                </td>
              </tr>
            )}

            <tr className="border-b border-[var(--line-2)]/60">
              <th scope="row" className="py-2.5 pr-4 font-medium text-[var(--fg-2)] text-xs sm:text-sm">
                <div className="flex items-center gap-1.5">
                  <span>Milestone credits earned</span>
                  <span className="text-emerald-800 bg-emerald-100/80 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border border-emerald-300 whitespace-nowrap shrink-0">
                    Earned ✓
                  </span>
                </div>
              </th>
              <td className="py-2.5 text-right font-semibold text-emerald-700 text-xs sm:text-sm font-mono whitespace-nowrap">
                − {formatINR(credits)}
              </td>
            </tr>

            <tr className="border-b border-[var(--line-2)]/60">
              <th scope="row" className="py-2.5 pr-4 font-medium text-[var(--fg-2)] text-xs sm:text-sm">
                <div className="flex items-center gap-1.5">
                  <span>Merit scholarship</span>
                  {scholarship > 0 ? (
                    <span className="text-emerald-800 bg-emerald-100/80 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border border-emerald-300 whitespace-nowrap shrink-0">
                      Awarded ✓
                    </span>
                  ) : (
                    <span className="text-[var(--dim)] bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-mono border border-[var(--line-2)] whitespace-nowrap shrink-0">
                      Evaluated
                    </span>
                  )}
                </div>
              </th>
              <td className={`py-2.5 text-right text-xs sm:text-sm font-mono whitespace-nowrap ${scholarship > 0 ? 'font-semibold text-emerald-700' : 'text-[var(--dim)]'}`}>
                {scholarship > 0 ? `− ${formatINR(scholarship)}` : '− ₹0'}
              </td>
            </tr>

            {additionalDiscount > 0 && (
              <tr className="border-b border-[var(--line-2)]/60">
                <th scope="row" className="py-2.5 pr-4 font-medium text-[var(--fg-2)] text-xs sm:text-sm">
                  <div className="flex items-center gap-1.5">
                    <span>{additionalDiscountReason || 'Special Discount / Waiver'}</span>
                    <span className="text-emerald-800 bg-emerald-100/80 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border border-emerald-300 whitespace-nowrap shrink-0">
                      Applied ✓
                    </span>
                  </div>
                </th>
                <td className="py-2.5 text-right font-semibold text-emerald-700 text-xs sm:text-sm font-mono whitespace-nowrap">
                  − {formatINR(additionalDiscount)}
                </td>
              </tr>
            )}

            {hasUiuxAddon && (
              <tr className="border-b border-[var(--line-2)]/60">
                <th scope="row" className="py-2.5 pr-4 font-medium text-[var(--fg-2)] text-xs sm:text-sm">
                  <div className="flex items-center gap-1.5">
                    <span className="text-amber-900 font-semibold whitespace-nowrap">+ UI/UX Crash Course</span>
                    <span className="bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border border-amber-300 whitespace-nowrap shrink-0">
                      Add-on
                    </span>
                  </div>
                </th>
                <td className="py-2.5 text-right font-semibold text-amber-900 text-xs sm:text-sm font-mono whitespace-nowrap">
                  + {formatINR(uiuxAddonFee)}
                </td>
              </tr>
            )}

            <tr className="border-t-2 border-[var(--ink)]">
              <th scope="row" className="py-3 pr-4 font-bold text-[var(--ink)] text-sm sm:text-base">
                Net Payable Tuition<span className="text-amber-700 font-bold ml-0.5">*</span>
              </th>
              <td className="py-3 text-right font-bold text-[var(--ink)] text-base sm:text-lg font-mono">
                {formatINR(finalFee)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Payment Settlement Tracker (Paid vs Remaining) */}
      <div className="p-4 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[var(--fg-2)]">Payment Settlement Status</span>
          <span className={amountPaid > 0 ? 'text-emerald-700' : 'text-amber-700'}>
            {remainingPaid ? 'Fully Paid' : depositPaid ? 'Deposit Paid' : 'Payment Pending'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="bg-white p-3 rounded-lg border border-[var(--line-2)]">
            <span className="block text-2xs font-mono uppercase tracking-wider text-[var(--dim)]">
              Amount Paid So Far
            </span>
            <span className="text-sm sm:text-base font-bold text-emerald-700 font-mono">
              {formatINR(amountPaid)}
            </span>
          </div>

          <div className="bg-white p-3 rounded-lg border border-[var(--line-2)]">
            <span className="block text-2xs font-mono uppercase tracking-wider text-[var(--dim)]">
              Remaining Balance
            </span>
            <span className="text-sm sm:text-base font-bold text-[var(--ink)] font-mono">
              {formatINR(remainingBalance)}
            </span>
          </div>
        </div>

        {depositPaid && !remainingPaid ? (
          <p className="text-2xs text-[var(--fg-3)] leading-relaxed">
            Your ₹{depositAmount.toLocaleString('en-IN')} seat confirmation deposit has been recorded. The remaining balance of {formatINR(remainingBalance)} is due prior to cohort orientation.
          </p>
        ) : !remainingPaid ? (
          <p className="text-2xs text-[var(--fg-3)] leading-relaxed">
            Secure your seat with a ₹{depositAmount.toLocaleString('en-IN')} deposit. Remaining balance {formatINR(Math.max(0, finalFee - depositAmount))} in one-time transfer or 4× cheques.
          </p>
        ) : (
          <p className="text-2xs text-emerald-800 font-medium leading-relaxed">
            Tuition paid in full. Your seat in {cohortName} is locked!
          </p>
        )}
      </div>

      {/* Payment plan note */}
      <p className="text-2xs text-[var(--fg-3)] leading-relaxed pt-0.5">
        <span className="text-amber-700 font-bold mr-0.5">*</span>Amount may change as per payment mode selection (e.g. One-Time Full Settlement vs. 4× Monthly Instalments).
      </p>
    </div>
  )
}
