'use client'

import React, { useState, useMemo, useRef, useEffect } from 'react'
import {
  Send,
  Clock,
  Sparkles,
  Bookmark,
  BookmarkPlus,
  Users,
  X,
  Mail,
  Zap,
  CheckCircle2,
  AlertCircle,
  RotateCw,
  Trash2,
  Upload,
  Download,
  FileText,
} from 'lucide-react'
import { EmailTemplateItem } from '@/app/(admin)/admin/_actions/emailActions'
import { AudienceCounts } from '@/app/(admin)/admin/_actions/blastActions'
import type { GlobalVariableItem } from '@/app/(admin)/_actions/variableActions'
import {
  parseCustomRecipients,
  parseJsonToRecipients,
  parseCsvToRecipients,
  formatRecipientsToText,
  getSampleJsonTemplateContent,
  getSampleCsvTemplateContent,
  extractDetectedCustomVariables,
  DetectedCustomVariable,
} from '@/lib/customRecipients'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { EmailEditorWithPreview } from '@/components/admin/email/EmailEditorWithPreview'
import {
  DynamicVariablesModal,
  DynamicVariablesButton,
  DynamicVariableItem,
  DynamicVariableCategory,
} from '@/components/admin/email/DynamicVariablesModal'
import { getVariablesForTrigger } from '@/lib/emailVariables'
import {
  BroadcastChannelSection,
} from './BroadcastChannelSection'
import {
  BroadcastCustomRecipientsBox,
} from './BroadcastCustomRecipientsBox'
import {
  SaveTemplateModal,
} from './SaveTemplateModal'
import type { SecondarySmtpConfig, SmtpConfigOverride } from '@/app/(admin)/_actions/emailDispatchActions'

export interface BroadcastComposerProps {
  existingDraftId: number | null
  initialTitle?: string
  initialSubject?: string
  initialHtmlContent?: string
  initialAudienceFilter?: string
  initialCustomEmails?: string | null
  initialSendMode?: 'now' | 'schedule'
  initialScheduledAt?: string | null
  initialSmtpChannel?: 'primary' | 'secondary'
  availableTemplates: EmailTemplateItem[]
  audienceCounts: AudienceCounts
  customGlobalVariables?: GlobalVariableItem[]
  defaultTestEmail?: string
  onClose: () => void
  onSaveDraft: (data: {
    title: string
    subject: string
    htmlContent: string
    audienceFilter: string
    customEmails?: string | null
    smtpChannel?: 'primary' | 'secondary'
  }) => Promise<void>
  onDispatch: (data: {
    title: string
    subject: string
    htmlContent: string
    audienceFilter: string
    customEmails?: string | null
    sendNow: boolean
    scheduledAt?: string | null
    smtpChannel?: 'primary' | 'secondary'
    recipientCount?: number
  }) => Promise<void>
  onSaveTemplate: (name: string, subject: string, htmlContent: string) => Promise<void>
  onSendTest: (
    recipientEmail: string,
    subject: string,
    htmlContent: string,
    smtpChannel?: 'primary' | 'secondary',
    secondaryOverride?: SmtpConfigOverride,
    sampleOverrides?: Record<string, string>
  ) => Promise<{ success: boolean; message?: string } | boolean>
  onDeleteDraft?: (draftId: number) => void
  isPending: boolean
  isDraftPending: boolean
  onNotify: (text: string, type?: 'success' | 'error') => void
}

import {
  BROADCAST_VARIABLE_CATEGORIES,
  toLocalDatetimeString,
} from './broadcastConstants'

export function BroadcastComposer({
  existingDraftId,
  initialTitle = '',
  initialSubject = '',
  initialHtmlContent = '',
  initialAudienceFilter = 'all',
  initialCustomEmails = '',
  initialSendMode = 'now',
  initialScheduledAt = null,
  initialSmtpChannel = 'primary',
  availableTemplates,
  audienceCounts,
  customGlobalVariables = [],
  defaultTestEmail,
  onClose,
  onSaveDraft,
  onDispatch,
  onSaveTemplate,
  onSendTest,
  onDeleteDraft,
  isPending,
  isDraftPending,
  onNotify,
}: BroadcastComposerProps) {
  // Form State
  const [title, setTitle] = useState(initialTitle)
  const [subject, setSubject] = useState(initialSubject)
  const [htmlContent, setHtmlContent] = useState(initialHtmlContent)
  const [audienceFilter, setAudienceFilter] = useState(initialAudienceFilter)
  const [customEmails, setCustomEmails] = useState(initialCustomEmails || '')

  // Channel & Relay State
  const [smtpChannel, setSmtpChannel] = useState<'primary' | 'secondary'>(initialSmtpChannel || 'primary')
  const [secondaryConfig, setSecondaryConfig] = useState<SecondarySmtpConfig>({
    host: '',
    port: 587,
    user: '',
    password: '',
    fromName: 'Studio Incubator Announcements',
    fromEmail: 'announcements@studioincubator.com',
    secure: false,
    enabled: false,
  })

  // Scheduling State
  const [sendMode, setSendMode] = useState<'now' | 'schedule'>(initialSendMode || 'now')
  const [scheduledDate, setScheduledDate] = useState(() => {
    if (initialScheduledAt) {
      const parsed = new Date(initialScheduledAt)
      if (!isNaN(parsed.getTime())) {
        return toLocalDatetimeString(parsed)
      }
    }
    // Default to tomorrow 10:00 AM local time
    const tmrw = new Date(Date.now() + 24 * 60 * 60 * 1000)
    tmrw.setHours(10, 0, 0, 0)
    return toLocalDatetimeString(tmrw)
  })

  // Test send state (kept strictly independent from audience/recipient lists)
  const [testEmail, setTestEmail] = useState(defaultTestEmail || 'hello@studioincubator.com')
  const [isTestSending, setIsTestSending] = useState(false)
  const [showTestModal, setShowTestModal] = useState(false)
  const [testModalError, setTestModalError] = useState<string | null>(null)

  // Modals state
  const [isVariablesModalOpen, setIsVariablesModalOpen] = useState(false)
  const [copiedTag, setCopiedTag] = useState<string | null>(null)
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState(false)
  const [newTemplateName, setNewTemplateName] = useState('')

  // Snippet insertion ref for inserting directly at the cursor
  const insertSnippetRef = useRef<((snippet: string) => void) | null>(null)

  // Sync state if draft switches
  useEffect(() => {
    setTitle(initialTitle)
    setSubject(initialSubject)
    setHtmlContent(initialHtmlContent)
    setAudienceFilter(initialAudienceFilter)
    setCustomEmails(initialCustomEmails || '')
    if (initialSendMode) setSendMode(initialSendMode)
    if (initialSmtpChannel) setSmtpChannel(initialSmtpChannel)
    if (initialScheduledAt) {
      const parsed = new Date(initialScheduledAt)
      if (!isNaN(parsed.getTime())) {
        setScheduledDate(toLocalDatetimeString(parsed))
      }
    }
  }, [
    existingDraftId,
    initialTitle,
    initialSubject,
    initialHtmlContent,
    initialAudienceFilter,
    initialCustomEmails,
    initialSendMode,
    initialScheduledAt,
    initialSmtpChannel,
  ])

  // Parse custom email list
  const parsedCustomRecipientsList = useMemo(() => {
    return parseCustomRecipients(customEmails)
  }, [customEmails])

  const parsedCustomEmails = useMemo(() => {
    return parsedCustomRecipientsList.map((r) => r.email)
  }, [parsedCustomRecipientsList])

  // Extract detected variables (e.g. role, company, city, discount, credits)
  const detectedCustomVariables: DetectedCustomVariable[] = useMemo(() => {
    if (audienceFilter !== 'custom_emails') return []
    return extractDetectedCustomVariables(parsedCustomRecipientsList)
  }, [audienceFilter, parsedCustomRecipientsList])

  // Base broadcast variables including live custom global variables
  const variables: DynamicVariableItem[] = useMemo(() => {
    const base = getVariablesForTrigger('broadcast') as DynamicVariableItem[]
    const existingKeys = new Set(base.map((v) => (v.key || '').toLowerCase()))

    const customGlobals: DynamicVariableItem[] = (customGlobalVariables || [])
      .filter((gv) => !existingKeys.has((gv.key || '').toLowerCase()))
      .map((gv) => ({
        tag: `{{${gv.key}}}`,
        key: gv.key,
        label: `${gv.label || gv.key} (Global)`,
        desc: gv.description || `Custom global variable from /admin/variables. Value: "${gv.value || gv.defaultValue || '—'}"`,
        sample: gv.value || gv.defaultValue || '—',
        category: gv.category || 'studio',
      }))

    return [...base, ...customGlobals]
  }, [customGlobalVariables])

  // Augmented variables including detected custom fields from imported list
  const modalVariables: DynamicVariableItem[] = useMemo(() => {
    if (detectedCustomVariables.length === 0) return variables

    const customItems: DynamicVariableItem[] = detectedCustomVariables.map((v) => ({
      tag: v.tag,
      key: v.key,
      label: `${v.label} (Custom Import)`,
      desc: `Dynamic attribute detected from your uploaded recipient list. Sample: "${v.sampleValue}"`,
      sample: v.sampleValue,
      category: 'custom_imported',
    }))

    return [...customItems, ...variables]
  }, [variables, detectedCustomVariables])

  const modalCategories: DynamicVariableCategory[] = useMemo(() => {
    if (detectedCustomVariables.length === 0) return BROADCAST_VARIABLE_CATEGORIES

    return [
      {
        id: 'custom_imported',
        label: `✨ Imported List (${detectedCustomVariables.length})`,
        color: 'emerald',
        desc: 'Custom dynamic variables detected from your uploaded JSON or CSV recipient list',
      },
      ...BROADCAST_VARIABLE_CATEGORIES,
    ]
  }, [detectedCustomVariables])

  const handleCopyTag = (tag: string) => {
    navigator.clipboard.writeText(tag)
    setCopiedTag(tag)
    onNotify(`Copied ${tag} to clipboard`)
    setTimeout(() => setCopiedTag(null), 2000)
  }

  const handleLoadTemplate = (templateIdStr: string) => {
    if (!templateIdStr) return
    const tpl = availableTemplates.find((t) => t.id === Number(templateIdStr))
    if (tpl) {
      setSubject(tpl.subject)
      setHtmlContent(tpl.htmlContent)
      if (!title) setTitle(tpl.name)
      onNotify(`Loaded layout from "${tpl.name}"`)
    }
  }

  const handleWrapBrandedTemplate = () => {
    const current = htmlContent.trim()
    const wrapped = `
<div style="background: #132855; padding: 18px 24px; border-radius: 12px 12px 0 0; border-bottom: 3px solid #fffc6a;">
  <span style="font-size: 16px; font-weight: 800; color: #ffffff;">Studio Incubator</span>
  <span style="background: rgba(255,252,106,0.2); color: #fffc6a; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 3px 8px; border-radius: 6px; margin-left: 10px;">Announcement</span>
</div>
<div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; font-size: 14.5px; line-height: 1.6; color: #334155;">
  ${current || '<p>Hello {{first_name}},</p><p>Important update regarding Studio Incubator.</p>'}
  <div style="font-size: 12px; color: #7f8699; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
    <strong>Studio Incubator</strong> · UI/UX &amp; AI Design Institute<br/>
    101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005 · Desk: {{studio_phone}}
  </div>
</div>
    `.trim()
    setHtmlContent(wrapped)
    onNotify('Applied Studio Incubator branded shell.')
  }

  const handleTriggerTestSend = async (targetEmailArg?: string) => {
    const destEmail = (typeof targetEmailArg === 'string' ? targetEmailArg : testEmail).trim()
    setTestModalError(null)
    if (!subject.trim() || !htmlContent.trim()) {
      const msg = 'Subject line and HTML email content are required to send a test.'
      setTestModalError(msg)
      onNotify(msg, 'error')
      return false
    }
    if (!destEmail || !destEmail.includes('@')) {
      const msg = 'Please enter a valid custom test email address.'
      setTestModalError(msg)
      onNotify(msg, 'error')
      return false
    }

    const firstCustom = audienceFilter === 'custom_emails' ? parsedCustomRecipientsList[0] : undefined
    const sampleOverrides: Record<string, string> | undefined = firstCustom
      ? {
          ...(firstCustom.variables || {}),
          ...(firstCustom.firstName ? { first_name: firstCustom.firstName } : {}),
          ...(firstCustom.name ? { name: firstCustom.name, full_name: firstCustom.name } : {}),
          email: destEmail,
        }
      : undefined

    setIsTestSending(true)
    try {
      const result = await onSendTest(
        destEmail,
        subject.trim(),
        htmlContent.trim(),
        smtpChannel,
        smtpChannel === 'secondary'
          ? {
              host: secondaryConfig.host,
              port: secondaryConfig.port,
              user: secondaryConfig.user,
              password: secondaryConfig.password,
              fromName: secondaryConfig.fromName,
              fromEmail: secondaryConfig.fromEmail,
              secure: secondaryConfig.secure,
            }
          : undefined,
        sampleOverrides
      )
      const ok = typeof result === 'boolean' ? result : result.success
      if (ok) {
        setShowTestModal(false)
        setTestModalError(null)
      } else if (typeof result === 'object' && result.message) {
        setTestModalError(result.message)
      }
      return ok
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to dispatch test email.'
      setTestModalError(msg)
      onNotify(msg, 'error')
      return false
    } finally {
      setIsTestSending(false)
    }
  }

  const handleSaveAsTemplateSubmit = async () => {
    if (!newTemplateName.trim()) {
      onNotify('Please enter a template name.', 'error')
      return
    }
    await onSaveTemplate(newTemplateName.trim(), subject.trim(), htmlContent.trim())
    setShowSaveTemplateModal(false)
    setNewTemplateName('')
  }

  const targetCount =
    audienceFilter === 'custom_emails'
      ? parsedCustomEmails.length
      : audienceCounts[audienceFilter] || 0

  return (
    <div className="rounded-2xl border border-[var(--line-2)] bg-white p-5 sm:p-6 shadow-md space-y-5 animate-in fade-in duration-200">
      {/* 1. Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--line-2)] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[var(--ink)] text-[var(--yellow)] flex items-center justify-center font-bold text-xs shadow-2xs shrink-0">
            <Send className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
              <span>{existingDraftId ? 'Edit Broadcast Announcement' : 'Compose Candidate Broadcast'}</span>
              {existingDraftId ? (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-semibold">
                  Broadcast #{existingDraftId}
                </span>
              ) : (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-100 text-blue-900 border border-blue-200 font-semibold">
                  New Announcement
                </span>
              )}
            </h3>
            <p className="text-[11px] text-[var(--dim)] font-mono">
              Official cohort announcement dispatcher · Dispatched via SMTP
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {existingDraftId && onDeleteDraft && (
            <button
              type="button"
              onClick={() => onDeleteDraft(existingDraftId)}
              className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-700 transition-colors cursor-pointer shadow-3xs flex items-center gap-1.5"
              title="Delete this broadcast draft or scheduled announcement"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-600" />
              <span>Delete</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer shadow-2xs"
          >
            Close Composer
          </button>
        </div>
      </div>

      {/* 2-Column Studio Grid: Left Details Sidebar + Right Editor Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ======================================================== */}
        {/* LEFT COLUMN: Top Details, Audience & Schedule Sidebar     */}
        {/* ======================================================== */}
        <div className="lg:col-span-4 space-y-4">
          {/* Card 1: Broadcast Campaign Details */}
          <div className="p-4 rounded-xl bg-slate-50/80 border border-[var(--line-2)] space-y-3.5 shadow-2xs">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--line-2)]">
              <span className="text-2xs font-mono font-bold uppercase tracking-wider text-[var(--fg-3)]">
                Campaign Settings
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white text-[var(--dim)] border border-[var(--line-2)]">
                General
              </span>
            </div>

            {/* Load Saved Template */}
            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                Load Saved Template
              </label>
              <CustomSelect
                value=""
                placeholder="Select saved template..."
                onChange={(val) => {
                  if (val) handleLoadTemplate(String(val))
                }}
                options={availableTemplates.map((t) => ({
                  value: String(t.id),
                  label: t.name,
                }))}
                sizeVariant="sm"
              />
              <span className="text-[10px] text-[var(--dim)] mt-0.5 block">
                Selecting a template loads its design layout into this blast.
              </span>
            </div>

            {/* Campaign / Broadcast Title */}
            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                Campaign Title (Internal Reference) *
              </label>
              <input
                type="text"
                placeholder="e.g. Cohort 1 Orientation Update"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs font-medium bg-white border border-[var(--line-2)] rounded-xl px-3 py-2 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
              />
            </div>

            {/* Audience Segment Filter */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                  Audience Segment Filter
                </label>
                <span className="text-2xs font-mono text-[var(--dim)] font-semibold">
                  {targetCount} targeted
                </span>
              </div>
              <CustomSelect
                value={audienceFilter}
                onChange={(val) => setAudienceFilter(val as string)}
                options={[
                  { value: 'all', label: `All Active Candidates (${audienceCounts.all || 0} students)` },
                  { value: 'cohort_1', label: `Cohort 1 (${audienceCounts.cohort_1 || 0} students)` },
                  { value: 'pending_verification', label: `Pending Verification (${audienceCounts.pending_verification || 0} students)` },
                  { value: 'submitted', label: `Assessment Submitted (${audienceCounts.submitted || 0} students)` },
                  { value: 'selected', label: `Selected / Offer Open (${audienceCounts.selected || 0} students)` },
                  { value: 'enrolled', label: `Enrolled / Confirmed (${audienceCounts.enrolled || 0} students)` },
                  { value: 'on_hold', label: `On Hold (${audienceCounts.on_hold || 0} students)` },
                  { value: 'custom_emails', label: `Custom Email List (${parsedCustomEmails.length} recipient${parsedCustomEmails.length !== 1 ? 's' : ''})` },
                ]}
                sizeVariant="sm"
              />
            </div>

            {/* Custom Email Input (when custom_emails selected) */}
            {audienceFilter === 'custom_emails' && (
              <BroadcastCustomRecipientsBox
                customEmails={customEmails}
                onCustomEmailsChange={setCustomEmails}
                parsedCustomEmailsCount={parsedCustomEmails.length}
                detectedCustomVariables={detectedCustomVariables}
                onInsertTag={(tag, sampleVal) => {
                  if (insertSnippetRef.current) {
                    insertSnippetRef.current(tag)
                  } else {
                    setHtmlContent((prev) => `${prev} ${tag}`)
                  }
                  navigator.clipboard.writeText(tag)
                  onNotify(`Inserted & copied ${tag} (Sample: "${sampleVal}")`)
                }}
                onNotify={onNotify}
              />
            )}
          </div>

          {/* Card 2: Dispatch Schedule & Timing */}
          <div className="p-4 rounded-xl bg-slate-50/80 border border-[var(--line-2)] space-y-3 shadow-2xs">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--line-2)]">
              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                  Schedule &amp; Timing
                </label>
              </div>

              {/* Mode Switcher Tabs */}
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70 border border-slate-300/60 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setSendMode('now')}
                  className={`px-2.5 py-1 rounded-md text-2xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                    sendMode === 'now'
                      ? 'bg-white text-[var(--ink)] shadow-2xs font-bold'
                      : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Zap className="w-3 h-3 text-amber-500" />
                  <span>Now</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSendMode('schedule')}
                  className={`px-2.5 py-1 rounded-md text-2xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                    sendMode === 'schedule'
                      ? 'bg-white text-[var(--ink)] shadow-2xs font-bold'
                      : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Clock className="w-3 h-3 text-blue-600" />
                  <span>Later</span>
                </button>
              </div>
            </div>

            {sendMode === 'now' ? (
              <div className="p-2.5 rounded-lg bg-white border border-[var(--line-2)] text-xs text-[var(--ink)] flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="text-[11px] leading-tight">
                  Instant Event: Dispatches directly to all <strong>{targetCount}</strong> matching candidate(s) via SMTP.
                </span>
              </div>
            ) : (
              <div className="space-y-1.5">
                <span className="text-[11px] text-[var(--dim)] block">
                  Select dispatch date &amp; time (automated cron):
                </span>
                <input
                  type="datetime-local"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full text-xs font-mono font-medium bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] focus:border-[var(--yellow)] outline-none cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Card 3: Modular Channel & Real-Time Test Send */}
          <BroadcastChannelSection
            channel={smtpChannel}
            onChannelChange={setSmtpChannel}
            secondaryConfig={secondaryConfig}
            onSecondaryConfigChange={setSecondaryConfig}
            testEmail={testEmail}
            onTestEmailChange={setTestEmail}
            onSendTest={() => void handleTriggerTestSend()}
            isTestSending={isTestSending}
            canSendTest={Boolean(subject.trim() && htmlContent.trim())}
            onNotify={onNotify}
          />
        </div>

        {/* ======================================================== */}
        {/* RIGHT COLUMN: Subject Line & Visual Editor Canvas         */}
        {/* ======================================================== */}
        <div className="lg:col-span-8 space-y-4">
          {/* Email Subject Line with Dynamic Variables Button */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                Email Subject Line *
              </label>
              <DynamicVariablesButton
                onClick={() => setIsVariablesModalOpen(true)}
                count={modalVariables.length}
                label={
                  detectedCustomVariables.length > 0
                    ? `Dynamic Variables (${detectedCustomVariables.length} custom)`
                    : 'Dynamic Variables'
                }
              />
            </div>
            <input
              type="text"
              placeholder="e.g. Important notice regarding Studio Incubator Cohort 1"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full text-xs font-semibold bg-white border border-[var(--line-2)] rounded-xl px-3.5 py-2.5 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs placeholder:font-normal"
            />
          </div>

          {/* Unified Email Editor with Image Detector & Live Preview */}
          <EmailEditorWithPreview
            htmlContent={htmlContent}
            onChangeHtml={setHtmlContent}
            subject={subject}
            triggerKey="broadcast"
            allowedVariables={detectedCustomVariables.map((v) => v.key)}
            sampleOverrides={parsedCustomRecipientsList[0]?.variables || {}}
            customInsertTags={detectedCustomVariables}
            folderSlug="email-assets"
            recipientEmail={testEmail || 'candidate@example.com'}
            recipientName={parsedCustomRecipientsList[0]?.name || 'Sample Candidate'}
            onNotify={(type, msg) => onNotify(msg, type === 'error' ? 'error' : 'success')}
            onRegisterInsertSnippet={(fn) => {
              insertSnippetRef.current = fn
            }}
            topRightActions={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleWrapBrandedTemplate}
                  className="text-xs text-[var(--fg-2)] hover:text-[var(--ink)] font-medium flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-100 cursor-pointer shadow-3xs"
                  title="Wrap content with official Studio Incubator branded shell"
                >
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span className="hidden sm:inline">Apply Branded Shell</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSaveTemplateModal(true)}
                  className="text-xs text-indigo-700 hover:text-indigo-900 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>Save as Template</span>
                </button>
              </div>
            }
          />

          {/* Footer Submit Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[var(--line-2)]">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--fg-2)] font-medium">Target Audience:</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-[var(--line-2)] text-xs font-mono font-bold text-[var(--ink)]">
                <Users className="w-3.5 h-3.5 text-blue-600" />
                <span>{targetCount} candidate{targetCount !== 1 ? 's' : ''}</span>
              </span>
            </div>

            <div className="flex items-center flex-wrap justify-end gap-2.5 self-end sm:self-auto">
              {existingDraftId && onDeleteDraft && (
                <button
                  type="button"
                  onClick={() => onDeleteDraft(existingDraftId)}
                  className="px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer shadow-3xs flex items-center gap-1.5"
                  title="Delete this broadcast"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-600" />
                  <span>Delete</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => {
                  setTestModalError(null)
                  setShowTestModal(true)
                }}
                disabled={isTestSending || !subject.trim() || !htmlContent.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[var(--line-2)] hover:bg-slate-50 text-[var(--ink)] text-xs font-semibold transition-all cursor-pointer shadow-2xs disabled:opacity-50"
                title="Send a live test broadcast copy to a custom email address via SMTP"
              >
                <Mail className="w-3.5 h-3.5 text-blue-600" />
                <span>Send Test Email</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onSaveDraft({
                    title,
                    subject,
                    htmlContent,
                    audienceFilter,
                    customEmails: audienceFilter === 'custom_emails' ? customEmails : null,
                    smtpChannel,
                  })
                }
                disabled={isDraftPending || isPending || (!title.trim() && !subject.trim())}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[var(--line-2)] hover:bg-slate-50 text-[var(--ink)] text-xs font-semibold transition-all cursor-pointer shadow-2xs disabled:opacity-50"
                title="Save this broadcast in draft"
              >
                {isDraftPending ? (
                  <div className="w-3.5 h-3.5 border-2 border-[var(--ink)]/30 border-t-[var(--ink)] rounded-full animate-spin" />
                ) : (
                  <Bookmark className="w-3.5 h-3.5 text-amber-600" />
                )}
                <span>{isDraftPending ? 'Saving...' : 'Save in Draft'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  let isoScheduledAt: string | null = null
                  if (sendMode === 'schedule' && scheduledDate) {
                    const localDate = new Date(scheduledDate)
                    if (!isNaN(localDate.getTime())) {
                      isoScheduledAt = localDate.toISOString()
                    }
                  }

                  onDispatch({
                    title,
                    subject,
                    htmlContent,
                    audienceFilter,
                    customEmails: audienceFilter === 'custom_emails' ? customEmails : null,
                    sendNow: sendMode === 'now',
                    scheduledAt: isoScheduledAt,
                    smtpChannel,
                    recipientCount: targetCount,
                  })
                }}
                disabled={
                  isPending ||
                  isDraftPending ||
                  (audienceFilter === 'custom_emails' && parsedCustomEmails.length === 0)
                }
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[var(--yellow)] hover:bg-[#fff745] text-[var(--ink)] font-bold text-xs transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
              >
                {isPending ? (
                  <div className="w-3.5 h-3.5 border-2 border-[var(--ink)]/30 border-t-[var(--ink)] rounded-full animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>
                  {isPending
                    ? 'Processing...'
                    : sendMode === 'now'
                    ? `Dispatch Blast to ${targetCount} ${audienceFilter === 'custom_emails' ? 'Recipient(s)' : 'Candidates'}`
                    : 'Confirm Scheduled Blast'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Variables Modal */}
      <DynamicVariablesModal
        isOpen={isVariablesModalOpen}
        onClose={() => setIsVariablesModalOpen(false)}
        title="Broadcast Dynamic Variables"
        subtitle="Click any variable to insert directly into your broadcast template at the current cursor position."
        variables={modalVariables}
        categories={modalCategories}
        copiedTag={copiedTag}
        onCopyTag={handleCopyTag}
        onInsertTag={(tag) => {
          if (insertSnippetRef.current) {
            insertSnippetRef.current(tag)
          } else {
            setHtmlContent((prev) => `${prev} ${tag}`)
          }
          onNotify(`Inserted ${tag}`)
        }}
      />

      {/* Save Template Modal */}
      <SaveTemplateModal
        isOpen={showSaveTemplateModal}
        templateName={newTemplateName}
        onTemplateNameChange={setNewTemplateName}
        onClose={() => setShowSaveTemplateModal(false)}
        onSave={handleSaveAsTemplateSubmit}
      />

      {/* Send Test Email Modal */}
      {showTestModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[var(--line-2)] shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--ink)] flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-600" />
                <span>Send Test Broadcast Email</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowTestModal(false)}
                className="text-[var(--dim)] hover:text-[var(--ink)] text-sm cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[var(--fg-2)] leading-relaxed">
              Sends a real test copy via{' '}
              <strong className="text-[var(--ink)]">
                {smtpChannel === 'secondary' ? 'Secondary SMTP Relay' : 'Primary System SMTP'}
              </strong>{' '}
              strictly to the custom test email entered below (independent of your Target Audience / Recipient Email Addresses list).
            </p>

            <div>
              <label className="block text-2xs font-mono uppercase text-[var(--fg-3)] mb-1 font-semibold">
                Custom Test Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => {
                    setTestEmail(e.target.value)
                    if (testModalError) setTestModalError(null)
                  }}
                  placeholder="Enter any custom email (e.g. you@example.com)"
                  className="w-full text-xs font-mono bg-white border border-[var(--line-2)] rounded-xl pl-3.5 pr-8 py-2.5 text-[var(--ink)] placeholder:text-[var(--dim)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
                />
                {testEmail && (
                  <button
                    type="button"
                    onClick={() => {
                      setTestEmail('')
                      setTestModalError(null)
                    }}
                    title="Clear email"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-[var(--dim)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {testModalError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{testModalError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowTestModal(false)}
                className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-medium text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleTriggerTestSend(testEmail)}
                disabled={isTestSending || !testEmail.trim() || !subject.trim() || !htmlContent.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--yellow)] hover:bg-[#fff745] text-[var(--ink)] text-xs font-bold cursor-pointer disabled:opacity-50 shadow-2xs"
              >
                {isTestSending ? (
                  <div className="w-3.5 h-3.5 border-2 border-[var(--ink)]/30 border-t-[var(--ink)] rounded-full animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>{isTestSending ? 'Sending...' : 'Send Test Now'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
