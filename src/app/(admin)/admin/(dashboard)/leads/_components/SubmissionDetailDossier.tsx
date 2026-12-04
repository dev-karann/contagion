'use client'

import React from 'react'
import {
  Mail,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Phone,
  Copy,
  Check,
  Bookmark,
  ArrowRight,
} from 'lucide-react'
import { FormSubmissionItem, InquiryDraftData } from '@/app/(admin)/admin/_actions/leadActions'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { getLeadDisplayName } from './types'
import { TrackingAttributionCard } from '@/components/admin/leads/TrackingAttributionCard'
import { isTrackingDataKey } from '@/lib/analytics/trackingSummaryHtml'

interface SubmissionDetailDossierProps {
  lead: FormSubmissionItem
  currentIndex: number
  totalCount: number
  isPending: boolean
  onStatusChange: (id: number, status: string) => void
  onDelete: (id: number) => void
  onPrev: () => void
  onNext: () => void
  onCopy: (text: string, key: string) => void
  copiedKey: string | null
  isMobile?: boolean
  onOpenReply?: () => void
  getFormMeta: (formName: string) => {
    name: string
    badgeColor: string
  }
}

function getInitials(name?: string) {
  if (!name) return 'SI'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'SI'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function SubmissionDetailDossier({
  lead,
  currentIndex,
  totalCount,
  isPending,
  onStatusChange,
  onDelete,
  onPrev,
  onNext,
  onCopy,
  copiedKey,
  isMobile = false,
  onOpenReply,
  getFormMeta,
}: SubmissionDetailDossierProps) {
  const formMeta = getFormMeta(lead.formName)
  const displayName = getLeadDisplayName(lead.data, 'Inbound Lead')
  const email = (lead.data.email as string) || ''
  const phone = (lead.data.phone as string) || ''
  const initials = getInitials(displayName)

  const subject = (lead.data.subject as string) || ''
  const message = (lead.data.message as string) || (lead.data.notes as string) || ''
  const replyDraft = lead.data.replyDraft as InquiryDraftData | undefined

  // Filter other business metadata fields (excluding contact headers, history, and attribution params)
  const otherFields = Object.entries(lead.data).filter(
    ([k, v]) =>
      ![
        'name',
        'contactPerson',
        'email',
        'phone',
        'subject',
        'message',
        'notes',
        'replyDraft',
        'replyHistory',
        'lastRepliedAt',
      ].includes(k) &&
      !isTrackingDataKey(k) &&
      v !== null &&
      v !== undefined &&
      v !== ''
  )

  return (
    <div
      className={`rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-5 ${
        isMobile ? 'p-1' : 'p-6'
      }`}
    >
      {/* Top Header: ID, Form Badge, Desktop Prev/Next, Status Selector & Delete */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[var(--line-2)]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs font-semibold text-[var(--ink)]">
              Inquiry #{lead.id}
            </span>
            <span
              className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border ${formMeta.badgeColor}`}
            >
              {formMeta.name}
            </span>
          </div>
          <span className="text-[11px] text-[var(--dim)] font-mono">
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

        {/* Desktop Carousel Controls & Status Controls */}
        <div className="flex items-center gap-2">
          {!isMobile && (
            <div className="flex items-center gap-1 bg-slate-100 rounded-full p-0.5 mr-2">
              <button
                type="button"
                onClick={onPrev}
                disabled={currentIndex <= 0}
                className="p-1 rounded-full hover:bg-white text-[var(--ink)] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                title="Previous (Press 'k' or Up Arrow)"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-mono text-[var(--fg-2)] px-1.5">
                {currentIndex + 1} of {totalCount}
              </span>
              <button
                type="button"
                onClick={onNext}
                disabled={currentIndex >= totalCount - 1}
                className="p-1 rounded-full hover:bg-white text-[var(--ink)] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                title="Next (Press 'j' or Down Arrow)"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Status Select */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-[var(--dim)] font-medium">Status:</span>
            <div className="w-36">
              <CustomSelect
                value={lead.status}
                disabled={isPending}
                onChange={(val) => onStatusChange(lead.id, val)}
                options={[
                  { value: 'new', label: 'New', dotColor: 'bg-emerald-500' },
                  { value: 'contacted', label: 'Contacted', dotColor: 'bg-amber-500' },
                  { value: 'closed', label: 'Closed', dotColor: 'bg-slate-400' },
                ]}
                sizeVariant="sm"
                align="right"
              />
            </div>
          </div>

          {/* Delete Button */}
          <button
            type="button"
            onClick={() => onDelete(lead.id)}
            disabled={isPending}
            className="p-2 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 transition-colors cursor-pointer ml-1"
            title="Delete this submission"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Submitter Identity Card */}
      <div className="p-4 rounded-xl bg-slate-50 border border-[var(--line-2)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[var(--ink)] text-white grid place-items-center font-bold text-sm shadow-xs shrink-0">
            {initials}
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--ink)] leading-snug">
              {displayName}
            </h2>
            <div className="flex items-center gap-2 text-xs text-[var(--fg-3)] mt-0.5">
              <span>Account: {email || 'Anonymous'}</span>
            </div>
          </div>
        </div>

        {/* Quick Contact Links */}
        <div className="flex items-center gap-2 flex-wrap">
          {email && (
            <button
              type="button"
              onClick={() => onCopy(email, `email-${lead.id}`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[var(--line-2)] hover:border-slate-400 text-xs font-medium text-[var(--ink)] transition-colors cursor-pointer"
              title="Copy email"
            >
              <Mail className="w-3.5 h-3.5 text-[var(--dim)]" />
              <span className="truncate max-w-[160px]">{email}</span>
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[var(--line-2)] hover:border-slate-400 text-xs font-medium text-[var(--ink)] transition-colors cursor-pointer"
              title="Copy phone"
            >
              <Phone className="w-3.5 h-3.5 text-[var(--dim)]" />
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

      {/* Message / Subject Block if present */}
      {Boolean(subject || message) && (
        <div className="space-y-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--dim)] block">
            Primary Inbound Message
          </span>
          <div className="p-4 rounded-xl bg-white border border-[var(--line-2)] shadow-2xs space-y-2">
            {subject && (
              <h3 className="text-sm font-semibold text-[var(--ink)]">{subject}</h3>
            )}
            {message && (
              <p className="text-xs text-[var(--ink)] leading-relaxed whitespace-pre-wrap">
                {message}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Programme Guide Quick Trigger Card if this is a guide submission */}
      {lead.formName === 'programme_guide' && (
        <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            <div className="font-bold text-[var(--ink)] flex items-center gap-2">
              <span>AI Programme Guide Request</span>
              {lead.data.downloadToken ? (
                <span className="font-mono text-2xs px-1.5 py-0.5 rounded bg-white border border-indigo-200 text-indigo-800">
                  Token: {String(lead.data.downloadToken).slice(0, 16)}…
                </span>
              ) : null}
            </div>
            <p className="text-2xs text-[var(--fg-2)]">
              Candidate requested the AI Programme Guide PDF. You can send it via email, trigger your n8n workflow, or copy the one-click webhook.
            </p>
          </div>
          {Boolean(lead.data.downloadToken) && (
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  const url = `${window.location.origin}/api/documents/trigger-dispatch?token=${String(lead.data.downloadToken)}&channel=email`
                  navigator.clipboard.writeText(url)
                  onCopy(url, `trigger-${lead.id}`)
                }}
                className="px-3 py-1.5 rounded-lg border border-indigo-300 bg-white hover:bg-indigo-50 text-[var(--ink)] font-semibold text-2xs cursor-pointer flex items-center gap-1.5"
                title="Copy webhook trigger URL (accessing or clicking this URL triggers PDF email)"
              >
                {copiedKey === `trigger-${lead.id}` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-indigo-600" />}
                <span>Copy Trigger Webhook</span>
              </button>
              {Boolean(lead.data.downloadUrl) && (
                <a
                  href={String(lead.data.downloadUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-[var(--yellow)] hover:bg-[#fff940] text-[var(--ink)] font-bold text-2xs inline-flex items-center gap-1 shadow-2xs"
                  title="Test candidate's personal expiring download link"
                >
                  <span>Test Link</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              )}
            </div>
          )}
        </div>
      )}

      {/* Metadata Detail Fields Grid */}
      {otherFields.length > 0 && (
        <div className="space-y-2">
          <span className="text-[11px] font-mono font-normal uppercase tracking-wider text-[var(--dim)] block">
            Submission Form Fields
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {otherFields.map(([key, val]) => (
              <div
                key={key}
                className="p-3 rounded-xl bg-slate-50/80 border border-[var(--line-2)] space-y-1"
              >
                <span className="text-[10.5px] font-mono font-normal uppercase tracking-wider text-[var(--dim)] block">
                  {key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}
                </span>
                <p className="text-xs font-normal text-[var(--ink)] break-words">
                  {typeof val === 'object' ? JSON.stringify(val, null, 2) : String(val)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Structured Attribution & UTM Tracking Card */}
      <TrackingAttributionCard
        leadId={lead.id}
        data={lead.data}
        onCopy={onCopy}
        copiedKey={copiedKey}
      />

      {/* Outbound Reply History Timeline */}
      {Array.isArray(lead.data.replyHistory) && (lead.data.replyHistory as any[]).length > 0 && (
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--dim)] font-semibold flex items-center gap-1.5">
              <Mail className="w-3 h-3 text-[var(--ink)]" />
              <span>Responses Sent ({(lead.data.replyHistory as any[]).length})</span>
            </span>
            <span className="text-[10.5px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Active Correspondence
            </span>
          </div>
          <div className="space-y-2">
            {(lead.data.replyHistory as any[]).map((r, i) => (
              <div
                key={r.id || i}
                className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)]">{r.subject}</span>
                  <span className="text-[11px] font-mono text-[var(--dim)]">
                    {r.sentAt ? new Date(r.sentAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : ''}
                  </span>
                </div>
                <p className="text-xs text-[var(--fg-2)] whitespace-pre-wrap leading-relaxed">
                  {r.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unsent Reply Draft Notice */}
      {Boolean(replyDraft) && (
        <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--ink)] shadow-2xs">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-amber-200 text-amber-900 flex items-center justify-center font-bold shrink-0 mt-0.5">
              <Bookmark className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-amber-900">Unsent Draft Saved</span>
                {Boolean(replyDraft?.updatedAt) && (
                  <span className="text-[10.5px] font-mono text-amber-700">
                    {new Date(replyDraft!.updatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
              </div>
              <p className="text-[11.5px] text-[var(--ink)] font-medium truncate mt-0.5">
                {replyDraft?.subject || 'Draft message'}
              </p>
            </div>
          </div>
          {onOpenReply && (
            <button
              type="button"
              onClick={onOpenReply}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--ink)] text-[var(--yellow)] font-bold text-xs transition-colors shrink-0 cursor-pointer shadow-2xs self-start sm:self-auto"
            >
              <span>Resume Draft</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* Action Footer */}
      <div className="pt-4 border-t border-[var(--line-2)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {lead.status !== 'contacted' && (
            <button
              type="button"
              disabled={isPending}
              onClick={() => onStatusChange(lead.id, 'contacted')}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[var(--ink)] font-semibold text-xs transition-colors cursor-pointer"
            >
              Mark Contacted
            </button>
          )}
          {lead.status !== 'closed' && (
            <button
              type="button"
              disabled={isPending}
              onClick={() => onStatusChange(lead.id, 'closed')}
              className="px-3.5 py-2 rounded-xl border border-[var(--line-2)] hover:bg-slate-50 text-[var(--fg-2)] font-semibold text-xs transition-colors cursor-pointer"
            >
              Close Inquiry
            </button>
          )}
        </div>

        {email && (
          onOpenReply ? (
            <button
              type="button"
              onClick={onOpenReply}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs transition-colors shadow-2xs cursor-pointer ${
                replyDraft
                  ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                  : 'bg-[var(--yellow)] hover:bg-[#fff745] text-[var(--ink)]'
              }`}
            >
              {replyDraft ? (
                <>
                  <Bookmark className="w-4 h-4 text-amber-800" />
                  <span>Resume Draft</span>
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4" />
                  <span>Reply via Email</span>
                </>
              )}
            </button>
          ) : (
            <a
              href={`mailto:${email}?subject=Regarding your inquiry to Studio Incubator (#${lead.id})`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--yellow)] hover:bg-[#fff745] text-[var(--ink)] font-bold text-xs transition-colors shadow-2xs cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>Reply via Email</span>
            </a>
          )
        )}
      </div>
    </div>
  )
}
