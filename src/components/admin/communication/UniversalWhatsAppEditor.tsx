'use client'

import React, { useState, useRef } from 'react'
import {
  MessageSquare,
  CheckCheck,
  Smartphone,
  Copy,
  Check,
  Sparkles,
  Info,
  Image as ImageIcon,
  X,
} from 'lucide-react'
import { DynamicVariablesButton } from '@/components/admin/email/DynamicVariablesModal'
import { GLOBAL_VARIABLE_DEFAULTS } from '@/lib/globalVariables'

export interface UniversalWhatsAppEditorProps {
  /** The raw WhatsApp message copy (supports WhatsApp markdown *bold*, _italic_, ~strike~) */
  content: string
  /** Callback when message copy is changed */
  onChange: (newContent: string) => void

  /** Optional media / header image attachment URL */
  imageUrl?: string
  /** Callback when media image attachment URL is changed */
  onChangeImageUrl?: (newUrl: string) => void

  /** Recipient scope for phone header & sample styling */
  recipientType?: 'candidate' | 'admin'
  /** Header label for the phone preview */
  previewHeaderTitle?: string
  /** Header sub-label (e.g. "Official Account" or "Admissions Alert Desk") */
  previewHeaderSubtitle?: string

  /** Callback to trigger Dynamic Variables Modal */
  onOpenVariables?: () => void
  /** Total count of dynamic variables available */
  variableCount?: number
  /** Quick-insert pill items */
  quickPills?: { token: string; label: string }[]

  /** Optional sample data overrides for live phone preview */
  sampleOverrides?: Record<string, string>

  /** Toast notification callback */
  onNotify?: (type: 'success' | 'error', message: string) => void
  /** Callback to register external insert handler */
  onRegisterInsertSnippet?: (insertFn: (snippet: string) => void) => void

  /** Optional CSS classes */
  className?: string
}

const DEFAULT_QUICK_PILLS = [
  { token: '{{first_name}}', label: 'First Name' },
  { token: '{{name}}', label: 'Full Name' },
  { token: '{{credits}}', label: 'Credits' },
  { token: '{{net_fee}}', label: 'Net Fee' },
  { token: '{{cohort_name}}', label: 'Cohort' },
  { token: '{{portal_url}}', label: 'Portal URL' },
  { token: '{{booking_url}}', label: 'Booking URL' },
  { token: '{{download_url}}', label: 'Download Link' },
  { token: '{{studio_phone}}', label: 'Desk Phone' },
]

export function UniversalWhatsAppEditor({
  content,
  onChange,
  imageUrl,
  onChangeImageUrl,
  recipientType = 'candidate',
  previewHeaderTitle,
  previewHeaderSubtitle,
  onOpenVariables,
  variableCount = 0,
  quickPills = DEFAULT_QUICK_PILLS,
  sampleOverrides = {},
  onNotify,
  onRegisterInsertSnippet,
  className = '',
}: UniversalWhatsAppEditorProps) {
  const [copied, setCopied] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleInsertToken = (token: string) => {
    if (!textareaRef.current) {
      onChange(content ? `${content} ${token}` : token)
      return
    }
    const start = textareaRef.current.selectionStart ?? content.length
    const end = textareaRef.current.selectionEnd ?? content.length
    const before = content.slice(0, start)
    const after = content.slice(end)
    const next = `${before}${token}${after}`
    onChange(next)

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus()
        const newPos = start + token.length
        textareaRef.current.setSelectionRange(newPos, newPos)
      }
    }, 10)
  }

  React.useEffect(() => {
    onRegisterInsertSnippet?.(handleInsertToken)
  }, [content, onRegisterInsertSnippet])

  const handleCopy = () => {
    if (!content) return
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true)
      onNotify?.('success', 'Message copy copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    })
  }

  // Live variable interpolation for preview phone
  const sampleMap: Record<string, string> = {
    ...GLOBAL_VARIABLE_DEFAULTS,
    first_name: 'Sameer',
    firstName: 'Sameer',
    name: 'Sameer Joshi',
    full_name: 'Sameer Joshi',
    last_name: 'Joshi',
    lastName: 'Joshi',
    email: 'sameer.joshi@example.com',
    phone: '+91 98220 12345',
    mobile: '+91 98220 12345',
    credits: '₹6,000',
    final_fee: '₹1,24,000',
    net_fee: '₹1,24,000',
    cohort_name: 'Cohort 1',
    portal_url: 'https://www.studioincubator.com/account',
    booking_url: 'https://www.studioincubator.com/book-a-session',
    download_url: 'https://www.studioincubator.com/d/si_doc_example?token=sec_preview',
    view_url: 'https://www.studioincubator.com/reader/programme_guide',
    document_title: 'AI Programme Blueprint & Syllabus',
    topic: 'Admissions & Portfolio Defense',
    message: 'I would like to inquire about weekend studio batch timings and merit scholarship rounds.',
    studio_phone: '+91 70305 08811',
    studio_whatsapp: '+91 70305 08822',
    ...sampleOverrides,
  }

  let previewText = content || ''
  for (const [k, v] of Object.entries(sampleMap)) {
    previewText = previewText.split(`{{${k}}}`).join(v)
  }

  let resolvedImageUrl = imageUrl?.trim() || ''
  if (resolvedImageUrl) {
    for (const [k, v] of Object.entries(sampleMap)) {
      resolvedImageUrl = resolvedImageUrl.split(`{{${k}}}`).join(v)
    }
  }

  // Format WhatsApp markdown (*bold*, _italic_, ~strike~)
  const formatWhatsAppText = (text: string) => {
    if (!text) return null
    return text.split('\n').map((line, idx) => {
      // Bold
      let formatted: React.ReactNode = line
      const parts = line.split(/(\*[^*]+\*|_[^_]+_|~[^~]+~)/g)
      if (parts.length > 1) {
        formatted = parts.map((part, pIdx) => {
          if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
            return <strong key={pIdx} className="font-bold">{part.slice(1, -1)}</strong>
          }
          if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
            return <em key={pIdx} className="italic">{part.slice(1, -1)}</em>
          }
          if (part.startsWith('~') && part.endsWith('~') && part.length > 2) {
            return <del key={pIdx} className="line-through">{part.slice(1, -1)}</del>
          }
          return part
        })
      }
      return (
        <React.Fragment key={idx}>
          {formatted}
          {idx < text.split('\n').length - 1 && <br />}
        </React.Fragment>
      )
    })
  }

  const charCount = content.length
  const headerTitle =
    previewHeaderTitle ||
    (recipientType === 'candidate' ? 'Studio Incubator' : 'SI Admissions Desk')
  const headerSubtitle =
    previewHeaderSubtitle ||
    (recipientType === 'candidate' ? 'Official Account · Automated Dispatch' : 'Internal Ops Notification')

  return (
    <div className={`space-y-3 font-sans ${className}`}>
      {/* Top Bar: Gateway info & Dynamic Variables Button */}
      <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-xl border border-[var(--line-2)] shadow-2xs">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
            <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-2xs font-mono font-bold uppercase tracking-wider">
              {recipientType === 'candidate' ? 'WhatsApp Candidate Copy' : 'WhatsApp Admissions Desk Alert'}
            </span>
          </div>
          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            GoWA Gateway · WhatsApp Multi-Device API
          </span>
        </div>

        {onOpenVariables && (
          <DynamicVariablesButton onClick={onOpenVariables} count={variableCount} />
        )}
      </div>

      {/* Quick Insert Pills */}
      {quickPills.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-2xs scrollbar-none">
          <span className="text-[10px] font-mono uppercase text-[var(--fg-3)] font-semibold shrink-0">
            Quick Insert:
          </span>
          {quickPills.map((pill) => (
            <button
              key={pill.token}
              type="button"
              onClick={() => handleInsertToken(pill.token)}
              className="px-2 py-0.5 rounded-md bg-white border border-[var(--line-2)] hover:border-emerald-400 hover:bg-emerald-50 text-[var(--ink)] font-mono text-[11px] whitespace-nowrap transition-colors cursor-pointer shrink-0"
              title={`Insert ${pill.token}`}
            >
              +{pill.label}
            </button>
          ))}
        </div>
      )}

      {/* 2-Column Studio Grid: Left Editor + Right Smartphone Chat Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT COLUMN: Media Attachment + Message Copy Textarea */}
        <div className="lg:col-span-7 space-y-3">
          {/* Optional Image / Media Attachment Header Field */}
          <div className="p-3 bg-white border border-[var(--line-2)] rounded-xl shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
                <span>Header Image / Media Attachment (Optional)</span>
              </label>
              {imageUrl && (
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Image Attached
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={imageUrl || ''}
                  onChange={(e) => onChangeImageUrl?.(e.target.value)}
                  placeholder="https://... or {{og_image}} (Dispatched with message caption)"
                  className="w-full text-xs font-mono bg-white border border-[var(--line-2)] rounded-lg pl-3 pr-8 py-2 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs placeholder:text-[var(--dim)]"
                />
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => onChangeImageUrl?.('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                    title="Remove image attachment"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Quick Image Preview Thumbnail */}
              {resolvedImageUrl && (
                <div className="w-9 h-9 rounded-lg overflow-hidden border border-[var(--line-2)] bg-slate-100 shrink-0 relative group">
                  <img
                    src={resolvedImageUrl}
                    alt="Thumbnail"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none'
                    }}
                  />
                </div>
              )}
            </div>

            <p className="text-[10.5px] text-[var(--dim)] font-mono leading-tight">
              When provided, GoWA dispatches this image with your message text as its caption directly in WhatsApp.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-2xs text-[var(--fg-3)] font-mono font-medium flex-wrap gap-2">
              <span>Message Copy / Caption (supports *bold*, _italic_, ~strike~)</span>
              <div className="flex items-center gap-2">
                {recipientType === 'admin' && !content.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange(
                        `🔔 *Admissions Alert: ${previewHeaderTitle || 'Candidate Event'}*\n\n👤 *Candidate:* {{first_name}} {{last_name}}\n📧 *Email:* {{email}}\n📱 *Phone:* {{phone}}\n🎓 *Cohort:* {{cohort_name}}\n💰 *Credits:* ₹{{credits}} (Net: ₹{{final_fee}})\n\n👉 *Open Candidate Dossier:*\n{{portal_url}}`
                      )
                      onNotify?.('success', 'Standard admissions WhatsApp alert template loaded')
                    }}
                    className="text-emerald-700 hover:text-emerald-900 font-mono text-2xs flex items-center gap-1 cursor-pointer font-bold"
                  >
                    <Sparkles className="w-3 h-3 text-emerald-600" />
                    <span>Load Standard Staff Alert</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!content}
                  className="hover:text-[var(--ink)] flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-40"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy Text'}</span>
                </button>
              </div>
            </div>

            <textarea
              ref={textareaRef}
              rows={12}
              value={content}
              onChange={(e) => onChange(e.target.value)}
              placeholder={
                recipientType === 'candidate'
                  ? 'Hi {{first_name}}! Welcome to Studio Incubator. Your application is confirmed.\n\nPortal: {{portal_url}}\n\nWarm regards,\nFounders, Studio Incubator'
                  : '🚨 *New Lead Alert*\n\nCandidate: *{{name}}*\nEmail: {{email}}\nPhone: {{phone}}\nDetails: {{topic}} - {{message}}'
              }
              className="w-full text-xs font-mono bg-white border border-[var(--line-2)] rounded-xl p-3.5 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs leading-relaxed resize-y"
            />

            <div className="flex items-center justify-between text-2xs font-mono text-[var(--dim)] pt-0.5">
              <span>
                Length: <strong className="text-[var(--ink)]">{charCount}</strong> characters
                {charCount > 1024 && (
                  <span className="text-amber-600 ml-1.5 font-bold">⚠️ Exceeds 1,024 chars (may split on mobile)</span>
                )}
              </span>
              <span className="text-[10px]">Formatted for mobile screen width</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Realistic WhatsApp Smartphone Preview */}
        <div className="lg:col-span-5 bg-[#eae6df] rounded-2xl border border-[var(--line-2)] shadow-sm overflow-hidden flex flex-col min-h-[420px]">
          {/* WhatsApp Header Strip */}
          <div className="bg-[#075e54] text-white px-3 py-2.5 flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">
                {recipientType === 'candidate' ? 'SI' : '🚨'}
              </div>
              <div className="leading-tight">
                <div className="font-bold text-xs flex items-center gap-1">
                  <span>{headerTitle}</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                </div>
                <div className="text-[9.5px] text-white/80">{headerSubtitle}</div>
              </div>
            </div>
            <span className="text-[10px] font-mono text-white/70">Live Preview</span>
          </div>

          {/* Chat Bubble Canvas */}
          <div className="flex-1 p-3.5 flex flex-col justify-end space-y-2 bg-[radial-gradient(#cfd8dc_1px,transparent_1px)] [background-size:16px_16px]">
            {previewText.trim() || resolvedImageUrl ? (
              <div className="self-end max-w-[92%] bg-[#d9fdd3] text-[#111b21] p-2.5 rounded-lg rounded-tr-none shadow-xs text-xs relative font-sans leading-relaxed break-words whitespace-pre-wrap">
                {/* Attached Media Image */}
                {resolvedImageUrl && (
                  <div className="mb-2 rounded-lg overflow-hidden bg-black/5 border border-black/10">
                    <img
                      src={resolvedImageUrl}
                      alt="WhatsApp Media"
                      className="w-full max-h-48 object-cover rounded-md block"
                      onError={(e) => {
                        const el = e.target as HTMLElement
                        el.style.display = 'none'
                        const fallback = el.parentElement?.querySelector('.img-error-fallback') as HTMLElement
                        if (fallback) fallback.style.display = 'flex'
                      }}
                    />
                    <div className="img-error-fallback hidden p-3 text-center text-2xs text-slate-500 font-mono items-center justify-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">Image: {resolvedImageUrl}</span>
                    </div>
                  </div>
                )}

                {/* Message Text / Caption */}
                {previewText.trim() && (
                  <div className="text-[12.5px]">{formatWhatsAppText(previewText)}</div>
                )}

                <div className="flex items-center justify-end gap-1 text-[9.5px] text-[#667781] mt-1.5 select-none">
                  <span>10:30 AM</span>
                  <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb]" />
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 font-mono text-xs space-y-1">
                <Smartphone className="w-6 h-6 mx-auto opacity-40 text-slate-500" />
                <p>No message copy defined yet.</p>
                <p className="text-2xs text-slate-400">Type in the editor on the left to see live chat preview.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
