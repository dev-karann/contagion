'use client'

import React, { useState, useTransition } from 'react'
import Link from 'next/link'
import {
  MailCheck,
  Clock,
  CheckCircle2,
  Trash2,
  ExternalLink,
  Webhook,
  Mail,
  AlertCircle,
} from 'lucide-react'
import { StudentActivityItem, StudentDetail } from '../types'
import { deleteStudentActivityAction } from '../../../_actions/studentAdminActions'

interface FollowupsTabProps {
  student: StudentDetail
  activities: StudentActivityItem[]
  onNotify: (type: 'success' | 'error', text: string) => void
  onRefresh: () => void
}

const SCHEDULED_FOLLOWUP_TRIGGERS: Array<{
  key: string
  label: string
  ruleHint: string
}> = [
  {
    key: 'intro_pending',
    label: 'Follow-up: 5 Deep-Dive Cards Unread',
    ruleHint: 'Checks applied_date + < 5 cards read (1x deduped)',
  },
  {
    key: 'incomplete_application',
    label: 'Assessment Incomplete (24h Reminder)',
    ruleHint: 'Checks lastSavedAt / checklistSubmittedAt',
  },
  {
    key: 'incomplete_application_48h',
    label: 'Assessment Draft Reminder (48h)',
    ruleHint: 'Checks lastSavedAt + 20h cooldown from 24h',
  },
  {
    key: 'incomplete_application_72h',
    label: 'Final Assessment Nudge (72h)',
    ruleHint: 'Checks lastSavedAt + 20h cooldown from 48h',
  },
  {
    key: 'video_pending',
    label: 'Video Clip Pending',
    ruleHint: 'Checks step >= 15 + missing video (1x deduped)',
  },
  {
    key: 'tier_deadline_reminder',
    label: 'Launch Offer & Cohort Deadline',
    ruleHint: 'Checks cohort application_deadline within 72h',
  },
  {
    key: 'session_reminder_24h',
    label: 'Saturday Session: 24h Reminder',
    ruleHint: 'Checks readiness session 12h–36h ahead',
  },
]

function formatIST(val: Date | string | null | undefined): string {
  if (!val) return '—'
  const d = new Date(val)
  if (isNaN(d.getTime())) return '—'
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

export const FollowupsTab: React.FC<FollowupsTabProps> = ({
  student,
  activities: initialActivities,
  onNotify,
  onRefresh,
}) => {
  const [activities, setActivities] = useState<StudentActivityItem[]>(initialActivities)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [isPending, startTransition] = useTransition()

  // Keep synced when server refreshes
  React.useEffect(() => {
    setActivities(initialActivities)
  }, [initialActivities])

  const activityByEvent = new Map<string, StudentActivityItem>()
  for (const act of activities) {
    if (!activityByEvent.has(act.eventType)) {
      activityByEvent.set(act.eventType, act)
    }
  }

  const handleClearLog = (act: StudentActivityItem) => {
    setDeletingId(act.id)
    startTransition(async () => {
      const res = await deleteStudentActivityAction(student.id, act.id)
      setDeletingId(null)
      if (res.success) {
        setActivities((prev) => prev.filter((item) => item.id !== act.id))
        onNotify('success', `Cleared '${act.eventType}' log — trigger can now re-run if eligible.`)
        onRefresh()
      } else {
        onNotify('error', res.error || 'Failed to clear trigger log.')
      }
    })
  }

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--ink)] flex items-center gap-2">
              <MailCheck className="w-4 h-4 text-[var(--ink)]" />
              <span>Follow-ups &amp; Dispatched Trigger Logs</span>
            </h2>
            <p className="text-xs text-[var(--fg-2)] mt-0.5">
              Live record from <code className="font-mono text-[11px]">custom_student_activities</code> showing which automated triggers have already fired (and blocked duplicates).
            </p>
          </div>
          <Link
            href="/admin/email-templates"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[var(--ink)] transition-colors shrink-0"
          >
            <span>Journey Automations</span>
            <ExternalLink className="w-3 h-3 text-[var(--dim)]" />
          </Link>
        </div>

        {/* Key Trigger Timestamps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
          <div className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)]">
            <div className="text-3xs font-mono uppercase text-[var(--dim)] font-semibold">
              Applied Date (intro_pending)
            </div>
            <div className="text-xs font-mono font-semibold text-[var(--ink)] mt-1">
              {formatIST(student.appliedDate || student.createdAt)}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)]">
            <div className="text-3xs font-mono uppercase text-[var(--dim)] font-semibold">
              Account Created
            </div>
            <div className="text-xs font-mono font-semibold text-[var(--ink)] mt-1">
              {formatIST(student.createdAt)}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)]">
            <div className="text-3xs font-mono uppercase text-[var(--dim)] font-semibold">
              Checklist Submitted
            </div>
            <div className="text-xs font-mono font-semibold text-[var(--ink)] mt-1">
              {formatIST(student.checklistSubmittedAt)}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)]">
            <div className="text-3xs font-mono uppercase text-[var(--dim)] font-semibold">
              Assessment Last Saved
            </div>
            <div className="text-xs font-mono font-semibold text-[var(--ink)] mt-1">
              {formatIST(student.assessmentProgress?.lastSavedAt)}
            </div>
          </div>
        </div>
      </div>

      {/* Scheduled Follow-up Status Matrix */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--fg-3)]">
            Scheduled Follow-up Dedupe Status
          </h3>
          <span className="text-[11px] text-[var(--dim)]">
            Clearing a log allows that trigger to fire again
          </span>
        </div>

        <div className="divide-y divide-[var(--line-2)] border border-[var(--line-2)] rounded-xl overflow-hidden">
          {SCHEDULED_FOLLOWUP_TRIGGERS.map((t) => {
            const sentLog = activityByEvent.get(t.key)
            return (
              <div
                key={t.key}
                className="p-3.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[var(--ink)]">{t.label}</span>
                    <code className="text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-[var(--fg-2)]">
                      {t.key}
                    </code>
                  </div>
                  <p className="text-[11px] text-[var(--dim)] mt-0.5">{t.ruleHint}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {sentLog ? (
                    <>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Sent {formatIST(sentLog.createdAt)}</span>
                      </span>
                      <button
                        type="button"
                        disabled={isPending && deletingId === sentLog.id}
                        onClick={() => handleClearLog(sentLog)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-[11px] font-semibold text-red-700 cursor-pointer disabled:opacity-50"
                        title="Delete this log row so the trigger can fire again"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{deletingId === sentLog.id ? 'Clearing...' : 'Reset'}</span>
                      </button>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-[var(--line-2)] text-[var(--fg-2)] text-[11px] font-medium">
                      <Clock className="w-3 h-3 text-[var(--dim)]" />
                      <span>Not Sent Yet</span>
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Full Candidate Activity & Dispatch Log */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--fg-3)]">
            All Logged Events &amp; Dispatches ({activities.length})
          </h3>
        </div>

        {activities.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-[var(--line-2)] rounded-xl text-xs text-[var(--dim)] flex flex-col items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-[var(--dim)]" />
            <span>No journey triggers or activity events logged for this candidate yet.</span>
          </div>
        ) : (
          <div className="space-y-2">
            {activities.map((act) => (
              <div
                key={act.id}
                className="p-3 rounded-xl border border-[var(--line-2)] bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[var(--ink)]">{act.title || act.eventType}</span>
                    <code className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white border border-[var(--line-2)] text-[var(--fg-2)]">
                      {act.eventType}
                    </code>
                    {act.dispatchedToEmail && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                        <Mail className="w-2.5 h-2.5" />
                        Email
                      </span>
                    )}
                    {act.dispatchedToWebhook && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-50 text-purple-800 border border-purple-200">
                        <Webhook className="w-2.5 h-2.5" />
                        Webhook
                      </span>
                    )}
                  </div>
                  {act.message && (
                    <p className="text-xs text-[var(--fg-2)] leading-snug">{act.message}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono text-[var(--dim)]">
                    {formatIST(act.createdAt)}
                  </span>
                  <button
                    type="button"
                    disabled={isPending && deletingId === act.id}
                    onClick={() => handleClearLog(act)}
                    className="p-1.5 rounded-lg text-[var(--dim)] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                    title="Delete activity entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
