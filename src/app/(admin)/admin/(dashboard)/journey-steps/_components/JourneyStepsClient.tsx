'use client'

import React, { useState, useTransition, useMemo } from 'react'
import {
  Sparkles,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Eye,
  Layers,
  ChevronRight,
  ExternalLink,
  Info,
} from 'lucide-react'
import { CampusSettingsData, updateCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import {
  DEFAULT_JOURNEY_STEPS_CONFIG,
  JourneyStepCopyItem,
  interpolateStepCopy,
} from '@/lib/constants/defaultJourneySteps'
import PixelArrow from '@/components/ui/PixelArrow'
import Label from '@/components/ui/Label'
import Chip from '@/components/ui/Chip'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'
import { AdminBottomSaveBar } from '@/app/(admin)/admin/_components/AdminBottomSaveBar'

interface JourneyStepsClientProps {
  initialSettings: CampusSettingsData | null
}

const STEP_KEYS = [
  'initial',
  'cards_in_progress',
  'cards_completed',
  'assessment_in_progress',
  'conversation_pending',
  'conversation_scheduled',
  'offer_initial',
  'offer_return',
  'enrolled',
] as const

const VARIABLE_PILLS: Array<{ tag: string; label: string; example: string }> = [
  { tag: '{{name}}', label: 'First Name', example: 'Aarav' },
  { tag: '{{readCount}}', label: 'Cards Read', example: '3' },
  { tag: '{{totalCards}}', label: 'Total Cards', example: '5' },
  { tag: '{{remainingCards}}', label: 'Cards Remaining', example: '2' },
  { tag: '{{remainingWord}}', label: 'Remaining in Words', example: 'two' },
  { tag: '{{step}}', label: 'Assessment Step', example: '8' },
  { tag: '{{cohortName}}', label: 'Cohort Name', example: 'Cohort 1' },
  { tag: '{{cohortDates}}', label: 'Cohort Dates', example: '4 Jan – 2 Apr 2027' },
  { tag: '{{cohortStartDate}}', label: 'Cohort Start Date', example: '4 January 2027' },
  { tag: '{{deadlineDate}}', label: 'Application Deadline', example: '20 Dec 2026' },
  { tag: '{{credits}}', label: 'Credits Earned', example: '₹2,000' },
  { tag: '{{scholarship}}', label: 'Merit Scholarship', example: '₹20,000' },
  { tag: '{{scholarshipAmount}}', label: 'Scholarship Amount', example: '20,000' },
  { tag: '{{finalFee}}', label: 'Net Payable Tuition', example: '₹1,48,000' },
  { tag: '{{assessmentCredit}}', label: 'Assessment Credit', example: '₹4,000' },
  { tag: '{{maxCredits}}', label: 'Max Milestone Credits', example: '₹8,000' },
]

export const JourneyStepsClient: React.FC<JourneyStepsClientProps> = ({ initialSettings }) => {
  const [isPending, startTransition] = useTransition()
  const [selectedKey, setSelectedKey] = useState<string>('initial')
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)

  // Merge initial settings with defaults
  const [config, setConfig] = useState<Record<string, JourneyStepCopyItem>>(() => {
    const custom = (initialSettings?.journeyStepsConfig || {}) as Record<string, Partial<JourneyStepCopyItem>>
    const merged: Record<string, JourneyStepCopyItem> = {}
    for (const key of STEP_KEYS) {
      const def = DEFAULT_JOURNEY_STEPS_CONFIG[key]
      merged[key] = {
        ...def,
        ...(custom[key] || {}),
      }
    }
    return merged
  })

  const [savedConfig, setSavedConfig] = useState(config)
  const hasChanges = useMemo(() => {
    return JSON.stringify(config) !== JSON.stringify(savedConfig)
  }, [config, savedConfig])

  const currentItem = config[selectedKey] || DEFAULT_JOURNEY_STEPS_CONFIG[selectedKey]

  const handleChange = (field: keyof JourneyStepCopyItem, value: string) => {
    setConfig((prev) => ({
      ...prev,
      [selectedKey]: {
        ...prev[selectedKey],
        [field]: value,
      },
    }))
  }

  const handleResetCurrentStep = () => {
    const def = DEFAULT_JOURNEY_STEPS_CONFIG[selectedKey]
    setConfig((prev) => ({
      ...prev,
      [selectedKey]: { ...def },
    }))
    showToast('success', `Reset "${def.stageTitle}" to Studio default copy.`)
  }

  const handleResetAll = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'Reset All Journey Stages',
      description:
        'Are you sure you want to reset all 9 student admission journey stages to Studio Incubator default copy? Any custom text overrides will be replaced.',
      confirmLabel: 'Reset All Stages',
      cancelLabel: 'Keep Current Copy',
      variant: 'danger',
      requireConfirmationText: 'CONFIRM',
      onConfirm: async () => {
        setConfig({ ...DEFAULT_JOURNEY_STEPS_CONFIG })
        startTransition(async () => {
          const res = await updateCampusSettingsAction({
            journeyStepsConfig: DEFAULT_JOURNEY_STEPS_CONFIG,
          })
          if (res.success) {
            showToast('success', 'All journey stages reset to default successfully.')
          } else {
            showToast('error', res.error || 'Failed to reset settings.')
          }
        })
      },
    })
  }

  const handleSave = () => {
    setFeedback(null)
    startTransition(async () => {
      try {
        const res = await updateCampusSettingsAction({ journeyStepsConfig: config })
        if (res.success) {
          setSavedConfig(config)
          showToast('success', 'Journey stage copy published successfully! Live student web portals updated.')
        } else {
          showToast('error', res.error || 'Failed to update stage copy.')
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to save changes.'
        showToast('error', msg)
      }
    })
  }

  const showToast = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message })
    setTimeout(() => {
      setFeedback((cur) => (cur?.message === message ? null : cur))
    }, 4000)
  }

  // Sample interpolated preview data
  const sampleVars = {
    name: 'Aarav',
    readCount: selectedKey === 'cards_in_progress' ? 3 : selectedKey === 'initial' ? 0 : 5,
    totalCards: 5,
    remainingCards: selectedKey === 'cards_in_progress' ? 2 : selectedKey === 'initial' ? 5 : 0,
    remainingWord: selectedKey === 'cards_in_progress' ? 'two' : 'five',
    step: 8,
    cohortName: 'Cohort 1',
    cohortDates: 'TBA',
    cohortStartDate: 'TBA',
    deadlineDate: 'TBA',
    credits: '₹2,000',
    scholarship: '₹20,000',
    scholarshipAmount: '20,000',
    finalFee: '₹1,48,000',
    assessmentCredit: '₹4,000',
    maxCredits: '₹8,000',
  }

  const previewGreeting = interpolateStepCopy(currentItem.greeting || '', sampleVars)
  const previewSubtitle = interpolateStepCopy(currentItem.subtitle || '', sampleVars)
  const previewDescription = interpolateStepCopy(currentItem.description || '', sampleVars)
  const previewCta = interpolateStepCopy(currentItem.ctaText || '', sampleVars)

  return (
    <div className="space-y-6 font-sans">
      {/* Toast Feedback */}
      {feedback && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-3 duration-200">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold shadow-2xl border ${
              feedback.type === 'success'
                ? 'bg-ink text-white border-white/10'
                : 'bg-red-900 text-white border-red-500/20'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-yellow flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-300 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        </div>
      )}

      {/* Main Grid: Left Stage Selector, Middle Editor, Right Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Navigation: Stages List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="bg-white rounded-2xl border border-[var(--line-2)] p-4 shadow-2xs space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--line-2)]">
              <span className="font-mono text-2xs uppercase tracking-wider text-fg-3 font-semibold">
                Lifecycle Stages (9 Steps)
              </span>
              <button
                type="button"
                onClick={handleResetAll}
                className="text-2xs font-mono text-dim hover:text-red-600 transition-colors cursor-pointer"
                title="Reset all 9 stages to system defaults"
              >
                Reset All Defaults
              </button>
            </div>

            <div className="space-y-1 pt-1">
              {STEP_KEYS.map((key) => {
                const item = config[key] || DEFAULT_JOURNEY_STEPS_CONFIG[key]
                const isSelected = selectedKey === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedKey(key)}
                    className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer flex items-center justify-between border ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white hover:bg-slate-50 text-ink border-[var(--line-2)] hover:border-ink/20'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span
                          className={`font-mono text-[9.5px] uppercase tracking-wider px-1.5 py-0.5 rounded font-semibold ${
                            isSelected ? 'bg-yellow text-ink' : 'bg-slate-100 text-fg-3 border border-[var(--line-2)]'
                          }`}
                        >
                          STAGE {item.stageNumber}
                        </span>
                        <span className={`text-[10.5px] font-mono truncate ${isSelected ? 'text-slate-300' : 'text-dim'}`}>
                          {item.substepNumber}
                        </span>
                      </div>
                      <div className="text-xs font-semibold truncate leading-tight">
                        {item.stageTitle}
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 shrink-0 ${isSelected ? 'text-yellow' : 'text-dim'}`} />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Variables Reference Box */}
          <div className="bg-slate-50 rounded-2xl border border-[var(--line-2)] p-4 shadow-2xs space-y-2">
            <div className="flex items-center gap-2 pb-1 border-b border-[var(--line-2)]">
              <Info className="w-3.5 h-3.5 text-ink" />
              <span className="font-mono text-2xs uppercase tracking-wider text-fg-3 font-semibold">
                Dynamic Variables
              </span>
            </div>
            <p className="text-2xs text-dim">
              Click any variable to copy it into your clipboard, then paste into greeting or description:
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {VARIABLE_PILLS.map((v) => (
                <button
                  key={v.tag}
                  type="button"
                  onClick={() => {
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(v.tag)
                      showToast('success', `Copied ${v.tag} to clipboard!`)
                    }
                  }}
                  className="chip !h-6 !text-[10px] bg-white hover:bg-yellow border-[var(--line-2)] font-mono hover:border-ink text-ink cursor-pointer transition-colors"
                  title={`Click to copy: ${v.label} (e.g. ${v.example})`}
                >
                  {v.tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Columns: Editor & Live Preview */}
        <div className="lg:col-span-8 space-y-6">
          {/* Editor Card */}
          <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-ink" />
                <div>
                  <h2 className="text-sm font-bold text-ink">
                    Edit: {currentItem.stageTitle}
                  </h2>
                  <span className="font-mono text-2xs text-dim">{currentItem.substepNumber}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetCurrentStep}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-fg-2 transition-colors cursor-pointer shadow-3xs"
                  title="Reset this step to default Studio copy"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Step</span>
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isPending}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-yellow hover:bg-[#fff952] active:scale-95 text-ink text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isPending ? 'Publishing...' : 'Save & Publish'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {/* Greeting & Subtitle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-2xs font-mono uppercase tracking-wider text-fg-3 mb-1.5 font-semibold">
                    Greeting Template (h1 primary)
                  </label>
                  <input
                    type="text"
                    value={currentItem.greeting}
                    onChange={(e) => handleChange('greeting', e.target.value)}
                    placeholder="Welcome back, {{name}}."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-ink focus:outline-none focus:border-yellow transition-colors"
                  />
                  <span className="text-2xs text-dim mt-1 block">Supports {'{{name}}'} replacement</span>
                </div>

                <div>
                  <label className="block text-2xs font-mono uppercase tracking-wider text-fg-3 mb-1.5 font-semibold">
                    Subtitle (h1 sub-line)
                  </label>
                  <input
                    type="text"
                    value={currentItem.subtitle}
                    onChange={(e) => handleChange('subtitle', e.target.value)}
                    placeholder="Continue where you left off."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-ink focus:outline-none focus:border-yellow transition-colors"
                  />
                  <span className="text-2xs text-dim mt-1 block">Rendered in subtle grey below greeting</span>
                </div>
              </div>

              {/* Lead Description */}
              <div>
                <label className="block text-2xs font-mono uppercase tracking-wider text-fg-3 mb-1.5 font-semibold">
                  Lead Description / Next Step Instructions
                </label>
                <textarea
                  rows={3}
                  value={currentItem.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Explaining the next requirements to the candidate..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-ink focus:outline-none focus:border-yellow transition-colors"
                />
                <span className="text-2xs text-dim mt-1 block">
                  Supports {'{{name}}'}, {'{{readCount}}'}, {'{{totalCards}}'}, {'{{remainingWord}}'}, {'{{step}}'}, {'{{cohortName}}'}
                </span>
              </div>

              {/* CTA Button Text & Destination Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-2xs font-mono uppercase tracking-wider text-fg-3 mb-1.5 font-semibold">
                    CTA Button Label
                  </label>
                  <input
                    type="text"
                    value={currentItem.ctaText}
                    onChange={(e) => handleChange('ctaText', e.target.value)}
                    placeholder="Continue reading"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-ink focus:outline-none focus:border-yellow transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-mono uppercase tracking-wider text-fg-3 mb-1.5 font-semibold">
                    CTA Destination URL / Anchor
                  </label>
                  <input
                    type="text"
                    value={currentItem.ctaHref}
                    onChange={(e) => handleChange('ctaHref', e.target.value)}
                    placeholder="#five-cards or /account/assessment"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-ink font-mono focus:outline-none focus:border-yellow transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Live Candidate Portal Preview Card */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-2xs uppercase tracking-wider text-fg-3 font-semibold flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-ink" />
                Live Student Portal Render Preview
              </span>
              <span className="font-mono text-2xs text-dim">Simulating {sampleVars.name}</span>
            </div>

            {/* Portal Hero Card Mockup */}
            <div className="bg-[#f4f4f4] rounded-3xl border border-[var(--line-2)] p-6 sm:p-8 shadow-xs space-y-5">
              <Label dot>AI Product Design and Agentic AI · {sampleVars.cohortName}</Label>

              <div className="flex flex-wrap gap-2">
                <Chip variant="yellow">
                  {sampleVars.cohortName} · {sampleVars.cohortDates}
                </Chip>
                <Chip>Apply by {sampleVars.deadlineDate}</Chip>
                <Chip>12 seats</Chip>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
                  {previewGreeting}
                  <span className="block text-xl sm:text-2xl text-[var(--fg-3)] font-medium mt-1">
                    {previewSubtitle}
                  </span>
                </h1>
                <p className="text-xs sm:text-sm text-ink max-w-[54ch] mt-3 leading-relaxed">
                  {previewDescription}
                </p>
              </div>

              {selectedKey === 'cards_in_progress' ? (
                <div className="w-full max-w-[360px] pt-1">
                  <div className="font-mono text-2xs uppercase tracking-widest text-[#5a6178] font-semibold mb-1.5">
                    3 OF 5 READ
                  </div>
                  <div className="h-1.5 w-full bg-[#d7dce8] rounded-full overflow-hidden">
                    <div className="h-full bg-ink rounded-full w-[60%]" />
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="chip !h-7 !text-[11px] bg-slate-200 text-ink">
                    Stage {currentItem.stageNumber} Verified
                  </span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="button"
                  className="btn btn-primary cursor-default"
                >
                  <span>{previewCta}</span>
                  <PixelArrow />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CONFIRM DIALOG FOR RESET ALL */}
      <ConfirmDialog
        dialog={confirmDialog}
        onClose={() => setConfirmDialog(null)}
      />

      {/* Universal Bottom Save Bar */}
      <AdminBottomSaveBar
        hasChanges={hasChanges}
        isSaving={isPending}
        onSave={handleSave}
        saveLabel="Save & Publish"
        savingLabel="Publishing..."
        onReset={handleResetCurrentStep}
        resetLabel="Reset Step"
        message="Step journey copy and syllabus cards update candidate dashboards immediately."
        showUnsavedBadge
        showShortcut
      />
      <AdminBottomSaveBar.Spacer />
    </div>
  )
}
