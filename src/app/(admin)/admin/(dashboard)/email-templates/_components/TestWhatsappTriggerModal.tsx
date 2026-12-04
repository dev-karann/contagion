'use client'

import React, { useState } from 'react'
import { MessageSquare, Send, X, Smartphone, AlertCircle, CheckCircle2 } from 'lucide-react'
import { JourneyTriggerItem, sendTestTriggerWhatsAppAction } from '@/app/(admin)/admin/_actions/triggerActions'

export interface TestWhatsappTriggerModalProps {
  isOpen: boolean
  trigger: JourneyTriggerItem | null
  defaultPhone?: string
  onClose: () => void
  onNotify: (type: 'success' | 'error', message: string) => void
}

export function TestWhatsappTriggerModal({
  isOpen,
  trigger,
  defaultPhone = '+91 70305 08822',
  onClose,
  onNotify,
}: TestWhatsappTriggerModalProps) {
  const [recipientVariant, setRecipientVariant] = useState<'candidate' | 'admin'>('candidate')
  const [recipientPhone, setRecipientPhone] = useState(defaultPhone)
  const [isSending, setIsSending] = useState(false)

  if (!isOpen || !trigger) return null

  const candidateCopy = trigger.whatsappContent || ''
  const adminCopy = trigger.adminWhatsappContent || `🔔 *Admissions Alert: ${trigger.name}*\n\nCandidate: *Sameer Joshi* (sameer.joshi@example.com · +91 98220 12345)\nTrigger: \`${trigger.triggerKey}\`\nCredits: ₹6,000\nTime: 10:30 AM`

  const activeContent = recipientVariant === 'candidate' ? candidateCopy : adminCopy
  const activeImageUrl = recipientVariant === 'candidate' ? trigger.whatsappImageUrl : trigger.adminWhatsappImageUrl
  const hasContent = Boolean(activeContent.trim())

  // Fast client-side sample interpolation for modal preview
  const sampleMap: Record<string, string> = {
    first_name: 'Sameer',
    firstName: 'Sameer',
    name: 'Sameer Joshi',
    credits: '6,000',
    final_fee: '1,48,000',
    net_fee: '1,48,000',
    portal_url: 'https://www.studioincubator.com/account',
    assessment_url: 'https://www.studioincubator.com/account/assessment',
    login_url: 'https://www.studioincubator.com/log-in',
    booking_url: 'https://www.studioincubator.com/book-a-session',
    programme_url: 'https://www.studioincubator.com/ai-programme',
    deadline_date: '30 Nov 2026',
    studio_phone: '+91 70305 08811',
  }

  let previewMessage = activeContent
  for (const [k, v] of Object.entries(sampleMap)) {
    previewMessage = previewMessage.split(`{{${k}}}`).join(v)
  }

  const handleSendTest = async () => {
    if (!recipientPhone.trim()) {
      onNotify('error', 'Please provide a destination phone number.')
      return
    }
    if (!hasContent) {
      onNotify('error', 'Cannot send: this variant has no WhatsApp message copy defined.')
      return
    }

    setIsSending(true)
    try {
      const res = await sendTestTriggerWhatsAppAction({
        triggerKey: trigger.triggerKey,
        recipientPhone: recipientPhone.trim(),
        customContent: activeContent,
        imageUrl: activeImageUrl?.trim() || undefined,
      })

      if (res.success) {
        onNotify('success', res.message || 'Test WhatsApp dispatched successfully!')
        onClose()
      } else {
        onNotify('error', res.error || 'Failed to dispatch test WhatsApp')
      }
    } catch (err: unknown) {
      onNotify('error', err instanceof Error ? err.message : 'Error sending test WhatsApp')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[var(--line-2)] shadow-2xl space-y-4 font-sans animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] leading-tight">
                Send Test WhatsApp (GoWA)
              </h3>
              <p className="text-2xs text-[var(--dim)] font-mono">
                Trigger: <span className="text-[var(--ink)] font-semibold">{trigger.name}</span> ({trigger.triggerKey})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message Variant Switcher */}
        <div className="space-y-1.5">
          <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
            Message Variant to Test
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setRecipientVariant('candidate')
                setRecipientPhone('+91 98220 12345')
              }}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                recipientVariant === 'candidate'
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-2xs'
                  : 'bg-white text-[var(--fg-2)] border-[var(--line-2)] hover:bg-slate-50'
              }`}
            >
              🎓 Candidate Copy
            </button>
            <button
              type="button"
              onClick={() => {
                setRecipientVariant('admin')
                setRecipientPhone(defaultPhone)
              }}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                recipientVariant === 'admin'
                  ? 'bg-purple-700 text-white border-purple-700 shadow-2xs'
                  : 'bg-white text-[var(--fg-2)] border-[var(--line-2)] hover:bg-slate-50'
              }`}
            >
              🏢 Admissions Alert
            </button>
          </div>
        </div>

        {/* Destination Phone Input */}
        <div className="space-y-1.5">
          <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
            Destination Phone Number
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Smartphone className="w-4 h-4 text-emerald-600" />
            </div>
            <input
              type="text"
              value={recipientPhone}
              onChange={(e) => setRecipientPhone(e.target.value)}
              placeholder="+91 70305 08822"
              className="w-full pl-9 pr-3 py-2 text-xs font-mono bg-white border border-[var(--line-2)] rounded-xl text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
            />
          </div>
          <p className="text-[11px] text-[var(--dim)] leading-relaxed">
            Target number will be automatically resolved to WhatsApp JID (e.g. <code>917030508822@s.whatsapp.net</code>).
          </p>
        </div>

        {/* Message Content Preview */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
              Live Sample Preview
            </span>
            <span className="text-3xs font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              GoWA Multi-Device
            </span>
          </div>

          {hasContent ? (
            <div className="p-3.5 rounded-xl bg-[#eef7ee] border border-emerald-200/80 text-xs text-slate-800 font-sans whitespace-pre-wrap max-h-48 overflow-y-auto leading-relaxed">
              {activeImageUrl && (
                <div className="mb-2 rounded-lg overflow-hidden border border-emerald-300 max-h-32 bg-white">
                  <img
                    src={activeImageUrl}
                    alt="Attachment"
                    className="w-full max-h-32 object-cover block"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none'
                    }}
                  />
                </div>
              )}
              {previewMessage}
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                This trigger does not have any WhatsApp message copy configured yet. Please enter copy in the WhatsApp editor before testing.
              </span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--line-2)]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-medium text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isSending || !hasContent}
            onClick={handleSendTest}
            className="btn btn-sm !bg-emerald-600 hover:!bg-emerald-700 !text-white flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSending ? 'Sending via GoWA...' : 'Send Test WhatsApp'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
