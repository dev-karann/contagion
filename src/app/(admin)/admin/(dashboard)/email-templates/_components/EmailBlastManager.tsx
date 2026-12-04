'use client'

import React, { useState, useTransition, useEffect, useRef } from 'react'
import {
  Clock,
  Sparkles,
  X,
  Bookmark,
  Trash2,
  ArrowRight,
  CheckCircle2,
  Send,
} from 'lucide-react'
import { EmailTemplateItem } from '@/app/(admin)/admin/_actions/emailActions'
import {
  EmailBlastItem,
  AudienceCounts,
  createEmailBlastAction,
  cancelEmailBlastAction,
  deleteEmailBlastAction,
  sendTestBlastEmailAction,
  saveCustomTemplateAction,
  dispatchScheduledBlastNowAction,
  getEmailBlastsAction,
} from '@/app/(admin)/admin/_actions/blastActions'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'
import { BroadcastComposer } from './BroadcastComposer'
import { parseCustomRecipients } from '@/lib/customRecipients'
import type { SmtpConfigOverride } from '@/app/(admin)/_actions/emailDispatchActions'

import type { GlobalVariableItem } from '@/app/(admin)/_actions/variableActions'

export interface EmailBlastManagerProps {
  initialBlasts: EmailBlastItem[]
  availableTemplates: EmailTemplateItem[]
  audienceCounts: AudienceCounts
  customGlobalVariables?: GlobalVariableItem[]
  defaultTestEmail?: string
  onTemplateAdded?: (tpl: EmailTemplateItem) => void
  triggerComposerSignal?: number
}

const DEFAULT_ANNOUNCEMENT_CONTENT = `
<p>Hello {{first_name}},</p>

<p>We are reaching out to share an important announcement regarding your application and upcoming milestone dates for Studio Incubator Cohort 1.</p>

<p>Please check your student account portal for your latest milestone credits and schedule details: <a href="{{portal_url}}">{{portal_url}}</a>.</p>

<p>If you have any questions, our admissions desk is open Monday to Friday (9:00 am to 4:00 pm) at <strong>{{studio_phone}}</strong>.</p>

<p>Warm regards,<br/><strong>Admissions & Mentorship Team</strong><br/>Studio Incubator Pune</p>
`.trim()

export function EmailBlastManager({
  initialBlasts,
  availableTemplates,
  audienceCounts,
  customGlobalVariables = [],
  defaultTestEmail,
  onTemplateAdded,
  triggerComposerSignal,
}: EmailBlastManagerProps) {
  const [blasts, setBlasts] = useState<EmailBlastItem[]>(initialBlasts)
  const [showComposer, setShowComposer] = useState(false)
  const [existingDraftId, setExistingDraftId] = useState<number | null>(null)
  const [isPending, startTransition] = useTransition()
  const [isDraftPending, setIsDraftPending] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Draft & Edit state passed into composer
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [htmlContent, setHtmlContent] = useState(DEFAULT_ANNOUNCEMENT_CONTENT)
  const [audienceFilter, setAudienceFilter] = useState('all')
  const [customEmails, setCustomEmails] = useState('')
  const [sendMode, setSendMode] = useState<'now' | 'schedule'>('now')
  const [scheduledAt, setScheduledAt] = useState<string | null>(null)
  const [smtpChannel, setSmtpChannel] = useState<'primary' | 'secondary'>('primary')

  useEffect(() => {
    if (triggerComposerSignal && triggerComposerSignal > 0) {
      setShowComposer(true)
    }
  }, [triggerComposerSignal])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setFeedback({ type, text })
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setFeedback(null), 5000)
  }

  const handleEditBlast = (b: EmailBlastItem) => {
    setExistingDraftId(b.id)
    setTitle(b.title)
    setSubject(b.subject)
    setHtmlContent(b.htmlContent)
    setAudienceFilter(b.audienceFilter)
    setCustomEmails(b.customEmails || '')
    setSendMode(b.status === 'scheduled' ? 'schedule' : 'now')
    setScheduledAt(b.scheduledAt ? new Date(b.scheduledAt).toISOString() : null)
    setSmtpChannel((b.smtpChannel as 'primary' | 'secondary') || 'primary')
    setShowComposer(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDuplicateBlast = (b: EmailBlastItem) => {
    setExistingDraftId(null)
    setTitle(`Copy of ${b.title}`)
    setSubject(b.subject)
    setHtmlContent(b.htmlContent)
    setAudienceFilter(b.audienceFilter)
    setCustomEmails(b.customEmails || '')
    setSendMode('now')
    setScheduledAt(null)
    setSmtpChannel((b.smtpChannel as 'primary' | 'secondary') || 'primary')
    setShowComposer(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    showToast(`Loaded copy of "${b.title}" into composer.`)
  }

  // Auto-refresh and dispatch any due broadcasts every 20 seconds while any scheduled blast exists
  useEffect(() => {
    const hasScheduled = blasts.some((b) => b.status === 'scheduled')
    if (!hasScheduled) return

    const interval = setInterval(async () => {
      try {
        const fresh = await getEmailBlastsAction()
        setBlasts(fresh)
      } catch (err) {
        console.warn('[EmailBlastManager] Auto-refresh check error:', err)
      }
    }, 20000)

    return () => clearInterval(interval)
  }, [blasts])

  const handleSendNow = async (b: EmailBlastItem) => {
    startTransition(async () => {
      const res = await dispatchScheduledBlastNowAction(b.id)
      if (res.success) {
        showToast(res.message, 'success')
        const updated = await getEmailBlastsAction()
        setBlasts(updated)
      } else {
        showToast(res.message || 'Failed to dispatch broadcast', 'error')
      }
    })
  }

  const handleDeleteBlast = (id: number) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Broadcast Record',
      description: 'Are you sure you want to permanently delete this broadcast record? This cannot be undone.',
      confirmLabel: 'Delete Broadcast',
      cancelLabel: 'Cancel',
      variant: 'danger',
      requireConfirmationText: 'CONFIRM',
      onConfirm: async () => {
        const res = await deleteEmailBlastAction(id)
        if (res.success) {
          setBlasts((prev) => prev.filter((b) => b.id !== id))
          showToast('Broadcast deleted.')
          if (existingDraftId === id) {
            setExistingDraftId(null)
            setTitle('')
            setSubject('')
            setHtmlContent(DEFAULT_ANNOUNCEMENT_CONTENT)
            setCustomEmails('')
            setSendMode('now')
            setScheduledAt(null)
          }
        } else {
          showToast(res.error || 'Failed to delete broadcast', 'error')
        }
      },
    })
  }

  const handleSaveDraft = async (data: {
    title: string
    subject: string
    htmlContent: string
    audienceFilter: string
    customEmails?: string | null
    smtpChannel?: 'primary' | 'secondary'
  }) => {
    if (!data.title.trim() && !data.subject.trim()) {
      showToast('Please enter at least a title or subject line to save draft.', 'error')
      return
    }

    try {
      setIsDraftPending(true)
      const res = await createEmailBlastAction({
        title: data.title.trim() || 'Untitled Announcement Draft',
        subject: data.subject.trim() || 'Announcement Draft',
        htmlContent: data.htmlContent.trim(),
        audienceFilter: data.audienceFilter,
        customEmails: data.customEmails || null,
        sendNow: false,
        isDraft: true,
        existingDraftId: existingDraftId || undefined,
        smtpChannel: data.smtpChannel || 'primary',
      })

      if (res.success && res.blast) {
        showToast('Broadcast saved in draft!')
        const savedItem = res.blast as unknown as EmailBlastItem
        setBlasts((prev) => {
          const exists = prev.some((b) => b.id === savedItem.id)
          if (exists) {
            return prev.map((b) => (b.id === savedItem.id ? savedItem : b))
          }
          return [savedItem, ...prev]
        })
        setExistingDraftId(savedItem.id)
      } else {
        showToast(res.error || 'Failed to save draft', 'error')
      }
    } catch {
      showToast('Error saving draft', 'error')
    } finally {
      setIsDraftPending(false)
    }
  }

  const handleDispatchBlast = async (data: {
    title: string
    subject: string
    htmlContent: string
    audienceFilter: string
    customEmails?: string | null
    sendNow: boolean
    scheduledAt?: string | null
    smtpChannel?: 'primary' | 'secondary'
    recipientCount?: number
  }) => {
    if (!data.title.trim() || !data.subject.trim() || !data.htmlContent.trim()) {
      showToast('Title, Subject, and message content are required.', 'error')
      return
    }

    const isCustom = data.audienceFilter === 'custom_emails'
    let recipientCount =
      typeof data.recipientCount === 'number'
        ? data.recipientCount
        : (audienceCounts[data.audienceFilter] || 0)

    if (isCustom && data.customEmails) {
      recipientCount = parseCustomRecipients(data.customEmails).length
    }

    const executeDispatch = () => {
      startTransition(async () => {
        const res = await createEmailBlastAction({
          title: data.title,
          subject: data.subject,
          htmlContent: data.htmlContent,
          audienceFilter: data.audienceFilter,
          customEmails: data.customEmails || null,
          sendNow: data.sendNow,
          existingDraftId: existingDraftId || undefined,
          scheduledAt: data.scheduledAt || undefined,
          smtpChannel: data.smtpChannel || 'primary',
        })

        if (res.success && res.blast) {
          showToast(res.message || 'Email blast processed.')
          const updatedItem = res.blast as unknown as EmailBlastItem
          setBlasts((prev) => {
            const exists = prev.some((b) => b.id === updatedItem.id)
            if (exists) {
              return prev.map((b) => (b.id === updatedItem.id ? updatedItem : b))
            }
            return [updatedItem, ...prev]
          })
          setShowComposer(false)
          setExistingDraftId(null)
          setTitle('')
          setSubject('')
          setHtmlContent(DEFAULT_ANNOUNCEMENT_CONTENT)
          setCustomEmails('')
          setSendMode('now')
          setScheduledAt(null)
          setSmtpChannel('primary')
        } else {
          showToast(res.error || 'Failed to process email blast', 'error')
        }
      })
    }

    if (data.sendNow) {
      if (recipientCount === 0) {
        showToast('No recipients found for this audience selection.', 'error')
        return
      }

      setConfirmDialog({
        isOpen: true,
        title: 'Dispatch Email Broadcast',
        description: (
          <span>
            Are you sure you want to dispatch this email blast <strong className="text-[var(--ink)] font-semibold">NOW</strong> to{' '}
            <strong className="text-[var(--ink)] font-semibold">
              {recipientCount} recipient{recipientCount !== 1 ? 's' : ''}
            </strong>?
            Emails will be queued and delivered immediately via{' '}
            <strong className="text-[var(--ink)] font-semibold">
              {data.smtpChannel === 'secondary' ? 'Secondary SMTP Relay' : 'System SMTP (Primary)'}
            </strong>.
          </span>
        ),
        confirmLabel: `Dispatch to ${recipientCount} Recipient${recipientCount !== 1 ? 's' : ''}`,
        cancelLabel: 'Cancel',
        variant: 'yellow',
        onConfirm: () => {
          executeDispatch()
        },
      })
      return
    }

    executeDispatch()
  }

  const handleCancelBlast = (id: number) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Cancel Scheduled Broadcast',
      description: 'Are you sure you want to cancel this scheduled email broadcast? It will be marked as cancelled and will not dispatch.',
      confirmLabel: 'Cancel Broadcast',
      cancelLabel: 'Keep Scheduled',
      variant: 'danger',
      onConfirm: async () => {
        const res = await cancelEmailBlastAction(id)
        if (res.success) {
          setBlasts((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)))
          showToast('Blast cancelled.')
        } else {
          showToast(res.error || 'Failed to cancel blast', 'error')
        }
      },
    })
  }

  const handleSendTest = async (
    recipientEmail: string,
    testSubject: string,
    testHtml: string,
    testSmtpChannel?: 'primary' | 'secondary',
    secondaryOverride?: SmtpConfigOverride,
    sampleOverrides?: Record<string, string>
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await sendTestBlastEmailAction({
        subject: testSubject,
        htmlContent: testHtml,
        recipientEmail,
        smtpChannel: testSmtpChannel || 'primary',
        secondarySmtpOverride: secondaryOverride,
        sampleOverrides,
      })
      if (res.success) {
        const msg = res.message || `Test email dispatched to ${recipientEmail}.`
        showToast(msg)
        return { success: true, message: msg }
      } else {
        const errMsg = res.error || res.message || 'Failed to dispatch test'
        showToast(errMsg, 'error')
        return { success: false, message: errMsg }
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Error sending test blast'
      showToast(errMsg, 'error')
      return { success: false, message: errMsg }
    }
  }

  const handleSaveAsTemplate = async (
    name: string,
    templateSubject: string,
    templateHtml: string
  ) => {
    try {
      const res = await saveCustomTemplateAction({
        name,
        subject: templateSubject,
        htmlContent: templateHtml,
      })
      if (res.success && res.template) {
        showToast(res.message)
        if (onTemplateAdded) onTemplateAdded(res.template as unknown as EmailTemplateItem)
      } else {
        showToast(res.error || 'Failed to save template', 'error')
      }
    } catch {
      showToast('Error saving template', 'error')
    }
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Toast Notification */}
      {feedback && (
        <div
          className={`fixed bottom-6 right-6 z-[100] flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-2xl max-w-xl animate-in slide-in-from-bottom-2 duration-200 ${
            feedback.type === 'success'
              ? 'bg-[var(--ink)] text-[var(--yellow)] border-[var(--yellow)]/30'
              : 'bg-red-950 text-red-200 border-red-800'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-bold text-sm shrink-0">{feedback.type === 'success' ? '✓' : '⚠️'}</span>
            <span className="text-xs font-semibold leading-relaxed break-words">{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded-md hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer shrink-0 ml-2"
            title="Close notification"
            aria-label="Close notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
        <div>
          <h2 className="text-base font-bold text-[var(--ink)]">
            Student Broadcasts & Email Blasts
          </h2>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">
            Compose and dispatch targeted announcements or schedule recurring blasts to candidates based on their enrollment stage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showComposer) {
              setShowComposer(false)
              setExistingDraftId(null)
            } else {
              setShowComposer(true)
            }
          }}
          className={`btn btn-sm flex items-center gap-2 text-xs font-semibold px-4 whitespace-nowrap cursor-pointer transition-all ${
            showComposer
              ? '!bg-slate-100 !text-[var(--ink)] hover:!bg-slate-200 border border-[var(--line-2)]'
              : '!bg-[var(--ink)] !text-white hover:bg-[#1b3570] shadow-2xs'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[var(--yellow)]" />
          <span>{showComposer ? 'Close Composer' : '+ New Email Blast'}</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* BROADCAST COMPOSER PANEL (Matches Journey Triggers)       */}
      {/* ======================================================== */}
      {showComposer && (
        <BroadcastComposer
          existingDraftId={existingDraftId}
          initialTitle={title}
          initialSubject={subject}
          initialHtmlContent={htmlContent}
          initialAudienceFilter={audienceFilter}
          initialCustomEmails={customEmails}
          initialSendMode={sendMode}
          initialScheduledAt={scheduledAt}
          initialSmtpChannel={smtpChannel}
          availableTemplates={availableTemplates}
          audienceCounts={audienceCounts}
          customGlobalVariables={customGlobalVariables}
          defaultTestEmail={defaultTestEmail}
          onClose={() => {
            setShowComposer(false)
            setExistingDraftId(null)
          }}
          onSaveDraft={handleSaveDraft}
          onDispatch={handleDispatchBlast}
          onSaveTemplate={handleSaveAsTemplate}
          onSendTest={handleSendTest}
          onDeleteDraft={handleDeleteBlast}
          isPending={isPending}
          isDraftPending={isDraftPending}
          onNotify={(text, type) => showToast(text, type)}
        />
      )}

      {/* ======================================================== */}
      {/* BROADCAST HISTORY & SCHEDULED BLASTS TABLE               */}
      {/* ======================================================== */}
      <div className="rounded-2xl border border-[var(--line-2)] bg-white overflow-hidden shadow-2xs">
        <div className="p-4 sm:p-5 border-b border-[var(--line-2)] bg-slate-50/60 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--fg-2)]" />
            <span>Broadcast History & Scheduled Blasts ({blasts.length})</span>
          </h3>
          <span className="text-[11px] text-[var(--dim)] font-mono">
            Logs to Candidate Audit Timeline
          </span>
        </div>

        {blasts.length === 0 ? (
          <div className="p-12 text-center text-xs text-[var(--dim)] space-y-1">
            <p className="font-semibold text-sm text-[var(--ink)]">No broadcasts dispatched yet</p>
            <p>Click <strong>+ New Email Blast</strong> above to send or schedule an announcement.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--line-2)] text-[11px] font-mono uppercase text-[var(--fg-3)] bg-slate-50/50">
                  <th className="py-3 px-4">Title & Subject</th>
                  <th className="py-3 px-4">Audience</th>
                  <th className="py-3 px-4">Recipients</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-2)] text-[var(--ink)]">
                {blasts.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4 max-w-[280px]">
                      <div className="font-bold truncate text-[var(--ink)]">{b.title}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[11.5px] text-[var(--fg-2)] truncate font-normal">
                          {b.subject}
                        </span>
                        {b.smtpChannel === 'secondary' && (
                          <span className="text-3xs font-mono px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold shrink-0">
                            Secondary Relay
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {b.audienceFilter === 'custom_emails' ? (
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-mono bg-indigo-50 border border-indigo-200 text-indigo-700 font-semibold">
                          Custom Email List
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-mono bg-slate-100 border border-[var(--line-2)] text-[var(--fg-2)] capitalize">
                          {b.audienceFilter.replace(/_/g, ' ')}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap font-mono font-medium">
                      {b.recipientCount} recipient{b.recipientCount !== 1 ? 's' : ''}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {b.status === 'sent' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Sent</span>
                        </span>
                      )}
                      {b.status === 'scheduled' && (
                        b.scheduledAt && new Date(b.scheduledAt).getTime() <= Date.now() ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-amber-50 text-amber-800 border border-amber-300 animate-pulse">
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span>Due Now</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                            <Clock className="w-3 h-3 text-blue-600" />
                            <span>Scheduled</span>
                          </span>
                        )
                      )}
                      {b.status === 'draft' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-amber-50 text-amber-800 border border-amber-300">
                          <Bookmark className="w-3 h-3 text-amber-600" />
                          <span>Draft</span>
                        </span>
                      )}
                      {b.status === 'cancelled' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                          <span>Cancelled</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap text-[11px] text-[var(--fg-3)] font-mono">
                      {b.status === 'scheduled' && b.scheduledAt
                        ? `Scheduled: ${new Date(b.scheduledAt).toLocaleDateString()} ${new Date(b.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                        : b.sentAt
                        ? new Date(b.sentAt).toLocaleDateString()
                        : new Date(b.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {b.status === 'draft' ? (
                        <div className="flex items-center justify-end gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleEditBlast(b)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                          >
                            <span>Edit Draft</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBlast(b.id)}
                            className="p-1 text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
                            title="Delete draft"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : b.status === 'scheduled' ? (
                        <div className="flex items-center justify-end gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleSendNow(b)}
                            disabled={isPending}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--yellow)] hover:bg-[#fff745] text-[var(--ink)] text-xs font-bold transition-all cursor-pointer shadow-3xs disabled:opacity-50"
                            title="Dispatch this scheduled broadcast immediately without waiting"
                          >
                            <Send className="w-3 h-3 text-[var(--ink)]" />
                            <span>Send Now</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditBlast(b)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                          >
                            <span>Edit</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancelBlast(b.id)}
                            className="text-xs font-semibold text-amber-700 hover:text-amber-900 cursor-pointer"
                            title="Cancel scheduled dispatch"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBlast(b.id)}
                            className="p-1 text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
                            title="Delete scheduled broadcast"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleDuplicateBlast(b)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                            title="Load this broadcast into composer as a new announcement"
                          >
                            <span>Edit Copy</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBlast(b.id)}
                            className="p-1 text-slate-400 hover:text-rose-700 transition-colors cursor-pointer"
                            title="Delete broadcast history record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CONFIRM DIALOG FOR BLAST ACTIONS */}
      <ConfirmDialog
        dialog={confirmDialog}
        onClose={() => setConfirmDialog(null)}
      />
    </div>
  )
}

export default EmailBlastManager
