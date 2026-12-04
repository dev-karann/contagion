'use client'

import React, { useState } from 'react'
import {
  Mail,
  MessageSquare,
  Send,
  X,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Building2,
} from 'lucide-react'
import { UniversalCommunicationData, CommunicationChannel, CommunicationRecipient } from './types'
import { sendTestTriggerEmailAction, sendTestTriggerWhatsAppAction } from '@/app/(admin)/admin/_actions/triggerActions'

export interface TestCommunicationModalProps {
  isOpen: boolean
  onClose: () => void
  data: UniversalCommunicationData
  triggerKey?: string
  defaultEmail?: string
  defaultPhone?: string
  initialChannel?: CommunicationChannel
  initialRecipient?: CommunicationRecipient
  onNotify?: (type: 'success' | 'error', message: string) => void
}

export function TestCommunicationModal({
  isOpen,
  onClose,
  data,
  triggerKey = 'welcome',
  defaultEmail = 'hello@studioincubator.com',
  defaultPhone = '+91 70305 08822',
  initialChannel = 'email',
  initialRecipient = 'candidate',
  onNotify,
}: TestCommunicationModalProps) {
  const [channel, setChannel] = useState<CommunicationChannel>(initialChannel)
  const [recipient, setRecipient] = useState<CommunicationRecipient>(initialRecipient)
  const [targetEmail, setTargetEmail] = useState(defaultEmail)
  const [targetPhone, setTargetPhone] = useState(defaultPhone)
  const [isSending, setIsSending] = useState(false)

  // Sync initial props when opened
  React.useEffect(() => {
    if (isOpen) {
      setChannel(initialChannel)
      setRecipient(initialRecipient)
    }
  }, [isOpen, initialChannel, initialRecipient])

  if (!isOpen) return null

  const activeEmailSubject = recipient === 'candidate' ? data.candidateSubject : data.adminSubject
  const activeEmailHtml = recipient === 'candidate' ? data.candidateHtml : data.adminHtml
  const activeWaMessage = recipient === 'candidate' ? data.candidateWhatsappMessage : data.adminWhatsappMessage

  const handleSendTest = async () => {
    setIsSending(true)
    try {
      if (channel === 'email') {
        if (!targetEmail.trim()) {
          onNotify?.('error', 'Please provide a destination email address')
          setIsSending(false)
          return
        }

        const res = await sendTestTriggerEmailAction({
          triggerKey,
          recipientEmail: targetEmail.trim(),
          customSubject: activeEmailSubject,
          customHtml: activeEmailHtml,
        })

        if (res.success) {
          onNotify?.('success', res.message || `Test email dispatched to ${targetEmail}!`)
          onClose()
        } else {
          onNotify?.('error', res.error || 'Failed to dispatch test email')
        }
      } else {
        // WhatsApp
        if (!targetPhone.trim()) {
          onNotify?.('error', 'Please provide a destination WhatsApp phone number')
          setIsSending(false)
          return
        }

        const messageToSend = activeWaMessage.trim() || 'Hi! This is a test message from Studio Incubator.'
        const activeImageUrl =
          recipient === 'candidate'
            ? data.candidateWhatsappImageUrl
            : data.adminWhatsappImageUrl

        const res = await sendTestTriggerWhatsAppAction({
          triggerKey,
          recipientPhone: targetPhone.trim(),
          customContent: messageToSend,
          imageUrl: activeImageUrl?.trim() || undefined,
        })

        if (res.success) {
          onNotify?.('success', res.message || `Test WhatsApp dispatched to ${targetPhone}!`)
          onClose()
        } else {
          onNotify?.('error', res.error || 'Failed to dispatch test WhatsApp')
        }
      }
    } catch (err: unknown) {
      onNotify?.('error', err instanceof Error ? err.message : 'Error sending test message')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-[var(--line-2)] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-slate-50 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[var(--ink)] text-[var(--yellow)] flex items-center justify-center font-bold">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[var(--ink)]">Outbound Test Dispatcher</h3>
              <p className="text-[11px] text-[var(--fg-2)]">Verify delivery and rendered variables across channels</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Channel Selector */}
          <div>
            <label className="block text-2xs font-mono uppercase text-[var(--fg-3)] font-semibold mb-1.5">
              1. Select Dispatch Channel
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setChannel('email')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border ${
                  channel === 'email'
                    ? 'bg-[var(--ink)] text-white border-[var(--ink)] shadow-2xs'
                    : 'bg-white text-[var(--fg-2)] border-[var(--line-2)] hover:bg-slate-50'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>SMTP Email</span>
              </button>

              <button
                type="button"
                onClick={() => setChannel('whatsapp')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border ${
                  channel === 'whatsapp'
                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-2xs'
                    : 'bg-white text-[var(--fg-2)] border-[var(--line-2)] hover:bg-emerald-50/50'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>GoWA WhatsApp</span>
              </button>
            </div>
          </div>

          {/* Recipient Scope */}
          <div>
            <label className="block text-2xs font-mono uppercase text-[var(--fg-3)] font-semibold mb-1.5">
              2. Select Template Variant
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRecipient('candidate')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border ${
                  recipient === 'candidate'
                    ? 'bg-blue-50 text-blue-900 border-blue-300 shadow-2xs'
                    : 'bg-white text-[var(--fg-2)] border-[var(--line-2)] hover:bg-slate-50'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                <span>Candidate Copy</span>
              </button>

              <button
                type="button"
                onClick={() => setRecipient('admin')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border ${
                  recipient === 'admin'
                    ? 'bg-purple-50 text-purple-900 border-purple-300 shadow-2xs'
                    : 'bg-white text-[var(--fg-2)] border-[var(--line-2)] hover:bg-slate-50'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-purple-600" />
                <span>Admissions Alert</span>
              </button>
            </div>
          </div>

          {/* Destination Target Input */}
          <div>
            <label className="block text-2xs font-mono uppercase text-[var(--fg-3)] font-semibold mb-1.5">
              {channel === 'email' ? '3. Destination Email Address' : '3. Destination WhatsApp Number'}
            </label>
            {channel === 'email' ? (
              <input
                type="email"
                value={targetEmail}
                onChange={(e) => setTargetEmail(e.target.value)}
                placeholder="you@studioincubator.com"
                className="w-full h-10 px-3.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono outline-none focus:border-[var(--yellow)] shadow-2xs"
              />
            ) : (
              <input
                type="text"
                value={targetPhone}
                onChange={(e) => setTargetPhone(e.target.value)}
                placeholder="+91 98220 12345"
                className="w-full h-10 px-3.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] font-mono outline-none focus:border-[var(--yellow)] shadow-2xs"
              />
            )}
            <p className="text-[11px] text-[var(--dim)] mt-1 font-mono">
              Live sample data will be substituted for dynamic variable tokens.
            </p>
          </div>

          {/* Quick Preview Snippet */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono space-y-1">
            <span className="text-[10px] uppercase text-[var(--fg-3)] font-bold block">
              Active Template Subject / Header:
            </span>
            <p className="text-[var(--ink)] truncate font-semibold">
              {channel === 'email'
                ? (activeEmailSubject || '(No subject line configured)')
                : (activeWaMessage.slice(0, 100) || '(No WhatsApp copy configured)')}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 p-4 bg-slate-50 border-t border-[var(--line-2)]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-100 text-xs font-semibold text-[var(--ink)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSendTest}
            disabled={isSending}
            className="px-5 py-2 rounded-xl bg-[var(--yellow)] text-[var(--ink)] font-bold text-xs hover:brightness-95 transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSending ? 'Dispatching Test...' : `Dispatch Test via ${channel === 'email' ? 'SMTP' : 'GoWA'}`}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
