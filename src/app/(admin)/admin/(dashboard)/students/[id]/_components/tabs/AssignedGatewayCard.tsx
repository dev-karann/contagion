'use client'

import React, { useState } from 'react'
import { Building2, Star, CheckCircle2, QrCode, Copy, Check } from 'lucide-react'
import type { PaymentGateway } from '@/db/schema'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

export interface AssignedGatewayCardProps {
  isEditMode: boolean
  paymentGatewayId?: string | null
  setPaymentGatewayId?: (val: string) => void
  paymentGateways?: PaymentGateway[]
}

export const AssignedGatewayCard: React.FC<AssignedGatewayCardProps> = ({
  isEditMode,
  paymentGatewayId,
  setPaymentGatewayId,
  paymentGateways = [],
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const defaultGateway = paymentGateways.find((g) => g.isDefault) || paymentGateways[0]
  const effectiveGatewayId = paymentGatewayId || defaultGateway?.id || ''
  const assignedGateway = paymentGateways.find((g) => g.id === effectiveGatewayId) || defaultGateway

  const handleCopy = (text: string, id: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      let cleanText = text
      if (id === 'acc') cleanText = text.replace(/\s+/g, '')
      else if (id === 'ifsc') cleanText = text.replace(/\s+/g, '').toUpperCase()
      else if (id === 'upi') cleanText = text.trim()
      navigator.clipboard.writeText(cleanText)
      setCopiedKey(id)
      setTimeout(() => setCopiedKey(null), 2000)
    }
  }

  const gatewayOptions = paymentGateways.map((gw) => ({
    value: gw.id,
    label: `${gw.label || 'Account'} (${gw.upiId || gw.bankName || 'Direct'})${gw.isDefault ? ' — [Default]' : ''}`,
  }))

  return (
    <div className="md:col-span-2 p-4 rounded-xl border border-[var(--line-2)] bg-slate-50/70 space-y-3 font-sans">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[var(--ink)]" />
          <span className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
            Assigned Payment Gateway & Bank Account
          </span>
        </div>
        {assignedGateway?.isDefault && (
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-3xs font-mono font-bold">
            <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-600" />
            DEFAULT
          </span>
        )}
      </div>

      <div>
        <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
          Candidate Gateway Account
        </label>
        {gatewayOptions.length > 0 ? (
          <CustomSelect
            disabled={!isEditMode}
            value={effectiveGatewayId}
            onChange={(val) => setPaymentGatewayId?.(val)}
            options={gatewayOptions}
            sizeVariant="sm"
          />
        ) : (
          <p className="text-2xs text-[var(--dim)]">
            No multiple gateways configured. Default institute account is used.
          </p>
        )}
      </div>

      {assignedGateway && (
        <div className="p-3 rounded-lg bg-white border border-[var(--line-2)] text-2xs space-y-2">
          <div className="flex items-center justify-between text-[var(--ink)] font-bold">
            <span className="flex items-center gap-1.5">
              <QrCode className="w-3.5 h-3.5 text-emerald-600" />
              {assignedGateway.label}
            </span>
            <span className="font-mono text-3xs text-[var(--dim)]">
              {assignedGateway.bankName || 'Bank Account'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-3xs font-mono text-[var(--fg-3)]">
            <div className="flex items-center justify-between bg-slate-50 p-1.5 rounded border border-[var(--line-2)]">
              <div className="truncate mr-1">
                <span className="text-[var(--dim)] block text-4xs">UPI ID</span>
                <span className="font-bold text-[var(--ink)] truncate block">{assignedGateway.upiId || 'Not configured'}</span>
              </div>
              {assignedGateway.upiId && (
                <button
                  type="button"
                  onClick={() => handleCopy(assignedGateway.upiId, 'upi')}
                  className="p-1 text-[var(--dim)] hover:text-[var(--ink)] transition-colors cursor-pointer shrink-0"
                  title="Copy UPI ID"
                >
                  {copiedKey === 'upi' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                </button>
              )}
            </div>

            <div className="flex items-center justify-between bg-slate-50 p-1.5 rounded border border-[var(--line-2)]">
              <div className="truncate mr-1">
                <span className="text-[var(--dim)] block text-4xs">Account Number</span>
                <span className="font-bold text-[var(--ink)] truncate block">
                  {assignedGateway.bankAccountNumber || 'Not configured'}
                </span>
              </div>
              {assignedGateway.bankAccountNumber && (
                <button
                  type="button"
                  onClick={() => handleCopy(assignedGateway.bankAccountNumber, 'acc')}
                  className="p-1 text-[var(--dim)] hover:text-[var(--ink)] transition-colors cursor-pointer shrink-0"
                  title="Copy Account Number (Spaces Stripped)"
                >
                  {copiedKey === 'acc' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                </button>
              )}
            </div>

            <div className="flex items-center justify-between bg-slate-50 p-1.5 rounded border border-[var(--line-2)]">
              <div className="truncate mr-1">
                <span className="text-[var(--dim)] block text-4xs">IFSC Code</span>
                <span className="font-bold text-[var(--ink)] truncate block">{assignedGateway.bankIfsc || 'N/A'}</span>
              </div>
              {assignedGateway.bankIfsc && (
                <button
                  type="button"
                  onClick={() => handleCopy(assignedGateway.bankIfsc, 'ifsc')}
                  className="p-1 text-[var(--dim)] hover:text-[var(--ink)] transition-colors cursor-pointer shrink-0"
                  title="Copy IFSC Code"
                >
                  {copiedKey === 'ifsc' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                </button>
              )}
            </div>

            <div className="flex items-center justify-between bg-slate-50 p-1.5 rounded border border-[var(--line-2)]">
              <div className="truncate">
                <span className="text-[var(--dim)] block text-4xs">Beneficiary</span>
                <span className="font-bold text-[var(--ink)] truncate block">
                  {assignedGateway.bankBeneficiaryName || 'Studio Incubator'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="text-3xs text-[var(--dim)] flex items-center gap-1">
        <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
        Candidate&apos;s offer portal dynamically loads this bank account&apos;s UPI QR code and NEFT details.
      </p>
    </div>
  )
}
