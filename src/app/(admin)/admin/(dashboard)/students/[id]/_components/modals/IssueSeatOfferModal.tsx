'use client'

import React, { useState, useTransition } from 'react'
import { Sparkles, X, Building2, QrCode, CheckCircle2, Star } from 'lucide-react'
import type { PaymentGateway } from '@/db/schema'
import { selectCandidateAction } from '../../../_actions/studentAdminActions'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

interface IssueSeatOfferModalProps {
  isOpen: boolean
  onClose: () => void
  studentId: number
  studentName: string
  currentGatewayId: string | null
  paymentGateways: PaymentGateway[]
  onSuccess: (assignedGatewayId: string) => void
  onError: (error: string) => void
}

export const IssueSeatOfferModal: React.FC<IssueSeatOfferModalProps> = ({
  isOpen,
  onClose,
  studentId,
  studentName,
  currentGatewayId,
  paymentGateways,
  onSuccess,
  onError,
}) => {
  const defaultGw = paymentGateways.find((g) => g.isDefault) || paymentGateways[0]
  const initialId = currentGatewayId || defaultGw?.id || ''
  const [selectedGatewayId, setSelectedGatewayId] = useState<string>(initialId)
  const [isPending, startTransition] = useTransition()

  if (!isOpen) return null

  const selectedGateway = paymentGateways.find((g) => g.id === selectedGatewayId) || defaultGw

  const gatewayOptions = paymentGateways.map((gw) => ({
    value: gw.id,
    label: `${gw.label || 'Account'} (${gw.upiId || gw.bankName || 'Direct'})${gw.isDefault ? ' — [Default]' : ''}`,
  }))

  const handleConfirm = () => {
    startTransition(async () => {
      const res = await selectCandidateAction(studentId, selectedGatewayId || undefined)
      if (res.success) {
        onSuccess(selectedGatewayId)
        onClose()
      } else {
        onError(res.error || 'Failed to select candidate')
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-2xl bg-white border border-[var(--line-2)] shadow-2xl p-6 space-y-4 font-sans">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Sparkles className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)]">
                Issue Seat Offer to {studentName}?
              </h3>
              <p className="text-2xs text-[var(--fg-3)]">
                Extend formal admission offer and assign payment gateway
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="p-1 rounded-lg text-[var(--dim)] hover:text-[var(--ink)] hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Notice */}
        <p className="text-xs text-[var(--fg-2)] leading-relaxed">
          Are you sure you want to select this candidate? Their status will be set to &ldquo;Selected&rdquo; and their admission seat offer will be extended.
        </p>

        {/* Payment Gateway Assignment Dropdown */}
        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/70 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[var(--ink)]" />
              <label className="text-2xs font-mono uppercase tracking-wider text-[var(--ink)] font-bold">
                Assigned Payment Gateway & Bank Account
              </label>
            </div>
            {selectedGateway?.isDefault && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-3xs font-mono font-bold">
                <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-600" />
                DEFAULT
              </span>
            )}
          </div>

          {gatewayOptions.length > 0 ? (
            <CustomSelect
              value={selectedGatewayId}
              onChange={(val) => setSelectedGatewayId(val)}
              options={gatewayOptions}
              sizeVariant="sm"
            />
          ) : (
            <p className="text-2xs text-[var(--dim)]">
              No multiple gateways configured. Default institute account will be used.
            </p>
          )}

          {/* Account Detail Snippet */}
          {selectedGateway && (
            <div className="p-2.5 rounded-lg bg-white border border-[var(--line-2)] text-2xs space-y-1">
              <div className="flex items-center justify-between text-[var(--ink)] font-semibold">
                <span>{selectedGateway.label}</span>
                <span className="font-mono text-3xs text-[var(--dim)]">{selectedGateway.bankName || 'Bank'}</span>
              </div>
              <div className="flex items-center gap-2 text-[var(--fg-3)] font-mono text-3xs">
                <span>UPI: {selectedGateway.upiId || 'N/A'}</span>
                <span>•</span>
                <span>Acct: {selectedGateway.bankAccountNumber ? '•••• ' + selectedGateway.bankAccountNumber.slice(-4) : 'N/A'}</span>
                <span>•</span>
                <span>IFSC: {selectedGateway.bankIfsc || 'N/A'}</span>
              </div>
            </div>
          )}

          <div className="flex items-start gap-1.5 text-3xs text-[var(--dim)]">
            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              The candidate&apos;s portal will render the QR code, UPI ID, and bank transfer credentials for this selected account.
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--line-2)]">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-[var(--fg-2)] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isPending}
            className="px-4 py-2 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            {isPending && (
              <span className="w-3 h-3 border-2 border-[var(--ink)] border-t-transparent rounded-full animate-spin" />
            )}
            <span>Issue Seat Offer</span>
          </button>
        </div>
      </div>
    </div>
  )
}
