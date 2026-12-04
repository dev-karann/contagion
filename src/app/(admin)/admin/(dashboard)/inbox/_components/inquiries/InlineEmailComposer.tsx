'use client'

import React, { useState, useEffect, useTransition } from 'react'
import {
  Send,
  Sparkles,
  Bookmark,
  Trash2,
  Eye,
  Edit3,
  CheckCircle2,
  Mail,
  User,
  ExternalLink,
} from 'lucide-react'
import {
  FormSubmissionItem,
  sendInquiryReplyAction,
  saveInquiryDraftAction,
  discardInquiryDraftAction,
  InquiryDraftData,
} from '@/app/(admin)/admin/_actions/leadActions'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { VariablePickerDropdown } from '../variables/VariablePickerDropdown'
import { getLeadDisplayName } from '../../../leads/_components/types'
import { GLOBAL_VARIABLE_DEFAULTS } from '@/lib/globalVariables'
import { interpolateEmailPreview } from '@/lib/emailVariables'

interface InlineEmailComposerProps {
  lead: FormSubmissionItem
  supportEmail: string
  onSuccess: (updatedStatus?: string) => void
  onDraftSaved?: (draft: InquiryDraftData) => void
  onDraftDiscarded?: () => void
  onShowToast: (msg: string) => void
}

function formatFirstName(fullName?: string): string {
  if (!fullName) return 'there'
  const first = fullName.trim().split(/\s+/)[0] || 'there'
  return first.charAt(0).toUpperCase() + first.slice(1)
}

const TEMPLATE_PRESETS = [
  {
    id: 'custom',
    label: 'Custom Reply (Blank)',
    subject: (lead: FormSubmissionItem, name: string) =>
      `Regarding your inquiry to Studio Incubator (#${lead.id})`,
    body: (firstName: string) =>
      `Hi ${firstName},\n\nThank you for reaching out to Studio Incubator.\n\nWarm regards,\nJuily & JB\nFounders, Studio Incubator\n{{studio_phone}} · {{studio_email}}`,
  },
  {
    id: 'studio_tour',
    label: 'Studio Tour & Saturday Session Invite',
    subject: () =>
      `Studio Tour & Free Saturday Readiness Session Invite — Studio Incubator Pune`,
    body: (firstName: string) =>
      `Hi ${firstName},\n\nThank you for reaching out to Studio Incubator. We'd love to invite you to our Pune studio for a campus walkthrough and our free Saturday Readiness Session (10:30 AM – 12:30 PM).\n\nVenue: {{studio_address}}\n\nWould you like us to reserve a complimentary seat for you this upcoming Saturday? You can also explore available dates directly at https://www.studioincubator.com/book-a-session.\n\nWarm regards,\nJuily & JB\nFounders, Studio Incubator\n{{studio_phone}}`,
  },
  {
    id: 'fees_credits',
    label: 'Tuition Fee Structure & Milestone Credits',
    subject: () =>
      `Studio Incubator — Programme Fee & Milestone Credit Breakdown`,
    body: (firstName: string) =>
      `Hi ${firstName},\n\nThank you for inquiring about our 12-week AI Product Design and Agentic AI programme.\n\nHere is a quick overview of our fee structure for {{cohort_name}}:\n• Standard Tuition: {{standard_fee}}\n• Launch Offer Fee: {{launch_offer_fee}}\n• Milestone Credits: You can earn up to ₹8,000 off by exploring our 5 foundational cards and completing the preliminary assessment.\n\nWould you like to schedule a 15-minute consultation to discuss your background and eligibility?\n\nWarm regards,\nAdmissions Desk, Studio Incubator\n{{studio_email}} · {{studio_phone}}`,
  },
  {
    id: 'readiness_confirm',
    label: 'Saturday Readiness Booking Confirmation',
    subject: () =>
      `Your Saturday Readiness Session Confirmation — Studio Incubator`,
    body: (firstName: string) =>
      `Hi ${firstName},\n\nYour seat for the Saturday Readiness Session at Studio Incubator Pune is confirmed!\n\nTiming: Saturday, 10:30 AM – 12:30 PM\nCampus: {{studio_address}}\nLandmark: Opposite MJM Hospital Lane, above Hotel Namaskar.\n\nPlease bring a laptop or notebook. We will have hot coffee, mentorship breakout discussions, and live AI product demonstrations ready for you.\n\nSee you on campus!\n\nWarm regards,\nJuily & JB\nFounders, Studio Incubator`,
  },
]

export const InlineEmailComposer: React.FC<InlineEmailComposerProps> = ({
  lead,
  supportEmail,
  onSuccess,
  onDraftSaved,
  onDraftDiscarded,
  onShowToast,
}) => {
  const recipientName = getLeadDisplayName(lead.data, 'Candidate')
  const recipientEmail = String(lead.data.email || '').trim()
  const firstName = formatFirstName(recipientName)

  const existingDraft = lead.data.replyDraft as InquiryDraftData | undefined

  const [subject, setSubject] = useState(
    existingDraft?.subject || `Regarding your inquiry to Studio Incubator (#${lead.id})`
  )
  const [bodyText, setBodyText] = useState(
    existingDraft?.bodyText ||
      `Hi ${firstName},\n\nThank you for reaching out to Studio Incubator.\n\nWarm regards,\nAdmissions Desk\nStudio Incubator Pune\n{{studio_phone}}`
  )
  const [selectedPreset, setSelectedPreset] = useState<string>(
    existingDraft?.presetId || 'custom'
  )
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit')
  const [markContacted, setMarkContacted] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [isSavingDraft, setIsSavingDraft] = useState(false)

  // Reset or reload when active lead changes
  useEffect(() => {
    const draft = lead.data.replyDraft as InquiryDraftData | undefined
    if (draft) {
      setSubject(draft.subject)
      setBodyText(draft.bodyText)
      setSelectedPreset(draft.presetId || 'custom')
    } else {
      setSubject(`Regarding your inquiry to Studio Incubator (#${lead.id})`)
      setBodyText(
        `Hi ${firstName},\n\nThank you for reaching out to Studio Incubator.\n\nWarm regards,\nAdmissions Desk\nStudio Incubator Pune\n{{studio_phone}}`
      )
      setSelectedPreset('custom')
    }
    setActiveTab('edit')
  }, [lead.id, lead.data.replyDraft, firstName])

  const handlePresetChange = (presetId: string) => {
    setSelectedPreset(presetId)
    const preset = TEMPLATE_PRESETS.find((p) => p.id === presetId)
    if (preset) {
      setSubject(preset.subject(lead, recipientName))
      setBodyText(preset.body(firstName))
      onShowToast(`Loaded preset "${preset.label}"`)
    }
  }

  const handleInsertToken = (token: string) => {
    setBodyText((prev) => `${prev} ${token}`)
  }

  // Interpolated preview
  const previewHtml = React.useMemo(() => {
    let replaced = bodyText
    const sampleData: Record<string, string> = {
      first_name: firstName,
      full_name: recipientName,
      name: recipientName,
      email: recipientEmail,
      phone: String(lead.data.phone || '+91 98220 12345'),
      cohort_name: 'Cohort 1',
      ...GLOBAL_VARIABLE_DEFAULTS,
    }

    for (const [k, v] of Object.entries(sampleData)) {
      replaced = replaced.split(`{{${k}}}`).join(v)
    }

    return replaced.replace(/\n/g, '<br/>')
  }, [bodyText, firstName, recipientName, recipientEmail, lead.data.phone])

  const handleSaveDraft = async () => {
    if (!subject.trim() && !bodyText.trim()) return
    setIsSavingDraft(true)
    try {
      const draftData: InquiryDraftData = {
        subject: subject.trim(),
        bodyText,
        presetId: selectedPreset,
        updatedAt: new Date().toISOString(),
      }
      const res = await saveInquiryDraftAction({
        leadId: lead.id,
        draft: draftData,
      })
      if (res.success) {
        if (onDraftSaved) onDraftSaved(draftData)
        onShowToast('Draft saved successfully.')
      } else {
        onShowToast(res.error || 'Failed to save draft.')
      }
    } catch {
      onShowToast('Error saving draft.')
    } finally {
      setIsSavingDraft(false)
    }
  }

  const handleDiscardDraft = async () => {
    try {
      const res = await discardInquiryDraftAction(lead.id)
      if (res.success) {
        if (onDraftDiscarded) onDraftDiscarded()
        setSubject(`Regarding your inquiry to Studio Incubator (#${lead.id})`)
        setBodyText(
          `Hi ${firstName},\n\nThank you for reaching out to Studio Incubator.\n\nWarm regards,\nAdmissions Desk\n{{studio_phone}}`
        )
        setSelectedPreset('custom')
        onShowToast('Draft discarded.')
      } else {
        onShowToast(res.error || 'Failed to discard draft.')
      }
    } catch {
      onShowToast('Error discarding draft.')
    }
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!recipientEmail) {
      onShowToast('Lead does not have a registered email address.')
      return
    }
    if (!subject.trim() || !bodyText.trim()) {
      onShowToast('Please enter both subject and message body.')
      return
    }

    setIsSending(true)
    try {
      // Interpolate tokens with candidate data + global variables
      let finalSubject = subject.trim()
      let finalHtml = bodyText.trim().replace(/\n/g, '<br/>')

      const tokenMap: Record<string, string> = {
        first_name: firstName,
        full_name: recipientName,
        name: recipientName,
        email: recipientEmail,
        phone: String(lead.data.phone || ''),
        ...GLOBAL_VARIABLE_DEFAULTS,
      }

      for (const [k, v] of Object.entries(tokenMap)) {
        finalSubject = finalSubject.split(`{{${k}}}`).join(v)
        finalHtml = finalHtml.split(`{{${k}}}`).join(v)
      }

      const res = await sendInquiryReplyAction({
        leadId: lead.id,
        toEmail: recipientEmail,
        toName: recipientName,
        subject: finalSubject,
        messageHtml: `<div style="font-family: sans-serif; font-size: 14px; line-height: 1.6; color: #1e293b;">${finalHtml}</div>`,
        messageText: bodyText.trim(),
        markAsContacted: markContacted,
      })

      if (res.success) {
        onSuccess(markContacted ? 'contacted' : lead.status)
      } else {
        onShowToast(res.error || 'Failed to dispatch email reply.')
      }
    } catch {
      onShowToast('Error sending email reply.')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="rounded-2xl border border-[var(--line-2)] bg-white shadow-2xs overflow-hidden transition-all">
      {/* Composer Header Bar */}
      <div className="p-3 bg-slate-50 border-b border-[var(--line-2)] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-[var(--ink)] text-[var(--yellow)] grid place-items-center shrink-0">
            <Mail className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]">
              <span>Reply to {recipientName}</span>
              <span className="text-[var(--dim)] font-normal text-3xs font-mono truncate">
                &lt;{recipientEmail || 'no-email'}&gt;
              </span>
            </div>
            <div className="text-3xs text-[var(--dim)] font-mono">
              From: <span className="text-[var(--fg-2)]">{supportEmail}</span>
            </div>
          </div>
        </div>

        {/* Template Presets Selector */}
        <div className="flex items-center gap-2">
          <div className="w-56 shrink-0">
            <CustomSelect
              value={selectedPreset}
              onChange={handlePresetChange}
              options={TEMPLATE_PRESETS.map((p) => ({
                value: p.id,
                label: p.label,
              }))}
              sizeVariant="sm"
            />
          </div>

          {/* Edit vs Preview Toggle */}
          <div className="inline-flex items-center p-0.5 rounded-lg bg-white border border-[var(--line-2)] text-2xs font-mono">
            <button
              type="button"
              onClick={() => setActiveTab('edit')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
                activeTab === 'edit'
                  ? 'bg-[var(--ink)] text-white font-bold shadow-2xs'
                  : 'text-[var(--dim)] hover:text-[var(--ink)]'
              }`}
            >
              <Edit3 className="w-3 h-3" />
              <span>Compose</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
                activeTab === 'preview'
                  ? 'bg-[var(--yellow)] text-[var(--ink)] font-bold shadow-2xs'
                  : 'text-[var(--dim)] hover:text-[var(--ink)]'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>Preview</span>
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSend} className="p-4 space-y-3">
        {/* Subject Line */}
        <div>
          <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
            Subject *
          </label>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Email subject line..."
            className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
          />
        </div>

        {/* Global Variables & Tokens Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 pb-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-3xs font-mono uppercase tracking-wider text-[var(--dim)] font-semibold">
              Tokens:
            </span>
            {[
              { token: '{{first_name}}', label: 'First Name' },
              { token: '{{studio_phone}}', label: 'Phone' },
              { token: '{{cohort_name}}', label: 'Cohort' },
              { token: '{{standard_fee}}', label: 'Fee' },
              { token: '{{credits}}', label: 'Credits' },
              { token: '{{portal_url}}', label: 'Portal Link' },
            ].map((t) => (
              <button
                key={t.token}
                type="button"
                onClick={() => handleInsertToken(t.token)}
                className="px-2 py-0.5 rounded-md text-3xs font-mono bg-slate-100 hover:bg-slate-200 text-[var(--ink)] border border-[var(--line-2)] transition-colors cursor-pointer"
                title={`Insert ${t.token}`}
              >
                {t.token}
              </button>
            ))}
          </div>

          {/* Full Global Variables Dropdown */}
          <VariablePickerDropdown
            onInsert={handleInsertToken}
            onShowToast={onShowToast}
            buttonLabel="All Global Variables"
            sizeVariant="sm"
            align="right"
          />
        </div>

        {/* Body Textarea or Live Preview */}
        {activeTab === 'edit' ? (
          <div>
            <textarea
              rows={7}
              required
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder="Write your email reply..."
              className="w-full p-3 rounded-xl border border-[var(--line-2)] text-xs font-sans text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs leading-relaxed resize-y"
            />
          </div>
        ) : (
          <div className="p-4 rounded-xl border border-[var(--line-2)] bg-slate-50/70 min-h-[160px] text-xs font-sans text-[var(--ink)] space-y-2">
            <div className="text-3xs font-mono text-[var(--dim)] border-b border-slate-200 pb-1 flex items-center justify-between">
              <span>Candidate Inbox Preview</span>
              <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-semibold">
                Dynamic Variables Interpolated
              </span>
            </div>
            <div
              className="prose prose-xs max-w-none text-slate-800 leading-relaxed pt-1"
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
          </div>
        )}

        {/* Bottom Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--line-2)]">
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-2xs text-[var(--fg-2)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={markContacted}
                onChange={(e) => setMarkContacted(e.target.checked)}
                className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-0"
              />
              <span>Mark inquiry as Contacted upon send</span>
            </label>

            {Boolean(existingDraft) && (
              <button
                type="button"
                onClick={handleDiscardDraft}
                className="text-2xs font-mono text-red-600 hover:text-red-700 underline cursor-pointer"
              >
                Discard Draft
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isSavingDraft || isSending}
              onClick={handleSaveDraft}
              className="px-3 py-1.5 rounded-xl border border-[var(--line-2)] hover:bg-slate-50 text-[var(--ink)] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSavingDraft ? 'Saving...' : 'Save Draft'}
            </button>

            <button
              type="submit"
              disabled={isSending || !recipientEmail}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-[var(--yellow)] hover:bg-[#fff745] text-[var(--ink)] text-xs font-bold transition-all shadow-2xs cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSending ? 'Sending Reply...' : 'Send Reply'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

export default InlineEmailComposer
