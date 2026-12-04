'use client'

import React, { useState } from 'react'
import { Lock, ArrowRight } from 'lucide-react'
import { OfferBreakdownCard } from './OfferBreakdownCard'
import { EmiScheduleCard } from './EmiScheduleCard'
import { SeatConfirmationCard } from './SeatConfirmationCard'
import { PaymentDeskCard } from './PaymentDeskCard'

export interface SelectedPortalClientProps {
  initialSeatConfirmed: boolean
  initialPaymentOption: string
  cohortName: string
  standardFee: number
  launchOfferFee: number
  credits: number
  scholarship: number
  additionalDiscount: number
  additionalDiscountReason?: string | null
  hasUiuxAddon: boolean
  uiuxAddonFee: number
  finalFee: number
  depositAmount: number
  depositPaid: boolean
  remainingPaid: boolean
  deadlineDate: string
  cohortStartDate: string
  applyCreditsToEmi: boolean
  applyScholarshipToEmi?: boolean
  displayName: string
  studentName?: string
  studentEmail?: string
  existingUtr?: string | null
  upiEnabled?: boolean
  upiId?: string
  upiPayeeName?: string
  bankTransferEnabled?: boolean
  bankAccountNumber?: string
  bankIfsc?: string
  bankName?: string
  bankBranch?: string
  bankBeneficiaryName?: string
  whatsappPhone?: string
  supportEmail?: string
  initialShares?: {
    linkedin?: boolean
    whatsapp?: boolean
    twitter?: boolean
    facebook?: boolean
    instagram?: boolean
  }
}

export const SelectedPortalClient: React.FC<SelectedPortalClientProps> = ({
  initialSeatConfirmed,
  initialPaymentOption,
  cohortName,
  standardFee,
  launchOfferFee,
  credits,
  scholarship,
  additionalDiscount,
  additionalDiscountReason,
  hasUiuxAddon,
  uiuxAddonFee,
  finalFee,
  depositAmount,
  depositPaid,
  remainingPaid,
  deadlineDate,
  cohortStartDate,
  applyCreditsToEmi,
  applyScholarshipToEmi = false,
  displayName,
  studentName,
  studentEmail,
  existingUtr,
  upiEnabled,
  upiId,
  upiPayeeName,
  bankTransferEnabled,
  bankAccountNumber,
  bankIfsc,
  bankName,
  bankBranch,
  bankBeneficiaryName,
  whatsappPhone = '+91 70305 08822',
  supportEmail = 'hello@studioincubator.com',
  initialShares,
}) => {
  const [isSeatConfirmed, setIsSeatConfirmed] = useState(initialSeatConfirmed)
  const [activeTab, setActiveTab] = useState<'offer' | 'payment'>('offer')
  const [paymentOption, setPaymentOption] = useState<string>(initialPaymentOption || 'unpaid')

  const handleSeatConfirmed = () => {
    setIsSeatConfirmed(true)
    setActiveTab('payment')
  }

  return (
    <div className="space-y-6">
      {/* 2-Step Tabs Navigation */}
      <div className="flex items-center gap-3 border-b border-[var(--line-2)] pb-4 flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab('offer')}
          className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'offer'
              ? 'bg-[var(--ink)] text-white shadow-2xs'
              : 'bg-white text-[var(--fg-2)] hover:text-[var(--ink)] border border-[var(--line-2)]'
          }`}
        >
          <span
            className={`w-5 h-5 rounded-full flex items-center justify-center text-3xs font-mono font-bold ${
              isSeatConfirmed
                ? 'bg-emerald-500 text-white'
                : activeTab === 'offer'
                ? 'bg-white/20 text-white'
                : 'bg-[var(--canvas-subtle)] text-[var(--ink)]'
            }`}
          >
            {isSeatConfirmed ? '✓' : '1'}
          </span>
          <span>Your Admissions Offer</span>
          {isSeatConfirmed && (
            <span
              className={`text-3xs font-mono px-2 py-0.5 rounded-full font-semibold ${
                activeTab === 'offer'
                  ? 'bg-white/20 text-white'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              Confirmed
            </span>
          )}
        </button>

        <button
          type="button"
          disabled={!isSeatConfirmed}
          onClick={() => isSeatConfirmed && setActiveTab('payment')}
          className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            !isSeatConfirmed
              ? 'opacity-50 cursor-not-allowed bg-slate-100 text-[var(--dim)] border border-[var(--line-2)]'
              : activeTab === 'payment'
              ? 'bg-[var(--ink)] text-white shadow-2xs cursor-pointer'
              : 'bg-white text-[var(--fg-2)] hover:text-[var(--ink)] border border-[var(--line-2)] cursor-pointer'
          }`}
        >
          <span
            className={`w-5 h-5 rounded-full flex items-center justify-center text-3xs font-mono font-bold ${
              activeTab === 'payment'
                ? 'bg-white/20 text-white'
                : 'bg-[var(--canvas-subtle)] text-[var(--ink)]'
            }`}
          >
            2
          </span>
          <span>Payment &amp; Settlement</span>
          {!isSeatConfirmed ? (
            <span className="flex items-center gap-1 text-3xs font-mono px-2 py-0.5 rounded-full bg-slate-200/80 text-[var(--dim)] font-semibold">
              <Lock className="w-2.5 h-2.5" />
              Locked
            </span>
          ) : depositPaid ? (
            <span
              className={`text-3xs font-mono px-2 py-0.5 rounded-full font-semibold ${
                activeTab === 'payment'
                  ? 'bg-white/20 text-white'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              Deposit Paid ✓
            </span>
          ) : (
            <span
              className={`text-3xs font-mono px-2 py-0.5 rounded-full font-semibold ${
                activeTab === 'payment'
                  ? 'bg-amber-400 text-[var(--ink)]'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              Deposit Pending
            </span>
          )}
        </button>
      </div>

      {/* Tab 1: Admissions Offer (2-Column Layout: Offer Breakdown + Seat Confirmation) */}
      {activeTab === 'offer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in fade-in duration-300">
          <div className="lg:col-span-5 space-y-6">
            <OfferBreakdownCard
              cohortName={cohortName}
              standardFee={standardFee}
              launchOfferFee={launchOfferFee}
              credits={credits}
              scholarship={scholarship}
              additionalDiscount={additionalDiscount}
              additionalDiscountReason={additionalDiscountReason}
              hasUiuxAddon={hasUiuxAddon}
              uiuxAddonFee={uiuxAddonFee}
              finalFee={finalFee}
              depositAmount={depositAmount}
              depositPaid={depositPaid}
              remainingPaid={remainingPaid}
              deadlineDate={deadlineDate}
            />
          </div>

          <div className="lg:col-span-7 space-y-4">
            <SeatConfirmationCard
              isSeatConfirmed={isSeatConfirmed}
              cohortName={cohortName}
              onConfirmed={handleSeatConfirmed}
            />

            {/* When seat is confirmed, show shortcut button to payment tab */}
            {isSeatConfirmed && (
              <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                <div>
                  <span className="text-xs font-bold text-[var(--ink)] block">
                    Ready to complete payment?
                  </span>
                  <p className="text-2xs text-[var(--fg-3)]">
                    Choose your settlement plan or pay your seat deposit on the Payment tab.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('payment')}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs bg-[var(--yellow)] text-[var(--ink)] hover:bg-[#fff952] border border-[var(--ink)]/15 shadow-2xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <span>Go to Payment Tab</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Payment & Settlement (2-Column Layout: EMI Schedule + Payment Desk Side-by-Side) */}
      {activeTab === 'payment' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in fade-in duration-300">
          {/* Left Column: Payment Schedule & EMI Options */}
          <div className="lg:col-span-6 space-y-6">
            <EmiScheduleCard
              initialOption={paymentOption}
              finalFee={finalFee}
              launchOfferFee={launchOfferFee}
              depositAmount={depositAmount}
              depositPaid={depositPaid}
              cohortStartDate={cohortStartDate}
              cohortName={cohortName}
              studentName={studentName || displayName}
              studentEmail={studentEmail}
              applyCreditsToEmi={applyCreditsToEmi}
              applyScholarshipToEmi={applyScholarshipToEmi}
              credits={credits}
              scholarship={scholarship}
              hasUiuxAddon={hasUiuxAddon}
              uiuxAddonFee={uiuxAddonFee}
              whatsappPhone={whatsappPhone}
              supportEmail={supportEmail}
              onPlanConfirmed={(plan) => setPaymentOption(plan)}
            />
          </div>

          {/* Right Column: Payment Desk Gateway */}
          <div className="lg:col-span-6 space-y-6">
            <PaymentDeskCard
              studentName={displayName}
              cohortName={cohortName}
              depositAmount={depositAmount}
              finalFee={finalFee}
              launchOfferFee={launchOfferFee}
              depositPaid={depositPaid}
              existingUtr={existingUtr}
              paymentOption={paymentOption}
              applyCreditsToEmi={applyCreditsToEmi}
              applyScholarshipToEmi={applyScholarshipToEmi}
              credits={credits}
              scholarship={scholarship}
              hasUiuxAddon={hasUiuxAddon}
              uiuxAddonFee={uiuxAddonFee}
              upiEnabled={upiEnabled}
              upiId={upiId}
              upiPayeeName={upiPayeeName}
              bankTransferEnabled={bankTransferEnabled}
              bankAccountNumber={bankAccountNumber}
              bankIfsc={bankIfsc}
              bankName={bankName}
              bankBranch={bankBranch}
              bankBeneficiaryName={bankBeneficiaryName}
              whatsappPhone={whatsappPhone}
              supportEmail={supportEmail}
            />
          </div>
        </div>
      )}
    </div>
  )
}
