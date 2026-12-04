'use client'

import React, { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Trash2,
  Mail,
  Phone,
  Copy,
  Check,
  Clock,
  Sparkles,
  MessageSquare,
} from 'lucide-react'
import {
  FormSubmissionItem,
  InquiryDraftData,
} from '@/app/(admin)/admin/_actions/leadActions'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { getLeadDisplayName } from '../../../leads/_components/types'
import { InlineEmailComposer } from './InlineEmailComposer'
import { TrackingAttributionCard } from '@/components/admin/leads/TrackingAttributionCard'
import { isTrackingDataKey } from '@/lib/analytics/trackingSummaryHtml'

interface InquiryDossierViewProps {
  lead: FormSubmissionItem
  currentIndex: number
  totalCount: number
  isPending: boolean
  supportEmail: string
  onStatusChange: (id: number, status: string) => void
  onDelete: (id: number) => void
  onPrev: () => void
  onNext: () => void
  onCopy: (text: string, key: string) => void
  copiedKey: string | null
  getFormMeta: (formName: string) => { name: string; badgeColor: string }
  onReplySuccess: (updatedStatus?: string) => void
  onDraftSaved?: (draft: InquiryDraftData) => void
  onDraftDiscarded?: () => void
  onShowToast: (msg: string) => void
}

function getInitials(name?: string) {
  if (!name) return 'SI'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'SI'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export const InquiryDossierView: React.FC<InquiryDossierViewProps> = ({
  lead,
  currentIndex,
  totalCount,
  isPending,
  supportEmail,
  onStatusChange,
  onDelete,
  onPrev,
  onNext,
  onCopy,
  copiedKey,
  getFormMeta,
  onReplySuccess,
  onDraftSaved,
  onDraftDiscarded,
  onShowToast,
}) => {
  const formMeta = getFormMeta(lead.formName)
  const displayName = getLeadDisplayName(lead.data, 'Inbound Prospect')
  const email = (lead.data.email as string) || ''
  const phone = (lead.data.phone as string) || ''
  const initials = getInitials(displayName)

  const subject = (lead.data.subject as string) || ''
  const message =
    (lead.data.message as string) || (lead.data.notes as string) || ''

  // Split submission data into meaningful business fields vs technical tracking fields
  const allEntries = Object.entries(lead.data).filter(
    ([k, v]) =>
      !['name', 'contactPerson', 'email', 'phone', 'subject', 'message', 'notes', 'replyDraft', 'replyHistory', 'lastRepliedAt'].includes(k) &&
      v !== null &&
      v !== undefined &&
      v !== ''
  )

  const businessFields = allEntries.filter(([k]) => !isTrackingDataKey(k))

  const replyHistory = Array.isArray(lead.data.replyHistory)
    ? (lead.data.replyHistory as Array<{
        id?: string
        subject: string
        body: string
        sentAt?: string
      }>)
    : []

  return (
    <div className="space-y-4">
      {/* Top Header Card: Nav, Meta, Status & Actions */}
      <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[var(--line-2)]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs font-bold text-[var(--ink)]">
                Inquiry #{lead.id}
              </span>
              <span
                className={`text-3xs font-mono uppercase tracking-wider px-2 py-0.5 rounded border ${formMeta.badgeColor}`}
              >
                {formMeta.name}
              </span>
            </div>
            <span className="text-3xs text-[var(--dim)] font-mono">
              Received{' '}
              {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          {/* Carousel Navigator, Status Selector & Delete Button */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {/* Prev / Next Buttons */}
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5">
              <button
                type="button"
                onClick={onPrev}
                disabled={currentIndex <= 0}
                className="p-1 rounded hover:bg-white text-[var(--ink)] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                title="Previous (Press 'k' or Up Arrow)"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-3xs font-mono text-[var(--fg-2)] px-1.5 whitespace-nowrap">
                {currentIndex + 1} of {totalCount}
              </span>
              <button
                type="button"
                onClick={onNext}
                disabled={currentIndex >= totalCount - 1}
                className="p-1 rounded hover:bg-white text-[var(--ink)] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                title="Next (Press 'j' or Down Arrow)"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Status Select */}
            <div className="w-32">
              <CustomSelect
                value={lead.status}
                disabled={isPending}
                onChange={(val) => onStatusChange(lead.id, val)}
                options={[
                  { value: 'new', label: 'New', dotColor: 'bg-emerald-500' },
                  { value: 'contacted', label: 'Contacted', dotColor: 'bg-blue-500' },
                  { value: 'closed', label: 'Closed', dotColor: 'bg-slate-400' },
                ]}
                sizeVariant="sm"
                align="right"
              />
            </div>

            {/* Delete Submission */}
            <button
              type="button"
              onClick={() => onDelete(lead.id)}
              disabled={isPending}
              className="p-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600 transition-colors cursor-pointer ml-1"
              title="Delete this inquiry submission"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Submitter Identity Card */}
        <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[var(--ink)] text-[var(--yellow)] grid place-items-center font-bold text-sm shadow-xs shrink-0 font-mono">
              {initials}
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)] leading-snug">
                {displayName}
              </h2>
              <div className="text-2xs text-[var(--fg-3)]">
                Registered Contact · {formMeta.name}
              </div>
            </div>
          </div>

          {/* Quick Copy Badges for Email & Phone */}
          <div className="flex items-center gap-2 flex-wrap">
            {email && (
              <button
                type="button"
                onClick={() => onCopy(email, `email-${lead.id}`)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-[var(--line-2)] hover:border-slate-400 text-2xs font-mono text-[var(--ink)] transition-colors cursor-pointer"
                title="Copy email address"
              >
                <Mail className="w-3 h-3 text-[var(--dim)]" />
                <span className="truncate max-w-[150px]">{email}</span>
                {copiedKey === `email-${lead.id}` ? (
                  <Check className="w-3 h-3 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3 text-[var(--dim)]" />
                )}
              </button>
            )}

            {phone && (
              <button
                type="button"
                onClick={() => onCopy(phone, `phone-${lead.id}`)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-[var(--line-2)] hover:border-slate-400 text-2xs font-mono text-[var(--ink)] transition-colors cursor-pointer"
                title="Copy phone number"
              >
                <Phone className="w-3 h-3 text-[var(--dim)]" />
                <span>{phone}</span>
                {copiedKey === `phone-${lead.id}` ? (
                  <Check className="w-3 h-3 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3 text-[var(--dim)]" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Primary Inbound Message (if provided in form submission) */}
      {(subject || message) && (
        <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-1.5">
          <div className="flex items-center gap-1.5 text-3xs font-mono uppercase tracking-wider text-[var(--dim)] font-semibold">
            <MessageSquare className="w-3 h-3 text-[var(--ink)]" />
            <span>Inbound Prospect Note / Message</span>
          </div>
          {subject && (
            <h3 className="text-xs font-bold text-[var(--ink)]">{subject}</h3>
          )}
          {message && (
            <p className="text-xs text-[var(--fg-2)] leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 rounded-xl border border-slate-200">
              {message}
            </p>
          )}
        </div>
      )}

      {/* Meaningful Business Form Fields */}
      {businessFields.length > 0 && (
        <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-2">
          <span className="text-3xs font-mono font-normal uppercase tracking-wider text-[var(--dim)] block">
            Submission Details ({businessFields.length} fields)
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {businessFields.map(([key, val]) => (
              <div
                key={key}
                className="p-2.5 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-0.5"
              >
                <span className="text-3xs font-mono font-normal uppercase tracking-wider text-[var(--dim)] block truncate">
                  {key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}
                </span>
                <p className="text-xs font-normal text-[var(--ink)] break-words truncate">
                  {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Structured Attribution & UTM Tracking Parameters */}
      <TrackingAttributionCard
        leadId={lead.id}
        data={lead.data}
        onCopy={onCopy}
        copiedKey={copiedKey}
      />

      {/* Outbound Correspondence Thread */}
      {replyHistory.length > 0 && (
        <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-3xs font-mono uppercase tracking-wider text-[var(--dim)] font-semibold flex items-center gap-1.5">
              <Mail className="w-3 h-3 text-[var(--ink)]" />
              <span>Prior Outbound Replies ({replyHistory.length})</span>
            </span>
            <span className="text-3xs font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Sent via SMTP
            </span>
          </div>

          <div className="space-y-2">
            {replyHistory.map((r, i) => (
              <div
                key={r.id || i}
                className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-1"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[var(--ink)]">{r.subject}</span>
                  <span className="text-3xs font-mono text-[var(--dim)]">
                    {r.sentAt
                      ? new Date(r.sentAt).toLocaleString('en-IN', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })
                      : ''}
                  </span>
                </div>
                <p className="text-xs text-[var(--fg-2)] whitespace-pre-wrap leading-relaxed line-clamp-3">
                  {r.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* INLINE GMAIL-STYLE COMPOSER DIRECTLY IN READING PANE */}
      <InlineEmailComposer
        lead={lead}
        supportEmail={supportEmail}
        onSuccess={onReplySuccess}
        onDraftSaved={onDraftSaved}
        onDraftDiscarded={onDraftDiscarded}
        onShowToast={onShowToast}
      />
    </div>
  )
}

export default InquiryDossierView
