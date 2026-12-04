'use client'

import React from 'react'
import { FormSubmissionItem } from '@/app/(admin)/admin/_actions/leadActions'
import { getLeadDisplayName } from '../../../leads/_components/types'
import { CheckCircle2, Bookmark, Clock, Mail } from 'lucide-react'

interface CompactInquiryRowProps {
  lead: FormSubmissionItem
  isSelected: boolean
  onSelect: () => void
  getFormMeta: (formName: string) => { name: string; badgeColor: string }
  formatTime: (d: Date | string) => string
}

function getInitials(name?: string) {
  if (!name) return 'SI'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'SI'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export const CompactInquiryRow: React.FC<CompactInquiryRowProps> = ({
  lead,
  isSelected,
  onSelect,
  getFormMeta,
  formatTime,
}) => {
  const formMeta = getFormMeta(lead.formName)
  const submitterName = getLeadDisplayName(lead.data, 'Inbound Prospect')
  const initials = getInitials(submitterName)
  const email = (lead.data.email as string) || ''
  const hasDraft = Boolean(lead.data.replyDraft)

  // Extract compact snippet preview
  const snippet =
    (lead.data.message as string) ||
    (lead.data.topic as string) ||
    (lead.data.background as string) ||
    (lead.data.notes as string) ||
    email ||
    'New inbound submission'

  return (
    <div
      onClick={onSelect}
      className={`group relative flex items-center gap-2.5 px-3 py-2.5 border-b border-[var(--line-2)] transition-all cursor-pointer ${
        isSelected
          ? 'bg-blue-50/50 border-l-[3.5px] border-l-[var(--yellow)] shadow-2xs'
          : 'bg-white hover:bg-slate-50/80 border-l-[3.5px] border-l-transparent'
      }`}
    >
      {/* Status Dot */}
      <div className="shrink-0 flex items-center justify-center">
        {lead.status === 'new' ? (
          <span
            className="w-2.5 h-2.5 rounded-full bg-[var(--yellow)] ring-2 ring-[var(--ink)] shadow-[0_0_6px_var(--yellow)]"
            title="Uncontacted / New inquiry"
          />
        ) : lead.status === 'contacted' ? (
          <span
            className="w-2 h-2 rounded-full bg-blue-500"
            title="Already contacted"
          />
        ) : (
          <span
            className="w-2 h-2 rounded-full bg-slate-300"
            title="Inquiry closed"
          />
        )}
      </div>

      {/* Submitter Initials Avatar */}
      <div
        className={`w-6 h-6 rounded-full text-3xs font-bold font-mono grid place-items-center shrink-0 ${
          isSelected
            ? 'bg-[var(--ink)] text-[var(--yellow)]'
            : 'bg-slate-100 text-[var(--fg-2)] group-hover:bg-slate-200'
        }`}
      >
        {initials}
      </div>

      {/* Main Content: 2 Compact Lines */}
      <div className="min-w-0 flex-1">
        {/* Line 1: Submitter Name & Form Tag */}
        <div className="flex items-center justify-between gap-1.5 mb-0.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={`text-xs truncate ${
                lead.status === 'new'
                  ? 'font-bold text-[var(--ink)]'
                  : 'font-medium text-slate-800'
              }`}
            >
              {submitterName}
            </span>
            <span className="text-3xs font-mono uppercase tracking-wider px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200 truncate max-w-[110px]">
              {formMeta.name}
            </span>
          </div>

          {/* Time & Badges */}
          <div className="flex items-center gap-1 shrink-0">
            {hasDraft && (
              <span className="text-3xs font-mono text-amber-800 bg-amber-100/90 px-1 py-0.2 rounded flex items-center gap-0.5 font-bold">
                <Bookmark className="w-2.5 h-2.5 fill-amber-700 text-amber-700" />
                <span>Draft</span>
              </span>
            )}
            <span className="text-3xs font-mono text-[var(--dim)] whitespace-nowrap">
              {formatTime(lead.createdAt)}
            </span>
          </div>
        </div>

        {/* Line 2: Compact snippet preview */}
        <p className="text-2xs text-[var(--fg-2)] truncate leading-tight">
          {snippet}
        </p>
      </div>
    </div>
  )
}

export default CompactInquiryRow
