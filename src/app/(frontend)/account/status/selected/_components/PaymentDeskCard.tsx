'use client'

import React, { useState, useMemo } from 'react'
import {
  QrCode,
  Building2,
  Copy,
  Check,
  Send,
  MessageCircle,
  Mail,
  Clock,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Lock,
  AlertCircle,
} from 'lucide-react'
import Label from '@/components/ui/Label'
import { generateUpiQrSvg, buildUpiUri, buildPaymentWhatsappLink } from '@/lib/utils/upiPayment'
import { formatINR } from '@/app/(admin)/admin/_utils/formatters'
import { computeInstalmentBreakdown } from '@/lib/cohortFinance'

export interface PaymentDeskCardProps {
  studentName: string
  cohortName: string
  depositAmount: number
  finalFee: number
  launchOfferFee?: number
  depositPaid: boolean
  existingUtr?: string | null
  paymentOption?: string | null
  applyCreditsToEmi?: boolean
  applyScholarshipToEmi?: boolean
  credits?: number
  scholarship?: number
  hasUiuxAddon?: boolean
  uiuxAddonFee?: number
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
}

export const PaymentDeskCard: React.FC<PaymentDeskCardProps> = ({
  studentName,
  cohortName,
  depositAmount = 10000,
  finalFee = 142000,
  launchOfferFee = 130000,
  depositPaid = false,
  existingUtr = null,
  paymentOption = 'one_time',
  applyCreditsToEmi = false,
  applyScholarshipToEmi = false,
  credits = 0,
  scholarship = 0,
  hasUiuxAddon = false,
  uiuxAddonFee = 20000,
  upiEnabled = true,
  upiId = 'studioincubator@icici',
  upiPayeeName = 'Studio Incubator',
  bankTransferEnabled = true,
  bankAccountNumber = '001234567890',
  bankIfsc = 'ICIC0000012',
  bankName = 'ICICI Bank',
  bankBranch = 'Shivajinagar, Pune',
  bankBeneficiaryName = 'Studio Incubator Pvt Ltd',
  whatsappPhone = '+91 70305 08822',
  supportEmail = 'hello@studioincubator.com',
}) => {
  // Availability flags
  const isUpiAvailable = Boolean(upiEnabled && upiId && upiId.trim() && upiId !== 'N/A')
  const isBankAvailable = Boolean(
    bankTransferEnabled &&
    ((bankAccountNumber && bankAccountNumber.trim() && bankAccountNumber !== 'N/A') ||
     (bankIfsc && bankIfsc.trim() && bankIfsc !== 'N/A'))
  )

  const [paymentTab, setPaymentTab] = useState<'upi' | 'bank'>(
    isUpiAvailable ? 'upi' : 'bank'
  )

  // Calculations
  const remainingFull = Math.max(0, finalFee - (depositPaid ? depositAmount : 0))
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

  // Selected Amount Type ('booking' | 'full' | 'emi')
  const isEmiPlan = paymentOption === 'instalments_4x'
  const isOneTimePlan = paymentOption === 'one_time'

  // Default selection based on payment method and deposit status
  const defaultAmountType: 'booking' | 'full' | 'emi' = !depositPaid
    ? 'booking'
    : isEmiPlan
    ? 'emi'
    : 'full'

  const [amountType, setAmountType] = useState<'booking' | 'full' | 'emi'>(defaultAmountType)

  // Keep amountType in sync if paymentOption changes
  React.useEffect(() => {
    if (isEmiPlan && amountType === 'full') {
      setAmountType(depositPaid ? 'emi' : 'booking')
    } else if (isOneTimePlan && amountType === 'emi') {
      setAmountType(depositPaid ? 'full' : 'booking')
    }
  }, [isEmiPlan, isOneTimePlan, depositPaid, amountType])

  const currentPaymentAmount = useMemo(() => {
    switch (amountType) {
      case 'booking':
        return depositAmount
      case 'full':
        return remainingFull
      case 'emi':
        return emiBreakdown.instalmentAmount
      default:
        return depositAmount
    }
  }, [amountType, depositAmount, remainingFull, emiBreakdown.instalmentAmount])

  const currentPaymentNote = useMemo(() => {
    switch (amountType) {
      case 'booking':
        return `${cohortName} Seat Deposit`
      case 'full':
        return `${cohortName} Full Tuition Payment`
      case 'emi':
        return `${cohortName} 1st EMI Instalment`
      default:
        return `${cohortName} Tuition Payment`
    }
  }, [amountType, cohortName])

  const [copiedField, setCopiedField] = useState<string | null>(null)

  const handleCopy = (text: string, id: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      let cleanText = text
      if (id === 'acc') {
        cleanText = text.replace(/\s+/g, '')
      } else if (id === 'ifsc') {
        cleanText = text.replace(/\s+/g, '').toUpperCase()
      } else if (id === 'upi') {
        cleanText = text.trim()
      }
      navigator.clipboard.writeText(cleanText)
      setCopiedField(id)
      setTimeout(() => setCopiedField(null), 2500)
    }
  }

  // Generate live dynamic QR Code SVG
  // For One-Time Settlement (amountType === 'full'), omit amount so user manually enters it in their app, avoiding bank ₹1 Lakh UPI limit rejections
  const qrSvg = useMemo(() => {
    if (!upiEnabled) return null
    const qrAmount = amountType === 'full' ? undefined : currentPaymentAmount
    try {
      return generateUpiQrSvg(
        {
          upiId,
          payeeName: upiPayeeName,
          amount: qrAmount,
          note: currentPaymentNote,
        },
        220
      )
    } catch (err) {
      console.warn('Failed to generate dynamic UPI QR:', err)
      return null
    }
  }, [upiEnabled, upiId, upiPayeeName, amountType, currentPaymentAmount, currentPaymentNote])

  // Mobile deep link for instant UPI payment app opening (omits amount on full settlement to allow manual split input)
  const mobileUpiUri = useMemo(() => {
    const qrAmount = amountType === 'full' ? undefined : currentPaymentAmount
    return buildUpiUri({
      upiId,
      payeeName: upiPayeeName,
      amount: qrAmount,
      note: currentPaymentNote,
    })
  }, [upiId, upiPayeeName, amountType, currentPaymentAmount, currentPaymentNote])

  // WhatsApp screenshot / cheque sharing link
  const whatsappUrl = useMemo(() => {
    if (depositPaid && isEmiPlan) {
      const cleanPhone = (whatsappPhone || '+91 70305 08822').replace(/[^0-9]/g, '')
      const msg = `Hi Studio Incubator Admissions,\n\nI am ${studentName}. I have selected the 4× Monthly EMI Cheques payment plan for ${cohortName}.\n\nTotal Remaining EMI Balance: ₹${emiBreakdown.balanceToSplit.toLocaleString('en-IN')} (4 post-dated cheques of ₹${emiBreakdown.instalmentAmount.toLocaleString('en-IN')}).\nTotal EMI Tuition: ₹${emiBreakdown.totalFee.toLocaleString('en-IN')}.\n\nAttaching my cheque photos / courier dispatch tracking details here for verification.`
      return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`
    }
    return buildPaymentWhatsappLink({
      phone: whatsappPhone,
      studentName,
      cohortName,
      depositAmount: currentPaymentAmount,
      utrNumber: existingUtr || undefined,
    })
  }, [whatsappPhone, studentName, cohortName, depositPaid, isEmiPlan, emiBreakdown.balanceToSplit, emiBreakdown.totalFee, emiBreakdown.instalmentAmount, currentPaymentAmount, existingUtr])

  // Email receipt / cheque sharing link
  const emailUrl = useMemo(() => {
    if (depositPaid && isEmiPlan) {
      const subject = encodeURIComponent(`Post-Dated Cheques Submission — ${studentName} — ${cohortName}`)
      const body = encodeURIComponent(
        `Hi Juily & JB,\n\nI have prepared my 4 post-dated cheques for ${cohortName}.\n\nCandidate: ${studentName}\nInstalment Amount: ₹${emiBreakdown.instalmentAmount.toLocaleString('en-IN')} × 4 cheques\nTotal Remaining EMI Balance: ₹${emiBreakdown.balanceToSplit.toLocaleString('en-IN')}\nTotal EMI Tuition: ₹${emiBreakdown.totalFee.toLocaleString('en-IN')}\n\nPlease find the cheque photos / dispatch tracking attached for verification and recording in my student dossier.\n\nThank you!`
      )
      return `mailto:${supportEmail}?subject=${subject}&body=${body}`
    }
    const subject = encodeURIComponent(`Payment Confirmation — ${studentName} — ${cohortName}`)
    const body = encodeURIComponent(
      `Hi Juily & JB,\n\nI have completed the payment of ₹${currentPaymentAmount.toLocaleString(
        'en-IN'
      )} for ${cohortName}.\n\nCandidate: ${studentName}\nPayment Amount: ₹${currentPaymentAmount.toLocaleString(
        'en-IN'
      )}\n\nPlease find my transaction reference / screenshot attached for manual verification.\n\nThank you!`
    )
    return `mailto:${supportEmail}?subject=${subject}&body=${body}`
  }, [supportEmail, studentName, cohortName, depositPaid, isEmiPlan, emiBreakdown.balanceToSplit, emiBreakdown.totalFee, emiBreakdown.instalmentAmount, currentPaymentAmount])

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] p-6 sm:p-7 shadow-2xs space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)] flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Label variant="ink">Payment Desk</Label>
          <span className="font-mono text-2xs text-[var(--fg-3)]">
            {depositPaid && isEmiPlan ? 'Cheque Handover & Verification' : 'Instant UPI & Net Banking'}
          </span>
        </div>
        {!depositPaid ? (
          <span className="font-mono text-2xs text-amber-900 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-300 font-semibold">
            Seat Booking Deposit
          </span>
        ) : (
          (isEmiPlan || isOneTimePlan) && (
            <span className="font-mono text-2xs text-blue-900 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200 font-semibold">
              {isEmiPlan ? '4× Monthly EMI Cheques' : 'One-Time Settlement Plan'}
            </span>
          )
        )}
      </div>

      {/* Amount Selector: If deposit not yet paid, strictly show Seat Booking Deposit */}
      {!depositPaid ? (
        <div className="space-y-2">
          <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
            Seat Reservation Payment:
          </label>
          <div className="p-4 rounded-xl border border-[var(--ink)] bg-amber-50/60 shadow-2xs text-left">
            <div className="flex items-center justify-between">
              <span className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                Seat Booking Deposit
              </span>
              <span className="text-amber-900 font-mono text-[10px] font-bold bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                Required to Lock Seat
              </span>
            </div>
            <span className="text-xl font-bold text-[var(--ink)] block mt-1 font-mono">
              {formatINR(depositAmount)}
            </span>
            <span className="text-xs text-[var(--fg-2)] block mt-1 leading-relaxed">
              Immediate seat lock in {cohortName}. Once your deposit is recorded, you will unlock your payment schedule options (One-Time Settlement or 4× Monthly EMI cheques) for the remaining balance.
            </span>
          </div>
        </div>
      ) : depositPaid && isEmiPlan ? (
        /* EMI Plan Post-Deposit: Dedicated Cheque Submission View (NO QR Code) */
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-blue-50/60 border border-blue-200/80 space-y-4 text-left">
            <div className="flex items-center justify-between pb-2.5 border-b border-blue-200/70 flex-wrap gap-2">
              <span className="font-mono text-2xs uppercase tracking-wider text-blue-950 font-bold flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-blue-700" />
                <span>4× Monthly Cheques Submission</span>
              </span>
              <span className="font-mono text-2xs font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded border border-blue-300">
                0% Interest EMI
              </span>
            </div>

            <p className="text-xs text-[var(--ink)] leading-relaxed">
              Your seat reservation deposit of {formatINR(depositAmount)} is confirmed. As per your confirmed 4-part schedule, your remaining tuition balance of <strong>{formatINR(emiBreakdown.balanceToSplit)}</strong> is paid through <strong>4 monthly cheques</strong> of <strong>{formatINR(emiBreakdown.instalmentAmount)}</strong> (Total EMI tuition: {formatINR(emiBreakdown.totalFee)}).
            </p>

            <div className="p-3.5 bg-white rounded-xl border border-blue-200/80 space-y-2 text-xs">
              <div className="flex justify-between items-center text-2xs">
                <span className="text-[var(--fg-3)]">Cheques In Favour Of:</span>
                <span className="font-bold text-[var(--ink)] font-mono">{bankBeneficiaryName}</span>
              </div>
              <div className="flex justify-between items-center text-2xs">
                <span className="text-[var(--fg-3)]">Total Cheques to Submit:</span>
                <span className="font-bold text-[var(--ink)] font-mono">4 Post-Dated Cheques</span>
              </div>
              <div className="flex justify-between items-center text-2xs">
                <span className="text-[var(--fg-3)]">Amount Per Cheque:</span>
                <span className="font-bold text-blue-900 font-mono text-xs">{formatINR(emiBreakdown.instalmentAmount)}</span>
              </div>
            </div>

            <div className="space-y-2 text-2xs text-[var(--fg-2)] leading-relaxed pt-1">
              <span className="font-bold text-[var(--ink)] block text-xs">Cheque Submission Steps:</span>
              <ol className="list-decimal list-inside space-y-1.5 text-[var(--fg-3)]">
                <li>Prepare 4 post-dated cheques of <strong>{formatINR(emiBreakdown.instalmentAmount)}</strong> each made out to <strong>{bankBeneficiaryName}</strong>.</li>
                <li>Hand them over directly at the studio campus or courier them to the admissions office.</li>
                <li>Share a photo of the 4 cheques and courier consignment tracking via WhatsApp or Email below.</li>
              </ol>
            </div>

            <div className="p-3 rounded-lg bg-emerald-50/90 border border-emerald-200/90 text-emerald-950 text-2xs leading-relaxed flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-emerald-900 font-semibold mb-0.5">Admin Record & Dashboard Sync:</strong>
                <span>
                  Once your cheques are received and verified by admissions, your instalment records will be updated directly in your student dossier. You will receive email notifications as each monthly cheque clears.
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* One-Time Settlement View: Dynamic Selector Filtered for Pay in Full */
        <div className="space-y-2.5">
          <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
            Choose Amount to Pay Now:
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* Option 1: Seat Booking Deposit (Already Paid) */}
            <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50 text-left opacity-80">
              <div className="flex items-center justify-between">
                <span className="block text-2xs font-mono uppercase tracking-wider text-[var(--dim)]">
                  Seat Booking Deposit
                </span>
                <span className="text-emerald-700 font-mono text-[10px] font-bold bg-emerald-100 px-1.5 py-0.2 rounded border border-emerald-300">
                  Paid ✓
                </span>
              </div>
              <span className="text-base font-bold text-[var(--dim)] block mt-0.5 font-mono">
                {formatINR(depositAmount)}
              </span>
              <span className="text-[11px] text-[var(--dim)] block mt-0.5">
                Seat confirmed in {cohortName}
              </span>
            </div>

            {/* Option 2: Pay in Full */}
            <button
              type="button"
              onClick={() => setAmountType('full')}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                amountType === 'full'
                  ? 'border-[var(--ink)] bg-emerald-50/60 shadow-2xs ring-1 ring-[var(--ink)]/10'
                  : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
                  Pay Remaining Balance
                </span>
                <span className="text-emerald-800 font-mono text-[10px] font-bold bg-emerald-100 px-1.5 py-0.2 rounded border border-emerald-300">
                  One-Time Plan
                </span>
              </div>
              <span className="text-base font-bold text-[var(--ink)] block mt-0.5 font-mono">
                {formatINR(remainingFull)}
              </span>
              <span className="text-[11px] text-[var(--dim)] block mt-0.5">
                Complete tuition in one go
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Online Payment Channels (UPI & Bank Transfer) - Shown ONLY for Booking Deposit or One-Time Settlement */}
      {(!depositPaid || !isEmiPlan) && (
        <>
          {/* Payment Channel Switcher (UPI vs Bank) */}
          {isUpiAvailable && isBankAvailable && (
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)]">
              <button
                type="button"
                onClick={() => setPaymentTab('upi')}
                className={`py-2 px-3 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  paymentTab === 'upi'
                    ? 'bg-white text-[var(--ink)] shadow-2xs border border-[var(--line-2)] font-bold'
                    : 'text-[var(--dim)] hover:text-[var(--ink)]'
                }`}
              >
                <QrCode className="w-3.5 h-3.5 text-ink" />
                <span>UPI QR Code</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentTab('bank')}
                className={`py-2 px-3 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  paymentTab === 'bank'
                    ? 'bg-white text-[var(--ink)] shadow-2xs border border-[var(--line-2)] font-bold'
                    : 'text-[var(--dim)] hover:text-[var(--ink)]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-ink" />
                <span>Bank Transfer (NEFT/IMPS)</span>
              </button>
            </div>
          )}

          {/* TAB 1: Live UPI QR Code Channel */}
          {paymentTab === 'upi' && isUpiAvailable && (
            <div className="space-y-4">
              <div className="flex flex-col items-center justify-center text-center p-4 rounded-xl bg-[var(--canvas-subtle)]/70 border border-[var(--line-2)]">
                <span className="text-2xs text-[var(--fg-3)] font-medium">
                  Scan with Google Pay, PhonePe, Paytm, BHIM, CRED
                </span>

                {amountType === 'full' ? (
                  <div className="mt-1 space-y-0.5">
                    <span className="text-xs font-mono font-bold text-[var(--ink)] block">
                      Remaining Tuition Due: {formatINR(remainingFull)}
                    </span>
                    <span className="text-[11px] text-[var(--dim)] font-mono block">
                      (Scan open QR & enter amount manually in your app)
                    </span>
                  </div>
                ) : (
                  <span className="text-xs font-mono font-bold text-emerald-800 mt-1">
                    Amount Pre-loaded: {formatINR(currentPaymentAmount)} ({currentPaymentNote})
                  </span>
                )}

                {/* Generated SVG QR Code Container */}
                <div className="my-3.5 p-3 rounded-2xl bg-white border border-[var(--line-2)] shadow-xs">
                  {qrSvg ? (
                    <div
                      dangerouslySetInnerHTML={{ __html: qrSvg }}
                      className="w-[200px] h-[200px] flex items-center justify-center"
                    />
                  ) : (
                    <div className="w-[200px] h-[200px] flex items-center justify-center text-2xs text-[var(--dim)] font-mono">
                      Loading QR Code...
                    </div>
                  )}
                </div>

                {/* UPI ID Copy Badge */}
                <div className="flex items-center gap-2">
                  <span className="font-mono text-2xs text-[var(--fg-2)]">UPI ID:</span>
                  <span className="font-mono text-xs font-bold text-[var(--ink)]">{upiId}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(upiId, 'upi')}
                    className="p-1 rounded hover:bg-slate-200 transition-colors cursor-pointer text-[var(--fg-3)]"
                    title="Copy UPI ID"
                  >
                    {copiedField === 'upi' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* If One-Time Settlement: Prominent Split-Payment Notice */}
                {amountType === 'full' && (
                  <div className="my-3 p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-left space-y-2 max-w-md w-full">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
                      <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>UPI Limit Notice & Split Payment (2 Transactions)</span>
                    </div>
                    <p className="text-[11.5px] text-amber-900 leading-relaxed">
                      Most Indian banking apps enforce a single-transaction limit of <strong>₹1,00,000</strong> on UPI. If your app displays a bank limit warning or declines the full amount, <strong>split your tuition into 2 payments: e.g.</strong>
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-2xs font-mono">
                      <div className="bg-white p-2.5 rounded-lg border border-amber-200">
                        <span className="block text-[10px] text-amber-700 uppercase font-semibold">Payment 1</span>
                        <span className="font-bold text-ink text-xs block mt-0.5">₹1,00,000</span>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-amber-200">
                        <span className="block text-[10px] text-amber-700 uppercase font-semibold">Payment 2</span>
                        <span className="font-bold text-ink text-xs block mt-0.5">
                          {formatINR(Math.max(0, remainingFull - 100000))}
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-amber-800 leading-relaxed">
                      Simply scan the QR, enter each amount manually, and share both transaction UTRs / screenshots below.
                    </p>
                  </div>
                )}

                {/* Mobile Instant App Link */}
                <div className="mt-3 sm:hidden w-full">
                  <a
                    href={mobileUpiUri}
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-[var(--yellow)] text-[var(--ink)] font-bold text-xs shadow-2xs hover:bg-[#fff952] transition-colors"
                  >
                    <span>Open in UPI App (GPay / PhonePe)</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Institute Bank Transfer Details */}
          {paymentTab === 'bank' && isBankAvailable && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[var(--canvas-subtle)]/70 border border-[var(--line-2)] space-y-3">
                <span className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold block pb-1 border-b border-[var(--line-2)]/60">
                  Direct Beneficiary Account Details
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="bg-white p-2.5 rounded-lg border border-[var(--line-2)]">
                    <span className="block text-2xs text-[var(--dim)]">Account Name</span>
                    <span className="font-semibold text-[var(--ink)] block mt-0.5">
                      {bankBeneficiaryName}
                    </span>
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-[var(--line-2)]">
                    <span className="block text-2xs text-[var(--dim)]">Bank Name & Branch</span>
                    <span className="font-semibold text-[var(--ink)] block mt-0.5">
                      {bankName}, {bankBranch}
                    </span>
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-[var(--line-2)] flex items-center justify-between">
                    <div>
                      <span className="block text-2xs text-[var(--dim)]">Account Number</span>
                      <span className="font-mono font-bold text-[var(--ink)] block mt-0.5">
                        {bankAccountNumber}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(bankAccountNumber.replace(/\s+/g, ''), 'acc')}
                      className="p-1 rounded hover:bg-slate-100 transition-colors cursor-pointer text-[var(--fg-3)]"
                      title="Copy Account Number (Spaces Stripped)"
                    >
                      {copiedField === 'acc' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-[var(--line-2)] flex items-center justify-between">
                    <div>
                      <span className="block text-2xs text-[var(--dim)]">IFSC Code</span>
                      <span className="font-mono font-bold text-[var(--ink)] block mt-0.5">
                        {bankIfsc}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(bankIfsc.replace(/\s+/g, '').toUpperCase(), 'ifsc')}
                      className="p-1 rounded hover:bg-slate-100 transition-colors cursor-pointer text-[var(--fg-3)]"
                      title="Copy IFSC Code"
                    >
                      {copiedField === 'ifsc' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-2xs text-[var(--fg-3)] leading-relaxed pt-1">
                  Transfer amount <strong>{formatINR(currentPaymentAmount)}</strong> via NEFT, RTGS, or IMPS. Share your payment receipt on WhatsApp or Email below to verify enrollment.
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {/* Payment / Cheque Receipt Sharing via WhatsApp & Email */}
      <div className="pt-3 border-t border-[var(--line-2)]/60 space-y-3">
        {existingUtr && !depositPaid && (
          <div className="flex items-center justify-between text-2xs font-mono text-amber-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Reference under verification:</span>
            </span>
            <span className="font-bold">{existingUtr} (Pending Review ~24h)</span>
          </div>
        )}

        {existingUtr && depositPaid && (
          <div className="flex items-center justify-between text-2xs font-mono text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
            <span>Verified Transaction Reference:</span>
            <span className="font-bold">✓ {existingUtr}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-[var(--line-2)] text-2xs text-[var(--fg-2)]">
          <div className="space-y-0.5">
            <span className="font-bold text-[var(--ink)] block text-xs">
              {depositPaid && isEmiPlan
                ? 'Handed over cheques? Share photo & tracking'
                : 'Sent a payment? Share your receipt screenshot'}
            </span>
            <p className="text-[11px] text-[var(--fg-3)] leading-relaxed">
              {depositPaid && isEmiPlan
                ? 'Share your cheque photos and courier dispatch tracking with our admissions team. Admin will verify and record your EMI clearances in your student dossier.'
                : 'Send your payment confirmation or UTR to our admissions team. Manual verification can take up to 24 hours to update on your dashboard.'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>

            <a
              href={emailUrl}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--ink)] hover:bg-[#1a3875] text-white font-bold text-xs shadow-2xs transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </a>
          </div>
        </div>

        {/* Verification timeline callout */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50/80 border border-amber-200/70 text-amber-900 text-2xs">
          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>
            {depositPaid && isEmiPlan
              ? 'Cheques are verified and recorded manually by our admissions team upon handover.'
              : 'Payment verification is reviewed manually by our admissions team and can take up to 24 hours to reflect on your dashboard.'}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-3xs text-[var(--dim)] font-mono px-1">
          <span>Admissions WhatsApp: {whatsappPhone}</span>
          <span>Admissions Email: {supportEmail}</span>
        </div>
      </div>
    </div>
  )
}
