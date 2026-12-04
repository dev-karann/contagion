'use client'

import React, { useState } from 'react'
import {
  Sparkles,
  X,
  Zap,
  Clock,
  Plus,
  SlidersHorizontal,
} from 'lucide-react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { EmailEditorWithPreview } from './EmailEditorWithPreview'
import { EmailTemplateItem } from '@/app/(admin)/admin/_actions/emailActions'
import {
  createCustomTriggerAction,
  JourneyTriggerItem,
  TriggerConditionRule,
} from '@/app/(admin)/admin/_actions/triggerActions'
import { validateEmailVariables } from '@/lib/emailVariables'
import {
  ConditionRulesEditor,
  AVAILABLE_VARIABLES,
} from './JourneyTriggersManager'
import { CronScheduleEditor } from './CronScheduleEditor'

interface CreateCustomTriggerModalProps {
  isOpen: boolean
  onClose: () => void
  onCreated: (trigger: JourneyTriggerItem) => void
  availableTemplates: EmailTemplateItem[]
  defaultRecipientEmail?: string
  onNotify: (type: 'success' | 'error', message: string) => void
}

export function CreateCustomTriggerModal({
  isOpen,
  onClose,
  onCreated,
  availableTemplates,
  defaultRecipientEmail,
  onNotify,
}: CreateCustomTriggerModalProps) {
  const [name, setName] = useState('')
  const [triggerKey, setTriggerKey] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<'instant' | 'scheduled'>('instant')
  const [templateId, setTemplateId] = useState<number | null>(null)
  const [subject, setSubject] = useState('')
  const [htmlContent, setHtmlContent] = useState('')
  const [sendCandidate, setSendCandidate] = useState(true)
  const [sendAdmin, setSendAdmin] = useState(false)
  const [adminEmail, setAdminEmail] = useState(defaultRecipientEmail || 'hello@studioincubator.com')
  const [delayHours, setDelayHours] = useState(24)
  const [cronExpression, setCronExpression] = useState('0 10 * * *')
  const [rules, setRules] = useState<TriggerConditionRule[]>([
    { field: 'document_viewed', operator: 'equals', value: 'true' },
  ])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  if (!isOpen) return null

  const handleCopyTag = (tag: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(tag)
      onNotify('success', `Copied ${tag} to clipboard`)
    }
  }

  const handleSubmit = async () => {
    setValidationError(null)
    if (!name.trim()) {
      onNotify('error', 'Please enter a trigger name')
      return
    }
    if (!subject.trim()) {
      onNotify('error', 'Please enter an email subject line')
      return
    }
    if (!htmlContent.trim()) {
      onNotify('error', 'Please provide email HTML content')
      return
    }

    // Validate variables
    const val = validateEmailVariables(
      { subject, htmlContent },
      triggerKey || 'custom_trigger'
    )
    if (!val.isValid && val.unrecognizedTags.length > 0) {
      const tagList = val.unrecognizedTags.join(', ')
      setValidationError(`Unrecognized variable(s): ${tagList}. Please check spelling or use the Insert palette.`)
      onNotify('error', `Variable issues detected: ${tagList}`)
      return
    }

    setIsSubmitting(true)
    try {
      const res = await createCustomTriggerAction({
        name: name.trim(),
        triggerKey: triggerKey.trim() || undefined,
        category,
        description: description.trim() || undefined,
        subject: subject.trim(),
        htmlContent,
        templateId,
        sendToCandidate: sendCandidate,
        sendToAdmin: sendAdmin,
        adminRecipients: adminEmail.trim(),
        delayHours: category === 'scheduled' ? delayHours : undefined,
        cronExpression: category === 'scheduled' ? cronExpression : undefined,
        conditionRules: rules,
      })

      if (res.success && res.trigger) {
        onNotify('success', res.message || 'Custom trigger created!')
        onCreated(res.trigger)
        onClose()
      } else {
        onNotify('error', res.error || 'Failed to create trigger')
      }
    } catch {
      onNotify('error', 'An error occurred while creating custom trigger')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-hidden animate-in fade-in duration-150">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl border border-[var(--line-2)] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Fixed Header */}
        <div className="px-6 py-4.5 border-b border-[var(--line-2)] bg-slate-50/90 shrink-0 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs">
              <Sparkles className="w-4.5 h-4.5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[var(--ink)]">
                Create Custom Journey Trigger
              </h3>
              <p className="text-xs text-[var(--fg-2)]">
                Define candidate condition rules (assessment score, document download/view, cohort) and automated messaging.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--dim)] hover:text-[var(--ink)] hover:bg-slate-200/60 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* General Info: Name & Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-2xs font-mono uppercase text-[var(--fg-3)] mb-1 font-medium">
                Trigger Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (!triggerKey || triggerKey.startsWith('custom_')) {
                    setTriggerKey(
                      'custom_' +
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]/g, '_')
                          .slice(0, 24)
                    )
                  }
                }}
                placeholder="e.g. Programme Guide Download Follow-Up"
                className="w-full text-xs font-semibold bg-white border border-[var(--line-2)] rounded-xl px-3 py-2 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
              />
            </div>

            <div>
              <label className="block text-2xs font-mono uppercase text-[var(--fg-3)] mb-1 font-medium">
                Trigger Identifier Slug
              </label>
              <input
                type="text"
                value={triggerKey}
                onChange={(e) => setTriggerKey(e.target.value)}
                placeholder="custom_guide_download"
                className="w-full text-xs font-mono font-medium bg-white border border-[var(--line-2)] rounded-xl px-3 py-2 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
              />
            </div>
          </div>

          {/* Evaluation Mode & Template Presets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-2xs font-mono uppercase text-[var(--fg-3)] mb-1 font-medium">
                Evaluation Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCategory('instant')}
                  className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                    category === 'instant'
                      ? 'border-[var(--ink)] bg-slate-50 text-[var(--ink)] shadow-2xs'
                      : 'border-[var(--line-2)] text-[var(--fg-2)] hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    Instant Event
                  </div>
                  <span className="text-[10.5px] font-normal text-[var(--dim)] block mt-0.5">
                    Fires when candidate views or acts
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setCategory('scheduled')}
                  className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                    category === 'scheduled'
                      ? 'border-[var(--ink)] bg-slate-50 text-[var(--ink)] shadow-2xs'
                      : 'border-[var(--line-2)] text-[var(--fg-2)] hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-500" />
                    Periodic Scan
                  </div>
                  <span className="text-[10.5px] font-normal text-[var(--dim)] block mt-0.5">
                    Evaluated on daily cron scan
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-2xs font-mono uppercase text-[var(--fg-3)] mb-1 font-medium">
                Load Template / Preset
              </label>
              <CustomSelect
                value={templateId ?? ''}
                onChange={(val) => {
                  const numVal = val ? Number(val) : null
                  setTemplateId(numVal)
                  const selectedTpl = availableTemplates.find((x) => x.id === numVal)
                  if (selectedTpl) {
                    setSubject(selectedTpl.subject)
                    setHtmlContent(selectedTpl.htmlContent)
                  }
                }}
                options={[
                  { value: '', label: 'Select template to load...' },
                  ...availableTemplates.map((tpl) => ({
                    value: tpl.id,
                    label: `${tpl.name} (${tpl.slug})`,
                  })),
                ]}
              />
              <span className="text-[10.5px] text-[var(--dim)] mt-1 block">
                Optionally load starter layout from your central library.
              </span>
            </div>
          </div>

          {/* Scheduled Cron Configuration when Periodic Scan is selected */}
          {category === 'scheduled' && (
            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-[var(--line-2)]">
              <CronScheduleEditor
                delayHours={delayHours}
                cronExpression={cronExpression}
                onDelayHoursChange={setDelayHours}
                onCronChange={setCronExpression}
                showDelay={true}
              />
            </div>
          )}

          {/* Condition Rules Editor */}
          <div className="p-4 rounded-xl bg-slate-50/80 border border-[var(--line-2)]">
            <ConditionRulesEditor
              rules={rules}
              onChange={setRules}
            />
          </div>

          {/* Subject Line */}
          <div>
            <label className="block text-2xs font-mono uppercase text-[var(--fg-3)] mb-1 font-medium">
              Email Subject Line *
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Following up on your AI Programme Guide download, {{first_name}}"
              className="w-full text-xs font-medium bg-white border border-[var(--line-2)] rounded-xl px-3.5 py-2.5 text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
            />
          </div>

          {/* Dynamic Tags Palette */}
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-2xs font-mono uppercase text-[var(--fg-3)] mr-1 font-medium">Insert:</span>
            {AVAILABLE_VARIABLES.slice(0, 7).map((v) => (
              <button
                key={v.tag}
                type="button"
                onClick={() => handleCopyTag(v.tag)}
                className="px-2 py-0.5 rounded text-2xs font-mono font-medium bg-slate-100 hover:bg-slate-200 text-[var(--ink)] cursor-pointer transition-colors"
                title={`Click to copy ${v.tag}`}
              >
                {v.tag}
              </button>
            ))}
          </div>

          {/* HTML Body Editor & Live Preview */}
          <EmailEditorWithPreview
            htmlContent={htmlContent}
            onChangeHtml={setHtmlContent}
            subject={subject}
            triggerKey={triggerKey || 'custom_trigger'}
            folderSlug="email-assets"
            textareaRows={8}
            previewHeight="360px"
            onNotify={(type, msg) =>
              onNotify(type === 'error' ? 'error' : 'success', msg)
            }
          />

          {/* Validation Error Banner */}
          {validationError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 leading-relaxed font-sans">
              ⚠️ {validationError}
            </div>
          )}

          {/* Recipient Checkboxes */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-[var(--line-2)] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[var(--ink)]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={sendCandidate}
                onChange={(e) => setSendCandidate(e.target.checked)}
                className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-[var(--yellow)]"
              />
              <span>Send to Candidate ({`{{email}}`})</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={sendAdmin}
                onChange={(e) => setSendAdmin(e.target.checked)}
                className="rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-[var(--yellow)]"
              />
              <span>Alert Admissions Desk</span>
            </label>
            {sendAdmin && (
              <div className="w-full sm:w-auto flex items-center gap-2 pt-1 sm:pt-0">
                <span className="text-2xs text-[var(--dim)] font-mono font-medium">Admin Email:</span>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="hello@studioincubator.com"
                  className="text-xs bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1 text-[var(--ink)] font-mono font-medium min-w-[220px]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Fixed Footer */}
        <div className="px-6 py-3.5 border-t border-[var(--line-2)] bg-[var(--canvas-subtle)] shrink-0 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-medium text-[var(--fg-2)] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="btn btn-sm !bg-[var(--ink)] !text-white flex items-center gap-2 text-xs font-semibold px-5 cursor-pointer shadow-xs disabled:opacity-50"
          >
            {isSubmitting ? 'Creating Trigger...' : 'Create Custom Trigger'}
          </button>
        </div>
      </div>
    </div>
  )
}
