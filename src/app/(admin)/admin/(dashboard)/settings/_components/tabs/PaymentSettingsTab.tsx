'use client'

import React, { useMemo, useState } from 'react'
import {
  CreditCard,
  QrCode,
  Building2,
  Phone,
  Mail,
  Copy,
  Check,
  Sparkles,
  Plus,
  Trash2,
  Star,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { CampusSettingsFormData } from '../types'
import type { PaymentGateway } from '@/db/schema'
import { generateUpiQrSvg, buildUpiUri } from '@/lib/utils/upiPayment'

export interface PaymentSettingsTabProps {
  formData: CampusSettingsFormData
  setFormData: React.Dispatch<React.SetStateAction<CampusSettingsFormData>>
  isEditMode: boolean
}

export const PaymentSettingsTab: React.FC<PaymentSettingsTabProps> = ({
  formData,
  setFormData,
  isEditMode,
}) => {
  const [copied, setCopied] = useState<string | null>(null)

  // Ensure formData has at least one gateway
  const gateways: PaymentGateway[] = useMemo(() => {
    if (formData.paymentGateways && formData.paymentGateways.length > 0) {
      return formData.paymentGateways
    }
    return [
      {
        id: 'gateway_default',
        label: 'Primary ICICI Current Account',
        isDefault: true,
        upiEnabled: formData.upiEnabled ?? true,
        upiId: formData.upiId || 'studioincubator@icici',
        upiPayeeName: formData.upiPayeeName || 'Studio Incubator',
        upiMcc: formData.upiMcc || '',
        bankTransferEnabled: formData.bankTransferEnabled ?? true,
        bankAccountNumber: formData.bankAccountNumber || '001234567890',
        bankIfsc: formData.bankIfsc || 'ICIC0000012',
        bankName: formData.bankName || 'ICICI Bank',
        bankBranch: formData.bankBranch || 'Shivajinagar, Pune',
        bankBeneficiaryName: formData.bankBeneficiaryName || 'Studio Incubator Pvt Ltd',
        paymentContactWhatsapp: formData.paymentContactWhatsapp || '+91 70305 08822',
        paymentContactEmail: formData.paymentContactEmail || 'hello@studioincubator.com',
        upiQrSvg: null,
      },
    ]
  }, [
    formData.paymentGateways,
    formData.upiEnabled,
    formData.upiId,
    formData.upiPayeeName,
    formData.upiMcc,
    formData.bankTransferEnabled,
    formData.bankAccountNumber,
    formData.bankIfsc,
    formData.bankName,
    formData.bankBranch,
    formData.bankBeneficiaryName,
    formData.paymentContactWhatsapp,
    formData.paymentContactEmail,
  ])

  // Active selected gateway ID state
  const [selectedGatewayId, setSelectedGatewayId] = useState<string>(() => {
    const defaultGw = gateways.find((g) => g.isDefault)
    return defaultGw ? defaultGw.id : gateways[0]?.id || 'gateway_default'
  })

  // Current active gateway object
  const activeGateway: PaymentGateway = useMemo(() => {
    const found = gateways.find((g) => g.id === selectedGatewayId)
    return found || gateways[0] || {
      id: 'gateway_default',
      label: 'Primary Account',
      isDefault: true,
      upiEnabled: true,
      upiId: 'studioincubator@icici',
      upiPayeeName: 'Studio Incubator',
      upiMcc: '',
      bankTransferEnabled: true,
      bankAccountNumber: '001234567890',
      bankIfsc: 'ICIC0000012',
      bankName: 'ICICI Bank',
      bankBranch: 'Shivajinagar, Pune',
      bankBeneficiaryName: 'Studio Incubator Pvt Ltd',
      paymentContactWhatsapp: '+91 70305 08822',
      paymentContactEmail: 'hello@studioincubator.com',
      upiQrSvg: null,
    }
  }, [gateways, selectedGatewayId])

  // Helper to update active gateway fields and sync root columns if default
  const updateActiveGateway = (updates: Partial<PaymentGateway>) => {
    const updatedList = gateways.map((g) => {
      if (g.id === activeGateway.id) {
        return { ...g, ...updates }
      }
      return g
    })

    const isCurrentDefault = activeGateway.isDefault
    const newRootUpdates: Partial<CampusSettingsFormData> = {
      paymentGateways: updatedList,
    }

    if (isCurrentDefault) {
      if (updates.upiEnabled !== undefined) newRootUpdates.upiEnabled = updates.upiEnabled
      if (updates.upiId !== undefined) newRootUpdates.upiId = updates.upiId
      if (updates.upiPayeeName !== undefined) newRootUpdates.upiPayeeName = updates.upiPayeeName
      if (updates.upiMcc !== undefined) newRootUpdates.upiMcc = updates.upiMcc
      if (updates.bankTransferEnabled !== undefined) newRootUpdates.bankTransferEnabled = updates.bankTransferEnabled
      if (updates.bankAccountNumber !== undefined) newRootUpdates.bankAccountNumber = updates.bankAccountNumber
      if (updates.bankIfsc !== undefined) newRootUpdates.bankIfsc = updates.bankIfsc
      if (updates.bankName !== undefined) newRootUpdates.bankName = updates.bankName
      if (updates.bankBranch !== undefined) newRootUpdates.bankBranch = updates.bankBranch
      if (updates.bankBeneficiaryName !== undefined) newRootUpdates.bankBeneficiaryName = updates.bankBeneficiaryName
      if (updates.paymentContactWhatsapp !== undefined) newRootUpdates.paymentContactWhatsapp = updates.paymentContactWhatsapp
      if (updates.paymentContactEmail !== undefined) newRootUpdates.paymentContactEmail = updates.paymentContactEmail
    }

    setFormData((prev) => ({
      ...prev,
      ...newRootUpdates,
    }))
  }

  // Add new gateway
  const handleAddGateway = () => {
    const newId = `gw_${Date.now()}`
    const newGateway: PaymentGateway = {
      id: newId,
      label: `Bank Account ${gateways.length + 1}`,
      isDefault: false,
      upiEnabled: true,
      upiId: 'admissions@hdfcbank',
      upiPayeeName: 'Studio Incubator Pvt Ltd',
      upiMcc: '',
      bankTransferEnabled: true,
      bankAccountNumber: '',
      bankIfsc: '',
      bankName: 'HDFC Bank',
      bankBranch: 'Pune',
      bankBeneficiaryName: 'Studio Incubator Pvt Ltd',
      paymentContactWhatsapp: formData.paymentContactWhatsapp || '+91 70305 08822',
      paymentContactEmail: formData.paymentContactEmail || 'hello@studioincubator.com',
      upiQrSvg: null,
    }

    const updated = [...gateways, newGateway]
    setFormData((prev) => ({
      ...prev,
      paymentGateways: updated,
    }))
    setSelectedGatewayId(newId)
  }

  // Set gateway as default
  const handleSetDefault = (id: string) => {
    const updated = gateways.map((g) => ({
      ...g,
      isDefault: g.id === id,
    }))
    const targetGw = updated.find((g) => g.id === id)

    setFormData((prev) => ({
      ...prev,
      paymentGateways: updated,
      ...(targetGw && {
        upiEnabled: targetGw.upiEnabled,
        upiId: targetGw.upiId,
        upiPayeeName: targetGw.upiPayeeName,
        upiMcc: targetGw.upiMcc || '',
        bankTransferEnabled: targetGw.bankTransferEnabled,
        bankAccountNumber: targetGw.bankAccountNumber,
        bankIfsc: targetGw.bankIfsc,
        bankName: targetGw.bankName,
        bankBranch: targetGw.bankBranch,
        bankBeneficiaryName: targetGw.bankBeneficiaryName,
        paymentContactWhatsapp: targetGw.paymentContactWhatsapp || prev.paymentContactWhatsapp,
        paymentContactEmail: targetGw.paymentContactEmail || prev.paymentContactEmail,
      }),
    }))
  }

  // Delete gateway
  const handleDeleteGateway = (id: string) => {
    if (gateways.length <= 1) return
    const remaining = gateways.filter((g) => g.id !== id)
    // If deleted was default, make the first one default
    const hasDefault = remaining.some((g) => g.isDefault)
    if (!hasDefault && remaining.length > 0) {
      remaining[0].isDefault = true
    }

    setFormData((prev) => ({
      ...prev,
      paymentGateways: remaining,
    }))

    if (selectedGatewayId === id) {
      setSelectedGatewayId(remaining[0].id)
    }
  }

  const handleCopy = (text: string, id: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text)
      setCopied(id)
      setTimeout(() => setCopied(null), 2500)
    }
  }

  // Live dynamic QR Code SVG generation based on currently selected gateway
  const previewSvg = useMemo(() => {
    if (!activeGateway.upiEnabled || !activeGateway.upiId) return null
    try {
      return generateUpiQrSvg(
        {
          upiId: activeGateway.upiId,
          payeeName: activeGateway.upiPayeeName || 'Studio Incubator',
          amount: formData.depositAmount || 10000,
          note: 'Studio Incubator Seat Deposit',
          mcc: activeGateway.upiMcc || undefined,
        },
        220
      )
    } catch (err) {
      console.warn('Failed to render live UPI preview:', err)
      return null
    }
  }, [activeGateway.upiEnabled, activeGateway.upiId, activeGateway.upiPayeeName, activeGateway.upiMcc, formData.depositAmount])

  return (
    <div className="space-y-6 animate-in fade-in duration-150 font-sans">
      {/* Intro Banner */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-[var(--ink)]">Payment & Banking Gateways</h2>
          </div>
          <p className="text-[11.5px] text-[var(--fg-3)] mt-1">
            Configure multiple UPI QR codes and bank accounts. Select any account below to switch the live QR code preview and edit its configuration.
          </p>
        </div>
        {isEditMode && (
          <button
            type="button"
            onClick={handleAddGateway}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--ink)] text-white text-xs font-bold hover:bg-slate-800 transition-colors shadow-2xs cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Account / Gateway</span>
          </button>
        )}
      </div>

      {/* GATEWAY SELECTOR BAR / ACCOUNT CARDS */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
            Configured Accounts ({gateways.length}) — Click to Switch Preview & Edit
          </span>
          <span className="text-3xs text-[var(--dim)] font-mono">
            Active for candidate offers
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {gateways.map((gw) => {
            const isSelected = gw.id === activeGateway.id
            return (
              <div
                key={gw.id}
                onClick={() => setSelectedGatewayId(gw.id)}
                className={`relative p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[var(--ink)] bg-slate-50/80 shadow-xs ring-1 ring-[var(--ink)]'
                    : 'border-[var(--line-2)] bg-white hover:border-slate-400 hover:bg-slate-50/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-[var(--ink)] truncate">
                        {gw.label || 'Untitled Account'}
                      </span>
                      {gw.isDefault && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-3xs font-mono font-bold">
                          <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-600" />
                          DEFAULT
                        </span>
                      )}
                    </div>
                    <div className="text-2xs font-mono text-[var(--fg-3)] truncate mt-1">
                      {gw.upiId ? gw.upiId : 'No UPI VPA configured'}
                    </div>
                    <div className="text-3xs text-[var(--dim)] truncate">
                      {gw.bankName ? `${gw.bankName} • ${gw.bankAccountNumber ? '•••• ' + gw.bankAccountNumber.slice(-4) : 'No Acct #'}` : 'No Bank Details'}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        isSelected ? 'bg-emerald-500 ring-4 ring-emerald-100' : 'bg-slate-300'
                      }`}
                    />
                    <div className="flex items-center gap-1 mt-1">
                      {gw.upiEnabled && (
                        <span className="text-3xs px-1 py-0.2 rounded bg-emerald-50 text-emerald-700 font-mono font-medium border border-emerald-200">
                          UPI
                        </span>
                      )}
                      {gw.bankTransferEnabled && (
                        <span className="text-3xs px-1 py-0.2 rounded bg-blue-50 text-blue-700 font-mono font-medium border border-blue-200">
                          BANK
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form Settings for Active Gateway (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active Account Identity & Default Switcher */}
          <div className="bg-white rounded-2xl border border-[var(--line-2)] p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--line-2)]">
              <div>
                <span className="text-3xs font-mono uppercase tracking-wider text-[var(--dim)] font-semibold block">
                  Editing Selected Gateway
                </span>
                <h3 className="text-xs font-bold text-[var(--ink)] mt-0.5">
                  {activeGateway.label || 'Account Details'}
                </h3>
              </div>

              {isEditMode && (
                <div className="flex items-center gap-2">
                  {!activeGateway.isDefault ? (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(activeGateway.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-amber-50 hover:border-amber-300 text-xs text-[var(--ink)] font-semibold transition-colors cursor-pointer"
                    >
                      <Star className="w-3 h-3 text-amber-500" />
                      <span>Set as Default</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-2xs font-bold font-mono">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-600" />
                      Default Account
                    </span>
                  )}

                  {gateways.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteGateway(activeGateway.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                      title="Delete this payment gateway"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                Account / Gateway Display Name
              </label>
              <input
                type="text"
                disabled={!isEditMode}
                value={activeGateway.label}
                onChange={(e) => updateActiveGateway({ label: e.target.value })}
                placeholder="e.g. Primary ICICI Current Account or HDFC Tuition"
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--dim)]"
              />
              <span className="text-2xs text-[var(--fg-3)] mt-1 block">
                Internal reference name shown in admissions dropdowns when issuing seat offers.
              </span>
            </div>
          </div>

          {/* SECTION 1: UPI Gateway Controls */}
          <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-[var(--ink)]" />
                <h3 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
                  UPI Payment Gateway
                </h3>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!isEditMode}
                  checked={activeGateway.upiEnabled}
                  onChange={(e) => updateActiveGateway({ upiEnabled: e.target.checked })}
                  className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-0 cursor-pointer"
                />
                <span className="text-xs font-semibold text-[var(--ink)]">
                  {activeGateway.upiEnabled ? 'UPI Enabled' : 'UPI Disabled (Hidden)'}
                </span>
              </label>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                  UPI VPA / ID
                </label>
                <input
                  type="text"
                  disabled={!isEditMode}
                  value={activeGateway.upiId}
                  onChange={(e) => updateActiveGateway({ upiId: e.target.value })}
                  placeholder="e.g. studioincubator@icici"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--dim)]"
                />
                <span className="text-2xs text-[var(--fg-3)] mt-1 block">
                  Official UPI Virtual Payment Address (e.g. GPay, PhonePe, ICICI, Axis).
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                    Payee Legal Name
                  </label>
                  <input
                    type="text"
                    disabled={!isEditMode}
                    value={activeGateway.upiPayeeName}
                    onChange={(e) => updateActiveGateway({ upiPayeeName: e.target.value })}
                    placeholder="Studio Incubator"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--dim)]"
                  />
                  <span className="text-2xs text-[var(--fg-3)] mt-1 block">
                    Verified entity name shown in banking apps.
                  </span>
                </div>

                <div>
                  <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                    Merchant Code (MCC) <span className="font-normal text-[var(--dim)] lowercase">(optional)</span>
                  </label>
                  <input
                    type="text"
                    disabled={!isEditMode}
                    value={activeGateway.upiMcc || ''}
                    onChange={(e) => updateActiveGateway({ upiMcc: e.target.value })}
                    placeholder="Optional (leave blank if standard UPI)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--dim)]"
                  />
                  <span className="text-2xs text-[var(--fg-3)] mt-1 block">
                    Optional 4-digit code (e.g. 8299). Leave blank for default VPA scanning.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: Bank Transfer (NEFT/IMPS) Controls */}
          <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[var(--ink)]" />
                <h3 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
                  Direct Bank Transfer (NEFT / RTGS / IMPS)
                </h3>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!isEditMode}
                  checked={activeGateway.bankTransferEnabled}
                  onChange={(e) => updateActiveGateway({ bankTransferEnabled: e.target.checked })}
                  className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-0 cursor-pointer"
                />
                <span className="text-xs font-semibold text-[var(--ink)]">
                  {activeGateway.bankTransferEnabled ? 'Bank Transfer Enabled' : 'Bank Transfer Disabled (Hidden)'}
                </span>
              </label>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                  Beneficiary Name
                </label>
                <input
                  type="text"
                  disabled={!isEditMode}
                  value={activeGateway.bankBeneficiaryName}
                  onChange={(e) => updateActiveGateway({ bankBeneficiaryName: e.target.value })}
                  placeholder="Studio Incubator Pvt Ltd"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--dim)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                    Bank Account Number
                  </label>
                  <input
                    type="text"
                    disabled={!isEditMode}
                    value={activeGateway.bankAccountNumber}
                    onChange={(e) => updateActiveGateway({ bankAccountNumber: e.target.value })}
                    placeholder="001234567890"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--dim)]"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                    IFSC Code
                  </label>
                  <input
                    type="text"
                    disabled={!isEditMode}
                    value={activeGateway.bankIfsc}
                    onChange={(e) => updateActiveGateway({ bankIfsc: e.target.value.toUpperCase() })}
                    placeholder="ICIC0000012"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-mono uppercase text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--dim)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    disabled={!isEditMode}
                    value={activeGateway.bankName}
                    onChange={(e) => updateActiveGateway({ bankName: e.target.value })}
                    placeholder="ICICI Bank"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--dim)]"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                    Branch Name & City
                  </label>
                  <input
                    type="text"
                    disabled={!isEditMode}
                    value={activeGateway.bankBranch}
                    onChange={(e) => updateActiveGateway({ bankBranch: e.target.value })}
                    placeholder="Shivajinagar, Pune"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--dim)]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3: Receipt Submission Contacts */}
          <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[var(--line-2)]">
              <Phone className="w-4 h-4 text-[var(--ink)]" />
              <h3 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
                Admissions Verification Contacts for This Gateway
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                  WhatsApp for Screenshots
                </label>
                <input
                  type="text"
                  disabled={!isEditMode}
                  value={activeGateway.paymentContactWhatsapp || ''}
                  onChange={(e) => updateActiveGateway({ paymentContactWhatsapp: e.target.value })}
                  placeholder="+91 70305 08822"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--dim)]"
                />
                <span className="text-2xs text-[var(--fg-3)] mt-1 block">
                  Candidate WhatsApp link targets this number when this account is assigned.
                </span>
              </div>

              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                  Support Email for Receipts
                </label>
                <input
                  type="email"
                  disabled={!isEditMode}
                  value={activeGateway.paymentContactEmail || ''}
                  onChange={(e) => updateActiveGateway({ paymentContactEmail: e.target.value })}
                  placeholder="hello@studioincubator.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--dim)]"
                />
                <span className="text-2xs text-[var(--fg-3)] mt-1 block">
                  Email destination for bank transfer receipts.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live SVG QR Preview Card for Selected Gateway (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
              <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)] font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Live Candidate QR Code Preview
              </span>
              <span
                className={`font-mono text-2xs px-2 py-0.5 rounded-full ${
                  activeGateway.upiEnabled
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {activeGateway.upiEnabled ? 'Active' : 'Disabled'}
              </span>
            </div>

            {/* Showing which gateway is being previewed */}
            <div className="p-2.5 rounded-xl bg-slate-50 border border-[var(--line-2)] flex items-center justify-between gap-2">
              <span className="text-3xs font-mono text-[var(--dim)] uppercase tracking-wider">
                Previewing Gateway:
              </span>
              <span className="text-xs font-bold text-[var(--ink)] truncate">
                {activeGateway.label || 'Untitled Account'}
              </span>
            </div>

            {activeGateway.upiEnabled ? (
              <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] space-y-3">
                {previewSvg ? (
                  <div
                    className="w-[200px] h-[200px] flex items-center justify-center bg-white rounded-2xl p-2.5 shadow-xs border border-[var(--line-2)]"
                    dangerouslySetInnerHTML={{ __html: previewSvg }}
                  />
                ) : (
                  <div className="w-[200px] h-[200px] flex items-center justify-center text-xs text-[var(--dim)]">
                    Enter valid UPI ID above to generate QR
                  </div>
                )}

                <div className="text-center space-y-1">
                  <div className="text-xs font-bold text-[var(--ink)]">
                    {activeGateway.upiPayeeName || 'Studio Incubator'}
                  </div>
                  <div className="font-mono text-2xs text-[var(--dim)] flex items-center justify-center gap-1">
                    <span>{activeGateway.upiId || 'No UPI ID'}</span>
                    {activeGateway.upiId && (
                      <button
                        type="button"
                        onClick={() => handleCopy(activeGateway.upiId, 'vpa')}
                        className="hover:text-[var(--ink)] cursor-pointer"
                      >
                        {copied === 'vpa' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      </button>
                    )}
                  </div>
                  <div className="font-mono text-2xs text-emerald-700 font-semibold pt-0.5">
                    Pre-set Deposit: ₹{(formData.depositAmount || 10000).toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="w-full pt-2 border-t border-[var(--line-2)]">
                  <span className="text-2xs text-[var(--dim)] block text-center">
                    Scannable by Google Pay, PhonePe, Paytm, BHIM & any Indian UPI app.
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center rounded-xl bg-slate-50 border border-[var(--line-2)] text-xs text-[var(--dim)]">
                UPI QR Code is currently disabled for this account. Enable UPI above to preview and display the QR scanner to candidates.
              </div>
            )}

            {/* Quick Test Deep Link / Notice */}
            <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-2xs text-blue-900 leading-relaxed">
                <strong>Multi-Gateway Routing:</strong> When issuing offers to students in Candidate Overview, admissions staff can assign specific payment gateways to each candidate.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
