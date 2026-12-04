'use client'

import React, { useState, useEffect } from 'react'
import {
  Sparkles,
  RotateCcw,
  Bot,
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Layers,
} from 'lucide-react'
import {
  type SelfCheckOutcomeConfig,
  DEFAULT_SELF_CHECK_OUTCOMES,
} from '../types'
import {
  updateSelfCheckOutcomesAction,
} from '@/app/(admin)/_actions/assessmentBankActions'
import { AdminBottomSaveBar } from '@/app/(admin)/admin/_components/AdminBottomSaveBar'

interface SelfCheckRulesTabProps {
  initialOutcomes: SelfCheckOutcomeConfig[] | null
}

export default function SelfCheckRulesTab({ initialOutcomes }: SelfCheckRulesTabProps) {
  const [outcomes, setOutcomes] = useState<SelfCheckOutcomeConfig[]>(() => {
    if (initialOutcomes && initialOutcomes.length === DEFAULT_SELF_CHECK_OUTCOMES.length) {
      return initialOutcomes
    }
    return DEFAULT_SELF_CHECK_OUTCOMES
  })

  const [savedOutcomes, setSavedOutcomes] = useState<SelfCheckOutcomeConfig[]>(() => {
    if (initialOutcomes && initialOutcomes.length === DEFAULT_SELF_CHECK_OUTCOMES.length) {
      return initialOutcomes
    }
    return DEFAULT_SELF_CHECK_OUTCOMES
  })

  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const isDirty = JSON.stringify(outcomes) !== JSON.stringify(savedOutcomes)

  const handleFieldChange = (id: string, field: keyof SelfCheckOutcomeConfig, value: string) => {
    setOutcomes((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    )
    setSaveSuccess(false)
  }

  const handleResetToDefaults = () => {
    if (confirm('Reset all 5 Self-Check feedback outcomes back to default studio presets?')) {
      setOutcomes(DEFAULT_SELF_CHECK_OUTCOMES)
      setSaveSuccess(false)
    }
  }

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setIsSaving(true)
    setErrorMsg(null)
    setSaveSuccess(false)

    try {
      const res = await updateSelfCheckOutcomesAction(outcomes)
      if (res.success) {
        setSavedOutcomes(outcomes)
        setSaveSuccess(true)
        setTimeout(() => setSaveSuccess(false), 3500)
      } else {
        setErrorMsg(res.error || 'Failed to save self-check feedback rules')
      }
    } catch {
      setErrorMsg('An unexpected network error occurred while saving.')
    } finally {
      setIsSaving(false)
    }
  }

  // Keyboard shortcut Ctrl+S / Cmd+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        if (isDirty && !isSaving) {
          handleSave()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isDirty, isSaving, outcomes])

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6 pb-20">
      {/* Overview Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-ink" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
              Self-Check Diagnostic Rules
            </span>
          </div>
          <p className="text-xs text-fg-2 max-w-2xl">
            Configure the 5 personalized feedback outcome cards shown to prospective learners after taking the 6-question quiz on <code className="px-1.5 py-0.5 rounded bg-canvas-subtle text-ink font-mono text-3xs">/self-check</code>.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
          <button
            type="button"
            onClick={handleResetToDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-canvas-subtle text-fg-2 hover:text-ink text-xs font-semibold hover:bg-slate-200 transition-all cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Outcome Defaults</span>
          </button>
        </div>
      </div>

      {/* Outcome Cards List */}
      <div className="flex flex-col gap-6">
        {outcomes.map((outcome, idx) => (
          <div
            key={outcome.id}
            className="flex flex-col gap-4 p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs transition-all hover:border-slate-300"
          >
            {/* Header: Number, Badge, Trigger Criteria */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--line-2)]">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-ink text-white font-mono text-2xs flex items-center justify-center font-bold">
                  {idx + 1}
                </span>
                <span className="text-xs font-mono font-bold text-ink uppercase tracking-wide">
                  Outcome: {outcome.id}
                </span>
                <span className="text-3xs font-mono uppercase tracking-wider px-2 py-0.5 rounded-md bg-canvas-subtle border border-[var(--line-2)] text-fg-2">
                  {outcome.badge}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-2xs text-fg-3 font-mono">
                <Layers className="w-3.5 h-3.5 text-fg-3" />
                <span>Route: <strong className="text-ink">{outcome.route}</strong></span>
              </div>
            </div>

            {/* Condition Explainer Notice */}
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-canvas-subtle border border-[var(--line-2)] text-2xs text-fg-3">
              <HelpCircle className="w-3.5 h-3.5 text-fg-3 shrink-0 mt-0.5" />
              <span><strong>Trigger Logic:</strong> {outcome.conditionSummary}</span>
            </div>

            {/* Title & Badge Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink">
                  Result Card Heading <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={outcome.title}
                  onChange={(e) => handleFieldChange(outcome.id, 'title', e.target.value)}
                  placeholder="Card title..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[var(--line-2)] bg-canvas-subtle text-ink placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink">Badge Label</label>
                <input
                  type="text"
                  value={outcome.badge}
                  onChange={(e) => handleFieldChange(outcome.id, 'badge', e.target.value)}
                  placeholder="e.g. Schedule Conflict"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[var(--line-2)] bg-canvas-subtle text-ink placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none"
                />
              </div>
            </div>

            {/* Description Textarea */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-ink">
                Result Card Explanation / Recommendation <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                value={outcome.description}
                onChange={(e) => handleFieldChange(outcome.id, 'description', e.target.value)}
                placeholder="Recommendation message presented to the candidate..."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[var(--line-2)] bg-canvas-subtle text-ink placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none resize-y"
                required
              />
            </div>

            {/* CTA Buttons Configuration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 border-t border-[var(--line-2)]">
              {/* Primary Button */}
              <div className="flex flex-col gap-1.5">
                <span className="text-2xs font-mono uppercase tracking-wider text-fg-3 flex items-center gap-1">
                  <LinkIcon className="w-3 h-3" /> Primary CTA Button
                </span>
                <input
                  type="text"
                  value={outcome.primaryButtonLabel || ''}
                  onChange={(e) => handleFieldChange(outcome.id, 'primaryButtonLabel', e.target.value)}
                  placeholder="Button Label"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-canvas-subtle text-ink focus:border-yellow focus:outline-none"
                />
                <input
                  type="text"
                  value={outcome.primaryButtonUrl || ''}
                  onChange={(e) => handleFieldChange(outcome.id, 'primaryButtonUrl', e.target.value)}
                  placeholder="Link URL (e.g. /create-account)"
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-[var(--line-2)] bg-canvas-subtle text-fg-2 focus:border-yellow focus:outline-none"
                />
              </div>

              {/* Secondary Button */}
              <div className="flex flex-col gap-1.5">
                <span className="text-2xs font-mono uppercase tracking-wider text-fg-3 flex items-center gap-1">
                  <LinkIcon className="w-3 h-3" /> Secondary CTA Button
                </span>
                <input
                  type="text"
                  value={outcome.secondaryButtonLabel || ''}
                  onChange={(e) => handleFieldChange(outcome.id, 'secondaryButtonLabel', e.target.value)}
                  placeholder="Button Label"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-canvas-subtle text-ink focus:border-yellow focus:outline-none"
                />
                <input
                  type="text"
                  value={outcome.secondaryButtonUrl || ''}
                  onChange={(e) => handleFieldChange(outcome.id, 'secondaryButtonUrl', e.target.value)}
                  placeholder="Link URL (e.g. /book-a-session)"
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-[var(--line-2)] bg-canvas-subtle text-fg-2 focus:border-yellow focus:outline-none"
                />
              </div>

              {/* Extra Button (UI/UX) */}
              {outcome.id === 'uiux' && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-2xs font-mono uppercase tracking-wider text-fg-3 flex items-center gap-1">
                    <LinkIcon className="w-3 h-3" /> Track Info Button
                  </span>
                  <input
                    type="text"
                    value={outcome.extraButtonLabel || ''}
                    onChange={(e) => handleFieldChange(outcome.id, 'extraButtonLabel', e.target.value)}
                    placeholder="Extra Button Label"
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-canvas-subtle text-ink focus:border-yellow focus:outline-none"
                  />
                  <input
                    type="text"
                    value={outcome.extraButtonUrl || ''}
                    onChange={(e) => handleFieldChange(outcome.id, 'extraButtonUrl', e.target.value)}
                    placeholder="Link URL (e.g. /uiux-training-pune)"
                    className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-[var(--line-2)] bg-canvas-subtle text-fg-2 focus:border-yellow focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* SIA AI Assistant Pre-fill Prompt */}
            <div className="flex flex-col gap-1.5 pt-2 border-t border-[var(--line-2)]">
              <label className="text-2xs font-mono uppercase tracking-wider text-fg-3 flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 text-fg-3" />
                <span>SIA AI Assistant Pre-Filled Chat Prompt (on &ldquo;Discuss with SIA&rdquo; click)</span>
              </label>
              <textarea
                rows={2}
                value={outcome.siaPromptTemplate || ''}
                onChange={(e) => handleFieldChange(outcome.id, 'siaPromptTemplate', e.target.value)}
                placeholder="Initial message pre-filled in the SIA chat drawer..."
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[var(--line-2)] bg-canvas-subtle text-ink placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none resize-y"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Error or Success Notice */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {saveSuccess && (
        <div className="p-3.5 rounded-xl bg-green-50 border border-green-200 text-green-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Self-Check feedback outcome rules saved successfully! Live site updated.</span>
        </div>
      )}

      {/* Sticky Bottom Save Bar */}
      <AdminBottomSaveBar
        hasChanges={isDirty}
        isSaving={isSaving}
        onReset={() => {
          setOutcomes(savedOutcomes)
          setSaveSuccess(false)
        }}
        onSave={() => handleSave()}
      />
    </form>
  )
}
