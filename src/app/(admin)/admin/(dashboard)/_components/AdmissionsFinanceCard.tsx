import React from 'react'
import Link from 'next/link'
import { Landmark, ArrowUpRight } from 'lucide-react'

export interface AdmissionsFinanceCardProps {
  confirmedSeats: number
  totalSeats: number
  depositAmount: number
  depositsCollected: number
  scholarshipsCommitted: number
  creditsRedeemed: number
  launchOfferFee: number
}

export const AdmissionsFinanceCard: React.FC<AdmissionsFinanceCardProps> = ({
  confirmedSeats,
  totalSeats,
  depositAmount,
  depositsCollected,
  scholarshipsCommitted,
  creditsRedeemed,
  launchOfferFee,
}) => {
  const targetDeposits = totalSeats * depositAmount
  const depositPercent = targetDeposits > 0 ? Math.round((depositsCollected / targetDeposits) * 100) : 0

  return (
    <div className="bg-white border border-[var(--line-2)] rounded-xl p-3.5 sm:p-4 shadow-2xs space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--line-2)]">
        <div className="flex items-center gap-1.5">
          <Landmark className="w-3.5 h-3.5 text-[var(--ink)]" />
          <h3 className="text-xs font-semibold text-[var(--ink)]">
            Admissions Financial Ledger
          </h3>
        </div>
        <Link
          href="/admin/cohorts"
          className="text-[11px] font-medium text-[var(--ink)] hover:underline inline-flex items-center gap-0.5"
        >
          <span>Pricing</span>
          <ArrowUpRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="space-y-2 text-xs">
        {/* Deposit Progress */}
        <div className="p-2.5 rounded-lg bg-slate-50 border border-[var(--line-2)] space-y-1.5">
          <div className="flex justify-between items-baseline">
            <span className="text-[11px] text-[var(--fg-3)]">Seat Deposits Collected</span>
            <span className="text-xs font-bold text-[var(--ink)]">
              ₹{depositsCollected.toLocaleString('en-IN')}{' '}
              <span className="text-[10px] text-[var(--dim)] font-normal">
                / ₹{targetDeposits.toLocaleString('en-IN')}
              </span>
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--yellow)] transition-all duration-300 rounded-full"
              style={{ width: `${depositPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-[var(--fg-3)]">
            <span>{confirmedSeats} of {totalSeats} seats locked</span>
            <span>{depositPercent}% goal</span>
          </div>
        </div>

        {/* Ledger Breakdown Metrics */}
        <div className="divide-y divide-[var(--line-2)] pt-0.5">
          <div className="flex justify-between py-1.5 text-[11px]">
            <span className="text-[var(--fg-3)]">Launch Offer Fee</span>
            <span className="font-semibold text-[var(--ink)]">
              ₹{launchOfferFee.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex justify-between py-1.5 text-[11px]">
            <span className="text-[var(--fg-3)]">Merit Scholarships Allocated</span>
            <span className="font-semibold text-emerald-700">
              ₹{scholarshipsCommitted.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex justify-between py-1.5 text-[11px]">
            <span className="text-[var(--fg-3)]">Milestone Credits Earned</span>
            <span className="font-semibold text-[var(--ink)]">
              ₹{creditsRedeemed.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdmissionsFinanceCard
