'use client'

import React, { useState, useRef, useEffect } from 'react'
import {
  MessageSquare,
  Send,
  CheckCheck,
  Smartphone,
  Copy,
  Check,
  Sparkles,
  ExternalLink,
} from 'lucide-react'
import { JourneyTriggerItem, sendTestTriggerWhatsAppAction } from '@/app/(admin)/admin/_actions/triggerActions'
import { GLOBAL_VARIABLE_DEFAULTS } from '@/lib/globalVariables'

export interface TriggerWhatsAppStudioProps {
  trigger: JourneyTriggerItem
  onUpdateContent: (content: string) => void
  onOpenVariables: () => void
  variableCount: number
  onNotify: (type: 'success' | 'error', message: string) => void
  onRegisterInsertSnippet?: (fn: (token: string) => void) => void
}

const COMMON_PILLS = [
  { token: '{{first_name}}', label: 'First Name' },
  { token: '{{credits}}', label: 'Credits' },
  { token: '{{net_fee}}', label: 'Net Fee' },
  { token: '{{cohort_name}}', label: 'Cohort' },
  { token: '{{cohort_start_date}}', label: 'Start Date' },
  { token: '{{portal_url}}', label: 'Portal URL' },
  { token: '{{assessment_url}}', label: 'Assessment URL' },
  { token: '{{login_url}}', label: 'Login URL' },
  { token: '{{booking_url}}', label: 'Booking URL' },
  { token: '{{deadline_date}}', label: 'Deadline' },
]

const SAMPLE_WHATSAPP_VARIABLES: Record<string, string> = {
  ...GLOBAL_VARIABLE_DEFAULTS,
  first_name: 'Sameer',
  firstName: 'Sameer',
  name: 'Sameer Joshi',
  full_name: 'Sameer Joshi',
  last_name: 'Joshi',
  lastName: 'Joshi',
  email: 'sameer.joshi@example.com',
  phone: '+91 98220 12345',
  credits: '₹6,000',
  credit_bonus: '₹2,000',
  standard_fee: '₹1,50,000',
  launch_offer_fee: '₹1,30,000',
  final_fee: '₹1,24,000',
  net_fee: '₹1,24,000',
  tuition_fee: '₹1,50,000',
  cohort_name: 'Cohort 1',
  cohort_start_date: '15 Jan 2027',
  cohort_deadline: '10 Jan 2027',
  deadline_date: '10 Jan 2027',
  programme_start: '15 Jan 2027',
  balance_due_date: '7 Jan 2027',
  cohort_balance_due_date: '7 Jan 2027',
  portal_url: 'https://www.studioincubator.com/account',
  assessment_url: 'https://www.studioincubator.com/account/assessment',
  login_url: 'https://www.studioincubator.com/log-in',
  booking_url: 'https://www.studioincubator.com/book-a-session',
  programme_url: 'https://www.studioincubator.com/ai-programme',
  studio_phone: '+91 70305 08811',
  studio_whatsapp: '+91 70305 08822',
  studio_email: 'hello@studioincubator.com',
  support_email: 'hello@studioincubator.com',
  studio_hours: 'Monday to Friday, 8:00 am to 5:00 pm',
  studio_address: '101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005',
  maps_url: 'https://maps.google.com/?q=Studio+Incubator',
}

export const TriggerWhatsAppStudio: React.FC<TriggerWhatsAppStudioProps> = ({
  trigger,
  onUpdateContent,
  onOpenVariables,
  variableCount,
  onNotify,
  onRegisterInsertSnippet,
}) => {
  const [copied, setCopied] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const content = trigger.whatsappContent || ''

  const handleInsertToken = (token: string) => {
    if (!textareaRef.current) {
      onUpdateContent(content + ' ' + token)
      return
    }
    const start = textareaRef.current.selectionStart ?? content.length
    const end = textareaRef.current.selectionEnd ?? content.length
    const before = content.slice(0, start)
    const after = content.slice(end)
    const next = `${before}${token}${after}`
    onUpdateContent(next)

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus()
        const newPos = start + token.length
        textareaRef.current.setSelectionRange(newPos, newPos)
      }
    }, 50)
  }

  // Register snippet inserter so parent variable modal can insert directly into this textarea
  useEffect(() => {
    if (onRegisterInsertSnippet) {
      onRegisterInsertSnippet(handleInsertToken)
    }
  }, [onRegisterInsertSnippet, content])

  const handleCopy = () => {
    if (!content) return
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    onNotify('success', 'WhatsApp message copied to clipboard!')
  }

  // Format sample text for preview bubble
  const previewFormattedText = (raw: string) => {
    if (!raw) return 'No message content defined yet.'
    let text = raw
    for (const [k, v] of Object.entries(SAMPLE_WHATSAPP_VARIABLES)) {
      text = text.replace(new RegExp(`{{${k}}}`, 'gi'), v)
    }
    return text
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Quick Insert Pills & Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-[var(--line-2)]">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
            <MessageSquare className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-[var(--ink)]">
            WhatsApp Outbound Template
          </span>
          <span className="font-mono text-2xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
            GoWA Gateway
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenVariables}
            className="px-2.5 py-1 rounded-lg text-2xs font-mono font-bold bg-[var(--canvas-subtle)] hover:bg-slate-200 text-[var(--ink)] border border-[var(--line-2)] flex items-center gap-1 cursor-pointer transition-colors"
            title="Open dynamic variable inserter"
          >
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>Variables ({variableCount})</span>
          </button>
        </div>
      </div>

      {/* Quick Variable Insertion Bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-2xs font-mono uppercase tracking-wider text-[var(--dim)] mr-1">
          Quick Insert:
        </span>
        {COMMON_PILLS.map((p) => (
          <button
            key={p.token}
            type="button"
            onClick={() => handleInsertToken(p.token)}
            className="px-2 py-0.5 rounded-md text-2xs font-mono bg-white hover:bg-emerald-50 text-[var(--ink)] hover:text-emerald-700 border border-[var(--line-2)] hover:border-emerald-300 transition-colors cursor-pointer"
          >
            +{p.label}
          </button>
        ))}
      </div>

      {/* Editor & Mobile Bubble Preview Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Message Editor Textarea */}
        <div className="lg:col-span-7 space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
              Message Copy (Supports WhatsApp *bold*, _italic_, and emoji)
            </label>
            {content && (
              <button
                type="button"
                onClick={handleCopy}
                className="text-2xs font-mono text-[var(--dim)] hover:text-[var(--ink)] flex items-center gap-1 cursor-pointer"
                title="Copy entire message to clipboard"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy Text'}</span>
              </button>
            )}
          </div>
          <textarea
            ref={textareaRef}
            rows={11}
            value={content}
            onChange={(e) => onUpdateContent(e.target.value)}
            placeholder="Type WhatsApp message template with {{first_name}}, {{credits}}, etc..."
            className="w-full p-3.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-mono leading-relaxed text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs resize-y placeholder:text-[var(--dim)]"
          />
          <div className="flex items-center justify-between text-2xs font-mono text-[var(--dim)]">
            <span>Length: {content.length} characters</span>
            <span>Formatted for mobile screen width</span>
          </div>
        </div>

        {/* Right: Realistic WhatsApp Mobile Chat Bubble Preview */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-[var(--line-2)] bg-[#efeae2] p-4 shadow-2xs space-y-3 relative overflow-hidden">
            {/* Phone Chat Header */}
            <div className="flex items-center justify-between pb-2.5 border-b border-black/10 bg-white/60 -mx-4 -mt-4 px-4 pt-3.5 backdrop-blur-xs">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#132855] text-[var(--yellow)] flex items-center justify-center font-bold text-xs">
                  SI
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800 leading-tight">
                    Studio Incubator
                  </div>
                  <div className="text-2xs text-emerald-600 font-medium">Official Account</div>
                </div>
              </div>
              <span className="font-mono text-2xs text-slate-500">Live Preview</span>
            </div>

            {/* Chat Bubble Canvas */}
            <div className="py-2 space-y-2 min-h-[180px] flex flex-col justify-end">
              <div className="max-w-[95%] self-end bg-[#dcf8c6] text-slate-900 rounded-2xl rounded-tr-xs p-3 text-xs leading-relaxed shadow-xs relative">
                <div className="whitespace-pre-wrap font-sans break-words text-[12.5px]">
                  {previewFormattedText(content)}
                </div>
                <div className="flex items-center justify-end gap-1 text-2xs text-slate-500 mt-1 font-mono">
                  <span>
                    {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <CheckCheck className="w-3.5 h-3.5 text-sky-600 inline" />
                </div>
              </div>
            </div>

            <div className="text-2xs text-center text-slate-500 font-mono pt-1 border-t border-black/5">
              Variables resolved with candidate demo values
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
