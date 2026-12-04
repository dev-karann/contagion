'use client'

import React, { useState, useEffect } from 'react'
import {
  X,
  Mail,
  Send,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Bookmark,
  Trash2,
  ArrowRight,
} from 'lucide-react'
import {
  FormSubmissionItem,
  sendInquiryReplyAction,
  saveInquiryDraftAction,
  discardInquiryDraftAction,
  InquiryDraftData,
} from '@/app/(admin)/admin/_actions/leadActions'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { getLeadDisplayName } from '../../leads/_components/types'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'

interface ReplyModalProps {
  lead: FormSubmissionItem
  isOpen: boolean
  onClose: () => void
  onSuccess: (updatedStatus?: string) => void
  onDraftSaved?: (draft: InquiryDraftData) => void
  onDraftDiscarded?: () => void
  getFormMeta: (formName: string) => { name: string; badgeColor: string }
  supportEmail?: string
}

function formatName(nameStr: string) {
  if (!nameStr) return 'there'
  const first = nameStr.trim().split(/\s+/)[0] || 'there'
  return first.charAt(0).toUpperCase() + first.slice(1)
}

function formatTime(isoStr?: string) {
  if (!isoStr) return ''
  const d = new Date(isoStr)
  if (isNaN(d.getTime())) return ''
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

const TEMPLATE_PRESETS = [
  {
    id: 'custom',
    label: 'Custom Reply (Blank)',
    subject: (lead: FormSubmissionItem, name: string) =>
      `Regarding your inquiry to Studio Incubator (#${lead.id})`,
    body: (lead: FormSubmissionItem, name: string, firstName: string) =>
      `Hi ${firstName},\n\nThank you for reaching out to Studio Incubator.\n\nWarm regards,\nJuily & JB\nFounders, Studio Incubator\n+91 70305 08811 · hello@studioincubator.com`,
  },
  {
    id: 'studio_tour',
    label: 'Studio Tour & Saturday Session Invite',
    subject: (lead: FormSubmissionItem, name: string) =>
      `Studio Tour & Free Saturday Session Invite — Studio Incubator Pune`,
    body: (lead: FormSubmissionItem, name: string, firstName: string) =>
      `Hi ${firstName},\n\nThank you for reaching out to Studio Incubator. We'd love to invite you to our Pune studio for a campus visit and our free Saturday Readiness Session (10:30 AM – 12:30 PM).\n\nVenue: 101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, Shivajinagar, Pune 411005.\n\nWould you like us to reserve a complimentary seat for you this upcoming Saturday? You can also explore dates directly at https://studio.qqenchei.ai/book-a-session.\n\nWarm regards,\nJuily & JB\nFounders, Studio Incubator\n+91 70305 08811`,
  },
  {
    id: 'fees_credits',
    label: 'Tuition Fee Structure & Milestone Credits',
    subject: (lead: FormSubmissionItem, name: string) =>
      `Studio Incubator — Programme Fee & Milestone Credit Breakdown`,
    body: (lead: FormSubmissionItem, name: string, firstName: string) =>
      `Hi ${firstName},\n\nThank you for inquiring about our 12-week AI Product Design and Agentic AI programme.\n\nHere is a quick overview of our fee structure for Cohort 1:\n• Standard Tuition: ₹1,50,000\n• Launch Offer Fee: ₹1,20,000\n• Milestone Credits: You can earn up to ₹8,000 off by exploring our 5 foundational cards and completing the preliminary assessment.\n\nWould you like to schedule a 15-minute consultation to discuss your background and band eligibility?\n\nWarm regards,\nAdmissions Desk, Studio Incubator\nhello@studioincubator.com · +91 70305 08811`,
  },
  {
    id: 'readiness_confirm',
    label: 'Saturday Readiness Booking Confirmation',
    subject: (lead: FormSubmissionItem, name: string) =>
      `Your Saturday Readiness Session Confirmation — Studio Incubator`,
    body: (lead: FormSubmissionItem, name: string, firstName: string) =>
      `Hi ${firstName},\n\nYour seat for the Saturday Readiness Session at Studio Incubator Pune is confirmed!\n\nTiming: Saturday, 10:30 AM – 12:30 PM\nCampus: 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005\nLandmark: Opposite MJM Hospital Lane, above Hotel Namaskar.\n\nPlease bring a laptop or notebook. We will have hot coffee, mentorship breakout discussions, and live AI product demonstrations ready for you.\n\nSee you on campus!\n\nWarm regards,\nJuily & JB\nFounders, Studio Incubator`,
  },
]

export function ReplyModal({
  lead,
  isOpen,
  onClose,
  onSuccess,
  onDraftSaved,
  onDraftDiscarded,
  getFormMeta,
  supportEmail = 'hello@studioincubator.com',
}: ReplyModalProps) {
  const formMeta = getFormMeta(lead.formName)
  const recipientName = getLeadDisplayName(lead.data, 'Candidate')
  const recipientEmail = String(lead.data.email || '').trim()
  const firstName = formatName(recipientName)

  // Draft inspection
  const existingDraft = lead.data.replyDraft as InquiryDraftData | undefined

  const [selectedPresetId, setSelectedPresetId] = useState(
    existingDraft?.presetId || 'custom'
  )
  const [subject, setSubject] = useState(
    () => existingDraft?.subject || `Regarding your inquiry to Studio Incubator (#${lead.id})`
  )
  const [bodyText, setBodyText] = useState(() => {
    if (existingDraft?.bodyText) return existingDraft.bodyText
    const defaultPreset = TEMPLATE_PRESETS[0]
    return defaultPreset.body(lead, recipientName, firstName)
  })

  const [hasExistingDraft, setHasExistingDraft] = useState(Boolean(existingDraft))
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(
    existingDraft?.updatedAt || null
  )
  const [draftFeedback, setDraftFeedback] = useState<string | null>(
    existingDraft ? `Restored draft from ${formatTime(existingDraft.updatedAt)}` : null
  )
  const [isSavingDraft, setIsSavingDraft] = useState(false)
  const [markAsContacted, setMarkAsContacted] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)

  // Re-synchronize if lead changes
  useEffect(() => {
    const draft = lead.data.replyDraft as InquiryDraftData | undefined
    if (draft) {
      setSelectedPresetId(draft.presetId || 'custom')
      setSubject(draft.subject)
      setBodyText(draft.bodyText)
      setHasExistingDraft(true)
      setDraftSavedAt(draft.updatedAt)
      setDraftFeedback(`Restored draft from ${formatTime(draft.updatedAt)}`)
    } else {
      setSelectedPresetId('custom')
      const defaultPreset = TEMPLATE_PRESETS[0]
      setSubject(`Regarding your inquiry to Studio Incubator (#${lead.id})`)
      setBodyText(defaultPreset.body(lead, recipientName, firstName))
      setHasExistingDraft(false)
      setDraftSavedAt(null)
      setDraftFeedback(null)
    }
  }, [lead.id, lead.data])

  const handlePresetChange = (presetId: string) => {
    setSelectedPresetId(presetId)
    const preset = TEMPLATE_PRESETS.find((p) => p.id === presetId)
    if (preset) {
      setSubject(preset.subject(lead, recipientName))
      setBodyText(preset.body(lead, recipientName, firstName))
    }
  }

  const insertSnippet = (snippet: string) => {
    setBodyText((prev) => `${prev.trimEnd()}${snippet}`)
  }

  const handleSaveDraft = async () => {
    if (!subject.trim() && !bodyText.trim()) return
    try {
      setIsSavingDraft(true)
      setErrorMsg(null)
      const res = await saveInquiryDraftAction({
        leadId: lead.id,
        draft: {
          subject: subject.trim(),
          bodyText: bodyText.trim(),
          presetId: selectedPresetId,
        },
      })
      if (res.success) {
        const savedTime = res.savedAt || new Date().toISOString()
        setDraftSavedAt(savedTime)
        setHasExistingDraft(true)
        setDraftFeedback(`Draft saved at ${formatTime(savedTime)}`)
        onDraftSaved?.({
          subject: subject.trim(),
          bodyText: bodyText.trim(),
          presetId: selectedPresetId,
          updatedAt: savedTime,
        })
        setTimeout(() => setDraftFeedback(null), 3000)
      } else {
        setErrorMsg(res.error || 'Failed to save draft.')
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error saving draft')
    } finally {
      setIsSavingDraft(false)
    }
  }

  const handleDiscardDraft = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'Discard Draft Reply',
      description:
        'Are you sure you want to discard this draft reply and reset to the default template? Your unsent draft copy will be deleted.',
      confirmLabel: 'Discard Draft',
      cancelLabel: 'Keep Draft',
      variant: 'danger',
      onConfirm: async () => {
        try {
          setIsSavingDraft(true)
          setErrorMsg(null)
          await discardInquiryDraftAction(lead.id)
          setHasExistingDraft(false)
          setDraftSavedAt(null)
          setDraftFeedback(null)
          onDraftDiscarded?.()

          // Reset to default preset
          setSelectedPresetId('custom')
          const defaultPreset = TEMPLATE_PRESETS[0]
          setSubject(`Regarding your inquiry to Studio Incubator (#${lead.id})`)
          setBodyText(defaultPreset.body(lead, recipientName, firstName))
        } catch (err: unknown) {
          setErrorMsg(err instanceof Error ? err.message : 'Error discarding draft')
        } finally {
          setIsSavingDraft(false)
        }
      },
    })
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!recipientEmail) {
      setErrorMsg('This lead does not have a valid email address.')
      return
    }
    if (!subject.trim() || !bodyText.trim()) {
      setErrorMsg('Subject and message body cannot be blank.')
      return
    }

    try {
      setIsSending(true)
      setErrorMsg(null)

      const formattedHtml = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 14px; border: 1px solid #e2e8f0; overflow: hidden;">
          <div style="background: #132855; padding: 22px 28px; border-bottom: 3px solid #fffc6a;">
            <span style="font-size: 16px; font-weight: 800; color: #ffffff;">Studio Incubator</span>
            <span style="font-size: 11px; font-weight: 700; color: #fffc6a; background: rgba(255,252,106,0.15); padding: 2px 8px; border-radius: 4px; margin-left: 10px; text-transform: uppercase;">Admissions Response</span>
          </div>
          <div style="padding: 28px; font-size: 14.5px; line-height: 1.6; color: #334155;">
            ${bodyText
              .split('\n\n')
              .map((p) => `<p style="margin: 0 0 16px;">${p.replace(/\n/g, '<br/>')}</p>`)
              .join('')}
          </div>
          <div style="background: #f8fafc; padding: 16px 28px; border-top: 1px solid #edf2f7; font-size: 12px; color: #64748b; line-height: 1.5;">
            <strong>Studio Incubator</strong> · UI UX & AI Design Institute<br/>
            101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005 · Desk: +91 70305 08811
          </div>
        </div>
      `

      const res = await sendInquiryReplyAction({
        leadId: lead.id,
        toEmail: recipientEmail,
        toName: recipientName,
        subject: subject.trim(),
        messageHtml: formattedHtml,
        messageText: bodyText.trim(),
        markAsContacted,
      })

      if (res.success) {
        onSuccess(markAsContacted ? 'contacted' : lead.status)
        onClose()
      } else {
        setErrorMsg(res.error || 'Failed to dispatch email reply.')
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error sending reply')
    } finally {
      setIsSending(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150 font-sans">
      <div
        className="relative w-full max-w-3xl bg-white rounded-2xl border border-[var(--line-2)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ======================================================== */}
        {/* 1. MODAL TOP HEADER                                      */}
        {/* ======================================================== */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50/90 border-b border-[var(--line-2)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--ink)] text-[var(--yellow)] flex items-center justify-center font-bold text-sm shadow-2xs shrink-0">
              <Mail className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-[var(--ink)] truncate">
                  Reply to {recipientName}
                </h3>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded border font-medium ${formMeta.badgeColor}`}>
                  #{lead.id} · {formMeta.name}
                </span>
                {hasExistingDraft && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    Draft Saved
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[var(--dim)] mt-0.5 font-mono truncate">
                Admissions Outreach Gateway · SMTP Direct
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {draftSavedAt && (
              <span className="text-[11px] font-mono text-[var(--dim)] hidden md:inline">
                Saved {formatTime(draftSavedAt)}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--dim)] hover:text-ink hover:bg-slate-200/60 transition-colors cursor-pointer"
              title="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 2. STRUCTURED EMAIL ENVELOPE FIELDS (TO, FROM, SUBJECT)  */}
        {/* ======================================================== */}
        <div className="bg-[#f8fafc] px-5 sm:px-6 py-3.5 border-b border-[var(--line-2)] space-y-2.5 shrink-0">
          {/* To & From Compact Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {/* To Recipient */}
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-[var(--line-2)] min-w-0">
              <span className="text-[10.5px] font-mono uppercase tracking-wider text-[var(--dim)] font-semibold shrink-0">
                To:
              </span>
              <div className="flex items-center gap-1.5 min-w-0 truncate">
                <span className="font-semibold text-[var(--ink)] truncate">{recipientName}</span>
                <span className="text-[var(--dim)] font-mono text-[11px] truncate">&lt;{recipientEmail}&gt;</span>
              </div>
            </div>

            {/* From Sender */}
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-[var(--line-2)] min-w-0">
              <span className="text-[10.5px] font-mono uppercase tracking-wider text-[var(--dim)] font-semibold shrink-0">
                From:
              </span>
              <div className="flex items-center gap-1.5 min-w-0 truncate">
                <span className="font-semibold text-[var(--ink)] truncate">Studio Incubator</span>
                <span className="text-[var(--dim)] font-mono text-[11px] truncate">&lt;{supportEmail}&gt;</span>
              </div>
            </div>
          </div>

          {/* Email Subject Line */}
          <div className="flex items-center bg-white px-3 py-1.5 rounded-xl border border-[var(--line-2)] focus-within:border-[var(--yellow)] transition-colors">
            <span className="text-[10.5px] font-mono uppercase tracking-wider text-[var(--dim)] font-semibold shrink-0 mr-2">
              Subject:
            </span>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full text-xs text-[var(--ink)] font-medium outline-none bg-transparent placeholder:text-[var(--dim)]"
              placeholder="Regarding your inquiry..."
            />
          </div>

          {/* Template Selector & Snippets Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="text-[11px] font-semibold text-[var(--fg-2)] shrink-0">Quick Template:</span>
              <div className="flex-1 min-w-[190px]">
                <CustomSelect
                  value={selectedPresetId}
                  onChange={handlePresetChange}
                  options={TEMPLATE_PRESETS.map((p) => ({
                    value: p.id,
                    label: p.label,
                  }))}
                  sizeVariant="sm"
                />
              </div>
            </div>

            {/* Snippet Insertion Badges */}
            <div className="flex items-center gap-1 shrink-0 overflow-x-auto text-[10.5px]">
              <span className="text-[10px] font-mono uppercase text-[var(--dim)] hidden md:inline mr-1">
                Insert:
              </span>
              <button
                type="button"
                onClick={() => insertSnippet('\n\nCampus Venue: 101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, Shivajinagar, Pune 411005.\n')}
                className="px-2 py-0.5 rounded-md bg-white border border-[var(--line-2)] text-[var(--fg-2)] hover:text-[var(--ink)] hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
                title="Insert Pune Campus Address"
              >
                + Campus
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('\n\nSaturday Booking link: https://studio.qqenchei.ai/book-a-session\n')}
                className="px-2 py-0.5 rounded-md bg-white border border-[var(--line-2)] text-[var(--fg-2)] hover:text-[var(--ink)] hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
                title="Insert Saturday Booking Link"
              >
                + Booking URL
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('\n\nStandard Tuition: ₹1,50,000 (Launch offer: ₹1,20,000 with up to ₹8,000 milestone scholarship credits).\n')}
                className="px-2 py-0.5 rounded-md bg-white border border-[var(--line-2)] text-[var(--fg-2)] hover:text-[var(--ink)] hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
                title="Insert Fee Summary"
              >
                + Tuition
              </button>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 3. MESSAGE BODY EDITOR & AUTOMATION STRIP                */}
        {/* ======================================================== */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col min-h-0 space-y-3 overflow-y-auto">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-orange-50 border border-orange-200 text-[#c2410c] text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Textarea */}
          <div className="flex-1 flex flex-col min-h-0">
            <textarea
              required
              rows={8}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              className="w-full flex-1 p-3.5 rounded-xl border border-[var(--line-2)] bg-white text-xs sm:text-[13.5px] font-sans text-[var(--ink)] leading-relaxed focus:border-[var(--yellow)] outline-none resize-y min-h-[180px]"
              placeholder="Type your response..."
            />
          </div>

          {/* Subtext info */}
          <div className="p-2.5 rounded-xl bg-slate-50 border border-[var(--line-2)] flex items-center justify-between text-[11px] text-[var(--dim)] font-mono">
            <span className="flex items-center gap-1.5 truncate">
              <FileText className="w-3.5 h-3.5 text-[var(--dim)] shrink-0" />
              <span className="truncate">Auto-enclosed in official Studio Incubator Admissions email card on dispatch.</span>
            </span>
            <span className="text-[10px] shrink-0 ml-2">
              {bodyText.trim().split(/\s+/).filter(Boolean).length} words
            </span>
          </div>

          {/* Status Progression Checkbox */}
          <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-amber-50/50 border border-amber-200/60 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={markAsContacted}
              onChange={(e) => setMarkAsContacted(e.target.checked)}
              className="w-4 h-4 rounded text-ink focus:ring-0 focus:outline-none accent-[var(--ink)]"
            />
            <span className="text-xs font-medium text-[var(--ink)]">
              Automatically advance inquiry status to{' '}
              <strong className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 font-mono text-[10.5px]">
                Contacted
              </strong>{' '}
              upon sending
            </span>
          </label>
        </div>

        {/* ======================================================== */}
        {/* 4. MODAL FOOTER ACTIONS (SAVE IN DRAFT & SEND)           */}
        {/* ======================================================== */}
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50/90 border-t border-[var(--line-2)] flex flex-wrap items-center justify-between gap-3 shrink-0">
          {/* Left: Draft Feedback & Discard */}
          <div className="flex items-center gap-2">
            {hasExistingDraft && (
              <button
                type="button"
                disabled={isSavingDraft || isSending}
                onClick={handleDiscardDraft}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                title="Discard this draft and revert to default"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Discard Draft</span>
              </button>
            )}

            {draftFeedback && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 animate-in fade-in duration-150">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{draftFeedback}</span>
              </span>
            )}
          </div>

          {/* Right: Cancel, Save in Draft, Send */}
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={isSending || isSavingDraft}
              className="px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={isSavingDraft || isSending || (!subject.trim() && !bodyText.trim())}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[var(--line-2)] hover:bg-slate-50 text-[var(--ink)] text-xs font-semibold transition-all cursor-pointer shadow-2xs disabled:opacity-50"
              title="Save current response as an unsent draft"
            >
              {isSavingDraft ? (
                <div className="w-3.5 h-3.5 border-2 border-[var(--ink)]/30 border-t-[var(--ink)] rounded-full animate-spin" />
              ) : (
                <Bookmark className="w-3.5 h-3.5 text-amber-600" />
              )}
              <span>{isSavingDraft ? 'Saving Draft...' : 'Save in Draft'}</span>
            </button>

            <button
              type="button"
              onClick={handleSend}
              disabled={isSending || isSavingDraft}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--yellow)] hover:bg-[#fff745] text-[var(--ink)] font-bold text-xs transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
            >
              {isSending ? (
                <div className="w-3.5 h-3.5 border-2 border-[var(--ink)]/30 border-t-[var(--ink)] rounded-full animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>{isSending ? 'Sending reply...' : 'Send Reply via Email'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* CONFIRM DIALOG FOR DISCARD */}
      <ConfirmDialog
        dialog={confirmDialog}
        onClose={() => setConfirmDialog(null)}
      />
    </div>
  )
}

export default ReplyModal
